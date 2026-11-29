import { initPage } from './page.js';
import { mountTimeline, durationWords } from '../components/timeline.js';
import { careerMetrics, formatDuration } from '../lib/dates.js';

const { t, pick, html, render, qs, loadDataSafe, onChange } = await initPage();
const [career, skills] = await Promise.all([loadDataSafe('career'), loadDataSafe('skills')]);

function draw() {
  const metrics = career && careerMetrics(career);
  render('#app', html`
    ${metrics ? html`<p class="text-muted">${t('home.career.summary', { companies: metrics.companies, duration: formatDuration(metrics.totalMonths, durationWords()) })}</p>` : ''}
    <div id="timeline" style="margin:var(--space-8) 0"></div>
    ${skills?.skills?.length ? html`<section style="margin-top:var(--space-12)">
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
