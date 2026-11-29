import { getRaw, setRaw } from './store.js';

export const LANGS = ['pt', 'en'];
const LOCALES = { pt: 'pt-BR', en: 'en-US' };
const LANG_KEY = 'lang';

const dicts = { pt: {}, en: {} };
const listeners = new Set();
let current = 'pt';

function merge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      target[key] = merge(target[key] && typeof target[key] === 'object' ? target[key] : {}, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

/** Registers a dictionary shaped as `{ pt: {...}, en: {...} }`. */
export function register(dict) {
  for (const lang of LANGS) {
    if (dict[lang]) merge(dicts[lang], dict[lang]);
  }
}

function lookup(lang, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dicts[lang]);
}

export function interpolate(template, params) {
  if (!params) return template;
  return String(template).replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

/** Translates `key`, falling back to the other language and finally to the key itself. */
export function t(key, params) {
  let value = lookup(current, key);
  if (value === undefined) value = lookup(current === 'pt' ? 'en' : 'pt', key);
  if (value === undefined) return key;
  return typeof value === 'string' ? interpolate(value, params) : value;
}

/** Picks the current language from a localized value (`{pt, en}`) or returns plain strings unchanged. */
export function pick(value, lang = current) {
  if (value == null) return '';
  if (typeof value !== 'object' || Array.isArray(value)) return value;
  return value[lang] ?? value.pt ?? value.en ?? '';
}

export function lang() {
  return current;
}

export function locale(l = current) {
  return LOCALES[l] || LOCALES.pt;
}

export function detect() {
  const saved = getRaw(LANG_KEY);
  if (LANGS.includes(saved)) return saved;
  const nav = (typeof navigator !== 'undefined' && (navigator.languages?.[0] || navigator.language)) || 'pt';
  return nav.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function applyDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.getAttribute('data-i18n-attr').split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
}

function applyDocumentMeta() {
  const html = document.documentElement;
  html.lang = locale();
  const titleKey = html.dataset.titleKey;
  const descKey = html.dataset.descKey;
  if (titleKey) {
    const title = t(titleKey);
    document.title = titleKey === 'meta.home.title' ? title : `${title} · Robinson Ferreira`;
  }
  if (descKey) {
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(descKey));
  }
}

export function setLang(next, { persist = true } = {}) {
  if (!LANGS.includes(next)) return;
  current = next;
  if (persist) setRaw(LANG_KEY, next);
  if (typeof document !== 'undefined') {
    applyDocumentMeta();
    applyDom();
  }
  listeners.forEach((fn) => {
    try {
      fn(next);
    } catch (err) {
      console.error(err);
    }
  });
}

export function init() {
  current = detect();
  applyDocumentMeta();
  applyDom();
}

export function formatNumber(value, options) {
  return new Intl.NumberFormat(locale(), options).format(value);
}

export function formatDate(value, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale(), options).format(date);
}

export function formatRelative(value, now = Date.now()) {
  const date = value instanceof Date ? value : new Date(value);
  const diff = (date.getTime() - now) / 1000;
  const units = [
    ['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]
  ];
  const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' });
  for (const [unit, seconds] of units) {
    if (Math.abs(diff) >= seconds) return rtf.format(Math.round(diff / seconds), unit);
  }
  return rtf.format(Math.round(diff), 'second');
}
