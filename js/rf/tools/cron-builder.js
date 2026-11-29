import { html, render, downloadFile } from '../core/dom.js';
import { t, register, lang } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { parseCron, nextCronRuns, describeCron, buildCron, GITHUB_ACTIONS_NOTES } from '../lib/cron.js';

register({
  pt: {
    cronTool: {
      howTo: 'Monte expressões cron de 5 campos (minuto hora dia mês dia-da-semana). Próximas execuções em UTC.',
      expression: 'Expressão cron',
      minute: 'Minuto',
      hour: 'Hora',
      dom: 'Dia do mês',
      month: 'Mês',
      dow: 'Dia da semana',
      build: 'Montar',
      preview: 'Pré-visualizar',
      gha: 'Modo GitHub Actions',
      next: 'Próximas execuções (UTC)',
      human: 'Leitura',
      empty: 'Informe uma expressão cron.',
      ok: 'Expressão válida.',
      error: 'Erro: {message}',
      example: 'Exemplo'
    }
  },
  en: {
    cronTool: {
      howTo: 'Build 5-field cron expressions (minute hour day month day-of-week). Next runs in UTC.',
      expression: 'Cron expression',
      minute: 'Minute',
      hour: 'Hour',
      dom: 'Day of month',
      month: 'Month',
      dow: 'Day of week',
      build: 'Build',
      preview: 'Preview',
      gha: 'GitHub Actions mode',
      next: 'Next runs (UTC)',
      human: 'Human readable',
      empty: 'Enter a cron expression.',
      ok: 'Valid expression.',
      error: 'Error: {message}',
      example: 'Example'
    }
  }
});

export function mount(root) {
  let fields = { minute: '0', hour: '9', dayOfMonth: '*', month: '*', dayOfWeek: '1-5' };
  let expression = buildCron(fields);
  let gha = false;
  let description = '';
  let runs = [];
  let status = { type: null, message: '' };

  const syncFromFields = () => {
    fields = {
      minute: root.querySelector('#cron-min')?.value?.trim() || '*',
      hour: root.querySelector('#cron-hour')?.value?.trim() || '*',
      dayOfMonth: root.querySelector('#cron-dom')?.value?.trim() || '*',
      month: root.querySelector('#cron-mon')?.value?.trim() || '*',
      dayOfWeek: root.querySelector('#cron-dow')?.value?.trim() || '*'
    };
    expression = buildCron(fields);
  };

  const preview = () => {
    expression = root.querySelector('#cron-expr')?.value?.trim() || expression;
    gha = Boolean(root.querySelector('#cron-gha')?.checked);
    const parsed = parseCron(expression);
    if (!parsed.ok) {
      description = '';
      runs = [];
      status = { type: 'danger', message: t('cronTool.error', { message: parsed.error }) };
      draw();
      return;
    }
    const parts = expression.split(' ');
    fields = {
      minute: parts[0],
      hour: parts[1],
      dayOfMonth: parts[2],
      month: parts[3],
      dayOfWeek: parts[4]
    };
    const desc = describeCron(expression, lang());
    description = desc.ok ? desc.text : '';
    const next = nextCronRuns(expression, { count: 5 });
    runs = next.ok ? next.runs.map((d) => d.toISOString()) : [];
    status = { type: 'success', message: t('cronTool.ok') };
    draw();
  };

  const draw = () => {
    const notes = GITHUB_ACTIONS_NOTES[lang()] || GITHUB_ACTIONS_NOTES.en;
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('cronTool.howTo')}</p></div>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(8rem,1fr))">
        <div class="field"><label class="label" for="cron-min">${t('cronTool.minute')}</label><input class="input code" id="cron-min" value="${fields.minute}"/></div>
        <div class="field"><label class="label" for="cron-hour">${t('cronTool.hour')}</label><input class="input code" id="cron-hour" value="${fields.hour}"/></div>
        <div class="field"><label class="label" for="cron-dom">${t('cronTool.dom')}</label><input class="input code" id="cron-dom" value="${fields.dayOfMonth}"/></div>
        <div class="field"><label class="label" for="cron-mon">${t('cronTool.month')}</label><input class="input code" id="cron-mon" value="${fields.month}"/></div>
        <div class="field"><label class="label" for="cron-dow">${t('cronTool.dow')}</label><input class="input code" id="cron-dow" value="${fields.dayOfWeek}"/></div>
      </div>
      <div class="field">
        <label class="label" for="cron-expr">${t('cronTool.expression')}</label>
        <input class="input code" id="cron-expr" value="${expression}" spellcheck="false"/>
      </div>
      <label class="row" style="gap:var(--space-2);align-items:center">
        <input type="checkbox" id="cron-gha" ${gha ? 'checked' : ''}/>
        <span>${t('cronTool.gha')}</span>
      </label>
      ${gha ? html`<div class="notice notice-warning"><ul>${notes.map((n) => html`<li>${n}</li>`)}</ul></div>` : ''}
      <div class="row">
        <button type="button" class="btn" id="cron-build">${t('cronTool.build')}</button>
        <button type="button" class="btn btn-primary" id="cron-preview">${t('cronTool.preview')}</button>
        <button type="button" class="btn btn-ghost" id="cron-example">${t('cronTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="cron-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="cron-copy" ${expression ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
        <button type="button" class="btn btn-sm" id="cron-download" ${expression ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      ${description ? html`<div class="field"><label class="label">${t('cronTool.human')}</label><p>${description}</p></div>` : ''}
      <div class="field">
        <label class="label">${t('cronTool.next')}</label>
        <pre class="code-block wrap" id="cron-out" aria-live="polite">${runs.length ? runs.join('\n') : t('cronTool.empty')}</pre>
      </div>
    </div>`);
  };

  draw();
  preview();

  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'cron-build') {
      syncFromFields();
      draw();
      preview();
    } else if (id === 'cron-preview') preview();
    else if (id === 'cron-example') {
      fields = { minute: '*/15', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*' };
      expression = buildCron(fields);
      draw();
      preview();
    } else if (id === 'cron-clear') {
      fields = { minute: '*', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*' };
      expression = buildCron(fields);
      description = '';
      runs = [];
      status = { type: null, message: '' };
      draw();
    } else if (id === 'cron-copy' && expression) copyText(expression);
    else if (id === 'cron-download' && expression) downloadFile('cron.txt', expression);
  });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'cron-gha') {
      gha = e.target.checked;
      draw();
    }
  });
}
