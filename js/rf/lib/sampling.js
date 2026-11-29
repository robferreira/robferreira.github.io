/** Softmax / sampling helpers for the Model Parameters Playground (pure math). */

export function softmax(logits, temperature = 1) {
  const temp = Math.max(0.01, Number(temperature) || 1);
  const scaled = logits.map((x) => x / temp);
  const max = Math.max(...scaled);
  const exps = scaled.map((x) => Math.exp(x - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((x) => x / sum);
}

export function applyTopK(probs, k) {
  const n = probs.length;
  const kk = Math.min(Math.max(1, Number(k) || n), n);
  const indexed = probs.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p);
  const kept = new Set(indexed.slice(0, kk).map((x) => x.i));
  const filtered = probs.map((p, i) => (kept.has(i) ? p : 0));
  const sum = filtered.reduce((a, b) => a + b, 0) || 1;
  return filtered.map((p) => p / sum);
}

export function applyTopP(probs, p) {
  const threshold = Math.min(1, Math.max(0, Number(p) || 1));
  const indexed = probs.map((prob, i) => ({ prob, i })).sort((a, b) => b.prob - a.prob);
  let cum = 0;
  const kept = new Set();
  for (const item of indexed) {
    kept.add(item.i);
    cum += item.prob;
    if (cum >= threshold) break;
  }
  const filtered = probs.map((prob, i) => (kept.has(i) ? prob : 0));
  const sum = filtered.reduce((a, b) => a + b, 0) || 1;
  return filtered.map((prob) => prob / sum);
}

export function truncateByMaxTokens(tokens, maxTokens) {
  const max = Math.max(0, Number(maxTokens) || 0);
  return tokens.slice(0, max);
}

export function sampleDistribution(logits, { temperature = 1, topK = null, topP = 1 } = {}) {
  let probs = softmax(logits, temperature);
  if (topK != null && topK > 0) probs = applyTopK(probs, topK);
  if (topP < 1) probs = applyTopP(probs, topP);
  return probs;
}
