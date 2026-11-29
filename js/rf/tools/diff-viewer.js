import { html, render, escapeHtml, raw } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { diffLines, diffStats } from '../lib/diff.js';
import { formatJson } from '../lib/json.js';

register({
  pt: {
    diffTool: {
      howTo: 'Compare dois textos linha a linha. Para JSON, use o modo JSON para formatar antes do diff.',
      left: 'Original (A)',
      right: 'Novo (B)',
      compare: 'Comparar',
      modeText: 'Texto',
      modeJson: 'JSON',
      example: 'Exemplo',
      empty: 'Execute a comparação para ver o diff.',
      stats: '+{added} / −{removed} · {equal} iguais',
      error: 'Erro JSON: {message}',
      ok: 'Diff pronto.'
    }
  },
  en: {
    diffTool: {
      howTo: 'Compare two texts line by line. For JSON, use JSON mode to format before diffing.',
      left: 'Original (A)',
      right: 'New (B)',
      compare: 'Compare',
      modeText: 'Text',
      modeJson: 'JSON',
      example: 'Example',
      empty: 'Run compare to see the diff.',
      stats: '+{added} / −{removed} · {equal} equal',
      error: 'JSON error: {message}',
      ok: 'Diff ready.'
    }
  }
});

function renderDiff(ops) {
  const lines = [];
  for (const op of ops) {
    for (const line of op.lines) {
      const cls = op.type === 'add' ? 'diff-add' : op.type === 'remove' ? 'diff-remove' : 'diff-equal';
      const prefix = op.type === 'add' ? '+' : op.type === 'remove' ? '−' : ' ';
      lines.push(`<div class="${cls}"><span class="diff-prefix">${prefix}</span>${escapeHtml(line)}</div>`);
    }
  }
  return raw(lines.join('') || `<div class="diff-equal">${escapeHtml(t('diffTool.empty'))}</div>`);
}

export function mount(root) {
  let left = '';
  let right = '';
  let mode = 'text';
  let ops = null;
  let stats = null;
  let status = { type: null, message: '' };

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('diffTool.howTo')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="tool-grid">
        <div class="field">
          <label class="label" for="diff-a">${t('diffTool.left')}</label>
          <textarea class="textarea code" id="diff-a" rows="14" spellcheck="false"></textarea>
        </div>
        <div class="field">
          <label class="label" for="diff-b">${t('diffTool.right')}</label>
          <textarea class="textarea code" id="diff-b" rows="14" spellcheck="false"></textarea>
        </div>
      </div>
      <div class="row">
        <select class="select" id="diff-mode" style="max-width:10rem">
          <option value="text" ${mode === 'text' ? 'selected' : ''}>${t('diffTool.modeText')}</option>
          <option value="json" ${mode === 'json' ? 'selected' : ''}>${t('diffTool.modeJson')}</option>
        </select>
        <button type="button" class="btn btn-primary" id="diff-run">${t('diffTool.compare')}</button>
        <button type="button" class="btn btn-ghost" id="diff-example">${t('diffTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="diff-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="diff-copy" ${ops ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      ${stats ? html`<p class="hint">${t('diffTool.stats', stats)}</p>` : ''}
      <div class="diff-view code-block" id="diff-out" aria-live="polite">${ops ? renderDiff(ops) : t('diffTool.empty')}</div>
    </div>`);

    const a = root.querySelector('#diff-a');
    const b = root.querySelector('#diff-b');
    if (a) a.value = left;
    if (b) b.value = right;
  };

  const run = () => {
    left = root.querySelector('#diff-a')?.value ?? left;
    right = root.querySelector('#diff-b')?.value ?? right;
    mode = root.querySelector('#diff-mode')?.value || 'text';
    let aText = left;
    let bText = right;
    if (mode === 'json') {
      const aJson = formatJson(left);
      const bJson = formatJson(right);
      if (!aJson.ok) {
        status = { type: 'danger', message: t('diffTool.error', { message: aJson.error }) };
        ops = null;
        stats = null;
        draw();
        return;
      }
      if (!bJson.ok) {
        status = { type: 'danger', message: t('diffTool.error', { message: bJson.error }) };
        ops = null;
        stats = null;
        draw();
        return;
      }
      aText = aJson.text;
      bText = bJson.text;
      left = aText;
      right = bText;
    }
    ops = diffLines(aText, bText);
    stats = diffStats(ops);
    status = { type: 'success', message: t('diffTool.ok') };
    draw();
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'diff-a') left = e.target.value;
    if (e.target.id === 'diff-b') right = e.target.value;
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'diff-run') run();
    else if (id === 'diff-example') {
      left = '{\n  "name": "Robinson",\n  "role": "Engineer"\n}';
      right = '{\n  "name": "Robinson Ferreira",\n  "role": "Data & AI",\n  "years": 14\n}';
      mode = 'json';
      draw();
      run();
    } else if (id === 'diff-clear') {
      left = '';
      right = '';
      ops = null;
      stats = null;
      status = { type: null, message: '' };
      draw();
    } else if (id === 'diff-copy' && ops) {
      const text = ops.flatMap((op) => op.lines.map((line) => {
        const p = op.type === 'add' ? '+ ' : op.type === 'remove' ? '- ' : '  ';
        return p + line;
      })).join('\n');
      copyText(text);
    }
  });
}
