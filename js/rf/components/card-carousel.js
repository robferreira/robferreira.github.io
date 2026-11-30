import { t } from '../core/i18n.js';

/** Mobile, abaixo de --bp-md (768px). */
export const CARD_CAROUSEL_QUERY = '(max-width: 767px)';

const tracks = new WeakMap();

function slides(track) {
  return [...track.children].filter((el) => el instanceof HTMLElement && !el.hidden);
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ensureDots(track) {
  let dots = track.nextElementSibling;
  if (!dots || !dots.classList.contains('card-carousel-dots')) {
    dots = document.createElement('div');
    dots.className = 'card-carousel-dots';
    dots.hidden = true;
    track.after(dots);
  }
  return dots;
}

function activeIndex(track) {
  const items = slides(track);
  const origin = track.getBoundingClientRect().left;
  let best = 0;
  let bestDist = Infinity;
  items.forEach((item, index) => {
    const dist = Math.abs(item.getBoundingClientRect().left - origin);
    if (dist < bestDist) {
      best = index;
      bestDist = dist;
    }
  });
  return best;
}

function markActive(track) {
  const dots = track.nextElementSibling;
  if (!dots || dots.hidden || !dots.classList.contains('card-carousel-dots')) return;
  const current = activeIndex(track);
  [...dots.children].forEach((dot, index) => {
    if (index === current) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

function scrollToSlide(track, index) {
  const item = slides(track)[index];
  if (!item) return;
  const delta = item.getBoundingClientRect().left - track.getBoundingClientRect().left;
  track.scrollTo({
    left: track.scrollLeft + delta,
    behavior: reducedMotion() ? 'auto' : 'smooth'
  });
}

function bind(track) {
  if (tracks.has(track)) return;
  const onScroll = () => {
    const state = tracks.get(track);
    if (!state || state.frame) return;
    state.frame = requestAnimationFrame(() => {
      state.frame = 0;
      markActive(track);
    });
  };
  track.addEventListener('scroll', onScroll, { passive: true });
  tracks.set(track, { frame: 0, onScroll });
}

function syncTrack(track) {
  bind(track);
  const mobile = window.matchMedia(CARD_CAROUSEL_QUERY).matches;
  const items = slides(track);
  const existing = track.nextElementSibling;
  if (!mobile || items.length < 2) {
    if (existing?.classList.contains('card-carousel-dots')) {
      existing.replaceChildren();
      existing.hidden = true;
    }
    return;
  }
  const dots = ensureDots(track);
  dots.hidden = false;
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', t('home.carousel.position'));
  if (dots.childElementCount !== items.length) {
    dots.replaceChildren(...items.map((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card-carousel-dot';
      button.addEventListener('click', () => scrollToSlide(track, index));
      return button;
    }));
  }
  [...dots.children].forEach((button, index) => {
    button.setAttribute('aria-label', t('home.carousel.goto', { n: index + 1 }));
  });
  markActive(track);
}

/** Ativa indicadores e o alinhamento por gesto num conjunto de cards. */
export function mountResponsiveCardCarousel(track) {
  if (!(track instanceof HTMLElement)) return;
  syncTrack(track);
}

let listening = false;

/** Percorre os carrosséis já marcados na Home e os mantém sincronizados. */
export function mountResponsiveCardCarousels(root = document) {
  root.querySelectorAll('[data-card-carousel]').forEach((track) => {
    if (track instanceof HTMLElement) syncTrack(track);
  });
  if (listening) return;
  listening = true;
  const query = window.matchMedia(CARD_CAROUSEL_QUERY);
  query.addEventListener('change', () => mountResponsiveCardCarousels(document));
}
