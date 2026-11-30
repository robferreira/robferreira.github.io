import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';

register({
  pt: {
    promptTool: {
      howTo: 'Monte prompts estruturados com papéis, contexto, tarefa e restrições. Exporte em Markdown ou JSON. 100% local.',
      template: 'Template',
      role: 'Papel do sistema',
      context: 'Contexto',
      task: 'Tarefa',
      constraints: 'Restrições',
      output: 'Formato de saída',
      build: 'Gerar prompt',
      example: 'Exemplo',
      md: 'Markdown',
      json: 'JSON',
      empty: 'Preencha os campos e gere o prompt.',
      ok: 'Prompt gerado.'
    }
  },
  en: {
    promptTool: {
      howTo: 'Build structured prompts with role, context, task and constraints. Export Markdown or JSON. 100% local.',
      template: 'Template',
      role: 'System role',
      context: 'Context',
      task: 'Task',
      constraints: 'Constraints',
      output: 'Output format',
      build: 'Build prompt',
      example: 'Example',
      md: 'Markdown',
      json: 'JSON',
      empty: 'Fill the fields and build the prompt.',
      ok: 'Prompt ready.'
    }
  }
});

const TEMPLATES = {
  analysis: {
    role: { pt: 'Você é um analista de dados sênior.', en: 'You are a senior data analyst.' },
    task: { pt: 'Analise os dados fornecidos e destaque insights acionáveis.', en: 'Analyze the provided data and highlight actionable insights.' },
    constraints: { pt: 'Cite apenas o contexto. Se faltar dado, diga o que falta.', en: 'Use only the context. If data is missing, say what is missing.' },
    output: { pt: 'Lista com bullets: insight, evidência, recomendação.', en: 'Bulleted list: insight, evidence, recommendation.' }
  },
  code: {
    role: { pt: 'Você é um engenheiro de software cuidadoso.', en: 'You are a careful software engineer.' },
    task: { pt: 'Explique o problema e proponha uma solução mínima.', en: 'Explain the problem and propose a minimal solution.' },
    constraints: { pt: 'Não invente APIs. Prefira código simples e testável.', en: 'Do not invent APIs. Prefer simple, testable code.' },
    output: { pt: 'Markdown com seções: Diagnóstico, Abordagem, Código.', en: 'Markdown with sections: Diagnosis, Approach, Code.' }
  },
  rag: {
    role: { pt: 'Você responde apenas com base no contexto recuperado.', en: 'You answer only from the retrieved context.' },
    task: { pt: 'Responda à pergunta do usuário.', en: 'Answer the user question.' },
    constraints: { pt: 'Se o contexto for insuficiente, diga que não sabe.', en: 'If context is insufficient, say you do not know.' },
    output: { pt: 'Resposta curta + citações [n].', en: 'Short answer + citations [n].' }
  }
};

function pick(obj, lang) {
  return obj?.[lang] || obj?.en || '';
}

export function mount(root) {
  let template = 'analysis';
  let role = '';
  let context = '';
  let task = '';
  let constraints = '';
  let outputFmt = '';
  let result = '';
  let status = { type: null, message: '' };
  const lang = document.documentElement.lang?.startsWith('en') ? 'en' : 'pt';

  const applyTemplate = (id) => {
    template = id;
    const tpl = TEMPLATES[id];
    if (!tpl) return;
    role = pick(tpl.role, lang);
    task = pick(tpl.task, lang);
    constraints = pick(tpl.constraints, lang);
    outputFmt = pick(tpl.output, lang);
  };
  applyTemplate('analysis');

  const buildMarkdown = () => `# Prompt

## System
${role}

## Context
${context || '_n/a_'}

## Task
${task}

## Constraints
${constraints}

## Output format
${outputFmt}
`;

  const buildJson = () => JSON.stringify({ role, context, task, constraints, output: outputFmt }, null, 2);

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('promptTool.howTo')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="field">
        <label class="label" for="pb-tpl">${t('promptTool.template')}</label>
        <select class="select" id="pb-tpl">
          <option value="analysis" ${template === 'analysis' ? 'selected' : ''}>Analysis</option>
          <option value="code" ${template === 'code' ? 'selected' : ''}>Code</option>
          <option value="rag" ${template === 'rag' ? 'selected' : ''}>RAG</option>
        </select>
      </div>
      <div class="tool-grid">
        <div class="field"><label class="label" for="pb-role">${t('promptTool.role')}</label><textarea class="textarea" id="pb-role" rows="3"></textarea></div>
        <div class="field"><label class="label" for="pb-task">${t('promptTool.task')}</label><textarea class="textarea" id="pb-task" rows="3"></textarea></div>
        <div class="field"><label class="label" for="pb-context">${t('promptTool.context')}</label><textarea class="textarea" id="pb-context" rows="5"></textarea></div>
        <div class="field"><label class="label" for="pb-constraints">${t('promptTool.constraints')}</label><textarea class="textarea" id="pb-constraints" rows="5"></textarea></div>
      </div>
      <div class="field"><label class="label" for="pb-outfmt">${t('promptTool.output')}</label><input class="input" id="pb-outfmt"/></div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="pb-build">${t('promptTool.build')}</button>
        <button type="button" class="btn btn-ghost" id="pb-example">${t('promptTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="pb-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="pb-copy" ${result ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
        <button type="button" class="btn btn-sm" id="pb-md" ${result ? '' : 'disabled'}>${ic('download')}${t('promptTool.md')}</button>
        <button type="button" class="btn btn-sm" id="pb-json" ${result ? '' : 'disabled'}>${ic('download')}${t('promptTool.json')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <pre class="code-block wrap" id="pb-result">${result || t('promptTool.empty')}</pre>
    </div>`);

    const set = (id, val) => {
      const el = root.querySelector(id);
      if (el) el.value = val;
    };
    set('#pb-role', role);
    set('#pb-task', task);
    set('#pb-context', context);
    set('#pb-constraints', constraints);
    set('#pb-outfmt', outputFmt);
  };

  const read = () => {
    role = root.querySelector('#pb-role')?.value ?? role;
    task = root.querySelector('#pb-task')?.value ?? task;
    context = root.querySelector('#pb-context')?.value ?? context;
    constraints = root.querySelector('#pb-constraints')?.value ?? constraints;
    outputFmt = root.querySelector('#pb-outfmt')?.value ?? outputFmt;
  };

  draw();

  root.addEventListener('change', (e) => {
    if (e.target.id === 'pb-tpl') {
      applyTemplate(e.target.value);
      draw();
    }
  });
  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'pb-build') {
      read();
      result = buildMarkdown();
      status = { type: 'success', message: t('promptTool.ok') };
      draw();
    } else if (id === 'pb-example') {
      applyTemplate('rag');
      context = lang === 'pt'
        ? 'Robinson Ferreira lidera Advanced Analytics e IA na Cielo.'
        : 'Robinson Ferreira leads Advanced Analytics and AI at Cielo.';
      draw();
      result = buildMarkdown();
      status = { type: 'success', message: t('promptTool.ok') };
      draw();
    } else if (id === 'pb-clear') {
      role = task = context = constraints = outputFmt = result = '';
      status = { type: null, message: '' };
      draw();
    } else if (id === 'pb-copy' && result) copyText(result);
    else if (id === 'pb-md' && result) downloadFile('prompt.md', buildMarkdown(), 'text/markdown');
    else if (id === 'pb-json' && result) {
      read();
      downloadFile('prompt.json', buildJson(), 'application/json');
    }
  });
}
