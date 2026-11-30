/**
 * Simulated portfolio shell. It only maps known command names to functions that read
 * public JSON data; there is no evaluation of user input and no access to the OS.
 *
 * Output is an array of lines; each line is an array of segments:
 *   { text, cls?, href?, cmd? }   (href = link, cmd = clickable command)
 */
import { careerMetrics, formatDuration } from './dates.js';

export const COMMANDS = ['help', 'whoami', 'about', 'skills', 'career', 'projects', 'github', 'blog', 'labs', 'setup', 'now', 'contact', 'theme', 'lang', 'open', 'date', 'clear', 'history', 'ls', 'cat', 'cd', 'pwd', 'echo', 'exit'];
const HIDDEN = ['sudo', 'rm', 'coffee', '42', 'hello', 'oi', 'matrix', 'neofetch'];

export const OPEN_TARGETS = {
  home: '/', career: '/career/', projects: '/projects/', labs: '/labs/', ai: '/labs/ai/', blog: '/blog/', setup: '/setup/', monitores: '/setup/monitores/', iluminacao: '/setup/iluminacao/', perifericos: '/setup/perifericos/', mobiliario: '/setup/mobiliario-ergonomia/',
  now: '/now/', assistant: '/assistant/', architecture: '/architecture/', graph: '/graph/', resume: '/resume/', contact: '/#contact'
};

const seg = (text, extra = {}) => ({ text: String(text), ...extra });
const line = (...segments) => segments.map((s) => (typeof s === 'string' ? seg(s) : s));
const cmdLink = (name) => seg(name, { cmd: name, cls: 'term-cmd' });

function wrap(text, width = 88) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > width) {
      lines.push(current.trim());
      current = w;
    } else {
      current += ` ${w}`;
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines;
}

