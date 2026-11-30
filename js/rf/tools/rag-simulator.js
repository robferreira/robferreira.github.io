import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { chunkText, retrieve, buildRagPrompt } from '../lib/rag.js';

register({
  pt: {
    ragTool: {
      howTo: 'Simulação educacional de um pipeline RAG: chunking → embeddings toy → retrieval → prompt. Não usa modelo real.',
      sim: 'Isto é uma simulação com embeddings determinísticos locais (não é um modelo neural).',
      corpus: 'Corpus',
      query: 'Pergunta',
      size: 'Tamanho do chunk',
      overlap: 'Overlap',
      topK: 'Top-K',
      run: 'Simular',
      example: 'Exemplo',
      chunks: 'Chunks',
      retrieved: 'Recuperados',
      prompt: 'Prompt montado',
      empty: 'Execute a simulação.',
      ok: 'Pipeline simulado.'
    }
  },
  en: {
    ragTool: {
      howTo: 'Educational RAG pipeline simulation: chunking → toy embeddings → retrieval → prompt. No real model.',
      sim: 'This is a simulation with local deterministic embeddings (not a neural model).',
      corpus: 'Corpus',
      query: 'Query',
      size: 'Chunk size',
      overlap: 'Overlap',
      topK: 'Top-K',
      run: 'Simulate',
      example: 'Example',
      chunks: 'Chunks',
      retrieved: 'Retrieved',
      prompt: 'Built prompt',
      empty: 'Run the simulation.',
      ok: 'Pipeline simulated.'
    }
  }
});

const SAMPLE = `Robinson Ferreira atua com Advanced Analytics e Inteligência Artificial.
Sua experiência inclui Big Data desde 2016 e liderança de iniciativas de IA generativa.
O portfólio RF Ecosystem reúne labs client-side, ferramentas de desenvolvedor e experimentos de IA no navegador.`;

export function mount(root) {
  let corpus = SAMPLE;
  let query = 'O que é o RF Ecosystem?';
  let size = 120;
  let overlap = 20;
  let topK = 2;
  let chunks = [];
  let hits = [];
  let prompt = '';
  let status = { type: null, message: '' };

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('ragTool.howTo')}</p></div>
      <div class="notice notice-warning"><p>${ic('sparkles')} ${t('ragTool.sim')} · <strong>${t('common.simulated')}</strong></p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="field">
        <label class="label" for="rag-corpus">${t('ragTool.corpus')}</label>
        <textarea class="textarea" id="rag-corpus" rows="8"></textarea>
      </div>
      <div class="field">
        <label class="label" for="rag-query">${t('ragTool.query')}</label>
        <input class="input" id="rag-query"/>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:var(--space-4)">
        <div class="field"><label class="label" for="rag-size">${t('ragTool.size')}</label><input class="input" type="number" id="rag-size" min="40" max="500" value="${size}"/></div>
        <div class="field"><label class="label" for="rag-overlap">${t('ragTool.overlap')}</label><input class="input" type="number" id="rag-overlap" min="0" max="200" value="${overlap}"/></div>
        <div class="field"><label class="label" for="rag-k">${t('ragTool.topK')}</label><input class="input" type="number" id="rag-k" min="1" max="10" value="${topK}"/></div>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="rag-run">${t('ragTool.run')}</button>
        <button type="button" class="btn btn-ghost" id="rag-example">${t('ragTool.example')}</button>
        <button type="button" class="btn btn-sm" id="rag-copy" ${prompt ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
        <button type="button" class="btn btn-sm" id="rag-download" ${prompt ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="tool-grid">
        <div class="field">
          <label class="label">${t('ragTool.chunks')} (${chunks.length})</label>
          <pre class="code-block wrap">${chunks.length ? chunks.map((c) => `#${c.id} [${c.start}-${c.end}]\n${c.text}`).join('\n\n---\n\n') : t('ragTool.empty')}</pre>
        </div>
        <div class="field">
          <label class="label">${t('ragTool.retrieved')}</label>
          <pre class="code-block wrap">${hits.length ? hits.map((h) => `score=${h.score.toFixed(3)} · ${h.id}\n${h.text}`).join('\n\n') : t('ragTool.empty')}</pre>
        </div>
      </div>
      <div class="field">
        <label class="label">${t('ragTool.prompt')}</label>
        <pre class="code-block wrap">${prompt || t('ragTool.empty')}</pre>
      </div>
    </div>`);

    const c = root.querySelector('#rag-corpus');
    const q = root.querySelector('#rag-query');
    if (c) c.value = corpus;
    if (q) q.value = query;
  };

  const run = () => {
    corpus = root.querySelector('#rag-corpus')?.value ?? corpus;
    query = root.querySelector('#rag-query')?.value ?? query;
    size = Number(root.querySelector('#rag-size')?.value) || 120;
    overlap = Number(root.querySelector('#rag-overlap')?.value) || 0;
    topK = Number(root.querySelector('#rag-k')?.value) || 2;
    chunks = chunkText(corpus, { size, overlap });
    hits = retrieve(chunks, query, { topK });
    prompt = buildRagPrompt({
      system: 'Answer using only the provided context. If unsure, say you do not know.',
      query,
      contexts: hits
    });
    status = { type: 'success', message: t('ragTool.ok') };
    draw();
  };

  draw();
  run();

  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'rag-run') run();
    else if (id === 'rag-example') {
      corpus = SAMPLE;
      query = 'Qual a experiência com Big Data?';
      draw();
      run();
    } else if (id === 'rag-copy' && prompt) copyText(prompt);
    else if (id === 'rag-download' && prompt) downloadFile('rag-prompt.txt', prompt);
  });
}
