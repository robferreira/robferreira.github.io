import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { encodeBase64, decodeBase64 } from '../../js/rf/lib/base64.js';

describe('base64', () => {
  it('round-trips UTF-8 text', () => {
    const src = 'Robinson — Data & AI 🚀';
    const enc = encodeBase64(src);
    assert.equal(enc.ok, true);
    const dec = decodeBase64(enc.text);
    assert.equal(dec.ok, true);
    assert.equal(dec.text, src);
  });

  it('supports url-safe alphabet', () => {
    const enc = encodeBase64('<<??>>', { urlSafe: true });
    assert.equal(enc.ok, true);
    assert.ok(!enc.text.includes('+'));
    assert.ok(!enc.text.includes('/'));
    const dec = decodeBase64(enc.text, { urlSafe: true });
    assert.equal(dec.text, '<<??>>');
  });

  it('rejects invalid input', () => {
    assert.equal(decodeBase64('!!!').ok, false);
    assert.equal(decodeBase64('').ok, false);
  });
});
