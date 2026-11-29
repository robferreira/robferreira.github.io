import { html, render } from '../core/dom.js';
import { t, register, lang } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { loadDataSafe } from '../core/data.js';
import { estimateLlmCost, compareModels } from '../lib/llm-cost.js';

register({
  pt: {
    llmCost: {
      howTo: 'Estime custos de LLM por requisição, dia, mês e ano. Preços são manuais (fonte + data) — edite conforme necessário.',
      provider: 'Provedor',
      model: 'Modelo',
      inputTokens: 'Tokens de entrada',
      outputTokens: 'Tokens de saída',
      inputPrice: 'Preço input (USD / 1M)',
      outputPrice: 'Preço output (USD / 1M)',
      perDay: 'Requisições / dia',
      perMonth: 'Requisições / mês',
      fx: 'USD → BRL (manual)',
      calculate: 'Calcular',
      compare: 'Comparar modelos do provedor',
      perRequest: 'Por requisição',
      daily: 'Diário',
      monthly: 'Mensal',
      yearly: 'Anual',
      source: 'Fonte',
      checked: 'Conferido em',
      empty: 'Selecione um modelo e calcule.',
      disclaimer: 'Não é cotação em tempo real.'
    }
  },
  en: {
    llmCost: {
      howTo: 'Estimate LLM costs per request, day, month and year. Prices are manual (source + date) — edit as needed.',
      provider: 'Provider',
      model: 'Model',
      inputTokens: 'Input tokens',
      outputTokens: 'Output tokens',
      inputPrice: 'Input price (USD / 1M)',
      outputPrice: 'Output price (USD / 1M)',
      perDay: 'Requests / day',
      perMonth: 'Requests / month',
      fx: 'USD → BRL (manual)',
      calculate: 'Calculate',
      compare: 'Compare provider models',
      perRequest: 'Per request',
      daily: 'Daily',
      monthly: 'Monthly',
      yearly: 'Yearly',
      source: 'Source',
      checked: 'Checked at',
      empty: 'Pick a model and calculate.',
      disclaimer: 'Not a real-time quote.'
    }
  }
});

const money = (n, currency = 'USD') => {
  if (n == null || Number.isNaN(n)) return '—';
  return new Intl.NumberFormat(lang() === 'pt' ? 'pt-BR' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 6
  }).format(n);
};

