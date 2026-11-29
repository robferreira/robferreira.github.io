/** Deterministic RAG simulation helpers (no network, no model download). */

export function chunkText(text, { size = 120, overlap = 20 } = {}) {
  const value = String(text ?? '').trim();
  if (!value) return [];
  const chunkSize = Math.max(8, Number(size) || 120);
  const ov = Math.min(Math.max(0, Number(overlap) || 0), chunkSize - 1);
  const chunks = [];
  let start = 0;
  let id = 0;
  while (start < value.length) {
    const end = Math.min(value.length, start + chunkSize);
    chunks.push({ id: `c${id}`, start, end, text: value.slice(start, end) });
    id += 1;
    if (end >= value.length) break;
    start = end - ov;
  }
  return chunks;
}

/** Tiny bag-of-words embedding for demo similarity (not a real model). */
export function embedText(text, dim = 32) {
  const vec = new Array(dim).fill(0);
  const tokens = String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/i)
    .filter(Boolean);
  for (const tok of tokens) {
    let h = 2166136261;
    for (let i = 0; i < tok.length; i += 1) {
      h ^= tok.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % dim;
    vec[idx] += 1;
  }
  const norm = Math.hypot(...vec) || 1;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom ? dot / denom : 0;
}

export function retrieve(chunks, query, { topK = 3 } = {}) {
  const q = embedText(query);
  return chunks
    .map((chunk) => ({
      ...chunk,
      score: cosineSimilarity(q, embedText(chunk.text)),
      embedding: embedText(chunk.text)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, topK));
}

export function buildRagPrompt({ system, query, contexts }) {
  const ctx = contexts.map((c, i) => `[${i + 1}] ${c.text}`).join('\n\n');
  return `${system || 'Answer using only the provided context.'}\n\nContext:\n${ctx}\n\nQuestion: ${query}\nAnswer:`;
}
