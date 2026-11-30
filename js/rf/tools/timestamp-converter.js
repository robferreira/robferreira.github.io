import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { parseTimestampInput, formatTimestamp, nowTimestamp } from '../lib/timestamp.js';

register({
  pt: {
    tsTool: {
      howTo: 'Converta Unix timestamp (s/ms), ISO 8601, UTC e horário local. Timezone opcional via IANA.',
      input: 'Entrada (unix, ISO ou data)',
      timezone: 'Timezone (IANA)',
      convert: 'Converter',
      now: 'Agora',
      assumeS: 'Assumir segundos se ambíguo',
      assumeMs: 'Assumir milissegundos se ambíguo',
      auto: 'Detectar automaticamente',
      empty: 'Informe um valor para converter.',
      ok: 'Convertido ({kind}).',
      error: 'Erro: {message}',
      output: 'Resultado'
    }
  },
  en: {
    tsTool: {
      howTo: 'Convert Unix timestamps (s/ms), ISO 8601, UTC and local time. Optional IANA timezone.',
      input: 'Input (unix, ISO or date)',
      timezone: 'Timezone (IANA)',
      convert: 'Convert',
      now: 'Now',
      assumeS: 'Assume seconds if ambiguous',
      assumeMs: 'Assume milliseconds if ambiguous',
      auto: 'Auto-detect',
      empty: 'Enter a value to convert.',
      ok: 'Converted ({kind}).',
      error: 'Error: {message}',
      output: 'Result'
    }
  }
});

export function mount(root) {
  let draft = '';
  let timezone = 'UTC';
  let assume = 'auto';
  let formatted = null;
  let status = { type: null, message: '' };

  const draw = () => {
    const body = formatted
      ? JSON.stringify(formatted, null, 2)
      : '';

    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('tsTool.howTo')}</p></div>
      <div class="tool-grid">
        <div class="field">
          <label class="label" for="ts-in">${t('tsTool.input')}</label>
          <input class="input code" id="ts-in" spellcheck="false" placeholder="1732400000"/>
        </div>
        <div class="field">
          <label class="label" for="ts-tz">${t('tsTool.timezone')}</label>
          <input class="input" id="ts-tz" value="${timezone}" placeholder="America/Sao_Paulo"/>
        </div>
      </div>
      <div class="field">
        <label class="label" for="ts-assume">${t('tsTool.auto')}</label>
        <select class="select" id="ts-assume">
          <option value="auto" ${assume === 'auto' ? 'selected' : ''}>${t('tsTool.auto')}</option>
          <option value="s" ${assume === 's' ? 'selected' : ''}>${t('tsTool.assumeS')}</option>
          <option value="ms" ${assume === 'ms' ? 'selected' : ''}>${t('tsTool.assumeMs')}</option>
        </select>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="ts-run">${t('tsTool.convert')}</button>
        <button type="button" class="btn" id="ts-now">${t('tsTool.now')}</button>
        <button type="button" class="btn btn-ghost" id="ts-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="ts-copy" ${formatted ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
        <button type="button" class="btn btn-sm" id="ts-download" ${formatted ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="field">
        <label class="label">${t('tsTool.output')}</label>
        <pre class="code-block wrap" id="ts-out" aria-live="polite"></pre>
      </div>
    </div>`);

    const area = root.querySelector('#ts-in');
    if (area) area.value = draft;
    const out = root.querySelector('#ts-out');
    if (out) out.textContent = body || t('tsTool.empty');
  };

  const run = (value) => {
    draft = value ?? root.querySelector('#ts-in')?.value ?? draft;
    timezone = root.querySelector('#ts-tz')?.value?.trim() || 'UTC';
    assume = root.querySelector('#ts-assume')?.value || 'auto';
    const assumeSeconds = assume === 'auto' ? null : assume === 's';
    const parsed = parseTimestampInput(draft, { assumeSeconds });
    if (!parsed.ok) {
      formatted = null;
      status = { type: 'danger', message: t('tsTool.error', { message: parsed.error }) };
      draw();
      return;
    }
    const result = formatTimestamp(parsed.date, timezone);
    if (!result.ok) {
      formatted = null;
      status = { type: 'danger', message: t('tsTool.error', { message: result.error }) };
    } else {
      formatted = result;
      status = { type: 'success', message: t('tsTool.ok', { kind: parsed.inputKind }) };
    }
    draw();
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'ts-in') draft = e.target.value;
    if (e.target.id === 'ts-tz') timezone = e.target.value;
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'ts-run') run();
    else if (id === 'ts-now') {
      const now = nowTimestamp();
      draft = String(now.unixSeconds);
      formatted = now;
      status = { type: 'success', message: t('tsTool.ok', { kind: 'now' }) };
      draw();
    } else if (id === 'ts-clear') {
      draft = '';
      formatted = null;
      status = { type: null, message: '' };
      draw();
    } else if (id === 'ts-copy' && formatted) copyText(JSON.stringify(formatted, null, 2));
    else if (id === 'ts-download' && formatted) downloadFile('timestamp.json', JSON.stringify(formatted, null, 2), 'application/json');
  });
}
