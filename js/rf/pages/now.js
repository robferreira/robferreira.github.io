import { initPage } from './page.js';
import { formatDate } from '../core/i18n.js';

const SECTION_KEYS = {
  working: { pt: 'Trabalhando em', en: 'Currently working on' },
  building: { pt: 'Construindo', en: 'Currently building' },
  learning: { pt: 'Estudando', en: 'Currently learning' },
  exploring: { pt: 'Explorando', en: 'Currently exploring' },
  interests: { pt: 'Interesses pessoais', en: 'Personal interests' }
};

const { pick, html, render, loadDataSafe, onChange, t } = await initPage();
const data = await loadDataSafe('now');

function draw() {
  if (!data) {
    render('#app', html`<div class="empty-state"><p>${t('common.empty')}</p></div>`);
    return;
  }
  render('#app', html`
    <p class="text-subtle">${t('common.updatedAt', { date: formatDate(data.updatedAt) })}${data.approved === false ? html` · <span class="badge badge-warning">${t('status.planned')}</span>` : ''}</p>
    <div class="stack" style="margin-top:var(--space-8)">${data.sections.filter((s) => s.items.length).map((s) => html`<section class="card">
      <h2 class="card-title">${pick(SECTION_KEYS[s.id]) || s.id}</h2>
      <ul class="now-list">${s.items.map((i) => html`<li><div class="now-item-title">${pick(i.title)}</div>${i.text ? html`<div class="now-item-text" style="margin-top:0.35rem">${pick(i.text)}</div>` : ''}</li>`)}</ul>
    </section>`)}</div>
  `);
}
draw();
onChange(draw);
