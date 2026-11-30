import { html, render, escapeHtml, raw, debounce } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { validateRegex, execRegex, normalizeFlags } from '../lib/regex.js';

register({
  pt: {
    regexTool: {
      howTo: 'Teste regex com destaque de matches. A execução ocorre em um Web Worker isolado, com limite de correspondências.',
      pattern: 'Padrão',
      flags: 'Flags',
      text: 'Texto',
      test: 'Testar',
      example: 'Exemplo',
      matches: '{n} correspondência(s){extra}',
      truncated: ' (truncado)',
      empty: 'Nenhuma correspondência.',
      error: 'Erro: {message}',
      groups: 'Grupos',
      timing: '{ms} ms',
      workerFail: 'Worker indisponível — usando execução síncrona limitada.'
    }
  },
  en: {
    regexTool: {
      howTo: 'Test regex with match highlighting. Execution runs in an isolated Web Worker, with a match cap.',
      pattern: 'Pattern',
      flags: 'Flags',
      text: 'Text',
      test: 'Test',
      example: 'Example',
      matches: '{n} match(es){extra}',
      truncated: ' (truncated)',
      empty: 'No matches.',
      error: 'Error: {message}',
      groups: 'Groups',
      timing: '{ms} ms',
      workerFail: 'Worker unavailable — using limited synchronous execution.'
    }
  }
});

function highlightMatches(text, matches) {
  if (!matches?.length) return escapeHtml(text);
  const parts = [];
  let cursor = 0;
  const sorted = [...matches].sort((a, b) => a.index - b.index);
  for (const m of sorted) {
    if (m.index < cursor) continue;
    parts.push(escapeHtml(text.slice(cursor, m.index)));
    parts.push(`<mark class="regex-match">${escapeHtml(text.slice(m.index, m.index + m.length))}</mark>`);
    cursor = m.index + m.length;
  }
  parts.push(escapeHtml(text.slice(cursor)));
  return raw(parts.join(''));
}

export function mount(root) {
  let pattern = '\\b[A-Z][a-z]+\\b';
  let flags = 'g';
  let text = 'Robinson Ferreira builds Data and AI products.';
  let matches = [];
  let truncated = false;
  let ms = 0;
  let status = { type: null, message: '' };
  let worker = null;
  let reqId = 0;
  let workerWarned = false;

  const ensureWorker = () => {
    if (worker) return worker;
    try {
      worker = new Worker(new URL('../workers/regex-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = (event) => {
        const data = event.data || {};
        if (data.id !== reqId) return;
        if (!data.ok) {
          matches = [];
          status = { type: 'danger', message: t('regexTool.error', { message: data.error }) };
        } else {
          matches = data.matches || [];
          truncated = Boolean(data.truncated);
          ms = data.ms || 0;
          status = {
            type: matches.length ? 'success' : 'info',
            message: t('regexTool.matches', {
              n: matches.length,
              extra: truncated ? t('regexTool.truncated') : ''
            }) + ` · ${t('regexTool.timing', { ms })}`
          };
        }
        draw();
      };
      worker.onerror = () => {
        worker = null;
      };
      return worker;
    } catch {
      return null;
    }
  };

  const runSync = () => {
    const started = Date.now();
    const result = execRegex(pattern, text, flags);
    ms = Date.now() - started;
    if (!result.ok) {
      matches = [];
      status = { type: 'danger', message: t('regexTool.error', { message: result.error }) };
    } else {
      matches = result.matches;
      truncated = Boolean(result.truncated);
      status = {
        type: matches.length ? 'success' : 'info',
        message: t('regexTool.matches', {
          n: matches.length,
          extra: truncated ? t('regexTool.truncated') : ''
        }) + ` · ${t('regexTool.timing', { ms })}`
      };
      if (!workerWarned) {
        workerWarned = true;
        status.message += ` · ${t('regexTool.workerFail')}`;
      }
    }
    draw();
  };

  const run = () => {
    pattern = root.querySelector('#rx-pattern')?.value ?? pattern;
    flags = normalizeFlags(root.querySelector('#rx-flags')?.value ?? flags);
    text = root.querySelector('#rx-text')?.value ?? text;
    const check = validateRegex(pattern, flags);
    if (!check.ok) {
      matches = [];
      status = { type: 'danger', message: t('regexTool.error', { message: check.error }) };
      draw();
      return;
    }
    const w = ensureWorker();
    if (!w) {
      runSync();
      return;
    }
    reqId += 1;
    w.postMessage({ id: reqId, pattern, flags: check.flags, text, maxMatches: 200 });
  };

  const draw = () => {
    const groupRows = matches.slice(0, 50).map((m, i) => html`<tr>
      <td>${i + 1}</td>
      <td><code>${m.match}</code></td>
      <td>${m.index}</td>
      <td><code>${(m.groups || []).join(' · ') || '—'}</code></td>
    </tr>`);

    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('regexTool.howTo')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="row" style="flex-wrap:wrap;gap:var(--space-4)">
        <div class="field" style="flex:1;min-width:12rem">
          <label class="label" for="rx-pattern">${t('regexTool.pattern')}</label>
          <input class="input code" id="rx-pattern" value="${pattern}" spellcheck="false"/>
        </div>
        <div class="field" style="width:8rem">
          <label class="label" for="rx-flags">${t('regexTool.flags')}</label>
          <input class="input code" id="rx-flags" value="${flags}" spellcheck="false"/>
        </div>
      </div>
      <div class="field">
        <label class="label" for="rx-text">${t('regexTool.text')}</label>
        <textarea class="textarea code" id="rx-text" rows="8" spellcheck="false"></textarea>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="rx-run">${t('regexTool.test')}</button>
        <button type="button" class="btn btn-ghost" id="rx-example">${t('regexTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="rx-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="rx-copy" ${matches.length ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="field">
        <label class="label">${t('regexTool.text')}</label>
        <pre class="code-block wrap regex-preview">${matches.length ? highlightMatches(text, matches) : (text || t('regexTool.empty'))}</pre>
      </div>
      ${matches.length ? html`<div class="field">
        <label class="label">${t('regexTool.groups')}</label>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>#</th><th>Match</th><th>Index</th><th>Groups</th></tr></thead>
          <tbody>${groupRows}</tbody>
        </table></div>
      </div>` : ''}
    </div>`);

    const area = root.querySelector('#rx-text');
    if (area) area.value = text;
  };

  draw();
  run();

  const auto = debounce(() => run(), 250);
  root.addEventListener('input', (e) => {
    if (e.target.id === 'rx-pattern') {
      pattern = e.target.value;
      auto();
    } else if (e.target.id === 'rx-flags') {
      flags = e.target.value;
      auto();
    } else if (e.target.id === 'rx-text') {
      text = e.target.value;
      auto();
    }
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'rx-run') run();
    else if (id === 'rx-example') {
      pattern = '(\\w+)@(\\w+\\.\\w+)';
      flags = 'gi';
      text = 'Contact: hello@example.com and team@robferreira.dev';
      draw();
      run();
    } else if (id === 'rx-clear') {
      pattern = '';
      flags = 'g';
      text = '';
      matches = [];
      status = { type: null, message: '' };
      draw();
    } else if (id === 'rx-copy' && matches.length) {
      copyText(matches.map((m) => m.match).join('\n'));
    }
  });
}
