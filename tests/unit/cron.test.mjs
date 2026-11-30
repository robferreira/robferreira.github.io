import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseCron, nextCronRuns, describeCron, buildCron } from '../../js/rf/lib/cron.js';

describe('cron', () => {
  it('parses 5-field expressions', () => {
    const parsed = parseCron('*/15 9-17 * * 1-5');
    assert.equal(parsed.ok, true);
    assert.ok(parsed.fields.minute.includes(0));
    assert.ok(parsed.fields.minute.includes(15));
    assert.deepEqual(parsed.fields.dayOfWeek, [1, 2, 3, 4, 5]);
  });

  it('builds and describes expressions', () => {
    assert.equal(buildCron({ minute: '0', hour: '12' }), '0 12 * * *');
    const desc = describeCron('0 12 * * *', 'en');
    assert.equal(desc.ok, true);
    assert.match(desc.text, /minute 0/i);
  });

  it('lists next UTC runs', () => {
    const from = new Date('2024-01-01T00:00:00Z');
    const next = nextCronRuns('0 0 * * *', { count: 3, from });
    assert.equal(next.ok, true);
    assert.equal(next.runs.length, 3);
    assert.equal(next.runs[0].toISOString(), '2024-01-02T00:00:00.000Z');
  });

  it('rejects invalid expressions', () => {
    assert.equal(parseCron('* * *').ok, false);
    assert.equal(parseCron('60 * * * *').ok, false);
  });
});
