import { html, render, escapeHtml } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { sampleDistribution } from '../lib/sampling.js';

register({
  pt: {
    paramsTool: {
      howTo: 'Veja como temperature, top-k e top-p alteram a distribuição de probabilidade sobre logits de exemplo.',
      logits: 'Logits (vírgula)',
      labels: 'Rótulos (vírgula)',
      temperature: 'Temperature',
      topK: 'Top-K (0 = off)',
      topP: 'Top-P',
      maxTokens: 'Max tokens (demo)',
      apply: 'Atualizar',
      example: 'Exemplo',
      chart: 'Distribuição',
      note: 'Demonstração matemática local — não chama nenhum modelo.'
    }
  },
  en: {
    paramsTool: {
      howTo: 'See how temperature, top-k and top-p reshape a probability distribution over sample logits.',
      logits: 'Logits (comma-separated)',
      labels: 'Labels (comma-separated)',
      temperature: 'Temperature',
      topK: 'Top-K (0 = off)',
      topP: 'Top-P',
      maxTokens: 'Max tokens (demo)',
      apply: 'Update',
      example: 'Example',
      chart: 'Distribution',
      note: 'Local math demo — no model is called.'
    }
  }
});

export function mount(root) {
  let logitsText = '2.0, 1.2, 0.5, 0.1, -0.4';
  let labelsText = 'alpha, beta, gamma, delta, epsilon';
  let temperature = 1;
  let topK = 0;
  let topP = 1;
  let maxTokens = 3;

  const parseList = (text) => String(text).split(',').map((s) => s.trim()).filter(Boolean);

  const compute = () => {
    const logits = parseList(logitsText).map(Number);
    if (!logits.length || logits.some((n) => !Number.isFinite(n))) return { probs: [], labels: [], top: [] };
    const probs = sampleDistribution(logits, {
      temperature,
      topK: topK > 0 ? topK : null,
      topP
    });
    const labels = parseList(labelsText);
    const top = probs
      .map((p, i) => ({ p, i }))
      .sort((a, b) => b.p - a.p)
      .slice(0, Math.max(1, maxTokens))
      .map((x) => labels[x.i] || `#${x.i}`);
    return { probs, labels, top };
  };

  const chartHtml = (probs, labels) => {
    if (!probs.length) return escapeHtml(t('paramsTool.chart'));
    const max = Math.max(...probs, 0.0001);
    return probs.map((p, i) => {
      const label = escapeHtml(labels[i] || `#${i}`);
      const pct = (p * 100).toFixed(1);
      const width = Math.max(2, (p / max) * 100);
      return `<div class="prob-row"><span class="prob-label">${label}</span><span class="prob-bar" style="width:${width}%"></span><span class="prob-val">${pct}%</span></div>`;
    }).join('');
  };

  const updateChart = () => {
    const { probs, labels, top } = compute();
    const chart = root.querySelector('#mp-chart');
    const hint = root.querySelector('#mp-top');
    if (chart) chart.innerHTML = chartHtml(probs, labels);
    if (hint) hint.textContent = `Top by max tokens: ${top.join(', ')}`;
    const tempLabel = root.querySelector('label[for="mp-temp"]');
    const kLabel = root.querySelector('label[for="mp-topk"]');
    const pLabel = root.querySelector('label[for="mp-topp"]');
    const mLabel = root.querySelector('label[for="mp-max"]');
    if (tempLabel) tempLabel.textContent = `${t('paramsTool.temperature')} (${temperature})`;
    if (kLabel) kLabel.textContent = `${t('paramsTool.topK')} (${topK})`;
    if (pLabel) pLabel.textContent = `${t('paramsTool.topP')} (${topP})`;
    if (mLabel) mLabel.textContent = `${t('paramsTool.maxTokens')} (${maxTokens})`;
  };

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('paramsTool.howTo')}</p></div>
      <p class="hint">${ic('sparkles')} ${t('paramsTool.note')}</p>
      <div class="tool-grid">
        <div class="field"><label class="label" for="mp-logits">${t('paramsTool.logits')}</label><input class="input code" id="mp-logits" value="${logitsText}"/></div>
        <div class="field"><label class="label" for="mp-labels">${t('paramsTool.labels')}</label><input class="input" id="mp-labels" value="${labelsText}"/></div>
      </div>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(9rem,1fr))">
        <div class="field"><label class="label" for="mp-temp">${t('paramsTool.temperature')} (${temperature})</label><input type="range" id="mp-temp" min="0.1" max="2" step="0.1" value="${temperature}"/></div>
        <div class="field"><label class="label" for="mp-topk">${t('paramsTool.topK')} (${topK})</label><input type="range" id="mp-topk" min="0" max="5" step="1" value="${topK}"/></div>
        <div class="field"><label class="label" for="mp-topp">${t('paramsTool.topP')} (${topP})</label><input type="range" id="mp-topp" min="0.1" max="1" step="0.05" value="${topP}"/></div>
        <div class="field"><label class="label" for="mp-max">${t('paramsTool.maxTokens')} (${maxTokens})</label><input type="range" id="mp-max" min="1" max="5" step="1" value="${maxTokens}"/></div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="mp-run">${t('paramsTool.apply')}</button>
        <button type="button" class="btn btn-ghost" id="mp-example">${t('paramsTool.example')}</button>
      </div>
      <div class="field">
        <label class="label">${t('paramsTool.chart')}</label>
        <div class="prob-chart" id="mp-chart"></div>
        <p class="hint" id="mp-top"></p>
      </div>
    </div>`);
    updateChart();
  };

  const read = () => {
    logitsText = root.querySelector('#mp-logits')?.value ?? logitsText;
    labelsText = root.querySelector('#mp-labels')?.value ?? labelsText;
    temperature = Number(root.querySelector('#mp-temp')?.value) || 1;
    topK = Number(root.querySelector('#mp-topk')?.value) || 0;
    topP = Number(root.querySelector('#mp-topp')?.value) || 1;
    maxTokens = Number(root.querySelector('#mp-max')?.value) || 3;
  };

  draw();

  root.addEventListener('input', (e) => {
    if (['mp-temp', 'mp-topk', 'mp-topp', 'mp-max'].includes(e.target.id)) {
      read();
      updateChart();
    } else if (e.target.id === 'mp-logits' || e.target.id === 'mp-labels') {
      read();
      updateChart();
    }
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'mp-run') {
      read();
      updateChart();
    } else if (id === 'mp-example') {
      logitsText = '3.1, 2.4, 0.2, -1.0, -2.2';
      labelsText = 'yes, maybe, idk, no, never';
      temperature = 0.7;
      topK = 3;
      topP = 0.9;
      maxTokens = 2;
      draw();
    }
  });
}
