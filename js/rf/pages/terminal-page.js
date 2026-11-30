import { boot } from '../core/shell.js';
import { mountTerminal } from '../components/terminal.js';
import { qs } from '../core/dom.js';
import homeStrings from '../i18n/home.js';
import terminalStrings from '../i18n/terminal.js';

boot(homeStrings, terminalStrings);
await mountTerminal(qs('#app'));
