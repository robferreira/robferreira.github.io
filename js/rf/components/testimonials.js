import { html, render, safeUrl } from '../core/dom.js';
import { ic } from '../core/icons.js';
import { t, pick, onChange } from '../core/i18n.js';
import { CARD_CAROUSEL_QUERY, mountResponsiveCardCarousels } from './card-carousel.js';

const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

function card(item) {
  return html`<article class="testimonial-card">
    <span class="testimonial-avatar" aria-hidden="true">${initials(item.name)}</span>
    <div>
      <blockquote>“${pick(item.quote)}”</blockquote>
      <footer>
        <strong>${item.name}</strong>
        ${item.linkedin ? html`<a class="btn btn-sm btn-ghost" href="${safeUrl(item.linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="${t('home.testimonials.linkedinAria', { name: item.name })}">${ic('linkedin')}<span>LinkedIn</span></a>` : ''}
      </footer>
    </div>
  </article>`;
}

/** Split unique items across two rows (same approach as master). */
function splitRows(items) {
  if (items.length <= 1) return { row1: items.slice(), row2: [] };
  const mid = Math.ceil(items.length / 2);
  return { row1: items.slice(0, mid), row2: items.slice(mid) };
}

/**
 * Marquee without cloning cards.
 * Animation crosses the viewport (100vw → -100%), so a single testimonial
 * scrolls once across the screen — more cards only appear when there are more unique items.
 */
export function mountTestimonials(container, data) {
  const items = data?.testimonials || [];
  if (!container || !items.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia(CARD_CAROUSEL_QUERY);

  const draw = () => {
    if (mobile.matches) {
      render(container, html`<div class="card-carousel" data-card-carousel aria-labelledby="testimonials-title">${items.map((i) => card(i))}</div>`);
      mountResponsiveCardCarousels(container);
      return;
    }
    if (reduced) {
      render(container, html`<div class="marquee-row is-static">${items.map((i) => card(i))}</div>`);
      return;
    }
    const { row1, row2 } = splitRows(items);
    render(container, html`
      <div class="marquee-row is-animated">${row1.map((i) => card(i))}</div>
      ${row2.length ? html`<div class="marquee-row is-animated is-reverse">${row2.map((i) => card(i))}</div>` : ''}
    `);
  };
  draw();
  onChange(draw);
  mobile.addEventListener('change', draw);
}
