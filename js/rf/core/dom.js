const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
}

const RAW = Symbol('raw');

/** Marks a string as trusted HTML so `html` doesn't escape it. Only use with markup built by `html`. */
export function raw(value) {
  return { [RAW]: true, value: String(value ?? '') };
}

function serialize(value) {
  if (value == null || value === false) return '';
  if (Array.isArray(value)) return value.map(serialize).join('');
  if (typeof value === 'object' && value[RAW]) return value.value;
  return escapeHtml(value);
}

/** Tagged template that escapes every interpolation unless wrapped in `raw()` or produced by `html`. */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) {
    out += serialize(values[i]) + strings[i + 1];
  }
  return raw(out);
}

export function render(target, content) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return null;
  el.innerHTML = serialize(content);
  return el;
}

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function on(root, event, selector, handler, options) {
  const listener = (e) => {
    const match = e.target instanceof Element ? e.target.closest(selector) : null;
    if (match && root.contains(match)) handler(e, match);
  };
  root.addEventListener(event, listener, options);
  return () => root.removeEventListener(event, listener, options);
}

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/** Returns the URL if it is relative or uses an allowed protocol; otherwise '#'. */
export function safeUrl(value) {
  const url = String(value ?? '').trim();
  if (!url) return '#';
  if (/^(\/(?!\/)|\.{1,2}\/|#|\?)/.test(url)) return url;
  try {
    const parsed = new URL(url);
    return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.href : '#';
  } catch {
    return '#';
  }
}

export function isExternal(url) {
  return /^https?:\/\//i.test(url) && !url.startsWith(location.origin);
}

export function debounce(fn, wait = 150) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function downloadFile(filename, content, type = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function observeReveal(root = document) {
  const items = qsa('.reveal:not(.is-visible)', root);
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
}

const cssLoads = new Map();

/** Injects a stylesheet once and resolves when it has loaded. */
export function loadCss(href) {
  if (!cssLoads.has(href)) {
    cssLoads.set(href, new Promise((resolve) => {
      if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return resolve();
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = () => resolve();
      link.onerror = () => resolve();
      document.head.appendChild(link);
    }));
  }
  return cssLoads.get(href);
}

export function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}
