import { initPage } from './page.js';
import { pick } from '../core/i18n.js';
import { qs } from '../core/dom.js';
import setupStrings from '../i18n/setup.js';
import { bindSetupMedia } from '../components/youtube.js';
import { affiliateNote, categoryHasAffiliate, editorialNotes, equipmentList, equipmentSections, publishedGear } from '../components/setup-view.js';

const { t, html, render, loadDataSafe, onChange } = await initPage([setupStrings]);
const id = document.body.dataset.category;
const data = await loadDataSafe('setup', { categories: [] });
const category = (data.categories || []).find((item) => item.id === id);

function paragraphs(list) {
  return (list || []).map((p) => html`<p>${pick(p)}</p>`);
}

function syncHero() {
  if (!category) return;
  const headline = pick(category.headline || category.title);
  const subtitle = pick(category.heroSubtitle || category.subtitle);
  const title = qs('#setup-title');
  const lead = qs('#setup-subtitle');
  const crumb = qs('#setup-crumb');
  const cover = qs('#setup-cover-img');
  const root = qs('#setup-cover');
  if (title) title.textContent = headline;
  if (lead) lead.textContent = subtitle;
  if (crumb) crumb.textContent = pick(category.title);
  if (root) {
    const desktop = String(category.coverImagePosition || 'center 48%');
    const mobile = String(category.coverImagePositionMobile || desktop);
    if (/^[\d.%a-z\s-]{1,40}$/i.test(desktop)) root.style.setProperty('--setup-pos', desktop);
    if (/^[\d.%a-z\s-]{1,40}$/i.test(mobile)) root.style.setProperty('--setup-pos-mobile', mobile);
    root.classList.remove('overlay-editorial', 'overlay-soft', 'overlay-strong');
    const overlay = ['editorial', 'soft', 'strong'].includes(category.heroOverlay) ? category.heroOverlay : 'editorial';
    root.classList.add(`overlay-${overlay}`);
  }
  if (cover) {
    const alt = pick(category.coverImageAlt) || headline;
    cover.alt = alt;
    root?.querySelectorAll('[data-lightbox]').forEach((button) => {
      button.dataset.alt = alt;
      if (button.classList.contains('setup-hero-shot')) button.setAttribute('aria-label', `${t('setup.enlarge')}: ${alt}`);
    });
    const expand = qs('#setup-cover .setup-expand span');
    if (expand) expand.textContent = t('setup.enlarge');
  }
  document.title = `${headline} · Robinson Ferreira`;
}

function draw() {
  if (!category || category.status !== 'published') {
    render('#app', html`<div class="empty-state"><p>${t('common.empty')}</p><a class="btn" href="/setup/">${t('nav.setup')}</a></div>`);
    return;
  }
  syncHero();
  const gear = publishedGear(category);
  render('#app', html`
    <div class="setup-prose setup-lead">${paragraphs(category.description)}</div>
    ${gear.some((item) => !item.group) ? equipmentList(category) : ''}
    ${equipmentSections(category)}
    ${editorialNotes(category, data.categories)}
    ${affiliateNote(categoryHasAffiliate(category))}
  `);
  bindSetupMedia();
}

draw();
onChange(draw);
