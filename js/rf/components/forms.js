import { t } from '../core/i18n.js';
import { FORMS } from '../core/site.js';
import { validateEmail, validateLength, normalizeLinkedinSlug } from '../lib/validation.js';

async function postJson(endpoint, body) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json().catch(() => ({}));
}

function fieldError(id, message) {
  const input = document.getElementById(id);
  const error = document.getElementById(`${id}-error`);
  if (!input || !error) return;
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    error.textContent = message;
    error.hidden = false;
  } else {
    input.removeAttribute('aria-invalid');
    error.textContent = '';
    error.hidden = true;
  }
}

function setStatus(el, type, message) {
  if (!el) return;
  el.className = 'notice';
  el.hidden = !message;
  el.textContent = message || '';
  if (type) el.classList.add(`notice-${type}`);
  el.setAttribute('aria-live', type === 'danger' ? 'assertive' : 'polite');
}

function setLoading(button, loading, labelKey, loadingKey) {
  button.disabled = loading;
  button.setAttribute('aria-busy', String(loading));
  const label = button.querySelector('[data-i18n]');
  if (label) label.textContent = t(loading ? loadingKey : labelKey);
}

export function mountContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const cfg = FORMS.contact;
  const email = form.querySelector('#contact-email');
  const message = form.querySelector('#contact-message');
  const counter = form.querySelector('#contact-message-count');
  const status = form.querySelector('#contact-status');
  const submit = form.querySelector('#contact-submit');
  const keys = 'home.contact.form';

  const checkEmail = () => {
    const err = validateEmail(email.value);
    fieldError('contact-email', err ? t(`${keys}.errors.${err}`) : null);
    return !err;
  };
  const checkMessage = () => {
    const err = validateLength(message.value, { min: cfg.minMessageLength });
    const map = { required: 'messageRequired', tooShort: 'messageTooShort' };
    fieldError('contact-message', err ? t(`${keys}.errors.${map[err]}`, { min: cfg.minMessageLength }) : null);
    return !err;
  };
  const updateCount = () => {
    counter.hidden = !message.value.length && document.activeElement !== message;
    counter.textContent = t(`${keys}.charCount`, { current: message.value.length, min: cfg.minMessageLength });
  };

  email.addEventListener('blur', checkEmail);
  message.addEventListener('blur', () => { checkMessage(); updateCount(); });
  message.addEventListener('focus', updateCount);
  message.addEventListener('input', () => { if (message.hasAttribute('aria-invalid')) checkMessage(); updateCount(); });
  email.addEventListener('input', () => { if (email.hasAttribute('aria-invalid')) checkEmail(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(status, null, '');
    if (form.querySelector('#contact-website').value.trim()) return;
    const ok = [checkEmail(), checkMessage()].every(Boolean);
    if (!ok) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setLoading(submit, true, `${keys}.submit`, `${keys}.sending`);
    try {
      await postJson(cfg.endpoint, {
        name: form.querySelector('#contact-name').value.trim(),
        email: email.value.trim(),
        message: message.value.trim(),
        _subject: 'Contato — robferreira.github.io'
      });
      form.reset();
      updateCount();
      setStatus(status, 'success', t(`${keys}.success`));
    } catch {
      setStatus(status, 'danger', t(`${keys}.error`));
    } finally {
      setLoading(submit, false, `${keys}.submit`, `${keys}.sending`);
      status.focus();
    }
  });
}

export function mountTestimonialForm() {
  const toggle = document.getElementById('testimonial-toggle');
  const collapse = document.getElementById('testimonial-collapse');
  const form = document.getElementById('testimonial-form');
  if (!toggle || !collapse || !form) return;
  const cfg = FORMS.testimonials;
  const keys = 'home.testimonials.form';
  const name = form.querySelector('#testimonial-name');
  const quote = form.querySelector('#testimonial-quote');
  const linkedin = form.querySelector('#testimonial-linkedin');
  const counter = form.querySelector('#testimonial-quote-count');
  const status = form.querySelector('#testimonial-status');
  const submit = form.querySelector('#testimonial-submit');

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    collapse.hidden = !open;
    if (open) name.focus();
  });

  const checkName = () => {
    const err = name.value.trim() ? null : 'nameRequired';
    fieldError('testimonial-name', err ? t(`${keys}.errors.${err}`) : null);
    return !err;
  };
  const checkQuote = () => {
    const err = validateLength(quote.value, { min: cfg.minQuoteLength, max: cfg.maxQuoteLength });
    const map = { required: 'quoteRequired', tooShort: 'quoteTooShort', tooLong: 'quoteTooLong' };
    fieldError('testimonial-quote', err ? t(`${keys}.errors.${map[err]}`, { min: cfg.minQuoteLength, max: cfg.maxQuoteLength }) : null);
    return !err;
  };
  const updateCount = () => {
    counter.hidden = !quote.value.length && document.activeElement !== quote;
    counter.textContent = t(`${keys}.charCount`, { current: quote.value.length, max: cfg.maxQuoteLength, min: cfg.minQuoteLength });
  };

  name.addEventListener('blur', checkName);
  quote.addEventListener('blur', () => { checkQuote(); updateCount(); });
  quote.addEventListener('focus', updateCount);
  quote.addEventListener('input', () => { if (quote.hasAttribute('aria-invalid')) checkQuote(); updateCount(); });
  linkedin.addEventListener('blur', () => { linkedin.value = normalizeLinkedinSlug(linkedin.value); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(status, null, '');
    if (form.querySelector('#testimonial-website').value.trim()) return;
    if (![checkName(), checkQuote()].every(Boolean)) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    const slug = normalizeLinkedinSlug(linkedin.value);
    setLoading(submit, true, `${keys}.submit`, `${keys}.sending`);
    try {
      await postJson(cfg.endpoint, {
        name: name.value.trim(),
        quote: quote.value.trim(),
        linkedin: slug ? `${cfg.linkedinPrefix}${slug}/` : '',
        _subject: 'Depoimento — robferreira.github.io'
      });
      form.reset();
      updateCount();
      setStatus(status, 'success', t(`${keys}.success`));
    } catch {
      setStatus(status, 'danger', t(`${keys}.error`));
    } finally {
      setLoading(submit, false, `${keys}.submit`, `${keys}.sending`);
      status.focus();
    }
  });
}
