import { initPage } from './page.js';
import { fuzzySearch } from '../lib/fuzzy.js';

const { t, pick, html, render, qs, loadDataSafe, projectCard, onChange } = await initPage();
const data = await loadDataSafe('projects', { projects: [], categories: [] });
let query = '';
let category = null;

function draw() {
  let list = data.projects.slice();
  if (category) list = list.filter((p) => p.category === category);
  if (query.trim()) list = fuzzySearch(query, list, (p) => [p.name, pick(p.description), ...(p.technologies || [])]);
  render('#app', html`
    <div class="projects-filters">
      <input class="input" type="search" id="projects-search" value="${query}" placeholder="${t('common.search')}…" aria-label="${t('common.search')}">
      <div class="chip-list" role="group">${[{ id: '', label: t('common.all') }, ...data.categories.map((c) => ({ id: c.id, label: pick(c.label) }))].map((c) => html`<button type="button" class="chip ${category === (c.id || null) ? 'is-active' : ''}" data-cat="${c.id}">${c.label}</button>`)}</div>
    </div>
    <div class="grid grid-auto" style="margin-top:var(--space-6)">${list.map((p) => projectCard(p, { categories: data.categories }))}</div>
  `);
}
draw();
onChange(draw);
qs('#app').addEventListener('input', (e) => { if (e.target.id === 'projects-search') { query = e.target.value; draw(); } });
qs('#app').addEventListener('click', (e) => {
  const cat = e.target.closest('[data-cat]');
  if (cat) { category = cat.dataset.cat || null; draw(); }
});
