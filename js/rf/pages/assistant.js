import { initPage } from './page.js';

const { t, html, render } = await initPage();
render('#app', html`<div class="empty-state">
  <p>${t('meta.assistant.desc')}</p>
  <p class="text-subtle">${t('common.loading').replace('…', '')} — Knowledge Assistant (Fase 5)</p>
  <a class="btn" href="/labs/ai/">${t('nav.ai')}</a>
</div>`);
