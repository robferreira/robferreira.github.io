const FLAG_SET = new Set(['g', 'i', 'm', 's', 'u', 'y', 'd']);

export function normalizeFlags(flags) {
  const unique = [...new Set(String(flags ?? '').split('').filter((f) => FLAG_SET.has(f)))];
  return unique.sort().join('');
}

export function validateRegex(pattern, flags = '') {
  const normalized = normalizeFlags(flags);
  try {
    // eslint-disable-next-line no-new
    new RegExp(pattern, normalized);
    return { ok: true, flags: normalized };
  } catch (err) {
    return { ok: false, error: err.message, flags: normalized };
  }
}

/**
 * Runs a regex against text with a hard match cap.
 * Prefer the Web Worker wrapper in tools for untrusted / catastrophic patterns.
 */
export function execRegex(pattern, text, flags = '', { maxMatches = 200 } = {}) {
  const check = validateRegex(pattern, flags);
  if (!check.ok) return check;
  const re = new RegExp(pattern, check.flags.includes('g') ? check.flags : `${check.flags}g`);
  const matches = [];
  let match;
  let guard = 0;
  while ((match = re.exec(text)) !== null) {
    matches.push({
      index: match.index,
      length: match[0].length,
      match: match[0],
      groups: match.slice(1),
      named: match.groups || null
    });
    if (match[0].length === 0) re.lastIndex += 1;
    guard += 1;
    if (guard >= maxMatches) {
      return { ok: true, flags: check.flags, matches, truncated: true };
    }
  }
  return { ok: true, flags: check.flags, matches, truncated: false };
}
