import { initPage } from './page.js';
import { get, toggleInList, isStringArray, pushRecent } from '../core/store.js';
import { fuzzySearch } from '../lib/fuzzy.js';

const { t, pick, onChange, html, render, qs, loadDataSafe, toolCard } = await initPage();
const toolsData = await loadDataSafe('tools', { tools: [], categories: [] });
const categoryFilter = document.body.dataset.category || null;

const state = {
  query: '',
  category: categoryFilter,
  favoritesOnly: false
};

function matches(tool) {
  if (state.category && !tool.categories.includes(state.category)) return false;
  if (state.favoritesOnly && !get('labs:favorites', [], isStringArray).includes(tool.id)) return false;
  return true;
}

function draw() {
  const previousSearch = document.getElementById('labs-search');
  const restoreSearch = previousSearch && document.activeElement === previousSearch;
  const caret = restoreSearch ? previousSearch.selectionStart : null;
  const favorites = get('labs:favorites', [], isStringArray);
  const recent = get('labs:recent', [], isStringArray)
    .map((id) => toolsData.tools.find((x) => x.id === id && !x.hidden))
    .filter(Boolean);
  let list = toolsData.tools.filter((tool) => !tool.hidden).filter(matches);
  if (state.query.trim()) {
    list = fuzzySearch(state.query, list, (x) => [pick(x.title), pick(x.description), ...(x.keywords || [])]);
  }

  const categories = toolsData.categories || [];
  render('#app', html`
    <div class="notice notice-info" style="margin-bottom:var(--space-6)">
      <div>
        <strong data-i18n="labs.privacyTitle">${t('labs.privacyTitle')}</strong>
        <p data-i18n="labs.privacyText">${t('labs.privacyText')}</p>
      </div>
    </div>
    ${categoryFilter === 'ai' ? html`<p class="text-muted" style="margin-bottom:var(--space-6)">${t('labs.aiIntro')}</p>` : ''}
    <div class="labs-toolbar">
      <input class="input" type="search" id="labs-search" value="${state.query}" placeholder="${t('labs.searchPlaceholder')}" aria-label="${t('labs.searchLabel')}" autocomplete="off">
      <button type="button" class="btn ${state.favoritesOnly ? 'btn-primary' : ''}" id="labs-fav-filter" aria-pressed="${String(state.favoritesOnly)}">${t('labs.favorites')}</button>
    </div>
    ${!categoryFilter ? html`<div class="chip-list" style="margin:var(--space-4) 0" role="group" aria-label="${t('labs.categories')}">
      <button type="button" class="chip ${!state.category ? 'is-active' : ''}" data-cat="" aria-pressed="${String(!state.category)}">${t('common.all')}</button>
      ${categories.map((c) => html`<button type="button" class="chip ${state.category === c.id ? 'is-active' : ''}" data-cat="${c.id}" aria-pressed="${String(state.category === c.id)}">${pick(c.label)}</button>`)}
    </div>` : ''}
    ${recent.length && !state.query && !state.favoritesOnly ? html`<section style="margin:var(--space-8) 0">
      <h2 class="card-title">${t('labs.recent')}</h2>
      <div class="grid grid-auto">${recent.slice(0, 4).map((x) => toolCard(x, { favorite: favorites.includes(x.id) }))}</div>
    </section>` : ''}
    <div class="row-between" style="margin:var(--space-6) 0 var(--space-4)">
      <h2 class="card-title mb-0">${t('labs.allTools')}</h2>
      <span class="text-subtle text-sm">${t('labs.count', { n: list.length })}</span>
    </div>
    ${list.length
      ? html`<div class="grid grid-auto" id="labs-grid">${list.map((x) => toolCard(x, { favorite: favorites.includes(x.id) }))}</div>`
      : html`<div class="empty-state"><p>${t('labs.empty')}</p><button type="button" class="btn" id="labs-clear">${t('labs.clearFilters')}</button></div>`}
  `);
  if (restoreSearch) {
    const input = document.getElementById('labs-search');
    const pos = caret == null ? input.value.length : caret;
    input.focus({ preventScroll: true });
    input.setSelectionRange(pos, pos);
  }
}

draw();
onChange(draw);

qs('#app').addEventListener('input', (e) => {
  if (e.target.id === 'labs-search') {
    state.query = e.target.value;
    draw();
  }
});
qs('#app').addEventListener('click', (e) => {
  const cat = e.target.closest('[data-cat]');
  if (cat) {
    state.category = cat.dataset.cat || null;
    draw();
    return;
  }
  if (e.target.closest('#labs-fav-filter')) {
    state.favoritesOnly = !state.favoritesOnly;
    draw();
    return;
  }
  if (e.target.closest('#labs-clear')) {
    state.query = '';
    state.category = categoryFilter;
    state.favoritesOnly = false;
    draw();
    return;
  }
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    e.preventDefault();
    toggleInList('labs:favorites', fav.dataset.fav);
    draw();
  }
});
