import * as i18n from './i18n.js';
import * as theme from './theme.js';
import coreStrings from '../i18n/core.js';
import { SITE } from './site.js';
import { isTypingTarget, observeReveal, qs } from './dom.js';

let booted = false;

function setupHeader() {
  const header = qs('.site-header');
  if (!header) return;

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const nav = qs('#site-nav');
  const toggle = qs('.nav-toggle');
  if (nav && toggle) {
    let lockedScrollY = 0;
    const setOpen = (open) => {
      const wasOpen = nav.classList.contains('is-open');
      if (open === wasOpen) return;
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', i18n.t(open ? 'nav.closeMenu' : 'nav.openMenu'));
      toggle.innerHTML = toggle.dataset[open ? 'iconClose' : 'iconOpen'] || toggle.innerHTML;
      if (open) {
        lockedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${lockedScrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.width = '100%';
      } else {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
        window.scrollTo(0, lockedScrollY);
      }
    };
    toggle.dataset.iconOpen = toggle.innerHTML;
    toggle.dataset.iconClose = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a')) setOpen(false);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 921px)').addEventListener('change', (mq) => {
      if (mq.matches) setOpen(false);
    });
  }

  const moreBtn = qs('.nav-more > button');
  const moreMenu = qs('#nav-more-menu');
  if (moreBtn && moreMenu) {
    const close = () => {
      moreBtn.setAttribute('aria-expanded', 'false');
      moreMenu.hidden = true;
    };
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = moreBtn.getAttribute('aria-expanded') !== 'true';
      moreBtn.setAttribute('aria-expanded', String(open));
      moreMenu.hidden = !open;
      if (open) moreMenu.querySelector('a')?.focus();
    });
    document.addEventListener('click', (e) => {
      if (!moreMenu.hidden && !moreMenu.contains(e.target)) close();
    });
    moreMenu.addEventListener('keydown', (e) => {
      const links = [...moreMenu.querySelectorAll('a')];
      const idx = links.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        close();
        moreBtn.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        links[(idx + 1) % links.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        links[(idx - 1 + links.length) % links.length]?.focus();
      }
    });
    moreMenu.addEventListener('focusout', (e) => {
      if (!moreMenu.contains(e.relatedTarget) && e.relatedTarget !== moreBtn) close();
    });
  }

  qs('[data-action="theme"]')?.addEventListener('click', () => theme.toggle());
  qs('[data-action="lang"]')?.addEventListener('click', () => i18n.setLang(i18n.lang() === 'pt' ? 'en' : 'pt'));
  qs('[data-action="palette"]')?.addEventListener('click', () => openPalette());
  qs('[data-action="terminal"]')?.addEventListener('click', () => toggleTerminal());
}

function updateThemeButton() {
  const btn = qs('[data-action="theme"]');
  if (!btn) return;
  const isDark = theme.current() === 'dark';
  btn.setAttribute('aria-pressed', String(!isDark));
  btn.querySelector('.icon-sun')?.toggleAttribute('hidden', !isDark);
  btn.querySelector('.icon-moon')?.toggleAttribute('hidden', isDark);
}

export function openPalette(query) {
  return import('../components/palette.js').then((m) => m.openPalette(query));
}

export function toggleTerminal() {
  return import('../components/terminal.js').then((m) => m.toggleTerminalOverlay());
}

function setupShortcuts() {
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && key === 'k') {
      e.preventDefault();
      openPalette();
      return;
    }
    if (isTypingTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Backquote') {
      e.preventDefault();
      toggleTerminal();
    } else if (key === '/' && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      openPalette();
    }
  });
}

function privacySignal() {
  return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
}

function setupAnalytics() {
  if (!SITE.gaId || privacySignal()) return;
  if (!/robinsonferreira\.com\.br$|robferreira\.github\.io$/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', SITE.gaId, { anonymize_ip: true });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${SITE.gaId}`;
  document.head.appendChild(s);
}

function headerIsStale() {
  return !!document.querySelector('.search-trigger, .header-actions .search-label');
}

async function purgeSiteCache() {
  const regs = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistrations() : [];
  await Promise.all(regs.map((reg) => reg.unregister()));
  if (!window.caches) return;
  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
}

/** Drop cached documents so every route paints the same header. */
async function dropCachedDocuments() {
  if (!window.caches) return;
  const keys = await caches.keys();
  await Promise.all(keys.map(async (key) => {
    const cache = await caches.open(key);
    const requests = await cache.keys();
    await Promise.all(requests.filter((request) => {
      const path = new URL(request.url).pathname;
      return request.destination === 'document' || path.endsWith('/') || path.endsWith('.html');
    }).map((request) => cache.delete(request)));
  }));
}

function setupServiceWorker() {
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!('serviceWorker' in navigator) || (location.protocol !== 'https:' && !local)) return;

  // Old shells cached HTML cache-first, so some routes still paint the previous header.
  if (headerIsStale()) {
    if (sessionStorage.getItem('rf-header-purge') === '1') return;
    sessionStorage.setItem('rf-header-purge', '1');
    purgeSiteCache().finally(() => location.reload());
    return;
  }
  sessionStorage.removeItem('rf-header-purge');
  dropCachedDocuments().catch(() => {});

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  });
}

function updateYear() {
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

/** Initializes theme, i18n, header behaviors and global shortcuts. Safe to call multiple times. */
export function boot(...dicts) {
  dicts.forEach((d) => d && i18n.register(d));
  if (booted) return;
  booted = true;
  theme.init();
  i18n.register(coreStrings);
  i18n.init();
  setupHeader();
  updateThemeButton();
  theme.onChange(updateThemeButton);
  setupShortcuts();
  updateYear();
  observeReveal();
  setupAnalytics();
  setupServiceWorker();
}

export { i18n, theme };
