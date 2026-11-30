import { boot } from '../core/shell.js';
import { t, pick, lang, onChange } from '../core/i18n.js';
import { html, render, qs } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { loadMany } from '../core/data.js';
import homeStrings from '../i18n/home.js';
import labsStrings from '../i18n/labs.js';
import { ageOn, careerMetrics } from '../lib/dates.js';
import { mountTimeline } from '../components/timeline.js';
import { projectCard, articleCard, bindImageFallbacks } from '../components/cards.js';
import { activityPanel } from '../components/github.js';
import { mountContactForm, mountTestimonialForm } from '../components/forms.js';
import { mountTestimonials } from '../components/testimonials.js';
import { mountResponsiveCardCarousels } from '../components/card-carousel.js';
import { createTypewriter } from '../components/typewriter.js';

boot(homeStrings, labsStrings);
bindImageFallbacks();
mountContactForm();
mountTestimonialForm();

const [profile, career, projects, posts, stats, activity, now, tools, testimonials] = await loadMany([
  'profile', 'career', 'projects', 'medium-posts', 'github-stats', 'github-activity', 'now', 'tools', 'testimonials'
]);

const typewriter = createTypewriter(qs('#typewriter'), qs('#typewriter-sr'));

function renderHero() {
  if (!profile) return;
  qs('[data-profile="headline"]').textContent = pick(profile.headline);
  qs('#hero-bio').textContent = pick(profile.bio).replace('{age}', ageOn(profile.birthDate));
  typewriter.start(pick(profile.typewriter) || []);
  const metrics = career && careerMetrics(career);
  const current = qs('#hero-current');
  if (metrics?.current?.role) {
    render(current, html`${ic('briefcase')}<span>${t('home.currentRole', { role: pick(metrics.current.role.title), company: metrics.current.job.company })}</span>`);
    current.hidden = false;
  }
  render('#about-text', profile.about.map((p) => html`<p>${pick(p)}</p>`));
  render('#pillars', profile.pillars.map((p) => html`<article class="card pillar"><span class="card-icon">${ic(p.icon)}</span><h3 class="card-title">${pick(p.title)}</h3><p class="card-text">${pick(p.text)}</p></article>`));
}

function renderNow() {
  const sections = (now?.sections || []).filter((s) => ['working', 'building'].includes(s.id));
  const items = sections.flatMap((s) => s.items).slice(0, 3);
  render('#now-summary', items.length
    ? html`<ul class="now-list">${items.map((i) => html`<li><div class="now-item-title">${pick(i.title)}</div>${i.text ? html`<div class="now-item-text" style="margin-top:0.35rem">${pick(i.text)}</div>` : ''}</li>`)}</ul>`
    : html`<p class="card-text">${t('common.empty')}</p>`);
}

function renderProjects() {
  const featured = (projects?.projects || []).filter((p) => p.featured).slice(0, 3);
  render('#featured-projects', featured.map((p) => projectCard(p, { categories: projects.categories })));
}

function renderArticles() {
  const list = (posts?.posts || []).slice(0, 3);
  render('#latest-articles', list.length
    ? list.map((p) => articleCard(p))
    : html`<div class="empty-state"><p>${t('home.articles.empty')}</p><a class="btn" href="https://medium.com/@robinson_ferreira" target="_blank" rel="noopener noreferrer">${t('home.articles.medium')}</a></div>`);
}

function renderLabs() {
  const pickIds = ['json-formatter', 'jwt-decoder', 'llm-cost-calculator', 'regex-tester', 'cron-builder', 'token-counter'];
  const list = (tools?.tools || []).filter((x) => pickIds.includes(x.id));
  render('#labs-mini', list.map((x) => html`<li><a href="${x.path}">${ic(x.icon)}<span>${pick(x.title)}</span></a></li>`));
}

function renderActivity() {
  render('#github-activity', activityPanel({ stats, activity, lang: lang() }));
}

function renderAll() {
  renderHero();
  renderNow();
  renderProjects();
  renderArticles();
  renderLabs();
  renderActivity();
  mountResponsiveCardCarousels();
}

renderAll();
onChange(renderAll);
mountTimeline(qs('#timeline'), career);
mountTestimonials(qs('#testimonials-marquee'), testimonials);
