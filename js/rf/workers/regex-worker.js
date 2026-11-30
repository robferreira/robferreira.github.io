/* Isolated regex execution to protect the UI from catastrophic backtracking. */
self.onmessage = (event) => {
  const { id, pattern, flags, text, maxMatches = 200 } = event.data || {};
  const started = Date.now();
  try {
    const unique = [...new Set(String(flags || '').replace(/[^gimsuy]/g, '').split(''))].join('');
    const re = new RegExp(pattern, unique.includes('g') ? unique : `${unique}g`);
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
        self.postMessage({ id, ok: true, matches, truncated: true, ms: Date.now() - started, flags: unique });
        return;
      }
    }
    self.postMessage({ id, ok: true, matches, truncated: false, ms: Date.now() - started, flags: unique });
  } catch (err) {
    self.postMessage({ id, ok: false, error: err.message || 'regex_error', ms: Date.now() - started });
  }
};
