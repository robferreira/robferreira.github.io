import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { hashText, hashFile, supportedHashAlgos } from '../lib/hash.js';

register({
  pt: {
    hashTool: {
      howTo: 'Calcule hashes SHA via Web Crypto API. Texto e arquivos nunca saem do navegador.',
      input: 'Texto',
      file: 'Arquivo (opcional)',
      algo: 'Algoritmo',
      compute: 'Calcular',
      output: 'Hash (hex)',
      empty: 'Nenhum hash ainda.',
      ok: '{algo} · {bytes} bytes',
      error: 'Erro: {message}'
    }
  },
  en: {
    hashTool: {
      howTo: 'Compute SHA hashes via the Web Crypto API. Text and files never leave the browser.',
      input: 'Text',
      file: 'File (optional)',
      algo: 'Algorithm',
      compute: 'Compute',
      output: 'Hash (hex)',
      empty: 'No hash yet.',
      ok: '{algo} · {bytes} bytes',
      error: 'Error: {message}'
    }
  }
});

export function mount(root) {
  let draft = '';
  let algo = 'SHA-256';
  let output = '';
  let status = { type: null, message: '' };
  let file = null;

  const draw = () => {
    const options = supportedHashAlgos().map((a) => html`<option value="${a}" ${a === algo ? 'selected' : ''}>${a}</option>`);
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('hashTool.howTo')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="field">
        <label class="label" for="hash-algo">${t('hashTool.algo')}</label>
        <select class="select" id="hash-algo">${options}</select>
      </div>
      <div class="field">
        <label class="label" for="hash-in">${t('hashTool.input')}</label>
        <textarea class="textarea code" id="hash-in" rows="10" spellcheck="false"></textarea>
      </div>
      <div class="field">
        <label class="label" for="hash-file">${t('hashTool.file')}</label>
        <input class="input" type="file" id="hash-file"/>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="hash-run">${t('hashTool.compute')}</button>
        <button type="button" class="btn btn-ghost" id="hash-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="hash-copy" ${output ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
        <button type="button" class="btn btn-sm" id="hash-download" ${output ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="field">
        <label class="label">${t('hashTool.output')}</label>
        <pre class="code-block wrap" id="hash-out" aria-live="polite"></pre>
      </div>
    </div>`);
    const area = root.querySelector('#hash-in');
    if (area) area.value = draft;
    const out = root.querySelector('#hash-out');
    if (out) out.textContent = output || t('hashTool.empty');
  };

  const run = async () => {
    draft = root.querySelector('#hash-in')?.value ?? draft;
    algo = root.querySelector('#hash-algo')?.value || 'SHA-256';
    const result = file ? await hashFile(file, algo) : await hashText(draft, algo);
    if (!result.ok) {
      output = '';
      status = { type: 'danger', message: t('hashTool.error', { message: result.error }) };
    } else {
      output = result.hex;
      status = { type: 'success', message: t('hashTool.ok', { algo: result.algorithm, bytes: result.bytes }) };
    }
    draw();
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'hash-in') draft = e.target.value;
  });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'hash-file') file = e.target.files?.[0] || null;
    if (e.target.id === 'hash-algo') algo = e.target.value;
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'hash-run') run();
    else if (id === 'hash-clear') {
      draft = '';
      output = '';
      file = null;
      status = { type: null, message: '' };
      draw();
    } else if (id === 'hash-copy' && output) copyText(output);
    else if (id === 'hash-download' && output) downloadFile('hash.txt', output);
  });
}
