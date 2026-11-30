/**
 * Safe JSON formatting / validation without eval.
 * Returns `{ ok, value?, text?, error?, position? }`.
 */
export function parseJson(input) {
  const text = String(input ?? '');
  if (!text.trim()) return { ok: false, error: 'empty', position: 0 };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (err) {
    const match = String(err.message).match(/position\s+(\d+)/i);
    return { ok: false, error: err.message, position: match ? Number(match[1]) : null };
  }
}

export function formatJson(input, space = 2) {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  return { ok: true, value: parsed.value, text: JSON.stringify(parsed.value, null, space) };
}

export function minifyJson(input) {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  return { ok: true, value: parsed.value, text: JSON.stringify(parsed.value) };
}

/** Escapes HTML and wraps JSON tokens in span.tok-* classes. */
export function highlightJson(text) {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  return String(text).replace(
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\b(null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|([{}\[\],])/g,
    (match, string, colon, bool, nul, punct) => {
      if (string) {
        return colon
          ? `<span class="tok-key">${esc(string)}</span>${esc(colon)}`
          : `<span class="tok-string">${esc(string)}</span>`;
      }
      if (bool) return `<span class="tok-boolean">${bool}</span>`;
      if (nul) return `<span class="tok-null">${nul}</span>`;
      if (punct) return `<span class="tok-punct">${esc(punct)}</span>`;
      return `<span class="tok-number">${esc(match)}</span>`;
    }
  );
}

export function lineColAt(text, position) {
  if (position == null || position < 0) return null;
  const slice = text.slice(0, position);
  const lines = slice.split(/\n/);
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}
