import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { estimateTokensHeuristic } from '../../js/rf/lib/tokens.js';

describe('tokens heuristic', () => {
  it('returns zeros for empty input', () => {
    assert.deepEqual(estimateTokensHeuristic(''), { tokens: 0, chars: 0, words: 0 });
  });

  it('estimates from character length', () => {
    const result = estimateTokensHeuristic('abcd efgh');
    assert.equal(result.chars, 9);
    assert.equal(result.words, 2);
    assert.equal(result.tokens, 3);
  });
});
