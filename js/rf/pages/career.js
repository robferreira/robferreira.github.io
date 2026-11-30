import { initPage } from './page.js';
import { formatNumber } from '../core/i18n.js';
import { careerMetrics, formatDuration } from '../lib/dates.js';
import { durationWords, mountTimeline } from '../components/timeline.js';

const { t, pick, html, render, qs, loadDataSafe, onChange } = await initPage();
const [career, skills, stats, posts] = await Promise.all([
  loadDataSafe('career'),
  loadDataSafe('skills'),
  loadDataSafe('github-stats'),
  loadDataSafe('medium-posts')
]);

function stat(value, label, source) {
  return html`<div class="stat"><span class="stat-value">${value}</span><span class="stat-label">${label}</span><span class="stat-source">${source}</span></div>`;
}

function careerNumbers() {
  const metrics = career && careerMetrics(career);
  const items = [];
  if (metrics) {
    const words = durationWords();
    const short = (months) => formatDuration(Math.floor(months / 12) * 12, words);
    items.push(stat(short(metrics.totalMonths), t('home.overview.experience'), t('home.overview.sourceCareer')));
    if (metrics.dataAiMonths != null) {
      items.push(stat(short(metrics.dataAiMonths), t('home.overview.dataAi', { year: career.dataAndAiSince.date.slice(0, 4) }), t('home.overview.sourceCareer')));
    }
    items.push(stat(formatNumber(metrics.companies), t('home.overview.companies'), t('home.overview.sourceCareer')));
  }
  if (stats?.totals) items.push(stat(formatNumber(stats.totals.repos), t('home.overview.repos'), t('home.overview.sourceGithub')));
  if (posts?.posts?.length) items.push(stat(formatNumber(posts.posts.length), t('home.overview.articles'), t('home.overview.sourceMedium')));
  if (skills?.skills?.length) items.push(stat(formatNumber(skills.skills.length), t('home.overview.technologies'), t('home.overview.sourceSkills')));
  const current = metrics?.current;
  return html`<section class="career-numbers" aria-labelledby="career-numbers-title">
    <p class="eyebrow">${t('home.overview.eyebrow')}</p>
    <h2 id="career-numbers-title">${t('home.overview.title')}</h2>
    <p>${t('home.overview.subtitle')}</p>
    <article class="card">
      <div class="stats-grid">${items}${current?.role ? html`<div class="stat stat-current">
        <span class="stat-label">${t('home.overview.current')}</span>
        <strong>${pick(current.role.title)} · ${current.job.company}</strong>
      </div>` : ''}</div>
    </article>
  </section>`;
}

function draw() {
  render('#app', html`
    ${careerNumbers()}
    <div id="timeline"></div>
    ${skills?.skills?.length ? html`<section class="career-skills">
      <h2>${t('nav.career')} · Skills</h2>
      <div class="grid grid-2">${skills.categories.map((cat) => html`<article class="card">
        <h3 class="card-title">${pick(cat.label)}</h3>
        <ul class="chip-list">${skills.skills.filter((s) => s.category === cat.id).map((s) => html`<li class="chip">${pick(s.name)}</li>`)}</ul>
      </article>`)}</div>
    </section>` : ''}
  `);
  mountTimeline(qs('#timeline'), career);
}

draw();
onChange(draw);
