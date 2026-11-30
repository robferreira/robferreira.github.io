import { initPage } from './page.js';
import { fuzzySearch } from '../lib/fuzzy.js';

const { t, html, render, qs, loadDataSafe, articleCard, onChange } = await initPage();
const data = await loadDataSafe('medium-posts', { posts: [] });
let query = '';
let tag = null;

render('#page-hero-extra', html`
  <a class="btn" href="https://medium.com/@robinson_ferreira" target="_blank" rel="noopener noreferrer">${t('home.articles.medium')}</a>
`);

function draw() {
  let posts = data.posts.slice();
  const tags = [...new Set(posts.flatMap((p) => p.categories || []))].sort();
  if (tag) posts = posts.filter((p) => (p.categories || []).includes(tag));
  if (query.trim()) posts = fuzzySearch(query, posts, (p) => [p.title, p.excerpt, ...(p.categories || [])]);
  render('#app', html`
    <input class="input" type="search" id="blog-search" value="${query}" placeholder="${t('common.search')}…" aria-label="${t('common.search')}">
    ${tags.length ? html`<div class="chip-list" style="margin:var(--space-4) 0" role="group">${html`<button type="button" class="chip ${!tag ? 'is-active' : ''}" data-tag="">${t('common.all')}</button>`}${tags.map((c) => html`<button type="button" class="chip ${tag === c ? 'is-active' : ''}" data-tag="${c}">${c}</button>`)}</div>` : ''}
    ${posts.length
      ? html`<div class="grid grid-3" style="margin-top:var(--space-6)">${posts.map((p) => articleCard(p))}</div>`
      : html`<div class="empty-state"><p>${t('home.articles.empty')}</p></div>`}
  `);
}
draw();
onChange(() => {
  render('#page-hero-extra', html`
    <a class="btn" href="https://medium.com/@robinson_ferreira" target="_blank" rel="noopener noreferrer">${t('home.articles.medium')}</a>
  `);
  draw();
});
qs('#app').addEventListener('input', (e) => { if (e.target.id === 'blog-search') { query = e.target.value; draw(); } });
qs('#app').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-tag]');
  if (btn) { tag = btn.dataset.tag || null; draw(); }
});
