import { initPage } from './page.js';
import { careerMetrics, formatDuration } from '../lib/dates.js';
import { durationWords, periodLabel } from '../components/timeline.js';

const { t, pick, html, render, loadDataSafe, onChange } = await initPage();
const [profile, career, skills, projects] = await Promise.all([
  loadDataSafe('profile'), loadDataSafe('career'), loadDataSafe('skills'), loadDataSafe('projects')
]);

function draw() {
  const metrics = career && careerMetrics(career);
  const role = metrics?.current?.role;
  render('#app', html`<article class="resume card">
    <header class="stack-sm">
      <h2 class="mb-0">${profile?.name || 'Robinson Ferreira'}</h2>
      ${role ? html`<p class="text-muted">${pick(role.title)} · ${metrics.current.job.company}</p>` : ''}
      <p class="text-subtle text-sm">${pick(profile?.location)}</p>
      <div class="row no-print">
        <button type="button" class="btn btn-primary" id="resume-print">${t('nav.resume')}</button>
        <a class="btn" href="/labs/tools/contact-card/">${t('home.contact.vcard')}</a>
      </div>
    </header>
    ${metrics ? html`<p>${t('home.career.summary', { companies: metrics.companies, duration: formatDuration(metrics.totalMonths, durationWords()) })}</p>` : ''}
    <section><h3>${t('nav.career')}</h3>
      <ul class="stack">${(career?.jobs || []).map((j) => html`<li>
        <strong>${j.company}</strong> — ${pick((j.roles.find((r) => !r.end) || j.roles[0]).title)}
        <div class="text-subtle text-sm">${periodLabel(j)}</div>
        <p class="text-muted text-sm">${pick(j.summary)}</p>
      </li>`)}</ul>
    </section>
    <section><h3>${t('nav.projects')}</h3>
      <ul>${(projects?.projects || []).map((p) => html`<li><strong>${p.name}</strong> — ${pick(p.description)}</li>`)}</ul>
    </section>
    <section><h3>Skills</h3>
      <ul class="chip-list">${(skills?.skills || []).map((s) => html`<li class="chip">${pick(s.name)}</li>`)}</ul>
    </section>
  </article>`);
}
function bind() {
  document.getElementById('resume-print')?.addEventListener('click', () => window.print());
}
draw();
bind();
onChange(() => { draw(); bind(); });
