import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { decodeJwt } from '../../js/rf/lib/jwt.js';

const HEADER = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
const PAYLOAD = Buffer.from(JSON.stringify({ sub: 'rf', exp: 2000000000, iat: 1700000000 })).toString('base64url');

describe('decodeJwt', () => {
  it('decodes header and payload without verifying signature', () => {
    const result = decodeJwt(`${HEADER}.${PAYLOAD}.sig`);
    assert.equal(result.ok, true);
    assert.equal(result.header.alg, 'none');
    assert.equal(result.payload.sub, 'rf');
    assert.equal(result.signature, 'sig');
    assert.equal(result.meta.warning, 'decode_only');
    assert.equal(result.meta.expired, false);
  });

  it('rejects empty and malformed tokens', () => {
    assert.equal(decodeJwt('').ok, false);
    assert.equal(decodeJwt('only-one-part').ok, false);
  });
});
