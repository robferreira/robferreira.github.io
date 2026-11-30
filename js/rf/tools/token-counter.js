import { html, render } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { CDN } from '../core/site.js';
import { estimateTokensHeuristic } from '../lib/tokens.js';
import { estimateLlmCost } from '../lib/llm-cost.js';
import { loadDataSafe } from '../core/data.js';

register({
  pt: {
    tokTool: {
      howTo: 'Conte tokens com tokenizadores BPE no navegador (gpt-tokenizer). Na primeira vez a lib é baixada do CDN.',
      input: 'Texto',
      encoding: 'Encoding',
      count: 'Contar',
      example: 'Exemplo',
      tokens: 'Tokens',
      chars: 'Caracteres',
      words: 'Palavras',
      heuristic: 'Estimativa heurística (offline)',
      cost: 'Custo estimado (input)',
      loading: 'Carregando tokenizador…',
      ok: 'Contagem pronta.',
      error: 'Erro: {message}',
      cdnNote: 'Requer rede na primeira carga do encoding escolhido.',
      empty: 'Cole um texto para contar.'
    }
  },
  en: {
    tokTool: {
      howTo: 'Count tokens with in-browser BPE tokenizers (gpt-tokenizer). The lib is fetched from the CDN on first use.',
      input: 'Text',
      encoding: 'Encoding',
      count: 'Count',
      example: 'Example',
      tokens: 'Tokens',
      chars: 'Characters',
      words: 'Words',
      heuristic: 'Heuristic estimate (offline)',
      cost: 'Estimated cost (input)',
      loading: 'Loading tokenizer…',
      ok: 'Count ready.',
      error: 'Error: {message}',
      cdnNote: 'Needs network on first load of the selected encoding.',
      empty: 'Paste text to count.'
    }
  }
});

const encoders = {
  o200k_base: null,
  cl100k_base: null
};

async function loadEncoder(name) {
  if (encoders[name]) return encoders[name];
  const url = name === 'cl100k_base' ? CDN.tokenizerCl100k : CDN.tokenizerO200k;
  const mod = await import(url);
  const encode = mod.encode || mod.default?.encode;
  if (typeof encode !== 'function') throw new Error('tokenizer_api_unexpected');
  encoders[name] = encode;
  return encode;
}

export async function mount(root) {
  const prices = await loadDataSafe('llm-prices', { providers: [] });
  const defaultModel = prices.providers?.[0]?.models?.[0];
  let draft = '';
  let encoding = 'o200k_base';
  let result = null;
  let status = { type: null, message: '' };
  let loading = false;
  let inputPrice = defaultModel?.inputPerMillion ?? 0.4;

  const draw = () => {
    const heuristic = estimateTokensHeuristic(draft);
    const cost = result
      ? estimateLlmCost({ inputTokens: result.tokens, outputTokens: 0, inputPerMillion: inputPrice, outputPerMillion: 0 })
      : null;

    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('tokTool.howTo')}</p></div>
      <p class="hint">${ic('wifi')} ${t('tokTool.cdnNote')}</p>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="field">
        <label class="label" for="tok-enc">${t('tokTool.encoding')}</label>
        <select class="select" id="tok-enc">
          <option value="o200k_base" ${encoding === 'o200k_base' ? 'selected' : ''}>o200k_base (GPT-4o / 4.1)</option>
          <option value="cl100k_base" ${encoding === 'cl100k_base' ? 'selected' : ''}>cl100k_base (GPT-4 / 3.5)</option>
        </select>
      </div>
      <div class="field">
        <label class="label" for="tok-in">${t('tokTool.input')}</label>
        <textarea class="textarea code" id="tok-in" rows="12" spellcheck="false"></textarea>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="tok-run" ${loading ? 'disabled' : ''}>${loading ? t('tokTool.loading') : t('tokTool.count')}</button>
        <button type="button" class="btn btn-ghost" id="tok-example">${t('tokTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="tok-clear">${t('common.clear')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="cost-grid">
        <div><span class="label">${t('tokTool.tokens')}</span><strong>${result ? result.tokens : '—'}</strong></div>
        <div><span class="label">${t('tokTool.chars')}</span><strong>${result ? result.chars : heuristic.chars}</strong></div>
        <div><span class="label">${t('tokTool.words')}</span><strong>${result ? result.words : heuristic.words}</strong></div>
        <div><span class="label">${t('tokTool.heuristic')}</span><strong>~${heuristic.tokens}</strong></div>
        <div><span class="label">${t('tokTool.cost')}</span><strong>${cost ? `$${cost.inputCostUsd.toFixed(6)}` : '—'}</strong><span class="hint">@ $${inputPrice}/1M</span></div>
      </div>
    </div>`);

    const area = root.querySelector('#tok-in');
    if (area) area.value = draft;
  };

  const run = async () => {
    draft = root.querySelector('#tok-in')?.value ?? draft;
    encoding = root.querySelector('#tok-enc')?.value || encoding;
    if (!draft.trim()) {
      result = null;
      status = { type: 'info', message: t('tokTool.empty') };
      draw();
      return;
    }
    loading = true;
    status = { type: 'info', message: t('tokTool.loading') };
    draw();
    try {
      const encode = await loadEncoder(encoding);
      const tokens = encode(draft);
      const heuristic = estimateTokensHeuristic(draft);
      result = { tokens: tokens.length, chars: heuristic.chars, words: heuristic.words };
      status = { type: 'success', message: t('tokTool.ok') };
    } catch (err) {
      const heuristic = estimateTokensHeuristic(draft);
      result = { tokens: heuristic.tokens, chars: heuristic.chars, words: heuristic.words, approx: true };
      status = { type: 'warning', message: t('tokTool.error', { message: err.message }) + ` · ${t('tokTool.heuristic')}` };
    } finally {
      loading = false;
      draw();
    }
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'tok-in') draft = e.target.value;
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'tok-run') run();
    else if (id === 'tok-example') {
      draft = 'Robinson Ferreira lidera iniciativas de Advanced Analytics e IA generativa.';
      draw();
      run();
    } else if (id === 'tok-clear') {
      draft = '';
      result = null;
      status = { type: null, message: '' };
      draw();
    }
  });
}
