/** Approximate token helpers used when the CDN tokenizer is unavailable. */
export function estimateTokensHeuristic(text) {
  const value = String(text ?? '');
  if (!value) return { tokens: 0, chars: 0, words: 0 };
  const chars = value.length;
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  // Rough English/Portuguese mix heuristic (~4 chars/token).
  const tokens = Math.max(1, Math.ceil(chars / 4));
  return { tokens, chars, words };
}

export function estimateCostFromTokens(tokens, { inputPerMillion = 0, outputShare = 0 } = {}) {
  const n = Math.max(0, Number(tokens) || 0);
  const price = Math.max(0, Number(inputPerMillion) || 0);
  const asInput = (n / 1_000_000) * price;
  return {
    asInputUsd: asInput,
    asOutputUsd: asInput * Math.max(0, Number(outputShare) || 0) || asInput
  };
}
