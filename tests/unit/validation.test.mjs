import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateEmail, validateLength, normalizeLinkedinSlug } from '../../js/rf/lib/validation.js';

describe('validateEmail', () => {
  it('validates common cases', () => {
    assert.equal(validateEmail(''), 'emailRequired');
    assert.equal(validateEmail('a@b'), 'emailInvalid');
    assert.equal(validateEmail('a@b.com'), null);
  });
});

describe('validateLength', () => {
  it('enforces min and max', () => {
    assert.equal(validateLength('hi', { min: 5 }), 'tooShort');
    assert.equal(validateLength('hello world', { max: 5 }), 'tooLong');
    assert.equal(validateLength('ok', { min: 2, max: 5 }), null);
  });
});

describe('normalizeLinkedinSlug', () => {
  it('strips profile URLs', () => {
    assert.equal(normalizeLinkedinSlug('https://www.linkedin.com/in/foo-bar/'), 'foo-bar');
    assert.equal(normalizeLinkedinSlug('foo-bar'), 'foo-bar');
  });
});
