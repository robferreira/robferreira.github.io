import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { encodeUrlComponent, decodeUrlComponent, encodeUrl, decodeUrl, analyzeUrl } from '../lib/url.js';

register({
  pt: {
    urlTool: {
      howTo: 'Codifique/decodifique URLs e inspecione componentes e query parameters. Processamento local.',
      input: 'URL ou texto',
      output: 'Resultado',
      encodeComp: 'Encode component',
      decodeComp: 'Decode component',
      encodeUri: 'Encode URI',
      decodeUri: 'Decode URI',
      analyze: 'Analisar',
      example: 'Exemplo',
      empty: 'Cole uma URL para começar.',
      ok: 'Pronto.',
      error: 'Erro: {message}',
      params: 'Query parameters',
      none: 'Nenhum parâmetro.'
    }
  },
  en: {
    urlTool: {
      howTo: 'Encode/decode URLs and inspect components and query parameters. Local processing.',
      input: 'URL or text',
      output: 'Result',
      encodeComp: 'Encode component',
      decodeComp: 'Decode component',
      encodeUri: 'Encode URI',
      decodeUri: 'Decode URI',
      analyze: 'Analyze',
      example: 'Example',
      empty: 'Paste a URL to get started.',
      ok: 'Done.',
      error: 'Error: {message}',
      params: 'Query parameters',
      none: 'No parameters.'
    }
  }
});

export function mount(root) {
  let draft = '';
  let output = '';
  let analysis = null;
  let status = { type: null, message: '' };

  const draw = () => {
    const paramRows = analysis?.params?.length
      ? analysis.params.map((p) => html`<tr><td><code>${p.key}</code></td><td><code>${p.value}</code></td></tr>`)
      : null;

    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('urlTool.howTo')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="tool-grid">
        <div class="field">
          <label class="label" for="url-in">${t('urlTool.input')}</label>
          <textarea class="textarea code" id="url-in" rows="12" spellcheck="false"></textarea>
        </div>
        <div class="field">
          <div class="row-between">
            <label class="label">${t('urlTool.output')}</label>
            <div class="row">
              <button type="button" class="btn btn-sm" id="url-copy" ${output ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
              <button type="button" class="btn btn-sm" id="url-download" ${output ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
            </div>
          </div>
          <pre class="code-block wrap" id="url-out" aria-live="polite"></pre>
        </div>
      </div>
      <div class="row" style="flex-wrap:wrap">
        <button type="button" class="btn btn-primary" id="url-enc-c">${t('urlTool.encodeComp')}</button>
        <button type="button" class="btn" id="url-dec-c">${t('urlTool.decodeComp')}</button>
        <button type="button" class="btn" id="url-enc">${t('urlTool.encodeUri')}</button>
        <button type="button" class="btn" id="url-dec">${t('urlTool.decodeUri')}</button>
        <button type="button" class="btn" id="url-analyze">${t('urlTool.analyze')}</button>
        <button type="button" class="btn btn-ghost" id="url-example">${t('urlTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="url-clear">${t('common.clear')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      ${analysis ? html`<div class="field">
        <label class="label">${t('urlTool.params')}</label>
        ${paramRows
          ? html`<div class="table-wrap"><table class="table"><thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>${paramRows}</tbody></table></div>`
          : html`<p class="hint">${t('urlTool.none')}</p>`}
        <pre class="code-block wrap" style="margin-top:var(--space-3)">${JSON.stringify({
          href: analysis.href,
          protocol: analysis.protocol,
          host: analysis.host,
          pathname: analysis.pathname,
          search: analysis.search,
          hash: analysis.hash
        }, null, 2)}</pre>
      </div>` : ''}
    </div>`);

    const area = root.querySelector('#url-in');
    if (area) area.value = draft;
    const out = root.querySelector('#url-out');
    if (out) out.textContent = output || t('urlTool.empty');
  };

  const apply = (fn, { analyze = false } = {}) => {
    draft = root.querySelector('#url-in')?.value ?? draft;
    if (analyze) {
      const result = analyzeUrl(draft);
      if (!result.ok) {
        analysis = null;
        output = '';
        status = { type: 'danger', message: t('urlTool.error', { message: result.error }) };
      } else {
        analysis = result;
        output = result.href || draft;
        status = { type: 'success', message: t('urlTool.ok') };
      }
      draw();
      return;
    }
    const result = fn(draft);
    analysis = null;
    if (!result.ok) {
      output = '';
      status = { type: 'danger', message: t('urlTool.error', { message: result.error }) };
    } else {
      output = result.text;
      status = { type: 'success', message: t('urlTool.ok') };
    }
    draw();
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'url-in') draft = e.target.value;
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'url-enc-c') apply(encodeUrlComponent);
    else if (id === 'url-dec-c') apply(decodeUrlComponent);
    else if (id === 'url-enc') apply(encodeUrl);
    else if (id === 'url-dec') apply(decodeUrl);
    else if (id === 'url-analyze') apply(null, { analyze: true });
    else if (id === 'url-example') {
      draft = 'https://robferreira.github.io/labs/?q=data%20ai&lang=pt#tools';
      apply(null, { analyze: true });
    } else if (id === 'url-clear') {
      draft = '';
      output = '';
      analysis = null;
      status = { type: null, message: '' };
      draw();
    } else if (id === 'url-copy' && output) copyText(output);
    else if (id === 'url-download' && output) downloadFile('url.txt', output);
  });
}
