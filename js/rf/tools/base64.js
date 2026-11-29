import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { encodeBase64, decodeBase64 } from '../lib/base64.js';

register({
  pt: {
    b64Tool: {
      howTo: 'Codifique ou decodifique Base64 / Base64URL com suporte UTF-8. Tudo roda localmente.',
      input: 'Entrada',
      output: 'Saída',
      encode: 'Codificar',
      decode: 'Decodificar',
      urlSafe: 'Base64URL (URL-safe)',
      example: 'Exemplo',
      empty: 'Digite um texto para começar.',
      ok: 'Pronto.',
      error: 'Erro: {message}'
    }
  },
  en: {
    b64Tool: {
      howTo: 'Encode or decode Base64 / Base64URL with UTF-8 support. Everything runs locally.',
      input: 'Input',
      output: 'Output',
      encode: 'Encode',
      decode: 'Decode',
      urlSafe: 'Base64URL (URL-safe)',
      example: 'Example',
      empty: 'Type text to get started.',
      ok: 'Done.',
      error: 'Error: {message}'
    }
  }
});

export function mount(root) {
  let draft = '';
  let output = '';
  let urlSafe = false;
  let status = { type: null, message: '' };

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('b64Tool.howTo')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="tool-grid">
        <div class="field">
          <label class="label" for="b64-in">${t('b64Tool.input')}</label>
          <textarea class="textarea code" id="b64-in" rows="14" spellcheck="false"></textarea>
        </div>
        <div class="field">
          <div class="row-between">
            <label class="label" for="b64-out">${t('b64Tool.output')}</label>
            <div class="row">
              <button type="button" class="btn btn-sm" id="b64-copy" ${output ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
              <button type="button" class="btn btn-sm" id="b64-download" ${output ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
            </div>
          </div>
          <pre class="code-block wrap" id="b64-out" aria-live="polite"></pre>
        </div>
      </div>
      <label class="row" style="gap:var(--space-2);align-items:center">
        <input type="checkbox" id="b64-url" ${urlSafe ? 'checked' : ''}/>
        <span>${t('b64Tool.urlSafe')}</span>
      </label>
      <div class="row">
        <button type="button" class="btn btn-primary" id="b64-encode">${t('b64Tool.encode')}</button>
        <button type="button" class="btn" id="b64-decode">${t('b64Tool.decode')}</button>
        <button type="button" class="btn btn-ghost" id="b64-example">${t('b64Tool.example')}</button>
        <button type="button" class="btn btn-ghost" id="b64-clear">${t('common.clear')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
    </div>`);

    const area = root.querySelector('#b64-in');
    if (area) area.value = draft;
    const out = root.querySelector('#b64-out');
    if (out) out.textContent = output || t('b64Tool.empty');
  };

  const apply = (fn) => {
    draft = root.querySelector('#b64-in')?.value ?? draft;
    urlSafe = Boolean(root.querySelector('#b64-url')?.checked);
    const result = fn(draft, { urlSafe });
    if (!result.ok) {
      output = '';
      status = { type: 'danger', message: t('b64Tool.error', { message: result.error }) };
    } else {
      output = result.text;
      status = { type: 'success', message: t('b64Tool.ok') };
    }
    draw();
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'b64-in') draft = e.target.value;
  });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'b64-url') urlSafe = e.target.checked;
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'b64-encode') apply(encodeBase64);
    else if (id === 'b64-decode') apply(decodeBase64);
    else if (id === 'b64-example') {
      draft = 'Robinson Ferreira — Data & AI';
      apply(encodeBase64);
    } else if (id === 'b64-clear') {
      draft = '';
      output = '';
      status = { type: null, message: '' };
      draw();
    } else if (id === 'b64-copy' && output) copyText(output);
    else if (id === 'b64-download' && output) downloadFile('base64.txt', output);
  });
}
