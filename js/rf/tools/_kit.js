import { html } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { t } from '../core/i18n.js';

export function privacyNotice() {
  return html`<p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>`;
}

export function infoNotice(text) {
  return html`<div class="notice notice-info"><p>${text}</p></div>`;
}

export function warningNotice(text) {
  return html`<div class="notice notice-warning"><p>${text}</p></div>`;
}

export function statusNotice(status) {
  if (!status?.message) return '';
  return html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>`;
}

export function actionRow(buttons) {
  return html`<div class="row" style="margin-top:var(--space-4)">${buttons}</div>`;
}

export function copyDownloadRow({ copyId, downloadId, disabled = false }) {
  return html`<div class="row">
    <button type="button" class="btn btn-sm" id="${copyId}" ${disabled ? 'disabled' : ''}>${ic('copy')}${t('common.copy')}</button>
    ${downloadId ? html`<button type="button" class="btn btn-sm" id="${downloadId}" ${disabled ? 'disabled' : ''}>${ic('download')}${t('common.download')}</button>` : ''}
  </div>`;
}
