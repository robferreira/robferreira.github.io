import { loadCss, safeUrl } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { t, pick, lang, setLang, register } from '../core/i18n.js';
import { setTheme, current as currentTheme } from '../core/theme.js';
import { loadMany } from '../core/data.js';
import terminalStrings from '../i18n/terminal.js';
import { createShell } from '../lib/terminal.js';

register(terminalStrings);

let dataPromise;
function loadTerminalData() {
  dataPromise ||= loadMany(['profile', 'career', 'skills', 'projects', 'medium-posts', 'github-stats', 'tools', 'now', 'setup'])
    .then(([profile, career, skills, projects, posts, github, tools, now, setup]) => ({ profile, career, skills, projects, posts, github, tools, now, setup }));
  return dataPromise;
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

/** Mounts an interactive terminal inside `root`. Output is built with textContent only. */
export async function mountTerminal(root, { onExit } = {}) {
  await loadCss('/css/rf/overlays.css');
  const data = await loadTerminalData();
  const shell = createShell({
    data,
    t,
    pick,
    lang,
    actions: {
      setTheme,
      setLang,
      getTheme: currentTheme,
      navigate: (href) => setTimeout(() => { location.href = href; }, 300),
      exit: () => setTimeout(() => onExit?.(), 400)
    }
  });

  root.classList.add('terminal');
  root.replaceChildren();
  const output = el('div', 'term-output');
  output.setAttribute('role', 'log');
  output.setAttribute('aria-live', 'polite');
  const form = el('form', 'term-input-row');
  const prompt = el('label', 'term-prompt');
  const input = el('input', 'term-input');
  input.type = 'text';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('autocapitalize', 'off');
  input.id = `term-input-${Math.random().toString(36).slice(2, 8)}`;
  prompt.htmlFor = input.id;
  input.setAttribute('aria-label', t('term.inputLabel'));
  form.append(prompt, input);
  root.append(output, form);

  const promptText = () => `visitor@robinson:${shell.cwd}$`;
  const updatePrompt = () => { prompt.textContent = promptText(); };

  function printLines(lines) {
    for (const ln of lines) {
      const row = el('div', 'term-line');
      if (!ln.length) row.append(document.createTextNode('\u00a0'));
      for (const s of ln) {
        let node;
        if (s.href) {
          node = el('a', s.cls || '', s.text);
          node.href = safeUrl(s.href);
          if (/^https?:/.test(s.href)) {
            node.target = '_blank';
            node.rel = 'noopener noreferrer';
          }
        } else if (s.cmd) {
          node = el('button', `term-link ${s.cls || ''}`, s.text);
          node.type = 'button';
          node.dataset.cmd = s.cmd.trim();
        } else {
          node = el('span', s.cls || '', s.text);
        }
        row.append(node);
      }
      output.append(row);
    }
    output.scrollTop = output.scrollHeight;
  }

  function run(command) {
    const echo = el('div', 'term-line term-echo');
    echo.append(el('span', 'term-prompt-echo', `${promptText()} `), el('span', '', command));
    output.append(echo);
    const result = shell.exec(command);
    if (result.clear) output.replaceChildren();
    printLines(result.lines);
    updatePrompt();
  }

  let historyIndex = -1;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = '';
    historyIndex = -1;
    run(value);
  });

  input.addEventListener('keydown', (e) => {
    const h = shell.history;
    if (e.key === 'ArrowUp') {
      if (!h.length) return;
      e.preventDefault();
      historyIndex = historyIndex < 0 ? h.length - 1 : Math.max(0, historyIndex - 1);
      input.value = h[historyIndex];
    } else if (e.key === 'ArrowDown') {
      if (historyIndex < 0) return;
      e.preventDefault();
      historyIndex += 1;
      if (historyIndex >= h.length) {
        historyIndex = -1;
        input.value = '';
      } else {
        input.value = h[historyIndex];
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const options = shell.complete(input.value);
      if (options.length === 1) {
        input.value = `${options[0]} `;
      } else if (options.length > 1) {
        printLines([[{ text: options.join('   '), cls: 'term-muted' }]]);
        const prefix = options.reduce((a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return a.slice(0, i); });
        if (prefix.length > input.value.length) input.value = prefix;
      }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault();
      output.replaceChildren();
    }
  });

  output.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-cmd]') : null;
    if (btn) {
      run(btn.dataset.cmd);
      input.focus();
    }
  });
  root.addEventListener('click', (e) => {
    if (e.target === root || e.target === output) input.focus();
  });

  updatePrompt();
  printLines([
    [{ text: t('term.welcome', { help: 'help' }).split('help')[0] }, { text: 'help', cmd: 'help', cls: 'term-cmd' }, { text: t('term.welcome', { help: 'help' }).split('help')[1] || '' }],
    [{ text: t('term.notice'), cls: 'term-muted' }],
    []
  ]);
  return { focus: () => input.focus(), run };
}

let overlay;
let overlayTerm;

export async function openTerminalOverlay() {
  if (!overlay) {
    await loadCss('/css/rf/overlays.css');
    overlay = document.createElement('dialog');
    overlay.className = 'dialog terminal-dialog';
    overlay.setAttribute('aria-label', t('term.title'));
    const bar = el('div', 'terminal-bar');
    const dots = el('span', 'terminal-dots');
    dots.setAttribute('aria-hidden', 'true');
    dots.append(el('i'), el('i'), el('i'));
    const title = el('span', 'terminal-title', 'visitor@robinson: ~');
    const actions = el('div', 'terminal-actions');
    const full = el('a', 'icon-btn');
    full.href = '/terminal/';
    full.setAttribute('aria-label', t('term.fullscreen'));
    full.innerHTML = icon('maximize');
    const close = el('button', 'icon-btn');
    close.type = 'button';
    close.setAttribute('aria-label', t('term.close'));
    close.innerHTML = icon('x');
    close.addEventListener('click', () => overlay.close());
    actions.append(full, close);
    bar.append(dots, title, actions);
    const body = el('div');
    overlay.append(bar, body);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.close(); });
    document.body.appendChild(overlay);
    overlayTerm = await mountTerminal(body, { onExit: () => overlay.close() });
  }
  if (!overlay.open) overlay.showModal();
  overlayTerm.focus();
}

export async function toggleTerminalOverlay() {
  if (overlay?.open) {
    overlay.close();
    return;
  }
  await openTerminalOverlay();
}
