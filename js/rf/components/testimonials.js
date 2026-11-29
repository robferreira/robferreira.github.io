import { html, render, safeUrl } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { t, pick, onChange } from '../core/i18n.js';

const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

function card(item, hidden = false) {
  return html`<article class="testimonial-card"${hidden ? html` aria-hidden="true"` : ''}>
    <span class="testimonial-avatar" aria-hidden="true">${initials(item.name)}</span>
    <div>
      <blockquote>“${pick(item.quote)}”</blockquote>
      <footer>
        <strong>${item.name}</strong>
        ${item.linkedin ? html`<a class="btn btn-sm btn-ghost" href="${safeUrl(item.linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="${t('home.testimonials.linkedinAria', { name: item.name })}"${hidden ? html` tabindex="-1"` : ''}>${ic('linkedin')}<span>LinkedIn</span></a>` : ''}
      </footer>
    </div>
  </article>`;
}

/** Infinite marquee when there are enough items; static centered row otherwise. */
export function mountTestimonials(container, data) {
  const items = data?.testimonials || [];
  if (!container || !items.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const draw = () => {
    if (items.length < 3 || reduced) {
      render(container, html`<div class="marquee-row is-static">${items.map((i) => card(i))}</div>`);
      return;
    }
    const half = Math.ceil(items.length / 2);
    const rows = [items.slice(0, half), items.slice(half)].filter((r) => r.length);
    render(container, rows.map((row, idx) => html`<div class="marquee-row is-animated${idx ? ' is-reverse' : ''}">
      ${row.map((i) => card(i))}${row.map((i) => card(i, true))}
    </div>`));
  };
  draw();
  onChange(draw);
}
