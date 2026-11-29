import { boot } from '../core/shell.js';
import { t, register, pick, lang } from '../core/i18n.js';
import { html, render } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { loadDataSafe } from '../core/data.js';
import { CDN } from '../core/site.js';
import homeStrings from '../i18n/home.js';

register({
  pt: {
    archPage: {
      title: 'Architecture Explorer',
      blurb: 'Diagramas Mermaid dos projetos e da arquitetura deste portfólio. A lib Mermaid carrega sob demanda.',
      portfolio: 'Portfólio RF Ecosystem',
      project: 'Projeto',
      render: 'Renderizar',
      copy: 'Copiar Mermaid',
      loading: 'Carregando Mermaid…',
      error: 'Erro: {message}'
    }
  },
  en: {
    archPage: {
      title: 'Architecture Explorer',
      blurb: 'Mermaid diagrams for projects and this portfolio\'s architecture. Mermaid loads on demand.',
      portfolio: 'RF Ecosystem portfolio',
      project: 'Project',
      render: 'Render',
      copy: 'Copy Mermaid',
      loading: 'Loading Mermaid…',
      error: 'Error: {message}'
    }
  }
});

boot(homeStrings);

const PORTFOLIO = `flowchart TB
  subgraph Client["Browser"]
    UI[Pages ES Modules]
    Labs[RF Labs Tools]
    AI[Robinson AI]
    Graph[Knowledge Graph]
  end
  subgraph Data["/data/*.json"]
    KB[knowledge-base]
    Career[career / skills]
    Projects[projects / tools]
  end
  subgraph CDN["jsDelivr on demand"]
    M[Mermaid]
    C[Cytoscape]
    T[Transformers.js]
    W[WebLLM]
  end
  subgraph GH["GitHub"]
    Pages[GitHub Pages]
    Actions[Actions update-data]
  end
  UI --> Data
  Labs --> Data
  AI --> KB
  Graph --> Data
  Labs -.-> CDN
  AI -.-> T
  AI -.-> W
  Graph -.-> C
  Actions --> Data
  Pages --> Client`;

const root = document.querySelector('#app');
let projects = [];
let selected = 'portfolio';
let code = PORTFOLIO;
let svg = '';
let status = '';
let mermaidPromise = null;

async function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import(CDN.mermaid).then((mod) => {
      const mermaid = mod.default || mod;
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral' });
      return mermaid;
    });
  }
  return mermaidPromise;
}

function projectDiagram(project) {
  const techs = (project.technologies || []).slice(0, 8).map((t, i) => `  P --> T${i}["${t}"]`).join('\n');
  return `flowchart LR
  P["${project.name}"]
  P --> Desc["${(pick(project.description, lang()) || '').slice(0, 80).replace(/"/g, "'")}…"]
${techs || '  P --> X[Stack]'}
  P --> Out["${project.demo ? 'Demo' : 'Repo'}"]`;
}

async function renderDiagram() {
  status = t('archPage.loading');
  draw();
  try {
    const mermaid = await loadMermaid();
    const id = `arch-${Date.now()}`;
    const result = await mermaid.render(id, code);
    svg = result.svg;
    status = '';
  } catch (err) {
    svg = '';
    status = t('archPage.error', { message: err.message || String(err) });
  }
  draw();
}

function draw() {
  render(root, html`<div class="arch-layout">
    <header>
      <h1>${ic('workflow')} ${t('archPage.title')}</h1>
      <p>${t('archPage.blurb')}</p>
    </header>
    <div class="arch-tabs">
      <button type="button" class="btn ${selected === 'portfolio' ? 'btn-primary' : ''}" data-arch="portfolio">${t('archPage.portfolio')}</button>
      ${projects.map((p) => html`<button type="button" class="btn ${selected === p.id ? 'btn-primary' : ''}" data-arch="${p.id}">${p.name}</button>`)}
    </div>
    <div class="arch-panel">
      <div class="row">
        <button type="button" class="btn btn-primary" id="arch-run">${t('archPage.render')}</button>
        <button type="button" class="btn btn-sm" id="arch-copy">${ic('copy')}${t('archPage.copy')}</button>
      </div>
      ${status ? html`<p class="hint" role="status">${status}</p>` : ''}
      <div class="arch-preview">${svg ? '' : '—'}</div>
      <pre class="code-block arch-code">${code}</pre>
    </div>
  </div>`);
  const preview = root.querySelector('.arch-preview');
  if (preview && svg) preview.innerHTML = svg;
}

const data = await loadDataSafe('projects', { projects: [] });
projects = (data.projects || []).filter((p) => p.architecture || p.featured);
draw();
renderDiagram();

root.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-arch]')?.dataset.arch;
  if (tab) {
    selected = tab;
    if (tab === 'portfolio') code = PORTFOLIO;
    else {
      const project = projects.find((p) => p.id === tab);
      code = project ? projectDiagram(project) : PORTFOLIO;
    }
    renderDiagram();
    return;
  }
  const id = e.target.closest('button')?.id;
  if (id === 'arch-run') renderDiagram();
  else if (id === 'arch-copy') copyText(code);
});
