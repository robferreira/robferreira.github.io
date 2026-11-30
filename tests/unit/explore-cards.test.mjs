import assert from 'node:assert/strict';
import test from 'node:test';
import { exploreCards } from '../../js/rf/home/explore-cards.js';

test('Terminal abre a seção e Robinson AI a encerra', () => {
  assert.equal(exploreCards[0].href, '/terminal/');
  assert.equal(exploreCards.at(-1).href, '/assistant/');
  assert.equal(exploreCards.at(-1).title, 'Robinson AI');
});

test('Command Palette e Knowledge Graph mantêm a ordem relativa', () => {
  const middle = exploreCards.slice(1, -1).map((card) => card.title);
  assert.deepEqual(middle, ['Command Palette', 'Knowledge Graph']);
});
