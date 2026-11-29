import { boot } from '../core/shell.js';
import { t } from '../core/i18n.js';
import { html, render, qs } from '../core/dom.js';
import { pushRecent } from '../core/store.js';
import { loadDataSafe } from '../core/data.js';
import labsStrings from '../i18n/labs.js';
import homeStrings from '../i18n/home.js';

boot(homeStrings, labsStrings);

const toolId = document.body.dataset.tool;
const tools = await loadDataSafe('tools', { tools: [] });
const tool = tools.tools.find((x) => x.id === toolId);

if (!tool || tool.external || !tool.module) {
  render('#tool-root', html`<div class="empty-state"><p>${t('tool.notFound')}</p><a class="btn" href="/labs/">${t('tool.backToLabs')}</a></div>`);
} else {
  pushRecent('labs:recent', tool.id);
  try {
    const mod = await import(`../tools/${tool.module}.js`);
    const root = qs('#tool-root');
    root.replaceChildren();
    await mod.mount(root, { tool });
  } catch (err) {
    console.error(err);
    render('#tool-root', html`<div class="empty-state"><p>${t('tool.loadError')}</p><a class="btn" href="/labs/">${t('tool.backToLabs')}</a></div>`);
  }
}
