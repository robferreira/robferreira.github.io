import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { uuidV4, uuidV7, generateUuids } from '../../js/rf/lib/uuid.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('uuid', () => {
  it('generates v4 with correct version/variant bits', () => {
    const id = uuidV4();
    assert.match(id, UUID_RE);
    assert.equal(id[14], '4');
    assert.ok(['8', '9', 'a', 'b'].includes(id[19]));
  });

  it('generates v7 with version 7', () => {
    const id = uuidV7(1_700_000_000_000);
    assert.match(id, UUID_RE);
    assert.equal(id[14], '7');
  });

  it('batches with a hard cap', () => {
    const list = generateUuids({ version: 4, count: 1000 });
    assert.equal(list.length, 500);
    assert.equal(new Set(list).size, 500);
  });
});
