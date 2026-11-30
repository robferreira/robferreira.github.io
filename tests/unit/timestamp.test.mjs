import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseTimestampInput, formatTimestamp } from '../../js/rf/lib/timestamp.js';

describe('timestamp', () => {
  it('parses seconds and milliseconds', () => {
    const s = parseTimestampInput('1700000000');
    assert.equal(s.ok, true);
    assert.equal(s.inputKind, 'unix-s');
    const ms = parseTimestampInput('1700000000000');
    assert.equal(ms.inputKind, 'unix-ms');
    assert.equal(s.date.getTime(), ms.date.getTime());
  });

  it('formats ISO and unix fields', () => {
    const date = new Date('2024-01-01T00:00:00.000Z');
    const formatted = formatTimestamp(date, 'UTC');
    assert.equal(formatted.ok, true);
    assert.equal(formatted.iso, '2024-01-01T00:00:00.000Z');
    assert.equal(formatted.unixSeconds, 1704067200);
  });

  it('rejects invalid input', () => {
    assert.equal(parseTimestampInput('not-a-date').ok, false);
    assert.equal(parseTimestampInput('').ok, false);
  });
});
