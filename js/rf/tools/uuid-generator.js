import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { generateUuids } from '../lib/uuid.js';

register({
  pt: {
    uuidTool: {
      howTo: 'Gere UUIDs v4 (aleatórios) ou v7 (ordenados por tempo) com a API criptográfica do navegador.',
      version: 'Versão',
      count: 'Quantidade (1–500)',
      generate: 'Gerar',
      output: 'UUIDs',
      empty: 'Nenhum UUID gerado ainda.',
      ok: '{n} UUID(s) gerado(s).',
      error: 'Erro: {message}'
    }
  },
  en: {
    uuidTool: {
      howTo: 'Generate v4 (random) or v7 (time-ordered) UUIDs with the browser crypto API.',
      version: 'Version',
      count: 'Count (1–500)',
      generate: 'Generate',
      output: 'UUIDs',
      empty: 'No UUIDs generated yet.',
      ok: '{n} UUID(s) generated.',
      error: 'Error: {message}'
    }
  }
});

export function mount(root) {
  let version = 4;
  let count = 5;
  let output = '';
  let status = { type: null, message: '' };

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('uuidTool.howTo')}</p></div>
      <div class="row" style="flex-wrap:wrap;gap:var(--space-4)">
        <div class="field">
          <label class="label" for="uuid-ver">${t('uuidTool.version')}</label>
          <select class="select" id="uuid-ver">
            <option value="4" ${version === 4 ? 'selected' : ''}>v4</option>
            <option value="7" ${version === 7 ? 'selected' : ''}>v7</option>
          </select>
        </div>
        <div class="field">
          <label class="label" for="uuid-count">${t('uuidTool.count')}</label>
          <input class="input" type="number" id="uuid-count" min="1" max="500" value="${count}"/>
        </div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="uuid-gen">${t('uuidTool.generate')}</button>
        <button type="button" class="btn btn-ghost" id="uuid-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="uuid-copy" ${output ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
        <button type="button" class="btn btn-sm" id="uuid-download" ${output ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="field">
        <label class="label">${t('uuidTool.output')}</label>
        <pre class="code-block wrap" id="uuid-out" aria-live="polite"></pre>
      </div>
    </div>`);
    const out = root.querySelector('#uuid-out');
    if (out) out.textContent = output || t('uuidTool.empty');
  };

  const generate = () => {
    version = Number(root.querySelector('#uuid-ver')?.value) || 4;
    count = Number(root.querySelector('#uuid-count')?.value) || 1;
    try {
      const list = generateUuids({ version, count });
      output = list.join('\n');
      status = { type: 'success', message: t('uuidTool.ok', { n: list.length }) };
    } catch (err) {
      output = '';
      status = { type: 'danger', message: t('uuidTool.error', { message: err.message }) };
    }
    draw();
  };

  draw();
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'uuid-gen') generate();
    else if (id === 'uuid-clear') {
      output = '';
      status = { type: null, message: '' };
      draw();
    } else if (id === 'uuid-copy' && output) copyText(output);
    else if (id === 'uuid-download' && output) downloadFile('uuids.txt', output);
  });
}
