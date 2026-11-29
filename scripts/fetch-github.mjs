#!/usr/bin/env node
/**
 * Collects PUBLIC GitHub data for the configured user and writes static JSON files:
 *   data/github-stats.json, data/github-repositories.json, data/github-activity.json
 *
 * - Uses GITHUB_TOKEN when available (higher rate limit + GraphQL contribution calendar).
 * - Only public, non-fork repositories are included. Private data is never requested.
 * - On failure, the previous files are kept untouched (last valid data wins).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const USER = process.env.GITHUB_PROFILE || 'robferreira';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const API = 'https://api.github.com';
const TIMEOUT_MS = 15000;
const RETRIES = 3;

const out = (name) => join(ROOT, 'data', `${name}.json`);
const log = (msg) => console.log(`[fetch-github] ${msg}`);

function headers(extra = {}) {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'rf-ecosystem-data-bot',
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    ...extra
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function request(url, options = {}) {
  let lastError;
  for (let attempt = 1; attempt <= RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { ...options, headers: headers(options.headers), signal: controller.signal });
      if (res.status === 403 || res.status === 429) {
        const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000;
        const wait = Math.min(Math.max(reset - Date.now(), 1000), 30000);
        throw Object.assign(new Error(`rate limited (${res.status})`), { retryAfter: wait });
      }
      if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { fatal: true });
      return { data: await res.json(), headers: res.headers };
    } catch (err) {
      lastError = err.name === 'AbortError' ? new Error('timeout') : err;
      if (err.fatal || attempt === RETRIES) break;
      const delay = err.retryAfter ?? 1000 * 2 ** (attempt - 1);
      log(`tentativa ${attempt} falhou (${lastError.message}); nova tentativa em ${Math.round(delay / 1000)}s`);
      await sleep(delay);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

async function paginate(path) {
  const items = [];
  let url = `${API}${path}${path.includes('?') ? '&' : '?'}per_page=100`;
  for (let page = 0; url && page < 10; page += 1) {
    const { data, headers: h } = await request(url);
    items.push(...data);
    const next = (h.get('link') || '').match(/<([^>]+)>;\s*rel="next"/);
    url = next ? next[1] : null;
  }
  return items;
}

async function contributionCalendar() {
  if (!TOKEN) {
    log('sem token: calendário de contribuições não será coletado (requer GraphQL autenticado).');
    return null;
  }
  const query = `query($login:String!){ user(login:$login){ contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }`;
  try {
    const { data } = await request(`${API}/graphql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { login: USER } })
    });
    const cal = data?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal) {
      log(`GraphQL sem calendário: ${JSON.stringify(data?.errors?.[0]?.message ?? 'resposta vazia')}`);
      return null;
    }
    const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
    return {
      total: cal.totalContributions,
      note: 'Calendário público do GitHub (inclui contribuições privadas apenas como contagem, se o usuário habilitou essa opção no perfil).',
      weeks: cal.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })))
    };
  } catch (err) {
    log(`falha ao obter calendário (${err.message}).`);
    return null;
  }
}

function summarizeEvent(e) {
  const repo = e.repo?.name || '';
  switch (e.type) {
    case 'PushEvent': return { kind: 'push', repo, count: e.payload?.size ?? e.payload?.commits?.length ?? null };
    case 'CreateEvent': return { kind: 'create', repo, ref: e.payload?.ref_type };
    case 'PullRequestEvent': return { kind: 'pull_request', repo, action: e.payload?.action };
    case 'IssuesEvent': return { kind: 'issue', repo, action: e.payload?.action };
    case 'ReleaseEvent': return { kind: 'release', repo, tag: e.payload?.release?.tag_name };
    case 'WatchEvent': return { kind: 'star', repo };
    case 'ForkEvent': return { kind: 'fork', repo };
    case 'PublicEvent': return { kind: 'public', repo };
    default: return null;
  }
}

function readPrevious(name) {
  try {
    return existsSync(out(name)) ? JSON.parse(readFileSync(out(name), 'utf8')) : null;
  } catch {
    return null;
  }
}

function writeIfChanged(name, payload, compareKeys) {
  const previous = readPrevious(name);
  const strip = (obj) => JSON.stringify(compareKeys.map((k) => obj?.[k]));
  if (previous && strip(previous) === strip(payload)) {
    log(`${name}.json sem mudanças.`);
    return false;
  }
  writeFileSync(out(name), JSON.stringify(payload, null, 2) + '\n', 'utf8');
  log(`${name}.json atualizado.`);
  return true;
}

async function main() {
  const generatedAt = new Date().toISOString();
  const source = `${API}/users/${USER}`;
  log(`coletando dados públicos de ${USER} (${TOKEN ? 'autenticado' : 'anônimo'})`);

  const { data: user } = await request(`${API}/users/${USER}`);
  const repos = (await paginate(`/users/${USER}/repos?type=owner&sort=pushed`))
    .filter((r) => !r.private && !r.fork);

  const languageBytes = {};
  for (const repo of repos) {
    try {
      const { data } = await request(repo.languages_url);
      for (const [lang, bytes] of Object.entries(data)) languageBytes[lang] = (languageBytes[lang] || 0) + bytes;
    } catch (err) {
      log(`linguagens de ${repo.name} indisponíveis (${err.message}).`);
    }
  }
  const totalBytes = Object.values(languageBytes).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(languageBytes)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({ name, bytes, share: Number((bytes / totalBytes).toFixed(4)) }));

  let events = [];
  try {
    events = (await request(`${API}/users/${USER}/events/public?per_page=50`)).data;
  } catch (err) {
    log(`eventos públicos indisponíveis (${err.message}).`);
  }

  const contributions = await contributionCalendar();
  const previousStats = readPrevious('github-stats');

  const stats = {
    schemaVersion: 1,
    generatedAt,
    source,
    user: {
      login: user.login,
      name: user.name,
      url: user.html_url,
      publicRepos: user.public_repos,
      followers: user.followers,
      createdAt: user.created_at
    },
    totals: {
      repos: repos.length,
      stars: repos.reduce((s, r) => s + r.stargazers_count, 0),
      forks: repos.reduce((s, r) => s + r.forks_count, 0)
    },
    languages,
    contributions: contributions ?? previousStats?.contributions ?? null
  };

  const repositories = {
    schemaVersion: 1,
    generatedAt,
    source: `${API}/users/${USER}/repos`,
    repositories: repos.map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      homepage: r.homepage || null,
      language: r.language,
      topics: r.topics || [],
      stars: r.stargazers_count,
      forks: r.forks_count,
      archived: r.archived,
      createdAt: r.created_at,
      pushedAt: r.pushed_at
    }))
  };

  const activity = {
    schemaVersion: 1,
    generatedAt,
    source: `${API}/users/${USER}/events/public`,
    note: 'A API de eventos públicos cobre apenas os últimos 90 dias.',
    events: events
      .map((e) => ({ id: e.id, createdAt: e.created_at, ...summarizeEvent(e) }))
      .filter((e) => e.kind)
      .slice(0, 20)
  };

  // generatedAt changes every run; compare only the meaningful content.
  const changed = [
    writeIfChanged('github-stats', stats, ['user', 'totals', 'languages', 'contributions']),
    writeIfChanged('github-repositories', repositories, ['repositories']),
    writeIfChanged('github-activity', activity, ['events'])
  ].some(Boolean);
  log(changed ? 'dados atualizados.' : 'nenhuma alteração.');
}

main().catch((err) => {
  console.warn(`[fetch-github] falha: ${err.message}. Os últimos dados válidos foram preservados.`);
  process.exitCode = 0;
});
