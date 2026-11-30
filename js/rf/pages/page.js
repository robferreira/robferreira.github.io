import { boot } from '../core/shell.js';
import { t, pick, onChange } from '../core/i18n.js';
import { html, render, qs } from '../core/dom.js';
import { loadDataSafe } from '../core/data.js';
import { projectCard, toolCard, articleCard, bindImageFallbacks } from '../components/cards.js';
import homeStrings from '../i18n/home.js';
import labsStrings from '../i18n/labs.js';

/** Shared bootstrap for content pages that still await their dedicated UI. */
export async function initPage(extraDicts = []) {
  boot(homeStrings, labsStrings, ...extraDicts);
  bindImageFallbacks();
  return {
    t, pick, onChange, html, render, qs, loadDataSafe, projectCard, toolCard, articleCard
  };
}

export function comingSoon(titleKey, note) {
  return html`<div class="empty-state">
    <h2>${t(titleKey)}</h2>
    <p>${note || t('common.empty')}</p>
  </div>`;
}
