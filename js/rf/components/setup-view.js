import { pick, t } from '../core/i18n.js';
import { html, raw, safeUrl } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { youtubeBlock } from './youtube.js';
import { illustrationMarkup, resolveCover } from './setup-illustrations.js';

/** Accepts keywords and percentages only, so object-position stays configurable without injecting CSS. */
export function safePosition(value, fallback = 'center') {
  const raw = String(value ?? '').trim();
  if (!raw || raw.length > 40 || !/^[\d.%a-z\s-]+$/i.test(raw)) return fallback;
  return raw;
}

function paragraphs(list) {
  const items = Array.isArray(list) ? list : list ? [list] : [];
  return items.map((p) => html`<p>${pick(p)}</p>`);
}

function photos(images) {
  return (images || []).filter((img) => img?.src).map((img) => html`<button type="button" class="setup-photo" data-lightbox="${img.src}" data-alt="${pick(img.alt)}">
    <img src="${safeUrl(img.src)}" alt="${pick(img.alt)}" ${img.width && img.height ? html`width="${img.width}" height="${img.height}"` : ''} loading="lazy" decoding="async">
  </button>`);
}

function productLinks(links) {
  return (links || []).filter((link) => link?.url).map((link) => html`<a class="btn" href="${safeUrl(link.url)}" target="_blank" rel="${link.affiliate ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}">${pick(link.label) || t('setup.viewProduct')}</a>`);
}

export function publishedGear(category) {
  return (category?.equipment || []).filter((item) => item && item.published !== false);
}

export function categoryHasAffiliate(category) {
  return publishedGear(category).some((item) => (item.productLinks || []).some((link) => link?.affiliate && link.url));
}

export function setupIntro(intro) {
  return html`<div class="setup-lead">${paragraphs(intro?.description)}</div>`;
}

export function setupFeature(featured) {
  if (!featured?.video) return '';
  return html`<section class="setup-feature" aria-labelledby="setup-feature-title">
    <div>
      <h2 id="setup-feature-title">${pick(featured.title)}</h2>
      <p>${pick(featured.description)}</p>
    </div>
    ${youtubeBlock(featured.video, { caption: false })}
  </section>`;
}

const OVERLAY_STYLES = new Set(['editorial', 'soft', 'strong']);

function categoryCard(category) {
  const published = category.status === 'published' && category.slug;
  const position = safePosition(category.cardImagePosition || category.coverImagePosition, 'center');
  const kind = resolveCover(category);
  const cardSrc = category.cardImage || category.coverImage;
  const hasCover = kind === 'photo' || kind === 'collage' || kind === 'illustration' || kind === 'gradient';
  const overlay = hasCover && category.contentOverlay !== false;
  const overlayStyle = OVERLAY_STYLES.has(category.overlayStyle) ? category.overlayStyle : 'editorial';
  const iconAt = category.iconPosition === 'top-right' ? 'icon-top-right' : 'icon-top-left';
  const compact = category.compact !== false;
  const media = kind === 'photo' || kind === 'collage'
    ? html`<span class="setup-card-media" style="--setup-pos: ${position}"><img src="${safeUrl(cardSrc)}" alt="" width="640" height="360" loading="lazy" decoding="async"></span>`
    : kind === 'illustration'
      ? html`<span class="setup-card-media">${raw(illustrationMarkup(category.id))}</span>`
      : html`<span class="setup-card-media setup-cover-gradient" aria-hidden="true"></span>`;
  const copy = html`<span class="setup-card-copy">
      <h3 class="card-title">${pick(category.title)}</h3>
      ${published && pick(category.subtitle) ? html`<p class="card-text">${pick(category.subtitle)}</p>` : ''}
      ${published && pick(category.summary) ? html`<p class="setup-card-meta">${pick(category.summary)}</p>` : ''}
      ${published ? html`<span class="setup-card-more">${t('setup.view')}${ic('arrowRight')}</span>` : html`<p class="setup-soon">${t('setup.soon')}</p>`}
    </span>`;
  const body = overlay
    ? html`${media}<span class="setup-card-shade" aria-hidden="true"></span><span class="setup-card-body"><span class="card-icon">${ic(category.icon || 'monitor')}</span>${copy}</span>`
    : html`${media}<span class="setup-card-body"><span class="card-icon">${ic(category.icon || 'monitor')}</span>${copy}</span>`;
  const classes = [
    'card',
    published ? 'card-interactive' : '',
    'setup-card',
    hasCover ? 'has-cover' : '',
    overlay ? 'is-overlay' : '',
    overlay && compact ? 'is-compact' : '',
    overlay ? `overlay-${overlayStyle}` : '',
    overlay ? iconAt : '',
    kind === 'gradient' ? 'is-gradient' : '',
    kind === 'illustration' ? 'is-illustration' : '',
    published ? '' : 'is-soon',
  ].filter(Boolean).join(' ');
  return published
    ? html`<a class="${classes}" href="/setup/${category.slug}/">${body}</a>`
    : html`<article class="${classes}">${body}</article>`;
}

