const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns an error code ('emailRequired' | 'emailInvalid') or null. */
export function validateEmail(value) {
  const v = String(value ?? '').trim();
  if (!v) return 'emailRequired';
  if (v.length > 254 || !EMAIL_REGEX.test(v)) return 'emailInvalid';
  return null;
}

/** Returns 'required' | 'tooShort' | 'tooLong' | null for a trimmed text. */
export function validateLength(value, { min = 0, max = Infinity } = {}) {
  const v = String(value ?? '').trim();
  if (!v) return 'required';
  if (v.length < min) return 'tooShort';
  if (v.length > max) return 'tooLong';
  return null;
}

export function normalizeLinkedinSlug(value) {
  return String(value ?? '')
    .trim()
    .replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, '')
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^\w\-.%]/g, '');
}
