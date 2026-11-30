import { boot } from '../core/shell.js';
import { t, register, lang } from '../core/i18n.js';
import { html, render, raw } from '../core/dom.js';
import { ic } from '../core/icons.js';
import homeStrings from '../i18n/home.js';
import {
  loadKnowledge,
  lexicalSearch,
  toySemanticSearch,
  formatAnswerFromHits,
  buildGroundedPrompt
} from '../ai/knowledge.js';
import { semanticSearch, clearEmbeddingCache } from '../ai/embeddings.js';
import { hasWebGPU, loadWebLlm, generateGroundedAnswer, WEBLLM_MODEL } from '../ai/webllm.js';
import { renderMarkdown } from '../lib/markdown.js';

register({
  pt: {
    assistant: {
      title: 'Robinson AI',
      blurb: 'Assistente sobre minha trajetória pública. Nível 1 (busca textual) sempre disponível. Semântica e geração local exigem consentimento e download.',
      placeholder: 'Pergunte sobre carreira, projetos, labs…',
      ask: 'Perguntar',
      clear: 'Limpar conversa',
      modeLexical: 'Busca textual (BM25)',
      modeSemantic: 'Semântica (Transformers.js)',
      modeGen: 'Geração local (WebLLM)',
      consentSemantic: 'Autorizo baixar o modelo de embeddings (~120 MB) e cachear vetores neste navegador.',
      consentGen: 'Autorizo baixar o modelo WebLLM e usá-lo só com o contexto recuperado.',
      webgpu: 'WebGPU disponível',
      noWebgpu: 'WebGPU indisponível — geração local desativada.',
      sources: 'Fontes',
      thinking: 'Buscando…',
      indexing: 'Indexando embeddings {done}/{total}…',
      loadingModel: 'Carregando modelo… {pct}',
      unknown: 'Não sei com base na base pública.',
      empty: 'Faça uma pergunta para começar.',
      clearCache: 'Limpar cache de embeddings',
      tip: 'Respostas usam apenas dados públicos do site. Nada do que você digita é enviado a um servidor meu.'
    }
  },
  en: {
    assistant: {
      title: 'Robinson AI',
      blurb: 'Assistant about my public career. Level 1 (textual search) is always available. Semantic and local generation require consent and downloads.',
      placeholder: 'Ask about career, projects, labs…',
      ask: 'Ask',
      clear: 'Clear chat',
      modeLexical: 'Textual search (BM25)',
      modeSemantic: 'Semantic (Transformers.js)',
      modeGen: 'Local generation (WebLLM)',
      consentSemantic: 'I allow downloading the embedding model (~120 MB) and caching vectors in this browser.',
      consentGen: 'I allow downloading the WebLLM model and using it only with retrieved context.',
      webgpu: 'WebGPU available',
      noWebgpu: 'WebGPU unavailable — local generation disabled.',
      sources: 'Sources',
      thinking: 'Searching…',
      indexing: 'Indexing embeddings {done}/{total}…',
      loadingModel: 'Loading model… {pct}',
      unknown: 'I do not know based on the public knowledge base.',
      empty: 'Ask a question to get started.',
      clearCache: 'Clear embedding cache',
      tip: 'Answers use only public site data. Nothing you type is sent to my servers.'
    }
  }
});

boot(homeStrings);

const state = {
  kb: null,
  messages: [],
  mode: 'lexical',
  consentSemantic: false,
  consentGen: false,
  busy: false,
  status: ''
};

const root = document.querySelector('#app');