export function setupCategories(categories) {
  return html`<section class="setup-categories" aria-labelledby="setup-categories-title">
    <h2 id="setup-categories-title" class="setup-kicker">${t('setup.categories')}</h2>
    <div class="grid">${(categories || []).map(categoryCard)}</div>
  </section>`;
}

function gearClips(item) {
  const list = Array.isArray(item.videos) && item.videos.length ? item.videos : item.video ? [item.video] : [];
  return list.map((clip) => youtubeBlock(clip));
}

function gearArticles(items) {
  let flip = false;
  return items.map((item) => {
    const shots = photos(item.images);
    const video = gearClips(item);
    const hasMedia = shots.length || video.length;
    const flipped = hasMedia && flip;
    if (hasMedia) flip = !flip;
    const specs = (item.specifications || []).map((spec) => pick(spec)).filter(Boolean);
    const links = productLinks(item.productLinks);
    return html`<article class="setup-gear${hasMedia ? ' has-media' : ''}${flipped ? ' is-flip' : ''}" id="${item.id}">
      <div class="setup-gear-copy">
        ${pick(item.role) ? html`<p class="eyebrow">${pick(item.role)}</p>` : ''}
        <h2>${pick(item.name)}</h2>
        ${item.model ? html`<p class="setup-model">${item.brand ? `${item.brand} · ` : ''}${item.model}</p>` : ''}
        <div class="setup-prose">${paragraphs(item.description)}</div>
        ${specs.length ? html`<h3>${t('setup.specs')}</h3><ul class="setup-specs">${specs.map((spec) => html`<li>${spec}</li>`)}</ul>` : ''}
        ${links.length ? html`<div class="setup-actions">${links}</div>` : ''}
      </div>
      ${hasMedia ? html`<div class="setup-gear-media">${shots}${video}</div>` : ''}
    </article>`;
  });
}

export function equipmentList(category) {
  const items = publishedGear(category).filter((item) => !item.group);
  if (!items.length) return '';
  return html`<div class="setup-gear-list">${gearArticles(items)}</div>`;
}

export function equipmentSections(category) {
  return (category.sections || []).map((section) => {
    const id = String(section.id || '').replace(/[^a-z0-9-]/gi, '');
    const items = publishedGear(category).filter((item) => item.group === section.id);
    if (!id || !items.length) return '';
    return html`<section class="setup-group" aria-labelledby="setup-group-${id}">
      <h2 id="setup-group-${id}">${pick(section.title)}</h2>
      ${pick(section.subtitle) ? html`<p class="setup-group-lead">${pick(section.subtitle)}</p>` : ''}
      <div class="setup-gear-list">${gearArticles(items)}</div>
    </section>`;
  });
}

export function editorialNotes(category, categories) {
  return (category.notes || []).map((note) => {
    const target = (categories || []).find((item) => item.id === note.linkCategory);
    const href = target?.status === 'published' && target.slug ? `/setup/${target.slug}/` : '';
    return html`<section class="setup-note">
      <h2>${pick(note.title)}</h2>
      <div class="setup-prose">${paragraphs(note.description)}</div>
      ${href ? html`<p class="setup-note-link"><a href="${href}">${pick(target.title)}${ic('arrowRight')}</a></p>` : ''}
    </section>`;
  });
}

export function affiliateNote(show) {
  if (!show) return '';
  return html`<p class="setup-affiliate">${t('setup.affiliate')}</p>`;
}
