import { html, raw, safeUrl } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { t, pick, formatDate } from '../core/i18n.js';

const PROJECT_ICONS = { ai: 'bot', data: 'database', homelab: 'home', web: 'globe' };
const STATUS_BADGE = { active: 'badge-success', archived: '', stable: 'badge-success', beta: 'badge-info', experimental: 'badge-warning', planned: '' };

export function statusBadge(status) {
  return html`<span class="badge ${STATUS_BADGE[status] ?? ''}">${t(`status.${status}`)}</span>`;
}

export function projectCard(project, { categories = [] } = {}) {
  const category = categories.find((c) => c.id === project.category);
  return html`<article class="card card-interactive project-card">
    <span class="card-icon">${ic(PROJECT_ICONS[project.category] || 'folder')}</span>
    <div class="project-meta">
      ${statusBadge(project.status)}
      ${category ? html`<span class="chip">${pick(category.label)}</span>` : ''}
    </div>
    <h3 class="card-title"><a href="/projects/${project.slug}/">${project.name}</a></h3>
    <p class="card-text">${pick(project.description)}</p>
    <ul class="chip-list" aria-label="Tech">${project.technologies.slice(0, 5).map((tech) => html`<li class="chip">${tech}</li>`)}</ul>
    <div class="card-footer">
      ${project.repository ? html`<a class="btn btn-sm btn-ghost" href="${safeUrl(project.repository)}" target="_blank" rel="noopener noreferrer">${ic('github')}<span>${t('common.repository')}</span></a>` : ''}
      ${project.demo ? html`<a class="btn btn-sm btn-ghost" href="${safeUrl(project.demo)}" target="_blank" rel="noopener noreferrer">${ic('external')}<span>${t('common.demo')}</span></a>` : ''}
      ${project.docs ? html`<a class="btn btn-sm btn-ghost" href="${safeUrl(project.docs)}" target="_blank" rel="noopener noreferrer">${ic('book')}<span>${t('common.docs')}</span></a>` : ''}
    </div>
  </article>`;
}

export function normalizeImage(src) {
  if (!src) return '/images/blog-placeholder.svg';
  if (/^https:\/\//.test(src)) return safeUrl(src);
  return src.startsWith('/') ? src : `/${src}`;
}

export function articleCard(post, { minReadKey = 'home.articles.minRead' } = {}) {
  const read = post.readingTime ? t(minReadKey, { min: post.readingTime }) : '';
  return html`<article class="card card-interactive article-card">
    <img src="${normalizeImage(post.image)}" alt="" width="640" height="360" loading="lazy" decoding="async" data-fallback="/images/blog-placeholder.svg">
    <div class="article-body">
      <div class="article-meta">
        <time datetime="${post.publishedAt}">${formatDate(post.publishedAt, { day: '2-digit', month: 'long', year: 'numeric' })}</time>
        ${read ? html`<span aria-hidden="true">·</span><span>${read}</span>` : ''}
      </div>
      <h3 class="card-title"><a href="${safeUrl(post.link)}" target="_blank" rel="noopener noreferrer">${post.title}</a></h3>
      <p class="card-text">${post.excerpt}</p>
      ${post.categories?.length ? html`<ul class="chip-list">${post.categories.slice(0, 4).map((c) => html`<li class="chip">${c}</li>`)}</ul>` : ''}
    </div>
  </article>`;
}

/** Replaces broken images that declare `data-fallback` (avoids inline onerror, which CSP blocks). */
export function bindImageFallbacks(root = document) {
  root.addEventListener('error', (e) => {
    const img = e.target;
    if (img instanceof HTMLImageElement && img.dataset.fallback && img.src !== new URL(img.dataset.fallback, location.href).href) {
      img.src = img.dataset.fallback;
    }
  }, true);
}

export function offlineBadge(mode) {
  const iconName = mode === 'none' ? 'globe' : mode === 'full' ? 'offline' : 'download';
  return html`<span class="chip" title="${t(`offline.${mode}`)}">${ic(iconName)}<span>${t(`offline.${mode}`)}</span></span>`;
}

export function toolCard(tool, { favorite = false, showFavorite = true } = {}) {
  return html`<article class="card card-interactive tool-card" data-tool-id="${tool.id}">
    <div class="row-between tool-card-top">
      <span class="card-icon">${ic(tool.icon)}</span>
      ${showFavorite ? html`<button type="button" class="icon-btn fav-btn" data-fav="${tool.id}" aria-pressed="${String(favorite)}" aria-label="${t('labs.favorite', { name: pick(tool.title) })}">${ic(favorite ? 'starFilled' : 'star')}</button>` : ''}
    </div>
    <h3 class="card-title"><a href="${tool.path}">${pick(tool.title)}</a></h3>
    <p class="card-text">${pick(tool.description)}</p>
    <div class="card-footer">
      ${statusBadge(tool.status)}
      ${offlineBadge(tool.offline)}
      ${tool.privacy ? html`<span class="chip" title="${t('common.privacyLocal')}">${ic('shield')}<span>${t('labs.local')}</span></span>` : ''}
    </div>
  </article>`;
}

export { raw };
