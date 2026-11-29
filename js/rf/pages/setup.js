import { initPage } from './page.js';
import { ic } from '../core/icons.js';

const { t, pick, html, render, loadDataSafe, onChange } = await initPage();
const data = await loadDataSafe('setup', { categories: [], items: [] });

function draw() {
  render('#app', html`
    ${data.approved === false ? html`<div class="notice notice-warning" style="margin-bottom:var(--space-6)"><p>${pick({ pt: 'A estrutura do setup está pronta. Equipamentos e fotos serão publicados após revisão.', en: 'The setup structure is ready. Gear and photos will be published after review.' })}</p></div>` : ''}
    <div class="grid grid-auto">${data.categories.map((c) => {
      const items = data.items.filter((i) => i.category === c.id);
      return html`<article class="card">
        <span class="card-icon">${ic(c.icon)}</span>
        <h2 class="card-title">${pick(c.label)}</h2>
        ${items.length
          ? html`<ul class="stack-sm">${items.map((i) => html`<li><strong>${i.name}</strong><span class="text-muted text-sm"> · ${i.brand} ${i.model}</span></li>`)}</ul>`
          : html`<p class="card-text">${t('common.empty')}</p>`}
      </article>`;
    })}</div>
  `);
}
draw();
onChange(draw);
