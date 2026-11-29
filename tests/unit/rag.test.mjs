import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chunkText, embedText, cosineSimilarity, retrieve, buildRagPrompt } from '../../js/rf/lib/rag.js';

describe('rag', () => {
  it('chunks with overlap', () => {
    const chunks = chunkText('abcdefghijklmnop', { size: 8, overlap: 2 });
    assert.ok(chunks.length >= 3);
    assert.equal(chunks[0].text, 'abcdefgh');
  });

  it('embeds and ranks related text higher', () => {
    const chunks = chunkText('Big Data pipelines and analytics. Guitar music hobbies. Muay Thai training.', { size: 40, overlap: 5 });
    const hits = retrieve(chunks, 'data analytics', { topK: 1 });
    assert.equal(hits.length, 1);
    assert.match(hits[0].text.toLowerCase(), /data|analytics|pipelines/);
    assert.ok(cosineSimilarity(embedText('ai'), embedText('ai')) > 0.99);
  });

  it('builds a prompt with contexts', () => {
    const prompt = buildRagPrompt({
      system: 'Use context.',
      query: 'Who?',
      contexts: [{ text: 'Robinson' }]
    });
    assert.match(prompt, /Robinson/);
    assert.match(prompt, /Who\?/);
  });
});
