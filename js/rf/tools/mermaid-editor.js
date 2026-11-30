import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { CDN } from '../core/site.js';

register({
  pt: {
    mermaidTool: {
      howTo: 'Edite diagramas Mermaid com preview. A biblioteca é carregada sob demanda do CDN (jsDelivr).',
      input: 'Código Mermaid',
      preview: 'Preview',
      render: 'Renderizar',
      example: 'Exemplo',
      exportSvg: 'Exportar SVG',
      loading: 'Carregando Mermaid…',
      empty: 'Nenhum diagrama ainda.',
      ok: 'Diagrama renderizado.',
      error: 'Erro: {message}',
      cdnNote: 'Requer rede na primeira carga; depois pode ficar em cache do navegador.'
    }
  },
  en: {
    mermaidTool: {
      howTo: 'Edit Mermaid diagrams with live preview. The library loads on demand from the CDN (jsDelivr).',
      input: 'Mermaid code',
      preview: 'Preview',
      render: 'Render',
      example: 'Example',
      exportSvg: 'Export SVG',
      loading: 'Loading Mermaid…',
      empty: 'No diagram yet.',
      ok: 'Diagram rendered.',
      error: 'Error: {message}',
      cdnNote: 'Needs network on first load; may then be cached by the browser.'
    }
  }
});

const EXAMPLE = `flowchart LR
  A[Portfolio] --> B[Labs]
  B --> C[Developer Tools]
  B --> D[AI Playground]
  A --> E[Robinson AI]`;

let mermaidPromise = null;

async function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import(CDN.mermaid).then((mod) => {
      const mermaid = mod.default || mod;
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral' });
      return mermaid;
    });
  }
  return mermaidPromise;
}

export function mount(root) {
  let draft = EXAMPLE;
  let svg = '';
  let status = { type: null, message: '' };
  let loading = false;

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('mermaidTool.howTo')}</p></div>
      <p class="hint">${ic('wifi')} ${t('mermaidTool.cdnNote')}</p>
      <div class="tool-grid">
        <div class="field">
          <label class="label" for="mm-in">${t('mermaidTool.input')}</label>
          <textarea class="textarea code" id="mm-in" rows="16" spellcheck="false"></textarea>
        </div>
        <div class="field">
          <div class="row-between">
            <label class="label">${t('mermaidTool.preview')}</label>
            <div class="row">
              <button type="button" class="btn btn-sm" id="mm-copy" ${draft ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
              <button type="button" class="btn btn-sm" id="mm-svg" ${svg ? '' : 'disabled'}>${ic('download')}${t('mermaidTool.exportSvg')}</button>
            </div>
          </div>
          <div class="mermaid-preview code-block" id="mm-out" aria-live="polite"></div>
        </div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="mm-run" ${loading ? 'disabled' : ''}>${loading ? t('mermaidTool.loading') : t('mermaidTool.render')}</button>
        <button type="button" class="btn btn-ghost" id="mm-example">${t('mermaidTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="mm-clear">${t('common.clear')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
    </div>`);

    const area = root.querySelector('#mm-in');
    if (area) area.value = draft;
    const out = root.querySelector('#mm-out');
    if (out) {
      if (svg) out.innerHTML = svg;
      else out.textContent = t('mermaidTool.empty');
    }
  };

  const run = async () => {
    draft = root.querySelector('#mm-in')?.value ?? draft;
    loading = true;
    status = { type: 'info', message: t('mermaidTool.loading') };
    draw();
    try {
      const mermaid = await loadMermaid();
      const id = `mm-${Date.now()}`;
      const result = await mermaid.render(id, draft);
      svg = result.svg;
      status = { type: 'success', message: t('mermaidTool.ok') };
    } catch (err) {
      svg = '';
      status = { type: 'danger', message: t('mermaidTool.error', { message: err.message || String(err) }) };
    } finally {
      loading = false;
      draw();
    }
  };

  draw();
  run();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'mm-in') draft = e.target.value;
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'mm-run') run();
    else if (id === 'mm-example') {
      draft = EXAMPLE;
      run();
    } else if (id === 'mm-clear') {
      draft = '';
      svg = '';
      status = { type: null, message: '' };
      draw();
    } else if (id === 'mm-copy' && draft) copyText(draft);
    else if (id === 'mm-svg' && svg) downloadFile('diagram.svg', svg, 'image/svg+xml');
  });
}
