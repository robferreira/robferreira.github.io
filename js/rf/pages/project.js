import { initPage } from './page.js';
import { statusBadge } from '../components/cards.js';
import { safeUrl } from '../core/dom.js';
import { ic } from '../core/icons.js';

const { t, pick, html, render, loadDataSafe, onChange } = await initPage();
const id = document.body.dataset.project;
const data = await loadDataSafe('projects', { projects: [], categories: [] });
const project = data.projects.find((p) => p.id === id);

function draw() {
  if (!project) {
    render('#app', html`<div class="empty-state"><p>${t('common.empty')}</p><a class="btn" href="/projects/">${t('nav.projects')}</a></div>`);
    return;
  }
  const category = data.categories.find((c) => c.id === project.category);
  render('#app', html`
    <div class="row" style="margin-bottom:var(--space-6)">${statusBadge(project.status)}${category ? html`<span class="chip">${pick(category.label)}</span>` : ''}</div>
    <p class="text-muted" style="font-size:var(--text-lg)">${pick(project.description)}</p>
    <ul class="chip-list" style="margin:var(--space-6) 0">${project.technologies.map((tech) => html`<li class="chip">${tech}</li>`)}</ul>
    <div class="row">
      ${project.repository ? html`<a class="btn" href="${safeUrl(project.repository)}" target="_blank" rel="noopener noreferrer">${ic('github')}${t('common.repository')}</a>` : ''}
      ${project.demo ? html`<a class="btn" href="${safeUrl(project.demo)}" target="_blank" rel="noopener noreferrer">${ic('external')}${t('common.demo')}</a>` : ''}
      ${project.docs ? html`<a class="btn btn-ghost" href="${safeUrl(project.docs)}" target="_blank" rel="noopener noreferrer">${ic('book')}${t('common.docs')}</a>` : ''}
      ${project.architecture ? html`<a class="btn btn-ghost" href="/architecture/?project=${project.id}">${ic('workflow')}${t('nav.architecture')}</a>` : ''}
    </div>
    ${(pick(project.learnings)?.length || pick(project.challenges)?.length) ? html`<div class="grid grid-2" style="margin-top:var(--space-10)">
      ${pick(project.learnings)?.length ? html`<article class="card"><h2 class="card-title">Learnings</h2><ul>${pick(project.learnings).map((x) => html`<li>${x}</li>`)}</ul></article>` : ''}
      ${pick(project.challenges)?.length ? html`<article class="card"><h2 class="card-title">Challenges</h2><ul>${pick(project.challenges).map((x) => html`<li>${x}</li>`)}</ul></article>` : ''}
    </div>` : ''}
  `);
}
draw();
onChange(draw);
