import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashText, supportedHashAlgos } from '../../js/rf/lib/hash.js';

describe('hash', () => {
  it('lists supported algorithms', () => {
    assert.deepEqual(supportedHashAlgos(), ['SHA-256', 'SHA-384', 'SHA-512']);
  });

  it('hashes known SHA-256 vectors', async () => {
    const result = await hashText('abc', 'SHA-256');
    assert.equal(result.ok, true);
    assert.equal(result.hex, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('rejects unsupported algorithms', async () => {
    const result = await hashText('x', 'MD5');
    assert.equal(result.ok, false);
  });
});
