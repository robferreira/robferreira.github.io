import { html, render } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { embedText, cosineSimilarity } from '../lib/rag.js';

register({
  pt: {
    embTool: {
      howTo: 'Visualize similaridade entre frases com embeddings locais determinísticos (sem download de modelo).',
      texts: 'Frases (uma por linha)',
      run: 'Calcular similaridade',
      matrix: 'Matriz de similaridade',
      projection: 'Projeção 2D (PCA leve)',
      ok: 'Pronto.',
      sim: 'Embeddings toy locais — não é um modelo neural.',
      empty: 'Informe ao menos duas frases.'
    }
  },
  en: {
    embTool: {
      howTo: 'Visualize similarity between sentences with local deterministic embeddings (no model download).',
      texts: 'Sentences (one per line)',
      run: 'Compute similarity',
      matrix: 'Similarity matrix',
      projection: '2D projection (light PCA)',
      ok: 'Done.',
      sim: 'Local toy embeddings — not a neural model.',
      empty: 'Enter at least two sentences.'
    }
  }
});

function pca2d(vectors) {
  if (!vectors.length) return [];
  const dim = vectors[0].length;
  const mean = new Array(dim).fill(0);
  for (const v of vectors) for (let i = 0; i < dim; i += 1) mean[i] += v[i];
  for (let i = 0; i < dim; i += 1) mean[i] /= vectors.length;
  const centered = vectors.map((v) => v.map((x, i) => x - mean[i]));
  const components = [];
  let space = centered.map((v) => v.slice());
  for (let c = 0; c < 2; c += 1) {
    let vec = Array.from({ length: dim }, () => Math.random());
    for (let iter = 0; iter < 24; iter += 1) {
      const next = new Array(dim).fill(0);
      for (const row of space) {
        const dot = row.reduce((s, x, i) => s + x * vec[i], 0);
        for (let i = 0; i < dim; i += 1) next[i] += row[i] * dot;
      }
      const norm = Math.hypot(...next) || 1;
      vec = next.map((x) => x / norm);
    }
    components.push(vec);
    space = space.map((row) => {
      const dot = row.reduce((s, x, i) => s + x * vec[i], 0);
      return row.map((x, i) => x - vec[i] * dot);
    });
  }
  return centered.map((v) => [
    v.reduce((s, x, i) => s + x * components[0][i], 0),
    v.reduce((s, x, i) => s + x * components[1][i], 0)
  ]);
}

const PLOT_W = 960;
const PLOT_H = 360;
const PAD = 48;

export function mount(root) {
  let draft = 'Advanced Analytics\nGenerative AI\nBig Data pipelines\nGuitar and music\nMuay Thai training';
  let labels = [];
  let matrix = [];
  let points = [];
  let status = { type: null, message: '' };

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('embTool.howTo')}</p></div>
      <div class="notice notice-warning"><p>${ic('sparkles')} ${t('embTool.sim')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="field">
        <label class="label" for="emb-in">${t('embTool.texts')}</label>
        <textarea class="textarea" id="emb-in" rows="8"></textarea>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="emb-run">${t('embTool.run')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      ${matrix.length ? html`<div class="field">
        <label class="label">${t('embTool.matrix')}</label>
        <div class="table-wrap"><table class="table">
          <thead><tr><th></th>${labels.map((l) => html`<th>${l.slice(0, 24)}</th>`)}</tr></thead>
          <tbody>${matrix.map((row, i) => html`<tr>
            <th>${labels[i].slice(0, 24)}</th>
            ${row.map((v) => html`<td style="background:color-mix(in srgb, var(--color-accent) ${Math.round(Math.max(0, v) * 55)}%, transparent)">${v.toFixed(2)}</td>`)}
          </tr>`)}</tbody>
        </table></div>
      </div>` : ''}
      ${points.length ? html`<div class="field emb-plot-field">
        <label class="label">${t('embTool.projection')}</label>
        <svg class="emb-plot emb-plot-wide" viewBox="0 0 ${PLOT_W} ${PLOT_H}" role="img" preserveAspectRatio="xMidYMid meet">
          ${points.map((p, i) => html`<g>
            <circle cx="${p.x}" cy="${p.y}" r="7" fill="var(--color-accent)"></circle>
            <text x="${p.x + 10}" y="${p.y + 4}" font-size="12" fill="var(--color-text-muted)">${labels[i]}</text>
          </g>`)}
        </svg>
      </div>` : ''}
    </div>`);
    const area = root.querySelector('#emb-in');
    if (area) area.value = draft;
  };

  const project = (vectors) => {
    const coords = pca2d(vectors);
    if (!coords.length) return [];
    const xs = coords.map((c) => c[0]);
    const ys = coords.map((c) => c[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const dx = maxX - minX || 1;
    const dy = maxY - minY || 1;
    const innerW = PLOT_W - PAD * 2;
    const innerH = PLOT_H - PAD * 2;
    return coords.map(([x, y]) => ({
      x: PAD + ((x - minX) / dx) * innerW,
      y: PAD + ((y - minY) / dy) * innerH
    }));
  };

  const run = () => {
    draft = root.querySelector('#emb-in')?.value ?? draft;
    labels = draft.split('\n').map((s) => s.trim()).filter(Boolean);
    if (labels.length < 2) {
      status = { type: 'danger', message: t('embTool.empty') };
      matrix = [];
      points = [];
      draw();
      return;
    }
    const vectors = labels.map((l) => embedText(l, 48));
    matrix = vectors.map((a) => vectors.map((b) => cosineSimilarity(a, b)));
    points = project(vectors);
    status = { type: 'success', message: t('embTool.ok') };
    draw();
  };

  draw();
  run();

  root.addEventListener('click', (e) => {
    if (e.target.closest('button')?.id === 'emb-run') run();
  });
}
