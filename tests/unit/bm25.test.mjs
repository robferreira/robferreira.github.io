import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildBm25Index, bm25Search, tokenize } from '../../js/rf/lib/bm25.js';

describe('bm25', () => {
  it('tokenizes and drops stopwords', () => {
    assert.deepEqual(tokenize('The Big Data and AI'), ['big', 'data', 'ai']);
  });

  it('ranks relevant documents higher', () => {
    const docs = [
      { id: 'a', text: 'Guitar music and ukulele hobbies' },
      { id: 'b', text: 'Big Data platforms and analytics at banks' },
      { id: 'c', text: 'Muay Thai training sessions' }
    ];
    const index = buildBm25Index(docs, { textOf: (d) => d.text });
    const hits = bm25Search(index, 'big data analytics', { limit: 2 });
    assert.equal(hits[0].doc.id, 'b');
    assert.ok(hits[0].score > 0);
  });
});
