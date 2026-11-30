import { html } from '../core/dom.js';
import { t, formatDate, formatNumber, formatRelative } from '../core/i18n.js';

const LANG_COLORS = {
  Python: '#3572A5', JavaScript: '#f1e05a', TypeScript: '#3178c6', Shell: '#89e051', CSS: '#663399',
  HTML: '#e34c26', Mako: '#7e858d', Dockerfile: '#384d54', Java: '#b07219', Go: '#00ADD8', SCSS: '#c6538c'
};

export function languageBar(languages, max = 6) {
  if (!languages?.length) return '';
  const top = languages.slice(0, max);
  return html`<div>
    <div class="lang-bar" role="img" aria-label="${top.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`).join(', ')}">
      ${top.map((l) => html`<span style="width:${(l.share * 100).toFixed(2)}%;background:${LANG_COLORS[l.name] || 'var(--color-text-subtle)'}"></span>`)}
    </div>
    <ul class="lang-legend">${top.map((l) => html`<li><i style="background:${LANG_COLORS[l.name] || 'var(--color-text-subtle)'}"></i>${l.name} ${(l.share * 100).toFixed(1)}%</li>`)}</ul>
  </div>`;
}

/** Renders the real contribution calendar as an SVG heatmap. Returns '' when no data exists. */
export function heatmap(contributions) {
  if (!contributions?.weeks?.length) return '';
  const size = 10;
  const gap = 3;
  const weeks = contributions.weeks;
  const width = weeks.length * (size + gap);
  const height = 7 * (size + gap);
  const cells = [];
  weeks.forEach((week, wi) => {
    week.forEach((day) => {
      const dow = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      cells.push(html`<rect x="${wi * (size + gap)}" y="${dow * (size + gap)}" width="${size}" height="${size}" rx="2" fill="var(--heat-${day.level})"><title>${day.date}: ${day.count}</title></rect>`);
    });
  });
  return html`<figure class="heatmap">
    <div class="heatmap-scroll"><svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${t('home.activity.contributions')}: ${contributions.total}">${cells}</svg></div>
    <figcaption class="stat-source">${formatNumber(contributions.total)} ${t('home.activity.contributions').toLowerCase()}</figcaption>
  </figure>`;
}

const EVENT_LABELS = {
  pt: { push: 'Push em', create: 'Criou {ref} em', pull_request: 'Pull request em', issue: 'Issue em', release: 'Release em', star: 'Deu star em', fork: 'Fork de', public: 'Tornou público' },
  en: { push: 'Pushed to', create: 'Created {ref} in', pull_request: 'Pull request in', issue: 'Issue in', release: 'Release in', star: 'Starred', fork: 'Forked', public: 'Made public' }
};

export function activityFeed(activity, lang, limit = 4) {
  const events = activity?.events?.slice(0, limit) || [];
  if (!events.length) return '';
  const labels = EVENT_LABELS[lang] || EVENT_LABELS.en;
  return html`<ul class="activity-feed">${events.map((e) => html`<li>
    <span>${(labels[e.kind] || e.kind).replace('{ref}', e.ref || '')} <a href="https://github.com/${e.repo}" target="_blank" rel="noopener noreferrer">${e.repo.split('/')[1] || e.repo}</a></span>
    <time datetime="${e.createdAt}">${formatRelative(e.createdAt)}</time>
  </li>`)}</ul>`;
}

export function activityPanel({ stats, activity, lang }) {
  if (!stats) {
    return html`<div class="notice">${t('home.activity.unavailable')}</div>`;
  }
  return html`
    <div class="activity-stats">
      <div class="stat"><span class="stat-value">${formatNumber(stats.totals.repos)}</span><span class="stat-label">${t('home.activity.repos')}</span></div>
      <div class="stat"><span class="stat-value">${formatNumber(stats.totals.stars)}</span><span class="stat-label">${t('home.activity.stars')}</span></div>
      <div class="stat"><span class="stat-value">${formatNumber(stats.totals.forks)}</span><span class="stat-label">${t('home.activity.forks')}</span></div>
    </div>
    ${heatmap(stats.contributions)}
    <p class="card-label" style="margin-top:var(--space-4)">${t('home.activity.languages')}</p>
    ${languageBar(stats.languages)}
    ${activityFeed(activity, lang)}
    <p class="stat-source" style="margin-top:var(--space-3)">${t('home.activity.updated', { date: formatDate(stats.generatedAt) })}</p>`;
}
