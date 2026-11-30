import { html, render, debounce, loadCss } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { t, pick, setLang, lang } from '../core/i18n.js';
import { setTheme } from '../core/theme.js';
import { loadMany } from '../core/data.js';
import { NAV_PRIMARY, NAV_MORE_VISIBLE, PAGES } from '../core/site.js';
import { fuzzySearch } from '../lib/fuzzy.js';
import { get, set, remove, isStringArray } from '../core/store.js';
import { copyText } from '../core/ui.js';

const RECENT_KEY = 'palette:recent';
let dialog;
let input;
let list;
let items = [];
let results = [];
let active = 0;
let lastFocus;

const PAGE_ICONS = {
  home: 'home', about: 'user', career: 'briefcase', projects: 'folder', labs: 'grid', blog: 'book', contact: 'mail',
  assistant: 'bot', ai: 'sparkles', now: 'clock', setup: 'monitor', architecture: 'workflow', graph: 'network',
  terminal: 'terminal', resume: 'fileText', changelog: 'history', status: 'status'
};

async function buildItems() {
  const [tools, projects, posts] = await loadMany(['tools', 'projects', 'medium-posts']);
  const pageMap = new Map();
  [{ id: 'home', href: '/', key: 'nav.home' }, ...NAV_PRIMARY, ...NAV_MORE_VISIBLE].forEach((p) => pageMap.set(p.id, p));
  PAGES.forEach((p) => {
    if (!pageMap.has(p.id)) pageMap.set(p.id, { id: p.id, href: p.path, key: `meta.${p.meta}.title` });
  });

  const pages = [...pageMap.values()].map((p) => ({
    id: `page:${p.id}`, group: 'pages', icon: PAGE_ICONS[p.id] || 'arrowRight',
    title: () => t(p.key), subtitle: () => (p.descKey ? t(p.descKey) : p.href), href: p.href, keywords: [p.id]
  }));

  const toolItems = (tools?.tools || []).filter((x) => !x.hidden).map((x) => ({
    id: `tool:${x.id}`, group: 'tools', icon: x.icon,
    title: () => pick(x.title), subtitle: () => pick(x.description), href: x.path, keywords: x.keywords || []
  }));

  const projectItems = (projects?.projects || []).map((p) => ({
    id: `project:${p.id}`, group: 'projects', icon: 'folder',
    title: () => p.name, subtitle: () => pick(p.description), href: `/projects/${p.slug}/`, keywords: p.technologies
  }));

  const articleItems = (posts?.posts || []).map((p) => ({
    id: `article:${p.id}`, group: 'articles', icon: 'book', external: true,
    title: () => p.title, subtitle: () => p.excerpt, href: p.link, keywords: p.categories || []
  }));

  const actions = [
    { id: 'action:theme-dark', icon: 'moon', title: () => t('palette.themeDark'), run: () => setTheme('dark'), keywords: ['dark', 'escuro', 'theme', 'tema'] },
    { id: 'action:theme-light', icon: 'sun', title: () => t('palette.themeLight'), run: () => setTheme('light'), keywords: ['light', 'claro', 'theme', 'tema'] },
    { id: 'action:theme-system', icon: 'monitor', title: () => t('palette.themeSystem'), run: () => setTheme('system'), keywords: ['system', 'sistema', 'theme', 'tema'] },
    { id: 'action:lang', icon: 'globe', title: () => t(lang() === 'pt' ? 'palette.langEn' : 'palette.langPt'), run: () => setLang(lang() === 'pt' ? 'en' : 'pt'), keywords: ['language', 'idioma', 'english', 'portugues'] },
    { id: 'action:terminal', icon: 'terminal', title: () => t('palette.openTerminal'), run: () => import('./terminal.js').then((m) => m.openTerminalOverlay()), keywords: ['terminal', 'cli', 'shell'] },
    { id: 'action:assistant', icon: 'bot', title: () => t('palette.openAssistant'), href: '/assistant/', keywords: ['ai', 'ia', 'chat', 'assistant'] },
    { id: 'action:copy-url', icon: 'link', title: () => t('palette.copyUrl'), run: () => copyText(location.href), keywords: ['share', 'link', 'url', 'compartilhar'] },
    { id: 'action:clear-recent', icon: 'trash', title: () => t('palette.clearRecent'), run: () => remove(RECENT_KEY), keywords: ['history', 'historico', 'clear'] }
  ].map((a) => ({ ...a, group: 'actions' }));

  return [...pages, ...toolItems, ...projectItems, ...articleItems, ...actions];
}

function recentItems() {
  const ids = get(RECENT_KEY, [], isStringArray);
  return ids.map((id) => items.find((i) => i.id === id)).filter(Boolean).map((i) => ({ ...i, group: 'recent' }));
}

