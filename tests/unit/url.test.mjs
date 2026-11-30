import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { encodeUrlComponent, decodeUrlComponent, analyzeUrl } from '../../js/rf/lib/url.js';

describe('url', () => {
  it('encodes and decodes components', () => {
    const enc = encodeUrlComponent('a b&c');
    assert.equal(enc.text, 'a%20b%26c');
    assert.equal(decodeUrlComponent(enc.text).text, 'a b&c');
  });

  it('analyzes absolute URLs and query strings', () => {
    const abs = analyzeUrl('https://example.com/path?x=1&y=two#z');
    assert.equal(abs.ok, true);
    assert.equal(abs.hostname, 'example.com');
    assert.deepEqual(abs.params, [{ key: 'x', value: '1' }, { key: 'y', value: 'two' }]);

    const qs = analyzeUrl('?q=data+ai');
    assert.equal(qs.ok, true);
    assert.equal(qs.params[0].value, 'data ai');
  });
});
