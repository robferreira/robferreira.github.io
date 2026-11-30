import { normalize } from './fuzzy.js';

const STOP = new Set(['a', 'o', 'os', 'as', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'um', 'uma', 'para', 'com', 'no', 'na', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'is', 'are', 'at']);

export function tokenize(text) {
  return normalize(text)
    .split(/[^a-z0-9]+/i)
    .filter((t) => t && t.length > 1 && !STOP.has(t));
}

export function buildBm25Index(documents, { textOf } = {}) {
  const docs = documents.map((doc, i) => {
    const text = textOf ? textOf(doc) : String(doc.text ?? doc);
    const tokens = tokenize(text);
    const tf = new Map();
    for (const tok of tokens) tf.set(tok, (tf.get(tok) || 0) + 1);
    return { id: doc.id ?? i, doc, tokens, tf, length: tokens.length };
  });
  const df = new Map();
  for (const d of docs) {
    for (const tok of d.tf.keys()) df.set(tok, (df.get(tok) || 0) + 1);
  }
  const avgdl = docs.reduce((s, d) => s + d.length, 0) / (docs.length || 1);
  return { docs, df, avgdl, n: docs.length };
}

/** BM25 ranking. k1/b are classic defaults. */
export function bm25Search(index, query, { k1 = 1.5, b = 0.75, limit = 8 } = {}) {
  const qTokens = tokenize(query);
  if (!qTokens.length || !index.n) return [];
  const scores = index.docs.map((d) => {
    let score = 0;
    for (const term of qTokens) {
      const f = d.tf.get(term) || 0;
      if (!f) continue;
      const df = index.df.get(term) || 0;
      const idf = Math.log(1 + (index.n - df + 0.5) / (df + 0.5));
      const denom = f + k1 * (1 - b + (b * d.length) / index.avgdl);
      score += idf * ((f * (k1 + 1)) / denom);
    }
    return { doc: d.doc, score, id: d.id };
  });
  return scores
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
