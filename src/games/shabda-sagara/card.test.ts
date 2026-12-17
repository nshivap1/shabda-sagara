import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APP_URL } from '@sdk';
import { SIGN, cardLink, copyText, resultCard } from './card';

test('result card: Krillion\'s shape — "‹name› #‹dive› 🌊 ‹points›", one emoji per prompt, then the link', () => {
  const card = resultCard('शब्दसागरः', 3, 375, '🪸🦪🐟💎🫧🪸🐟', 'https://example.org/');
  assert.equal(card, 'शब्दसागरः #3 🌊 375\n🪸🦪🐟💎🫧🪸🐟\nhttps://example.org/');
  assert.equal(SIGN, '🌊');
});

test('result card: an endless or practice dive says ∞ (as Krillion), and a card with no link has two lines', () => {
  assert.equal(resultCard('शब्दसागरः', null, 40, '🫧⬛🐚⬛⬛⬛🐟', null), 'शब्दसागरः ∞ 🌊 40\n🫧⬛🐚⬛⬛⬛🐟');
});

test('card link: in the Samskuru app, the game there; in a framed single-game build, none', () => {
  const g = globalThis as { __SAMSKURU_GAME__?: unknown; location?: unknown; top?: unknown; self?: unknown };
  const saved = { game: g.__SAMSKURU_GAME__, location: g.location, top: g.top, self: g.self };
  try {
    delete g.__SAMSKURU_GAME__;
    assert.equal(cardLink('shabda-sagara'), `${APP_URL}/#/play/shabda-sagara`);
    g.__SAMSKURU_GAME__ = 'shabda-sagara';
    g.location = { protocol: 'https:', origin: 'https://sabdasagara.example', pathname: '/' };
    g.self = {};
    g.top = {};
    assert.equal(cardLink('shabda-sagara'), null, 'inside a frame there is no address a friend could open');
    g.top = g.self;
    assert.equal(cardLink('shabda-sagara'), 'https://sabdasagara.example/');
  } finally {
    if (saved.game === undefined) delete g.__SAMSKURU_GAME__;
    else g.__SAMSKURU_GAME__ = saved.game;
    g.location = saved.location;
    g.top = saved.top;
    g.self = saved.self;
  }
});

test('copy: the Clipboard API when it works; false (show the card by hand) when nothing can copy', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const put = (value: unknown): void => void Object.defineProperty(globalThis, 'navigator', { configurable: true, value });
  try {
    const written: string[] = [];
    put({ clipboard: { writeText: async (t: string) => void written.push(t) } });
    assert.equal(await copyText('x'), true);
    assert.deepEqual(written, ['x']);
    put({ clipboard: { writeText: async () => Promise.reject(new Error('NotAllowedError')) } });
    assert.equal(await copyText('x'), false, 'no document to fall back on here');
    put(undefined);
    assert.equal(await copyText('x'), false);
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original);
    else delete (globalThis as { navigator?: unknown }).navigator;
  }
});
