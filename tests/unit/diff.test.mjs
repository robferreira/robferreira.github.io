import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { diffLines, diffStats } from '../../js/rf/lib/diff.js';

describe('diff', () => {
  it('detects additions and removals', () => {
    const ops = diffLines('a\nb\nc', 'a\nx\nc');
    const stats = diffStats(ops);
    assert.equal(stats.removed, 1);
    assert.equal(stats.added, 1);
    assert.ok(stats.equal >= 2);
  });

  it('handles identical input', () => {
    const ops = diffLines('same\n', 'same\n');
    assert.equal(ops.length, 1);
    assert.equal(ops[0].type, 'equal');
  });
});
