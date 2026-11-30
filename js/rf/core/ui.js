import { t } from './i18n.js';

let region;

function ensureRegion() {
  if (region && document.body.contains(region)) return region;
  region = document.createElement('div');
  region.className = 'toast-region';
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  document.body.appendChild(region);
  return region;
}

export function toast(message, { type = 'info', duration = 2800 } = {}) {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  ensureRegion().appendChild(el);
  setTimeout(() => el.remove(), duration);
}

export async function copyText(text, { silent = false } = {}) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    if (!silent) toast(t('common.copied'), { type: 'success' });
    return true;
  } catch {
    toast(t('common.copyFailed'), { type: 'error' });
    return false;
  }
}

/** Wires every `[data-copy-target]` button inside root to copy the target's value/text. */
export function bindCopyButtons(root = document) {
  root.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-copy-target]') : null;
    if (!btn) return;
    const target = document.getElementById(btn.getAttribute('data-copy-target'));
    if (!target) return;
    const text = 'value' in target && target.tagName !== 'BUTTON' ? target.value : target.textContent;
    if (text) copyText(text);
  });
}