function search(query) {
  if (!query.trim()) {
    const recent = recentItems();
    const pages = items.filter((i) => i.group === 'pages');
    const actions = items.filter((i) => i.group === 'actions').slice(0, 5);
    return [...recent, ...pages, ...actions];
  }
  return fuzzySearch(query, items, (i) => [i.title(), ...(i.keywords || []), i.subtitle?.()], 40);
}

function draw(query = '') {
  results = search(query);
  active = Math.min(active, Math.max(results.length - 1, 0));
  if (!results.length) {
    render(list, html`<li class="palette-empty" role="presentation">${t('palette.empty', { q: query })}</li>`);
    input.removeAttribute('aria-activedescendant');
    return;
  }
  let lastGroup = '';
  const rows = results.map((item, idx) => {
    const header = item.group !== lastGroup ? html`<li class="palette-group" role="presentation">${t(`palette.${item.group}`)}</li>` : '';
    lastGroup = item.group;
    return html`${header}<li id="palette-opt-${idx}" class="palette-item${idx === active ? ' is-active' : ''}" role="option" aria-selected="${String(idx === active)}" data-index="${idx}">
      <span class="palette-icon">${ic(item.icon)}</span>
      <span class="palette-text"><span class="palette-title">${item.title()}</span>${item.subtitle ? html`<span class="palette-sub">${item.subtitle()}</span>` : ''}</span>
      ${item.external ? ic('external') : item.run ? '' : ic('arrowRight')}
    </li>`;
  });
  render(list, rows);
  input.setAttribute('aria-activedescendant', `palette-opt-${active}`);
  list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
}

function setActive(idx) {
  active = (idx + results.length) % results.length;
  list.querySelectorAll('.palette-item').forEach((el) => {
    const on = Number(el.dataset.index) === active;
    el.classList.toggle('is-active', on);
    el.setAttribute('aria-selected', String(on));
    if (on) el.scrollIntoView({ block: 'nearest' });
  });
  input.setAttribute('aria-activedescendant', `palette-opt-${active}`);
}

function choose(item, { newTab = false } = {}) {
  if (!item) return;
  if (item.id !== 'action:clear-recent') {
    const recent = get(RECENT_KEY, [], isStringArray).filter((x) => x !== item.id);
    recent.unshift(item.id);
    set(RECENT_KEY, recent.slice(0, 6));
  }
  close();
  if (item.run) {
    item.run();
  } else if (item.href) {
    if (item.external || newTab) window.open(item.href, '_blank', 'noopener');
    else location.href = item.href;
  }
}

function create() {
  dialog = document.createElement('dialog');
  dialog.className = 'dialog palette';
  dialog.setAttribute('aria-label', t('palette.title'));
  render(dialog, html`<div class="palette-search">
      ${ic('search')}
      <input type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${t('palette.placeholder')}" aria-label="${t('palette.title')}">
      <kbd>Esc</kbd>
    </div>
    <ul id="palette-list" class="palette-list" role="listbox" aria-label="${t('palette.title')}"></ul>
    <div class="palette-footer" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd> ${t('palette.hintNavigate')}</span>
      <span><kbd>↵</kbd> ${t('palette.hintOpen')}</span>
      <span><kbd>Esc</kbd> ${t('palette.hintClose')}</span>
    </div>`);
  document.body.appendChild(dialog);
  input = dialog.querySelector('input');
  list = dialog.querySelector('ul');

  const onInput = debounce(() => {
    active = 0;
    draw(input.value);
  }, 40);
  input.addEventListener('input', onInput);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Home' && e.ctrlKey) { e.preventDefault(); setActive(0); }
    else if (e.key === 'End' && e.ctrlKey) { e.preventDefault(); setActive(results.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[active], { newTab: e.ctrlKey || e.metaKey }); }
  });
  list.addEventListener('mousemove', (e) => {
    const row = e.target instanceof Element ? e.target.closest('.palette-item') : null;
    if (row && Number(row.dataset.index) !== active) setActive(Number(row.dataset.index));
  });
  list.addEventListener('click', (e) => {
    const row = e.target instanceof Element ? e.target.closest('.palette-item') : null;
    if (row) choose(results[Number(row.dataset.index)]);
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    lastFocus?.focus?.();
  });
}

function close() {
  if (dialog?.open) dialog.close();
}

let ready;

export async function openPalette(query = '') {
  ready ||= (async () => {
    await loadCss('/css/rf/overlays.css');
    create();
    items = await buildItems();
  })();
  await ready;
  if (dialog.open) {
    close();
    return;
  }
  lastFocus = document.activeElement;
  dialog.querySelector('input').placeholder = t('palette.placeholder');
  input.value = query;
  active = 0;
  draw(query);
  dialog.showModal();
  input.focus();
}
