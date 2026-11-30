import { initPage } from './page.js';
import { formatDate } from '../core/i18n.js';

const { t, html, render, loadDataSafe, onChange } = await initPage();

function draw(posts, github) {
  render('#app', html`<div class="grid grid-2">
    <article class="card">
      <h2 class="card-title">Medium</h2>
      <p class="badge ${posts?.posts?.length ? 'badge-success' : 'badge-warning'}">${posts?.posts?.length ? t('status.active') : t('status.planned')}</p>
      <p class="text-muted text-sm">${posts?.generatedAt ? t('common.updatedAt', { date: formatDate(posts.generatedAt) }) : t('common.empty')}</p>
      <p class="stat-source">${posts?.source || ''}</p>
    </article>
    <article class="card">
      <h2 class="card-title">GitHub</h2>
      <p class="badge ${github?.totals ? 'badge-success' : 'badge-warning'}">${github?.totals ? t('status.active') : t('status.planned')}</p>
      <p class="text-muted text-sm">${github?.generatedAt ? t('common.updatedAt', { date: formatDate(github.generatedAt) }) : t('common.empty')}</p>
      <p class="stat-source">${github?.source || ''}</p>
    </article>
  </div>`);
}

const [posts, github] = await Promise.all([loadDataSafe('medium-posts'), loadDataSafe('github-stats')]);
draw(posts, github);
onChange(() => draw(posts, github));
