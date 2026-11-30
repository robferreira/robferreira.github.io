import { initPage } from './page.js';

const { html, render } = await initPage();
render('#app', html`<ol class="stack">
  <li class="card"><strong>2026-11-28</strong> — RF Ecosystem: Design System, home Bento, dados versionados, RF Labs scaffold, Command Palette e Terminal (branch <code>feat/modern</code>).</li>
  <li class="card"><strong>2026-11</strong> — Portfólio modernizado (tema escuro, i18n PT/EN, Medium, depoimentos, contato).</li>
</ol>`);