export function createShell({ data = {}, t, pick, lang, actions = {} }) {
  const history = [];
  let cwd = '~';
  const fmt = (key, params) => t(`term.${key}`, params);

  const files = () => {
    const projects = (data.projects?.projects || []).map((p) => `${p.slug}.md`);
    return {
      '~': ['about.txt', 'career.txt', 'skills.txt', 'contact.txt', 'now.md', 'README.md', 'projects/'],
      '~/projects': projects
    };
  };

  const helpers = {
    about() {
      const p = data.profile;
      if (!p) return [line(fmt('noData'))];
      return p.about.flatMap((para) => [...wrap(pick(para)).map((l) => line(l)), line('')]).slice(0, -1);
    },
    career() {
      const c = data.career;
      if (!c) return [line(fmt('noData'))];
      const m = careerMetrics(c);
      const words = { years: t('common.years'), year: t('common.year'), months: t('common.months'), month: t('common.month'), and: t('common.and'), lessThanMonth: t('common.lessThanMonth') };
      const out = [line(seg(fmt('careerTotal', { duration: formatDuration(m.totalMonths, words), companies: m.companies }), { cls: 'term-accent' })), line('')];
      for (const job of c.jobs) {
        const role = job.roles.find((r) => !r.end) || job.roles[0];
        out.push(line(seg(`${job.start.slice(0, 4)}–${job.end ? job.end.slice(0, 4) : '    '}`, { cls: 'term-muted' }), '  ', seg(job.company, { cls: 'term-strong' }), seg(` · ${pick(role.title)}`)));
      }
      out.push(line(''), line(seg('→ /career/', { href: '/career/' })));
      return out;
    },
    skills() {
      const s = data.skills;
      if (!s) return [line(fmt('noData'))];
      return s.categories.map((cat) => {
        const names = s.skills.filter((sk) => sk.category === cat.id).map((sk) => pick(sk.name));
        return line(seg(`${pick(cat.label)}:`.padEnd(26), { cls: 'term-strong' }), names.join(', '));
      });
    },
    projects() {
      const list = data.projects?.projects || [];
      if (!list.length) return [line(fmt('noData'))];
      return list.flatMap((p) => [
        line(seg(p.name, { cls: 'term-strong', href: `/projects/${p.slug}/` }), seg(`  [${p.technologies.slice(0, 4).join(', ')}]`, { cls: 'term-muted' })),
        ...wrap(pick(p.description), 84).map((l) => line(`  ${l}`))
      ]);
    },
    contact() {
      const links = data.profile?.links || [];
      return [
        line(seg(fmt('contactForm'), { cls: 'term-strong' }), ' ', seg('/#contact', { href: '/#contact' })),
        ...links.map((l) => line(seg(l.label.padEnd(10)), seg(l.url, { href: l.url })))
      ];
    },
    now() {
      const n = data.now;
      if (!n) return [line(fmt('noData'))];
      const out = [line(seg(fmt('nowUpdated', { date: n.updatedAt }), { cls: 'term-muted' }))];
      n.sections.filter((s) => s.items.length).forEach((s) => {
        out.push(line(seg(`# ${s.id}`, { cls: 'term-accent' })));
        s.items.forEach((i) => out.push(line(`  - ${pick(i.title)}${i.text ? ` — ${pick(i.text)}` : ''}`)));
      });
      return out;
    }
  };

  const fileContent = {
    'about.txt': helpers.about,
    'career.txt': helpers.career,
    'skills.txt': helpers.skills,
    'contact.txt': helpers.contact,
    'now.md': helpers.now,
    'README.md': () => [line(fmt('welcome', { help: 'help' })), line(fmt('notice'))]
  };

  const commands = {
    help() {
      const out = [line(seg(fmt('help.title'), { cls: 'term-strong' }))];
      COMMANDS.filter((c) => c !== 'pwd' && c !== 'echo').forEach((c) => out.push(line(cmdLink(c.padEnd(10)), seg(fmt(`help.${c}`), { cls: 'term-muted' }))));
      out.push(line(''), line(seg(fmt('help.tips'), { cls: 'term-muted' })));
      return out;
    },
    whoami: () => [line(fmt('whoami', { name: data.profile?.name || 'Robinson Ferreira' }))],
    about: helpers.about,
    skills: helpers.skills,
    career: helpers.career,
    projects: helpers.projects,
    contact: helpers.contact,
    now: helpers.now,
    github() {
      const s = data.github;
      if (!s?.totals) return [line(fmt('githubNoData')), line(seg('https://github.com/robferreira', { href: 'https://github.com/robferreira' }))];
      const out = [line(fmt('githubSummary', s.totals))];
      if (s.languages?.length) out.push(line(seg(s.languages.slice(0, 5).map((l) => `${l.name} ${(l.share * 100).toFixed(0)}%`).join(' · '), { cls: 'term-muted' })));
      if (s.contributions?.total != null) out.push(line(`contributions (12m): ${s.contributions.total}`));
      out.push(line(seg(s.user?.url || 'https://github.com/robferreira', { href: s.user?.url || 'https://github.com/robferreira' })));
      return out;
    },
    blog() {
      const posts = data.posts?.posts || [];
      if (!posts.length) return [line(seg('https://medium.com/@robinson_ferreira', { href: 'https://medium.com/@robinson_ferreira' }))];
      return posts.slice(0, 5).map((p) => line(seg(p.publishedAt.slice(0, 10), { cls: 'term-muted' }), '  ', seg(p.title, { href: p.link })));
    },
    labs() {
      const tools = data.tools?.tools || [];
      return tools.map((x) => line(seg(pick(x.title).padEnd(30), { href: x.path, cls: 'term-strong' }), seg(x.status, { cls: 'term-muted' })));
    },
    setup() {
      const categories = data.setup?.categories || [];
      const gear = categories.flatMap((c) => (c.equipment || [])
        .filter((item) => item.published !== false)
        .map((item) => ({
          name: pick(item.name),
          role: pick(item.role),
          href: c.status === 'published' && c.slug ? `/setup/${c.slug}/` : '/setup/'
        })));
      const legacy = (data.setup?.items || []).map((item) => ({
        name: `${item.brand || ''} ${item.model || item.name || ''}`.trim(),
        role: item.category || '',
        href: '/setup/'
      }));
      const items = gear.length ? gear : legacy;
      if (!items.length) return [line(fmt('setupEmpty')), line(seg('/setup/', { href: '/setup/' }))];
      return items.map((item) => line(seg(item.name, { href: item.href, cls: 'term-strong' }), item.role ? seg(` · ${item.role}`, { cls: 'term-muted' }) : ''));
    },
    theme(args) {
      const mode = args[0];
      if (!['dark', 'light', 'system'].includes(mode)) return [line(fmt('themeUsage'))];
      actions.setTheme?.(mode);
      return [line(fmt('themeSet', { theme: mode }))];
    },
    lang(args) {
      const l = args[0];
      if (!['pt', 'en'].includes(l)) return [line(fmt('langUsage'))];
      actions.setLang?.(l);
      return [line(t('term.langSet'))];
    },
    open(args) {
      const target = OPEN_TARGETS[args[0]];
      if (!target) return [line(fmt('openUsage', { pages: Object.keys(OPEN_TARGETS).join(', ') }))];
      actions.navigate?.(target);
      return [line(fmt('opening', { page: target }))];
    },
    date: () => [line(new Date().toLocaleString(lang() === 'pt' ? 'pt-BR' : 'en-US', { dateStyle: 'full', timeStyle: 'medium' }))],
    clear: () => ({ clear: true }),
    history: () => history.map((h, i) => line(seg(String(i + 1).padStart(4), { cls: 'term-muted' }), `  ${h}`)),
    pwd: () => [line(cwd === '~' ? '/home/visitor' : `/home/visitor/${cwd.slice(2)}`)],
    ls(args) {
      const dir = args[0] ? resolveDir(args[0]) : cwd;
      const entries = files()[dir];
      if (!entries) return [line(fmt('noDir', { dir: args[0] }))];
      return [line(...entries.flatMap((e) => [seg(e, { cls: e.endsWith('/') ? 'term-accent' : '', cmd: e.endsWith('/') ? `cd ${e}` : `cat ${e}` }), seg('  ')]))];
    },
    cd(args) {
      const target = args[0] ? resolveDir(args[0]) : '~';
      if (!files()[target]) return [line(fmt('noDir', { dir: args[0] }))];
      cwd = target;
      return [];
    },
    cat(args) {
      const name = args[0];
      if (!name) return [line(fmt('catUsage'))];
      const clean = name.replace(/^~\//, '').replace(/^\.\//, '');
      if (clean === 'projects' || clean === 'projects/') return [line(fmt('isDir', { file: name }))];
      const inProjects = cwd === '~/projects' || clean.startsWith('projects/');
      const base = clean.replace(/^projects\//, '');
      if (inProjects) {
        const project = (data.projects?.projects || []).find((p) => `${p.slug}.md` === base);
        if (project) {
          return [
            line(seg(`# ${project.name}`, { cls: 'term-accent' })),
            ...wrap(pick(project.description)).map((l) => line(l)),
            line(seg(`stack: ${project.technologies.join(', ')}`, { cls: 'term-muted' })),
            line(seg(project.repository, { href: project.repository }))
          ];
        }
      } else if (fileContent[clean]) {
        return fileContent[clean]();
      }
      return [line(seg(fmt('noFile', { file: name }), { cls: 'term-error' }))];
    },
    echo: (args) => [line(args.join(' '))],
    exit() {
      actions.exit?.();
      return [line(fmt('bye'))];
    },
    sudo: () => [line(seg(fmt('sudo'), { cls: 'term-warning' }))],
    rm: (args) => [line(seg(args.includes('-rf') ? fmt('rmrf') : fmt('sudo'), { cls: 'term-warning' }))],
    coffee: () => [line(fmt('coffee'))],
    42: () => [line(fmt('answer'))],
    hello: () => [line(fmt('hello'))],
    oi: () => [line(fmt('hello'))],
    matrix: () => [line(fmt('matrix', { help: 'help' }))],
    neofetch() {
      const m = data.career ? careerMetrics(data.career) : null;
      const rows = [
        ['user', 'visitor@robinson'],
        ['name', data.profile?.name || 'Robinson Ferreira'],
        ['role', m?.current?.role ? `${pick(m.current.role.title)} @ ${m.current.job.company}` : '-'],
        ['focus', 'Data · AI · Architecture'],
        ['host', 'GitHub Pages'],
        ['shell', 'rf-sh (simulated)'],
        ['theme', actions.getTheme?.() || '-']
      ];
      const logo = ['  ____  _____ ', ' |  _ \\|  ___|', ' | |_) | |_   ', ' |  _ <|  _|  ', ' |_| \\_\\_|    '];
      return rows.map((r, i) => line(seg((logo[i] || '').padEnd(16), { cls: 'term-accent' }), seg(`${r[0]}:`.padEnd(8), { cls: 'term-strong' }), r[1]));
    }
  };

  function resolveDir(arg) {
    const a = arg.replace(/\/+$/, '');
    if (a === '~' || a === '/' || a === '/home/visitor') return '~';
    if (a === '..') return '~';
    if (a === '.') return cwd;
    if (a === 'projects' || a === '~/projects' || a === './projects') return '~/projects';
    return `~/${a}`;
  }

  /** Parses a line into [command, ...args] with simple quote support. */
  function parse(input) {
    const tokens = [];
    const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let m;
    while ((m = re.exec(input)) !== null) tokens.push(m[1] ?? m[2] ?? m[3]);
    return tokens;
  }

  return {
    get cwd() {
      return cwd;
    },
    history,
    exec(input) {
      const trimmed = String(input).trim().slice(0, 500);
      if (!trimmed) return { lines: [] };
      history.push(trimmed);
      if (history.length > 100) history.shift();
      const [name, ...args] = parse(trimmed);
      const fn = Object.prototype.hasOwnProperty.call(commands, name.toLowerCase()) ? commands[name.toLowerCase()] : null;
      if (!fn) return { lines: [line(seg(fmt('notFound', { cmd: name, help: 'help' }), { cls: 'term-error' }))] };
      const result = fn(args);
      if (result && result.clear) return { lines: [], clear: true };
      return { lines: result || [] };
    },
    complete(partial) {
      const parts = partial.split(/\s+/);
      if (parts.length <= 1) {
        return [...COMMANDS, ...HIDDEN.filter((h) => h.length > 2)].filter((c) => c.startsWith(parts[0].toLowerCase()));
      }
      const [cmd, ...rest] = parts;
      const arg = rest.join(' ');
      const pool = {
        theme: ['dark', 'light', 'system'],
        lang: ['pt', 'en'],
        open: Object.keys(OPEN_TARGETS),
        cat: [...(files()[cwd] || []).filter((f) => !f.endsWith('/')), ...(cwd === '~' ? files()['~/projects'].map((f) => `projects/${f}`) : [])],
        cd: ['projects', '..', '~'],
        ls: ['projects']
      }[cmd] || [];
      return pool.filter((p) => p.startsWith(arg)).map((p) => `${cmd} ${p}`);
    }
  };
}
