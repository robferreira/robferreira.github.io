import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseJson, formatJson, minifyJson, highlightJson, lineColAt } from '../../js/rf/lib/json.js';

describe('parseJson / formatJson / minifyJson', () => {
  it('formats and minifies valid JSON', () => {
    const src = '{"a":1,"b":[true,null]}';
    assert.equal(formatJson(src).text, '{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}');
    assert.equal(minifyJson('{\n  "a": 1\n}').text, '{"a":1}');
  });

  it('rejects empty and invalid JSON', () => {
    assert.equal(parseJson('').ok, false);
    assert.equal(parseJson('{').ok, false);
    assert.equal(typeof parseJson('{').error, 'string');
  });

  it('does not evaluate code', () => {
    assert.equal(parseJson('{"x": __proto__}').ok, false);
  });
});

describe('highlightJson', () => {
  it('escapes HTML and wraps tokens', () => {
    const html = highlightJson('{"a":"<b>", "n":1, "ok":true, "z":null}');
    assert.match(html, /tok-key/);
    assert.match(html, /tok-string/);
    assert.match(html, /tok-number/);
    assert.match(html, /tok-boolean/);
    assert.match(html, /tok-null/);
    assert.ok(!html.includes('<b>'));
    assert.ok(html.includes('&lt;b&gt;'));
  });
});

describe('lineColAt', () => {
  it('maps a character position to line/column', () => {
    assert.deepEqual(lineColAt('ab\ncde', 4), { line: 2, column: 2 });
  });
});
