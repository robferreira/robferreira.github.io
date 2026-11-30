import { html, render } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';

register({
  pt: {
    agentTool: {
      howTo: 'Demonstração visual do ciclo de um agente (planejar → ferramenta → observar → responder). Tudo é simulado localmente.',
      sim: 'Nenhuma API externa é chamada. As “ferramentas” retornam respostas fixas de demonstração.',
      goal: 'Objetivo',
      run: 'Executar ciclo',
      reset: 'Reiniciar',
      example: 'Exemplo',
      steps: 'Passos',
      empty: 'Execute o ciclo para ver o trace.',
      ok: 'Ciclo concluído.'
    }
  },
  en: {
    agentTool: {
      howTo: 'Visual demo of an agent loop (plan → tool → observe → answer). Everything is simulated locally.',
      sim: 'No external API is called. “Tools” return fixed demonstration answers.',
      goal: 'Goal',
      run: 'Run loop',
      reset: 'Reset',
      example: 'Example',
      steps: 'Steps',
      empty: 'Run the loop to see the trace.',
      ok: 'Loop completed.'
    }
  }
});

const TOOLS = {
  search_portfolio: {
    pt: (q) => `Encontrei menções a “${q}” em Labs, Career e Architecture.`,
    en: (q) => `Found mentions of “${q}” in Labs, Career and Architecture.`
  },
  list_tools: {
    pt: () => 'Ferramentas: JSON Formatter, JWT Decoder, LLM Cost Calculator, Regex Tester…',
    en: () => 'Tools: JSON Formatter, JWT Decoder, LLM Cost Calculator, Regex Tester…'
  },
  summarize: {
    pt: (x) => `Resumo: ${String(x).slice(0, 120)}…`,
    en: (x) => `Summary: ${String(x).slice(0, 120)}…`
  }
};

export function mount(root) {
  const lang = document.documentElement.lang?.startsWith('en') ? 'en' : 'pt';
  let goal = lang === 'pt'
    ? 'Quais ferramentas de developer existem no portfólio?'
    : 'Which developer tools exist in the portfolio?';
  let steps = [];
  let status = { type: null, message: '' };
  let running = false;

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('agentTool.howTo')}</p></div>
      <div class="notice notice-warning"><p>${ic('sparkles')} ${t('agentTool.sim')} · <strong>${t('common.simulated')}</strong></p></div>
      <div class="field">
        <label class="label" for="ag-goal">${t('agentTool.goal')}</label>
        <input class="input" id="ag-goal" value="${goal}"/>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="ag-run" ${running ? 'disabled' : ''}>${t('agentTool.run')}</button>
        <button type="button" class="btn btn-ghost" id="ag-example">${t('agentTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="ag-reset">${t('agentTool.reset')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="field">
        <label class="label">${t('agentTool.steps')}</label>
        <ol class="agent-trace">
          ${steps.length
            ? steps.map((s) => html`<li class="agent-step agent-step-${s.type}">
                <strong>${s.title}</strong>
                <pre class="code-block wrap">${s.body}</pre>
              </li>`)
            : html`<li class="hint">${t('agentTool.empty')}</li>`}
        </ol>
      </div>
    </div>`);
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const run = async () => {
    goal = root.querySelector('#ag-goal')?.value?.trim() || goal;
    running = true;
    steps = [];
    status = { type: 'info', message: '…' };
    draw();

    const push = (type, title, body) => {
      steps = [...steps, { type, title, body }];
      draw();
    };

    push('plan', lang === 'pt' ? 'Planejar' : 'Plan', lang === 'pt'
      ? `Objetivo: ${goal}\nPlano: 1) listar ferramentas 2) buscar no portfólio 3) resumir`
      : `Goal: ${goal}\nPlan: 1) list tools 2) search portfolio 3) summarize`);
    await sleep(350);

    push('tool', lang === 'pt' ? 'Ferramenta: list_tools' : 'Tool: list_tools', TOOLS.list_tools[lang]());
    await sleep(350);

    push('observe', lang === 'pt' ? 'Observar' : 'Observe', lang === 'pt'
      ? 'A lista contém várias developer tools. Vou aprofundar com search_portfolio.'
      : 'The list includes several developer tools. I will deepen with search_portfolio.');
    await sleep(350);

    const q = 'developer tools';
    push('tool', lang === 'pt' ? 'Ferramenta: search_portfolio' : 'Tool: search_portfolio', TOOLS.search_portfolio[lang](q));
    await sleep(350);

    const summaryInput = steps.map((s) => s.body).join(' | ');
    push('tool', lang === 'pt' ? 'Ferramenta: summarize' : 'Tool: summarize', TOOLS.summarize[lang](summaryInput));
    await sleep(250);

    push('answer', lang === 'pt' ? 'Resposta final' : 'Final answer', lang === 'pt'
      ? `Com base nas ferramentas simuladas, o portfólio expõe labs de developer (JSON, JWT, Regex, Cron, Diff, etc.) alinhados ao objetivo: “${goal}”.`
      : `Based on the simulated tools, the portfolio exposes developer labs (JSON, JWT, Regex, Cron, Diff, etc.) aligned with: “${goal}”.`);

    running = false;
    status = { type: 'success', message: t('agentTool.ok') };
    draw();
  };

  draw();

  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'ag-run') run();
    else if (id === 'ag-example') {
      goal = lang === 'pt' ? 'Mostre as ferramentas de IA disponíveis.' : 'Show the available AI tools.';
      draw();
      run();
    } else if (id === 'ag-reset') {
      steps = [];
      status = { type: null, message: '' };
      draw();
    }
  });
}