function draw() {
  const locale = lang() === 'en' ? 'en' : 'pt';
  render(root, html`<div class="assistant-layout">
    <header class="assistant-header">
      <h1>${ic('bot')} ${t('assistant.title')}</h1>
      <p>${t('assistant.blurb')}</p>
      <p class="hint">${ic('shield')} ${t('assistant.tip')}</p>
    </header>
    <aside class="assistant-controls">
      <fieldset>
        <legend>Mode</legend>
        <label class="row"><input type="radio" name="mode" value="lexical" ${state.mode === 'lexical' ? 'checked' : ''}/> ${t('assistant.modeLexical')}</label>
        <label class="row"><input type="radio" name="mode" value="semantic" ${state.mode === 'semantic' ? 'checked' : ''}/> ${t('assistant.modeSemantic')}</label>
        <label class="row"><input type="radio" name="mode" value="generative" ${state.mode === 'generative' ? 'checked' : ''} ${hasWebGPU() ? '' : 'disabled'}/> ${t('assistant.modeGen')}</label>
      </fieldset>
      <label class="row"><input type="checkbox" id="as-sem" ${state.consentSemantic ? 'checked' : ''}/> ${t('assistant.consentSemantic')}</label>
      <label class="row"><input type="checkbox" id="as-gen" ${state.consentGen ? 'checked' : ''} ${hasWebGPU() ? '' : 'disabled'}/> ${t('assistant.consentGen')}</label>
      <p class="hint">${hasWebGPU() ? t('assistant.webgpu') : t('assistant.noWebgpu')} · ${WEBLLM_MODEL}</p>
      <button type="button" class="btn btn-sm" id="as-cache">${t('assistant.clearCache')}</button>
    </aside>
    <section class="assistant-chat" aria-live="polite">
      ${state.messages.length ? state.messages.map((m) => html`<article class="chat-bubble chat-${m.role}">
        <div class="chat-body">${raw(renderMarkdown(m.text))}</div>
        ${m.sources?.length ? html`<footer class="chat-sources"><strong>${t('assistant.sources')}</strong>
          <ul>${m.sources.map((s) => html`<li><a href="${s.url || '#'}">${s.titleText || s.id}</a> <span class="hint">(${s.mode || 'lexical'} · ${Number(s.score || 0).toFixed(2)})</span></li>`)}</ul>
        </footer>` : ''}
      </article>`) : html`<p class="hint">${t('assistant.empty')}</p>`}
      ${state.status ? html`<p class="hint" role="status">${state.status}</p>` : ''}
    </section>
    <form class="assistant-form" id="as-form">
      <label class="sr-only" for="as-q">${t('assistant.placeholder')}</label>
      <textarea class="textarea" id="as-q" rows="3" placeholder="${t('assistant.placeholder')}" ${state.busy ? 'disabled' : ''}></textarea>
      <div class="row">
        <button type="submit" class="btn btn-primary" ${state.busy ? 'disabled' : ''}>${t('assistant.ask')}</button>
        <button type="button" class="btn btn-ghost" id="as-clear">${t('assistant.clear')}</button>
      </div>
    </form>
  </div>`);
}

async function answer(query) {
  const locale = lang() === 'en' ? 'en' : 'pt';
  state.busy = true;
  state.status = t('assistant.thinking');
  state.messages.push({ role: 'user', text: query });
  draw();

  try {
    if (!state.kb) state.kb = await loadKnowledge();
    let hits = [];

    if (state.mode === 'semantic') {
      if (!state.consentSemantic) {
        hits = toySemanticSearch(state.kb, query);
      } else {
        hits = await semanticSearch(state.kb, query, {
          onProgress: ({ done, total }) => {
            state.status = t('assistant.indexing', { done, total });
            draw();
          }
        });
      }
    } else {
      hits = lexicalSearch(state.kb, query);
      if (hits.length < 2) {
        const toy = toySemanticSearch(state.kb, query, 4);
        const seen = new Set(hits.map((h) => h.id));
        for (const h of toy) if (!seen.has(h.id)) hits.push(h);
        hits = hits.slice(0, 6);
      }
    }

    let text = formatAnswerFromHits(query, hits, locale);

    if (state.mode === 'generative' && state.consentGen && hasWebGPU() && hits.length) {
      const prompt = buildGroundedPrompt(query, hits, locale);
      const engine = await loadWebLlm({
        onProgress: (report) => {
          const pct = report?.progress != null ? `${Math.round(report.progress * 100)}%` : (report?.text || '');
          state.status = t('assistant.loadingModel', { pct });
          draw();
        }
      });
      const generated = await generateGroundedAnswer(engine, prompt);
      if (generated) text = generated;
    }

    if (!hits.length) text = t('assistant.unknown');

    state.messages.push({
      role: 'assistant',
      text,
      sources: hits.slice(0, 6)
    });
    state.status = '';
  } catch (err) {
    state.messages.push({
      role: 'assistant',
      text: locale === 'en'
        ? `Something went wrong: ${err.message}. Falling back to textual search.`
        : `Algo falhou: ${err.message}. Voltando para a busca textual.`
    });
    state.status = '';
  } finally {
    state.busy = false;
    draw();
  }
}

state.kb = await loadKnowledge();
draw();

root.addEventListener('change', (e) => {
  if (e.target.name === 'mode') state.mode = e.target.value;
  if (e.target.id === 'as-sem') state.consentSemantic = e.target.checked;
  if (e.target.id === 'as-gen') state.consentGen = e.target.checked;
});

root.addEventListener('submit', (e) => {
  if (e.target.id !== 'as-form') return;
  e.preventDefault();
  const q = root.querySelector('#as-q')?.value?.trim();
  if (!q || state.busy) return;
  root.querySelector('#as-q').value = '';
  answer(q);
});

root.addEventListener('click', async (e) => {
  const id = e.target.closest('button')?.id;
  if (id === 'as-clear') {
    state.messages = [];
    state.status = '';
    draw();
  } else if (id === 'as-cache') {
    await clearEmbeddingCache();
    state.status = 'OK';
    draw();
  }
});
