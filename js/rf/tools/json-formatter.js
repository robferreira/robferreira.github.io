import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { formatJson, minifyJson, highlightJson, lineColAt } from '../lib/json.js';

register({
  pt: {
    jsonTool: {
      howTo: 'Cole um JSON na área de entrada e use Formatar, Minificar ou Validar. O processamento é 100% local.',
      input: 'JSON de entrada',
      output: 'Resultado',
      format: 'Formatar',
      minify: 'Minificar',
      validate: 'Validar',
      example: 'Exemplo',
      valid: 'JSON válido.',
      empty: 'Cole um JSON para começar.',
      errorAt: 'Erro na linha {line}, coluna {column}: {message}',
      error: 'Erro: {message}'
    }
  },
  en: {
    jsonTool: {
      howTo: 'Paste JSON in the input area and use Format, Minify or Validate. Processing is 100% local.',
      input: 'Input JSON',
      output: 'Result',
      format: 'Format',
      minify: 'Minify',
      validate: 'Validate',
      example: 'Example',
      valid: 'Valid JSON.',
      empty: 'Paste JSON to get started.',
      errorAt: 'Error at line {line}, column {column}: {message}',
      error: 'Error: {message}'
    }
  }
});

const EXAMPLE = '{\n  "name": "Robinson Ferreira",\n  "focus": ["Data", "AI"],\n  "active": true,\n  "years": 14\n}\n';

export function mount(root) {
  let output = '';
  let status = { type: null, message: '' };
  let draft = '';

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('jsonTool.howTo')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="tool-grid">
        <div class="field">
          <label class="label" for="json-in">${t('jsonTool.input')}</label>
          <textarea class="textarea code" id="json-in" spellcheck="false" rows="16" placeholder='{"hello":"world"}'></textarea>
        </div>
        <div class="field">
          <div class="row-between">
            <label class="label" for="json-out">${t('jsonTool.output')}</label>
            <div class="row">
              <button type="button" class="btn btn-sm" id="json-copy" ${output ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
              <button type="button" class="btn btn-sm" id="json-download" ${output ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
            </div>
          </div>
          <pre class="code-block wrap" id="json-out" aria-live="polite"></pre>
        </div>
      </div>
      <div class="row" style="margin-top:var(--space-4)">
        <button type="button" class="btn btn-primary" id="json-format">${t('jsonTool.format')}</button>
        <button type="button" class="btn" id="json-minify">${t('jsonTool.minify')}</button>
        <button type="button" class="btn" id="json-validate">${t('jsonTool.validate')}</button>
        <button type="button" class="btn btn-ghost" id="json-example">${t('jsonTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="json-clear">${t('common.clear')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" style="margin-top:var(--space-4)" role="status">${status.message}</div>` : ''}
    </div>`);

    const area = root.querySelector('#json-in');
    if (area) area.value = draft;
    const out = root.querySelector('#json-out');
    if (out) {
      if (output) out.innerHTML = `<code>${highlightJson(output)}</code>`;
      else out.textContent = t('jsonTool.empty');
    }
  };

  const apply = (result, { keepText = false } = {}) => {
    draft = root.querySelector('#json-in')?.value ?? draft;
    if (!result.ok) {
      const pos = lineColAt(draft, result.position);
      status = {
        type: 'danger',
        message: pos
          ? t('jsonTool.errorAt', { line: pos.line, column: pos.column, message: result.error })
          : t('jsonTool.error', { message: result.error })
      };
      if (!keepText) output = '';
      draw();
      return;
    }
    output = result.text ?? JSON.stringify(result.value, null, 2);
    status = { type: 'success', message: t('jsonTool.valid') };
    if (!keepText) draft = output;
    draw();
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'json-in') draft = e.target.value;
  });

  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    draft = root.querySelector('#json-in')?.value ?? draft;
    if (id === 'json-format') apply(formatJson(draft));
    else if (id === 'json-minify') apply(minifyJson(draft));
    else if (id === 'json-validate') apply(formatJson(draft), { keepText: true });
    else if (id === 'json-example') {
      draft = EXAMPLE;
      apply(formatJson(EXAMPLE));
    } else if (id === 'json-clear') {
      draft = '';
      output = '';
      status = { type: null, message: '' };
      draw();
    } else if (id === 'json-copy' && output) copyText(output);
    else if (id === 'json-download' && output) downloadFile('formatted.json', output, 'application/json');
  });
}
