import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VOCAB } from '@content/vocab';
import { transliterate, validateDeva } from '@sanskrit';
import { createRng } from '@sdk';
import { BACKSPACE, applyKey, keysFor } from '@ui';
import { isDevanagari, isRomanKey, typeAny, typeDevanagari, typeRoman, typedLength } from './input';

const roman = (keys: string, start = ''): string => [...keys].reduce((t, ch) => typeRoman(t, ch), start);
const word = (id: string): string => {
  const v = VOCAB.find((x) => x.id === id);
  assert.ok(v, `vocab ${id}`);
  return v.sa;
};

test('Roman typing: Harvard-Kyoto letters give the pack spelling, key by key', () => {
  const cases: [string, string][] = [
    ['gacchati', word('gacchati')],
    ['paThati', word('pathati')],
    ['gajaH', word('gaja')],
    ['vRkSaH', word('vrksa')],
    ['phalam', word('phala')],
    ['pitA', word('pitr')],
    ['nadI', word('nadi')],
    ['samudraH', word('samudra')],
    ['ratnam', word('ratna')],
  ];
  assert.ok(cases.length > 0);
  for (const [keys, want] of cases) assert.equal(roman(keys), want, keys);
});

test('Roman typing: conveniences aa ii uu, sh, Sh, w, x and the colon', () => {
  assert.equal(roman('pitaa'), word('pitr'));
  assert.equal(roman('nadii'), word('nadi'));
  // what a learner who has never seen Harvard-Kyoto types: ee and oo for the long vowels
  assert.equal(roman('nadee'), word('nadi'));
  assert.equal(roman('bhoomiH'), word('bhumi'));
  assert.equal(roman('vadhuu'), roman('vadhU'));
  assert.equal(roman('shabdaH'), word('sabda'));
  assert.equal(roman('vRkShaH'), word('vrksa'));
  assert.equal(roman('wRkSaH'), word('vrksa'));
  assert.equal(roman('vRxaH'), word('vrksa'));
  assert.equal(roman('gaja:'), word('gaja'));
  // ai / au stay diphthongs: the doubling rule must not touch them
  assert.equal(roman('kai'), transliterate('kai', 'hk', 'deva'));
  assert.equal(roman('kaii'), roman('kai') + transliterate('i', 'hk', 'deva'));
  assert.equal(roman('kau'), transliterate('kau', 'hk', 'deva'));
});

test('Roman typing: every prefix of every key sequence is well-formed Devanagari; unknown keys change nothing', () => {
  const rng = createRng(11);
  const sample = rng.sample(VOCAB.filter((v) => !/\s/.test(v.sa)), 150);
  assert.equal(sample.length, 150);
  for (const v of sample) {
    const hk = transliterate(v.sa, 'deva', 'hk');
    let t = '';
    for (const ch of hk) {
      const next = typeRoman(t, ch);
      assert.ok(next === '' || (isDevanagari(next) && validateDeva(next).ok), `${v.sa}: after "${ch}" got "${next}"`);
      t = next;
    }
    assert.equal(t, v.sa, `${hk} should type ${v.sa}`);
  }
  for (const ch of ['q', 'f', 'Z', '1', ' ', '.', '-', 'é', '']) {
    assert.equal(isRomanKey(ch), false, ch);
    assert.equal(typeRoman(word('gaja'), ch), word('gaja'));
  }
  assert.equal(isRomanKey('a'), true);
});

test('mixing on-screen keys, Roman keys and backspace keeps the entry well-formed', () => {
  const rng = createRng(5);
  const deva = keysFor(word('gacchati') + word('vrksa') + word('samudra'));
  const latin = [...'aAiIuUReoMHkgcjTDNtdnpbmyrlvzSsh'];
  for (let run = 0; run < 200; run++) {
    let t = '';
    for (let i = 0; i < 12; i++) {
      const r = rng.int(10);
      if (r < 4) t = applyKey(t, rng.pick(deva));
      else if (r < 9) t = typeRoman(t, rng.pick(latin));
      else t = applyKey(t, BACKSPACE);
      assert.ok(t === '' || isDevanagari(t), `not Devanagari: "${t}"`);
    }
    // whatever was typed, a Roman key never corrupts it
    const after = typeRoman(t, 'a');
    assert.ok(after === '' || isDevanagari(after));
  }
});

test('Devanagari typing and paste: composed text is rebuilt through the keyboard rules', () => {
  for (const id of ['gacchati', 'vrksa', 'pitr', 'samudra', 'ratna']) assert.equal(typeDevanagari('', word(id)), word(id));
  assert.equal(typeAny('', ` ${word('gaja')} `), word('gaja'));
  assert.equal(typeAny('', 'gajaH'), word('gaja'));
  assert.equal(typeAny('', '12 gaja!'), roman('gaja'));
  assert.equal(typedLength(word('gacchati')), 3);
  assert.equal(typedLength(''), 0);
  assert.equal(isDevanagari('gaja'), false);
  assert.equal(isDevanagari(word('gaja')), true);
});
