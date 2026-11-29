import { initPage } from './page.js';

const { t, html, render } = await initPage();
render('#app', html`<div class="empty-state">
  <p>${t('meta.architecture.desc')}</p>
  <p class="text-subtle">Architecture Explorer — Fase 2</p>
  <a class="btn" href="/projects/">${t('nav.projects')}</a>
</div>`);
