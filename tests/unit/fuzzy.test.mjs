import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fuzzyScore, fuzzySearch, normalize } from '../../js/rf/lib/fuzzy.js';

describe('normalize', () => {
  it('strips accents', () => {
    assert.equal(normalize('José'), 'jose');
  });
});

describe('fuzzyScore', () => {
  it('prefers contiguous and prefix matches', () => {
    assert.ok(fuzzyScore('json', 'JSON Formatter') > fuzzyScore('json', 'jwt decoder'));
    assert.equal(fuzzyScore('xyz', 'abc'), null);
  });
});

describe('fuzzySearch', () => {
  it('ranks by relevance', () => {
    const items = [
      { name: 'JWT Decoder' },
      { name: 'JSON Formatter' },
      { name: 'Cron Builder' }
    ];
    const result = fuzzySearch('json', items, (i) => [i.name]);
    assert.equal(result[0].name, 'JSON Formatter');
  });
});
