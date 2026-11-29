import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../../js/rf/lib/markdown.js';

describe('renderMarkdown', () => {
  it('escapes HTML and formats basics', () => {
    const html = renderMarkdown('# Title\n\nHello **world** and `code`\n\n- item\n\n[site](https://example.com)\n\n<script>x</script>');
    assert.match(html, /<h1>Title<\/h1>/);
    assert.match(html, /<strong>world<\/strong>/);
    assert.match(html, /<code>code<\/code>/);
    assert.match(html, /<li>item<\/li>/);
    assert.match(html, /href="https:\/\/example.com\/?"/);
    assert.ok(!html.includes('<script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });

  it('blocks javascript URLs', () => {
    const html = renderMarkdown('[x](javascript:alert(1))');
    assert.match(html, /href="#"/);
  });
});