export async function mount(root) {
  const data = await loadDataSafe('llm-prices', { providers: [], disclaimer: {} });
  let providers = data.providers || [];
  let providerId = providers[0]?.id || 'openai';
  let modelId = providers[0]?.models?.[0]?.id || '';
  let inputTokens = 1500;
  let outputTokens = 500;
  let inputPrice = 0;
  let outputPrice = 0;
  let perDay = 100;
  let perMonth = 0;
  let fx = 5.5;
  let estimate = null;
  let comparison = null;

  const currentProvider = () => providers.find((p) => p.id === providerId) || providers[0];
  const currentModel = () => currentProvider()?.models?.find((m) => m.id === modelId) || currentProvider()?.models?.[0];

  const syncPricesFromModel = () => {
    const model = currentModel();
    if (!model) return;
    modelId = model.id;
    inputPrice = model.inputPerMillion;
    outputPrice = model.outputPerMillion;
  };
  syncPricesFromModel();

  const calc = () => {
    estimate = estimateLlmCost({
      inputTokens,
      outputTokens,
      inputPerMillion: inputPrice,
      outputPerMillion: outputPrice,
      requestsPerDay: perDay,
      requestsPerMonth: perMonth,
      usdToBrl: fx
    });
    const models = (currentProvider()?.models || []).map((m) => ({
      id: m.id,
      name: m.name,
      inputPerMillion: m.id === modelId ? inputPrice : m.inputPerMillion,
      outputPerMillion: m.id === modelId ? outputPrice : m.outputPerMillion
    }));
    comparison = compareModels(models, {
      inputTokens,
      outputTokens,
      requestsPerDay: perDay,
      requestsPerMonth: perMonth,
      usdToBrl: fx
    });
    draw();
  };

  const draw = () => {
    const provider = currentProvider();
    const model = currentModel();
    const disc = data.disclaimer?.[lang()] || data.disclaimer?.en || t('llmCost.disclaimer');
    const providerOptions = providers.map((p) => html`<option value="${p.id}" ${p.id === providerId ? 'selected' : ''}>${p.name}</option>`);
    const modelOptions = (provider?.models || []).map((m) => html`<option value="${m.id}" ${m.id === modelId ? 'selected' : ''}>${m.name}</option>`);

    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('llmCost.howTo')}</p></div>
      <div class="notice notice-warning"><p>${disc}</p></div>
      <div class="tool-grid">
        <div class="field">
          <label class="label" for="llm-provider">${t('llmCost.provider')}</label>
          <select class="select" id="llm-provider">${providerOptions}</select>
        </div>
        <div class="field">
          <label class="label" for="llm-model">${t('llmCost.model')}</label>
          <select class="select" id="llm-model">${modelOptions}</select>
        </div>
      </div>
      ${model ? html`<p class="hint">${t('llmCost.source')}: ${/^https?:\/\//i.test(model.source || '')
        ? html`<a href="${model.source}" rel="noopener noreferrer" target="_blank">${model.source}</a>`
        : (model.source || '—')} · ${t('llmCost.checked')}: ${model.checkedAt}</p>` : ''}
      <div class="tool-grid">
        <div class="field"><label class="label" for="llm-in-tok">${t('llmCost.inputTokens')}</label><input class="input" type="number" id="llm-in-tok" min="0" value="${inputTokens}"/></div>
        <div class="field"><label class="label" for="llm-out-tok">${t('llmCost.outputTokens')}</label><input class="input" type="number" id="llm-out-tok" min="0" value="${outputTokens}"/></div>
        <div class="field"><label class="label" for="llm-in-price">${t('llmCost.inputPrice')}</label><input class="input" type="number" id="llm-in-price" min="0" step="0.01" value="${inputPrice}"/></div>
        <div class="field"><label class="label" for="llm-out-price">${t('llmCost.outputPrice')}</label><input class="input" type="number" id="llm-out-price" min="0" step="0.01" value="${outputPrice}"/></div>
        <div class="field"><label class="label" for="llm-day">${t('llmCost.perDay')}</label><input class="input" type="number" id="llm-day" min="0" value="${perDay}"/></div>
        <div class="field"><label class="label" for="llm-month">${t('llmCost.perMonth')}</label><input class="input" type="number" id="llm-month" min="0" value="${perMonth}"/></div>
        <div class="field"><label class="label" for="llm-fx">${t('llmCost.fx')}</label><input class="input" type="number" id="llm-fx" min="0" step="0.01" value="${fx}"/></div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="llm-run">${t('llmCost.calculate')}</button>
      </div>
      ${estimate ? html`<div class="cost-grid">
        <div><span class="label">${t('llmCost.perRequest')}</span><strong>${money(estimate.perRequestUsd)}</strong><span class="hint">${money(estimate.perRequestBrl, 'BRL')}</span></div>
        <div><span class="label">${t('llmCost.daily')}</span><strong>${money(estimate.dailyUsd)}</strong><span class="hint">${money(estimate.dailyBrl, 'BRL')}</span></div>
        <div><span class="label">${t('llmCost.monthly')}</span><strong>${money(estimate.monthlyUsd)}</strong><span class="hint">${money(estimate.monthlyBrl, 'BRL')}</span></div>
        <div><span class="label">${t('llmCost.yearly')}</span><strong>${money(estimate.yearlyUsd)}</strong><span class="hint">${money(estimate.yearlyBrl, 'BRL')}</span></div>
      </div>` : html`<p class="hint">${t('llmCost.empty')}</p>`}
      ${comparison ? html`<div class="field">
        <label class="label">${t('llmCost.compare')}</label>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>${t('llmCost.model')}</th><th>${t('llmCost.perRequest')}</th><th>${t('llmCost.monthly')}</th></tr></thead>
          <tbody>${comparison.map((row) => html`<tr>
            <td>${row.name}</td>
            <td>${money(row.perRequestUsd)}</td>
            <td>${money(row.monthlyUsd)}</td>
          </tr>`)}</tbody>
        </table></div>
      </div>` : ''}
    </div>`);
  };

  const readInputs = () => {
    providerId = root.querySelector('#llm-provider')?.value || providerId;
    modelId = root.querySelector('#llm-model')?.value || modelId;
    inputTokens = Number(root.querySelector('#llm-in-tok')?.value) || 0;
    outputTokens = Number(root.querySelector('#llm-out-tok')?.value) || 0;
    inputPrice = Number(root.querySelector('#llm-in-price')?.value) || 0;
    outputPrice = Number(root.querySelector('#llm-out-price')?.value) || 0;
    perDay = Number(root.querySelector('#llm-day')?.value) || 0;
    perMonth = Number(root.querySelector('#llm-month')?.value) || 0;
    fx = Number(root.querySelector('#llm-fx')?.value) || 0;
  };

  draw();
  calc();

  root.addEventListener('change', (e) => {
    if (e.target.id === 'llm-provider') {
      readInputs();
      providerId = e.target.value;
      modelId = currentProvider()?.models?.[0]?.id || '';
      syncPricesFromModel();
      draw();
      calc();
    } else if (e.target.id === 'llm-model') {
      readInputs();
      modelId = e.target.value;
      syncPricesFromModel();
      draw();
      calc();
    }
  });
  root.addEventListener('click', (e) => {
    if (e.target.closest('button')?.id === 'llm-run') {
      readInputs();
      calc();
    }
  });
}
