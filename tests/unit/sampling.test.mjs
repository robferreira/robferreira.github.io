import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { softmax, applyTopK, applyTopP, sampleDistribution } from '../../js/rf/lib/sampling.js';

describe('sampling', () => {
  it('softmax sums to 1', () => {
    const probs = softmax([1, 2, 3], 1);
    assert.ok(Math.abs(probs.reduce((a, b) => a + b, 0) - 1) < 1e-9);
    assert.ok(probs[2] > probs[1]);
  });

  it('higher temperature flattens the distribution', () => {
    const sharp = softmax([3, 1, 0], 0.5);
    const flat = softmax([3, 1, 0], 2);
    assert.ok(sharp[0] > flat[0]);
  });

  it('applies top-k and top-p', () => {
    const base = softmax([5, 4, 0.1, 0.05], 1);
    const k = applyTopK(base, 2);
    assert.equal(k.filter((p) => p > 0).length, 2);
    const p = applyTopP(base, 0.5);
    assert.ok(p.filter((x) => x > 0).length >= 1);
    const sampled = sampleDistribution([5, 4, 0.1], { temperature: 1, topK: 2, topP: 1 });
    assert.equal(sampled.filter((x) => x > 0).length, 2);
  });
});
