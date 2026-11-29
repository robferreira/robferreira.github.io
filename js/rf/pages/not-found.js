import { boot } from '../core/shell.js';
import { t, register } from '../core/i18n.js';
import { qs } from '../core/dom.js';
import homeStrings from '../i18n/home.js';

register({
  pt: { notFound: { title: 'Página não encontrada', text: 'O endereço pode ter mudado ou nunca ter existido. Tente a busca ou volte para o início.', home: 'Voltar ao início', search: 'Buscar no site' } },
  en: { notFound: { title: 'Page not found', text: 'The address may have changed or never existed. Try searching or go back home.', home: 'Back to home', search: 'Search the site' } }
});
boot(homeStrings);

const path = qs('#nf-path');
if (path) path.textContent = location.pathname;
