import { pick, t } from '../core/i18n.js';
import { html, safeUrl } from '../core/dom.js';
import { ic } from '../core/icons.js';

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const YT_THUMB = /^https:\/\/i\.ytimg\.com\/vi\/([A-Za-z0-9_-]{11})\/(maxresdefault|sddefault|hqdefault)\.jpg$/;

function youtubeThumb(video) {
  const fallback = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
  const match = YT_THUMB.exec(String(video.thumbnail || ''));
  if (!match || match[1] !== video.videoId) return { src: fallback, width: 480, height: 360 };
  const hi = match[2] === 'maxresdefault';
  return { src: match[0], width: hi ? 1280 : 480, height: hi ? 720 : 360 };
}

export function youtubeBlock(video, { caption = true } = {}) {
  if (!video || video.provider !== 'youtube' || !YT_ID.test(video.videoId || '')) return '';
  const ratio = video.aspectRatio === '9:16' ? '9:16' : '16:9';
  const title = pick(video.title) || 'YouTube';
  const watch = safeUrl(video.originalUrl || `https://www.youtube.com/watch?v=${video.videoId}`);
  const thumb = youtubeThumb(video);
  const text = pick(video.description);
  return html`<figure class="yt">
    <div class="yt-stage" data-ratio="${ratio}">
      <button type="button" class="yt-facade" data-yt="${video.videoId}" data-yt-title="${title}" aria-label="${t('setup.play')}: ${title}">
        <img src="${thumb.src}" alt="" width="${thumb.width}" height="${thumb.height}" loading="lazy" decoding="async">
        <span class="yt-play" aria-hidden="true">${ic('play')}</span>
      </button>
    </div>
    ${caption ? html`<figcaption>
      <p class="eyebrow">${t('setup.review')}</p>
      <strong>${title}</strong>
      ${text ? html`<p>${text}</p>` : ''}
      <a href="${watch}" target="_blank" rel="noopener noreferrer">${t('setup.watch')}${ic('external')}</a>
    </figcaption>` : html`<a class="yt-direct" href="${watch}" target="_blank" rel="noopener noreferrer">${t('setup.watch')}${ic('external')}</a>`}
  </figure>`;
}

let lastTrigger = null;

function resetZoom(img) {
  if (!img) return;
  img.style.transform = '';
  img.dataset.scale = '1';
}

function bindPinch(img) {
  const stage = img.closest('.setup-lightbox-stage');
  if (!stage || stage.dataset.pinch) return;
  stage.dataset.pinch = '1';
  let startDist = 0;
  let startScale = 1;
  const distance = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };
  stage.addEventListener('touchstart', (event) => {
    if (event.touches.length === 2) {
      startDist = distance(event.touches);
      startScale = Number(img.dataset.scale) || 1;
    }
  }, { passive: true });
  stage.addEventListener('touchmove', (event) => {
    if (event.touches.length !== 2 || !startDist) return;
    event.preventDefault();
    const scale = Math.min(3, Math.max(1, startScale * (distance(event.touches) / startDist)));
    img.dataset.scale = String(scale);
    img.style.transform = scale > 1.01 ? `scale(${scale})` : '';
  }, { passive: false });
  stage.addEventListener('touchend', () => {
    if ((Number(img.dataset.scale) || 1) < 1.05) resetZoom(img);
  });
}

function lightbox() {
  let dialog = document.getElementById('setup-lightbox');
  if (dialog) return dialog;
  dialog = document.createElement('dialog');
  dialog.id = 'setup-lightbox';
  dialog.className = 'dialog setup-lightbox';
  dialog.innerHTML = `<button type="button" class="icon-btn setup-lightbox-close" data-close-lightbox></button><div class="setup-lightbox-stage"><img alt=""></div>`;
  document.body.appendChild(dialog);
  const img = dialog.querySelector('img');
  bindPinch(img);
  dialog.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('img')) return;
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('setup-lightbox-open');
    resetZoom(img);
    lastTrigger?.focus();
  });
  dialog.addEventListener('cancel', () => {
    document.body.classList.remove('setup-lightbox-open');
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !dialog.open) return;
    event.preventDefault();
    dialog.close();
  });
  return dialog;
}

function playVideo(button) {
  const id = button.dataset.yt;
  if (!YT_ID.test(id || '')) return;
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  frame.title = button.dataset.ytTitle || 'YouTube';
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.setAttribute('allowfullscreen', '');
  button.replaceWith(frame);
}

function openLightbox(trigger) {
  const src = safeUrl(trigger.dataset.lightbox || '');
  if (!src || src === '#') return;
  const dialog = lightbox();
  const img = dialog.querySelector('img');
  const close = dialog.querySelector('[data-close-lightbox]');
  const alt = trigger.dataset.alt || trigger.querySelector('img')?.alt || '';
  resetZoom(img);
  img.src = src;
  img.alt = alt;
  close.setAttribute('aria-label', t('setup.close'));
  close.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
  lastTrigger = trigger;
  document.body.classList.add('setup-lightbox-open');
  if (!dialog.open) dialog.showModal();
  close.focus();
}

/** Click delegation for the YouTube facade and the image lightbox. Safe to call more than once. */
export function bindSetupMedia() {
  if (document.documentElement.dataset.setupMedia) return;
  document.documentElement.dataset.setupMedia = '1';
  document.addEventListener('click', (event) => {
    const play = event.target instanceof Element ? event.target.closest('.yt-facade') : null;
    if (play) {
      event.preventDefault();
      playVideo(play);
      return;
    }
    const shot = event.target instanceof Element ? event.target.closest('[data-lightbox]') : null;
    if (shot) {
      event.preventDefault();
      openLightbox(shot);
    }
  });
}
