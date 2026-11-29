import { initPage } from './page.js';
import { mountTimeline } from '../components/timeline.js';

const { t, pick, html, render, qs, loadDataSafe, onChange } = await initPage();
const [career, skills] = await Promise.all([loadDataSafe('career'), loadDataSafe('skills')]);

function draw() {
  render('#app', html`
    <div id="timeline" style="margin:var(--space-4) 0"></div>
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
