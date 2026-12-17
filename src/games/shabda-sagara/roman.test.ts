/**
 * Typing in English letters with the game's own dictionary (Game.tsx: createRomanIndex(romanWords())): the first
 * candidate is the answer a player meant, and the candidates are words the entry can hold.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRomanIndex, romanCandidates, romanSpelling, sameSpelling } from '@sanskrit';
import { loadKosha } from './kosha';
import { romanWords } from './content';
import { typeDevanagari, typedLength } from './input';
import { MAX_TYPED_AKSHARAS } from './light';
import { readFileSync } from 'node:fs';

const ROMAN_INTENDED: readonly (readonly [input: string, meant: string])[] = (JSON.parse(readFileSync(new URL('./roman-typing.fixture.json', import.meta.url), 'utf8')) as { rows: [string, string][] }).rows;

await loadKosha();
const t0 = performance.now();
const INDEX = createRomanIndex(romanWords());
INDEX.step(Infinity);
const BUILD_MS = performance.now() - t0;

test('the dictionary is the whole game vocabulary and builds quickly', () => {
  assert.ok(INDEX.size > 20000, `${INDEX.size} words`);
  assert.ok(BUILD_MS < 4000, `${Math.round(BUILD_MS)} ms`);
});

test('904 spellings of 595 familiar answers: the meant word comes first (≥ 98.5%; the rest are real ambiguities: sa is सः or सा) and always in the first three', () => {
  let first = 0;
  const misses: string[] = [];
  for (const [input, meant] of ROMAN_INTENDED) {
    const got = romanCandidates(input, { index: INDEX, limit: 5, ruleCost: 3 }).map((c) => c.text);
    if (sameSpelling(got[0] ?? '', meant)) first++;
    else misses.push(`${input} → ${got.slice(0, 3).join(' ')} (meant ${meant})`);
    assert.ok(got.slice(0, 3).some((g) => sameSpelling(g, meant)), `${input}: ${meant} not in ${got.join(' ')}`);
  }
  assert.ok(first >= Math.floor(ROMAN_INTENDED.length * 0.985), `${first}/${ROMAN_INTENDED.length}; ${misses.join('; ')}`);
});

test('a word typed without its ending offers the nominative, never a bare stem (krishna → कृष्णः, not कृष्ण)', () => {
  for (const [input, want] of [['krishna', 'कृष्णः'], ['arjun', 'अर्जुनः'], ['vishnu', 'विष्णुः'], ['ganesh', 'गणेशः'], ['hanuman', 'हनुमान्'], ['ganga', 'गङ्गा'], ['jnana', 'ज्ञानम्'], ['pustaka', 'पुस्तकम्']] as const) {
    const got = romanCandidates(input, { index: INDEX, ruleCost: 3 }).map((c) => c.text);
    assert.ok(got.slice(0, 2).includes(want), `${input}: ${got.join(' ')}`);
  }
  // typed without the visarga, the nominative is the first candidate for most familiar answers (the rest are real
  // ambiguities: rama is रमा as well as रामः)
  let first = 0;
  const bare = ROMAN_INTENDED.filter(([i, m]) => i.endsWith('h') && m.endsWith('ः'));
  for (const [input, meant] of bare) if (sameSpelling(romanCandidates(input.slice(0, -1), { index: INDEX })[0]?.text ?? '', meant)) first++;
  assert.ok(first >= bare.length * 0.92, `${first}/${bare.length}`);
});

test('how a word is typed (a hint put into the field) reads back as that word', () => {
  for (const [, meant] of ROMAN_INTENDED.slice(0, 300)) assert.ok(romanCandidates(romanSpelling(meant), { index: INDEX, limit: 3 }).some((c) => sameSpelling(c.text, meant)), meant);
});

test('every candidate can be held by the entry as it is, or is adapted the way the game adapts it', () => {
  for (const [input] of ROMAN_INTENDED.slice(0, 400))
    for (const c of romanCandidates(input, { index: INDEX })) {
      const held = typeDevanagari('', c.text);
      if (typedLength(held) <= MAX_TYPED_AKSHARAS) assert.ok(held !== '', `${input}: ${c.text}`);
    }
});

test('lookups are fast enough to run on every key press', () => {
  const t = performance.now();
  for (const [input] of ROMAN_INTENDED) romanCandidates(input, { index: INDEX });
  const per = (performance.now() - t) / ROMAN_INTENDED.length;
  assert.ok(per < 3, `${per.toFixed(2)} ms per word`);
});
