import { getRaw, setRaw, removeRaw } from './store.js';

const KEY = 'theme';
const listeners = new Set();
const media = window.matchMedia('(prefers-color-scheme: light)');

export function systemTheme() {
  return media.matches ? 'light' : 'dark';
}

export function storedTheme() {
  const value = getRaw(KEY);
  return value === 'light' || value === 'dark' ? value : null;
}

export function current() {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f7f9fc' : '#0a0f1e');
  listeners.forEach((fn) => fn(theme));
}

/** `mode` is 'light' | 'dark' | 'system'. */
export function setTheme(mode) {
  if (mode === 'system') {
    removeRaw(KEY);
    apply(systemTheme());
    return;
  }
  if (mode !== 'light' && mode !== 'dark') return;
  setRaw(KEY, mode);
  apply(mode);
}

export function toggle() {
  setTheme(current() === 'dark' ? 'light' : 'dark');
}

export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function init() {
  apply(storedTheme() || systemTheme());
  media.addEventListener('change', () => {
    if (!storedTheme()) apply(systemTheme());
  });
}
