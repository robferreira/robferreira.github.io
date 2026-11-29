import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { estimateLlmCost, compareModels } from '../../js/rf/lib/llm-cost.js';

describe('llm-cost', () => {
  it('estimates per-request and monthly costs', () => {
    const result = estimateLlmCost({
      inputTokens: 1_000_000,
      outputTokens: 1_000_000,
      inputPerMillion: 1,
      outputPerMillion: 2,
      requestsPerDay: 10,
      usdToBrl: 5
    });
    assert.equal(result.perRequestUsd, 3);
    assert.equal(result.dailyUsd, 30);
    assert.equal(result.monthlyUsd, 900);
    assert.equal(result.perRequestBrl, 15);
  });

  it('compares models', () => {
    const rows = compareModels(
      [
        { id: 'a', name: 'A', inputPerMillion: 1, outputPerMillion: 1 },
        { id: 'b', name: 'B', inputPerMillion: 2, outputPerMillion: 2 }
      ],
      { inputTokens: 1_000_000, outputTokens: 0, requestsPerDay: 1 }
    );
    assert.equal(rows[0].perRequestUsd, 1);
    assert.equal(rows[1].perRequestUsd, 2);
  });
});
