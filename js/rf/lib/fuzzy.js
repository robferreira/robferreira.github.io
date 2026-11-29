export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Scores how well `query` matches `text` as an ordered subsequence.
 * Returns null when not every query character is found. Higher is better.
 */
export function fuzzyScore(query, text) {
  const q = normalize(query).replace(/\s+/g, '');
  const s = normalize(text);
  if (!q) return 0;
  if (!s) return null;

  const direct = s.indexOf(q);
  if (direct >= 0) {
    const wordStart = direct === 0 || /[\s\-_/.]/.test(s[direct - 1]);
    return 1000 - direct + (wordStart ? 200 : 0) - (s.length - q.length) * 0.5;
  }

  let score = 0;
  let qi = 0;
  let prev = -2;
  for (let si = 0; si < s.length && qi < q.length; si += 1) {
    if (s[si] !== q[qi]) continue;
    const boundary = si === 0 || /[\s\-_/.]/.test(s[si - 1]);
    score += 10 + (si === prev + 1 ? 15 : 0) + (boundary ? 20 : 0);
    prev = si;
    qi += 1;
  }
  if (qi < q.length) return null;
  return score - s.length * 0.2;
}

/** Ranks items by the best score among the strings returned by `fields(item)`. */
export function fuzzySearch(query, items, fields, limit = 50) {
  if (!normalize(query).trim()) return items.slice(0, limit);
  return items
    .map((item) => {
      const values = fields(item).filter(Boolean);
      let best = null;
      values.forEach((value, index) => {
        const sc = fuzzyScore(query, value);
        if (sc != null) {
          const weighted = sc - index * 5;
          if (best == null || weighted > best) best = weighted;
        }
      });
      return { item, score: best };
    })
    .filter((r) => r.score != null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.item);
}
