import { html, render } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { t, pick, formatDate, onChange } from '../core/i18n.js';
import { careerMetrics, formatDuration, jobMonths, parseLocalDate } from '../lib/dates.js';

export function durationWords() {
  return {
    years: t('common.years'),
    year: t('common.year'),
    months: t('common.months'),
    month: t('common.month'),
    and: t('common.and'),
    lessThanMonth: t('common.lessThanMonth')
  };
}

const fmt = (d) => formatDate(parseLocalDate(d), { month: 'short', year: 'numeric' });

export function periodLabel(item) {
  const end = item.end ? fmt(item.end) : t('common.present');
  return `${fmt(item.start)} – ${end} · ${formatDuration(jobMonths(item), durationWords())}`;
}

function gantt(job, start, end) {
  const total = end - start;
  const s = parseLocalDate(job.start);
  const e = job.end ? parseLocalDate(job.end) : end;
  const left = ((s - start) / total) * 100;
  const width = Math.max(2, ((e - s) / total) * 100);
  return html`<div class="gantt" aria-hidden="true"><span class="${job.end ? '' : 'is-active'}" style="left:${left.toFixed(2)}%;width:${Math.min(width, 100 - left).toFixed(2)}%"></span></div>`;
}

function currentRole(job) {
  return job.roles.find((r) => !r.end) || job.roles[0];
}

function jobDialogContent(job) {
  const roles = [...job.roles].sort((a, b) => b.start.localeCompare(a.start));
  return html`<div class="dialog-body">
    <header>
      <img class="timeline-logo" src="${job.logo}" alt="" width="48" height="48">
      <div>
        <h2 class="card-title" id="job-dialog-title">${job.company}</h2>
        <p class="timeline-period">${periodLabel(job)}</p>
        ${job.sector ? html`<p class="timeline-period">${pick(job.sector)}</p>` : ''}
      </div>
      <button type="button" class="icon-btn" data-close aria-label="${t('common.close')}">${ic('x')}</button>
    </header>
    ${roles.length > 1 ? html`<div>
      <p class="card-label">${t('home.career.roles')}</p>
      <ol class="role-ladder">${roles.map((r) => html`<li class="${r.end ? '' : 'is-active'}"><strong>${pick(r.title)}</strong><span class="timeline-period">${periodLabel(r)}</span></li>`)}</ol>
    </div>` : html`<p class="timeline-role"><strong>${pick(roles[0].title)}</strong></p>`}
    <p class="text-muted">${pick(job.summary)}</p>
    ${job.highlights.map((h) => html`<p class="text-muted"><strong>${pick(h.title)}:</strong> ${pick(h.text)}</p>`)}
  </div>`;
}

let dialog;

function openJob(job) {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'dialog job-dialog';
    dialog.setAttribute('aria-labelledby', 'job-dialog-title');
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || (e.target instanceof Element && e.target.closest('[data-close]'))) dialog.close();
    });
    document.body.appendChild(dialog);
  }
  render(dialog, jobDialogContent(job));
  dialog.showModal();
}

/** Renders the career timeline into `container`, re-rendering on language changes. */
export function mountTimeline(container, career) {
  if (!container || !career?.jobs?.length) return;
  const jobs = [...career.jobs].sort((a, b) => b.start.localeCompare(a.start));
  const start = parseLocalDate(jobs[jobs.length - 1].start);
  const end = new Date();

  const draw = () => {
    const metrics = careerMetrics(career);
    render(container, html`
      <p class="timeline-summary">${t('home.career.summary', { companies: metrics.companies, duration: formatDuration(metrics.totalMonths, durationWords()) })}</p>
      <ol class="timeline">${jobs.map((job) => html`<li>
        <button type="button" class="timeline-row" data-job="${job.id}" aria-label="${t('home.career.details', { company: job.company })}">
          <img class="timeline-logo" src="${job.logo}" alt="" width="48" height="48" loading="lazy">
          <span>
            <span class="timeline-company">${job.company}${job.end ? '' : html`<span class="badge badge-success">${t('home.career.active')}</span>`}</span>
            <span class="timeline-role">${pick(currentRole(job).title)}</span>
            <span class="timeline-period">${periodLabel(job)}</span>
          </span>
          ${gantt(job, start, end)}
          ${ic('chevronRight')}
        </button>
      </li>`)}</ol>`);
  };

  draw();
  onChange(draw);
  container.addEventListener('click', (e) => {
    const row = e.target instanceof Element ? e.target.closest('[data-job]') : null;
    if (row) openJob(career.jobs.find((j) => j.id === row.dataset.job));
  });
}
