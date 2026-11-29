import { boot } from '../core/shell.js';
import { t, register, pick, lang } from '../core/i18n.js';
import { html, render } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { loadMany } from '../core/data.js';
import { CDN } from '../core/site.js';
import homeStrings from '../i18n/home.js';

register({
  pt: {
    graphPage: {
      title: 'Knowledge Graph',
      blurb: 'Grafo relacionando tecnologias, competências, projetos e experiências públicas.',
      filter: 'Filtrar nós',
      loading: 'Carregando Cytoscape…',
      empty: 'Nenhum nó selecionado.',
      error: 'Erro: {message}',
      legendSkill: 'Competência',
      legendProject: 'Projeto',
      legendCareer: 'Experiência',
      legendTech: 'Tecnologia'
    }
  },
  en: {
    graphPage: {
      title: 'Knowledge Graph',
      blurb: 'Graph relating technologies, skills, projects and public experiences.',
      filter: 'Filter nodes',
      loading: 'Loading Cytoscape…',
      empty: 'No node selected.',
      error: 'Error: {message}',
      legendSkill: 'Skill',
      legendProject: 'Project',
      legendCareer: 'Experience',
      legendTech: 'Technology'
    }
  }
});

boot(homeStrings);

const COLORS = {
  skill: '#3b82f6',
  project: '#10b981',
  career: '#f59e0b',
  tech: '#8b5cf6'
};

const root = document.querySelector('#app');
let cy = null;
let status = t('graphPage.loading');

function buildElements(skills, projects, career) {
  const nodes = [];
  const edges = [];
  const seen = new Set();

  const addNode = (id, label, type) => {
    if (seen.has(id)) return;
    seen.add(id);
    nodes.push({ data: { id, label, type } });
  };

  (career.jobs || []).forEach((job) => {
    addNode(`career:${job.id}`, job.company, 'career');
  });

  (projects.projects || []).forEach((project) => {
    addNode(`project:${project.id}`, project.name, 'project');
    (project.technologies || []).forEach((tech) => {
      const tid = `tech:${String(tech).toLowerCase()}`;
      addNode(tid, tech, 'tech');
      edges.push({ data: { id: `e-${project.id}-${tech}`, source: `project:${project.id}`, target: tid } });
    });
  });

  (skills.skills || []).forEach((skill) => {
    const sid = `skill:${skill.id}`;
    addNode(sid, pick(skill.name, lang()) || skill.id, 'skill');
    (skill.evidence || []).forEach((ev, i) => {
      if (ev.type === 'article') return;
      const target = `${ev.type}:${ev.id}`;
      if (!seen.has(target) && ev.type === 'career') addNode(target, ev.id, 'career');
      if (!seen.has(target) && ev.type === 'project') addNode(target, ev.id, 'project');
      if (seen.has(target)) {
        edges.push({ data: { id: `ev-${skill.id}-${i}`, source: sid, target } });
      }
    });
  });

  return [...nodes, ...edges];
}

function setDetail(htmlStr) {
  const el = root.querySelector('#graph-detail');
  if (el) el.innerHTML = htmlStr;
}

function setStatus(msg) {
  status = msg;
  const el = root.querySelector('#graph-status');
  if (el) el.textContent = msg || '';
}

render(root, html`<div class="graph-layout">
  <header>
    <h1>${ic('network')} ${t('graphPage.title')}</h1>
    <p>${t('graphPage.blurb')}</p>
  </header>
  <div class="graph-toolbar">
    <div class="field" style="flex:1;min-width:12rem">
      <label class="label" for="graph-filter">${t('graphPage.filter')}</label>
      <input class="input" id="graph-filter"/>
    </div>
  </div>
  <p class="hint" id="graph-status" role="status">${status}</p>
  <div class="graph-legend">
    <span style="color:${COLORS.skill}">${t('graphPage.legendSkill')}</span>
    <span style="color:${COLORS.project}">${t('graphPage.legendProject')}</span>
    <span style="color:${COLORS.career}">${t('graphPage.legendCareer')}</span>
    <span style="color:${COLORS.tech}">${t('graphPage.legendTech')}</span>
  </div>
  <div class="graph-canvas" id="graph-cy"></div>
  <div class="graph-detail notice notice-info" id="graph-detail"><p>${t('graphPage.empty')}</p></div>
</div>`);

const [skills, projects, career] = await loadMany(['skills', 'projects', 'career']);
const elements = buildElements(skills || { skills: [] }, projects || { projects: [] }, career || { jobs: [] });

try {
  const mod = await import(CDN.cytoscape);
  const cytoscape = mod.default || mod;
  cy = cytoscape({
    container: root.querySelector('#graph-cy'),
    elements,
    style: [
      {
        selector: 'node',
        style: {
          label: 'data(label)',
          'font-size': 9,
          color: '#9aa8be',
          'text-valign': 'bottom',
          'text-margin-y': 6,
          'background-color': (ele) => COLORS[ele.data('type')] || '#64748b',
          width: 24,
          height: 24
        }
      },
      {
        selector: 'edge',
        style: {
          width: 1,
          'line-color': '#64748b55',
          'curve-style': 'bezier'
        }
      }
    ],
    layout: { name: 'cose', animate: false, padding: 24 }
  });
  cy.on('tap', 'node', (evt) => {
    const d = evt.target.data();
    setDetail(`<p><strong>${d.label}</strong> · ${d.type}</p>`);
  });
  setStatus('');
} catch (err) {
  setStatus(t('graphPage.error', { message: err.message || String(err) }));
}

root.addEventListener('input', (e) => {
  if (e.target.id !== 'graph-filter' || !cy) return;
  const filter = e.target.value.trim().toLowerCase();
  cy.nodes().forEach((node) => {
    const label = String(node.data('label') || '').toLowerCase();
    const show = !filter || label.includes(filter);
    node.style('display', show ? 'element' : 'none');
  });
});
