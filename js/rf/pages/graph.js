import { initPage } from './page.js';

const { t, html, render } = await initPage();
render('#app', html`<div class="empty-state">
  <p>${t('meta.graph.desc')}</p>
  <p class="text-subtle">Knowledge Graph — Fase 2</p>
  <a class="btn" href="/career/">${t('nav.career')}</a>
</div>`);
