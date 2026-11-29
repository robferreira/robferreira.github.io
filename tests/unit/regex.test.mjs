import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegex, execRegex, normalizeFlags } from '../../js/rf/lib/regex.js';

describe('regex', () => {
  it('normalizes and validates flags', () => {
    assert.equal(normalizeFlags('giigx'), 'gi');
    assert.equal(validateRegex('(', 'g').ok, false);
    assert.equal(validateRegex('\\d+', 'gi').ok, true);
  });

  it('finds matches and groups with a cap', () => {
    const result = execRegex('(\\w+)', 'one two three', 'g', { maxMatches: 2 });
    assert.equal(result.ok, true);
    assert.equal(result.matches.length, 2);
    assert.equal(result.truncated, true);
    assert.equal(result.matches[0].groups[0], 'one');
  });
});
