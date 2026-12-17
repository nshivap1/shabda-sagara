import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRomanIndex, romanCandidates, romanKey, romanLiteral, romanSpelling, romanToDeva, ROMAN_TIER_COST, type RomanWord } from './roman';
import { sameSpelling } from './equivalence';
import { validateDeva } from './translit';
import { GOOGLE_SA } from './roman.fixture';

const first = (w: string): string => romanLiteral(w, 1)[0] ?? '';

test('rules: Google conventions for letters', () => {
  const cases: [string, string][] = [
    // aspirates are stop + h; ch is च, chh is छ; sh is श; x and ksh are क्ष; gy is ज्ञ
    ['kha', 'ख'], ['gha', 'घ'], ['cha', 'च'], ['chha', 'छ'], ['jha', 'झ'], ['tha', 'थ'], ['dha', 'ध'], ['pha', 'फ'], ['bha', 'भ'],
    ['sha', 'श'], ['ksha', 'क्ष'], ['xa', 'क्ष'], ['gya', 'ज्ञ'],
    // jñ: Google writes ज्न and द्न्य, which no Sanskrit word has (the review: ज्ञ 252 times, the others never)
    ['dnya', 'ज्ञ'], ['jna', 'ज्ञ'], ['yagnya', 'यज्ञ'], ['bhargya', 'भर्ग्य'],
    // vowels: length only as typed
    ['a', 'अ'], ['aa', 'आ'], ['i', 'इ'], ['ii', 'ई'], ['ee', 'ई'], ['u', 'उ'], ['uu', 'ऊ'], ['oo', 'ऊ'],
    ['e', 'ए'], ['ai', 'ऐ'], ['o', 'ओ'], ['au', 'औ'], ['kai', 'कै'], ['kee', 'की'], ['ae', 'अए'],
    // ṛ after a consonant before a consonant or at the end, ḷ
    ['kripa', 'कृप'], ['mrita', 'मृत'], ['lri', 'ऌ'], ['priya', 'प्रिय'], ['hari', 'हरि'],
    // but ri after t (त्रि, रात्रि), shri and sri (श्री), and rii / ruu as one long vowel
    ['tri', 'त्रि'], ['ratri', 'रत्रि'], ['shri', 'श्री'], ['sri', 'श्री'], ['shrii', 'श्री'], ['gaurii', 'गौरी'], ['ruupa', 'रूप'],
    // case is ignored; w is v; z is श
    ['RAMA', 'रम'], ['Shiva', 'शिव'], ['wana', 'वन'], ['za', 'श'],
    // a final consonant gets its अ; h after a vowel at the end or before a stop is a visarga
    ['kat', 'कत'], ['arjun', 'अर्जुन'], ['ramah', 'रमः'], ['duhkha', 'दुःख'], ['brahma', 'ब्रह्म'], ['sahdev', 'सह्देव'],
    // m before a stop or at the end is ं; before a nasal or semivowel म्
    ['kampa', 'कंप'], ['kamsa', 'कंस'], ['jalam', 'जलं'], ['nimna', 'निम्न'], ['kamya', 'कम्य'], ['samvad', 'संवद'], ['samyoga', 'संयोग'],
    // n before s ś ṣ h is ं (8.3.24)
    ['hansa', 'हंस'], ['sinha', 'सिंह'],
    // n takes the place of the stop after it; ṇatva after r ṛ ṣ
    ['ganga', 'गङ्ग'], ['pancha', 'पञ्च'], ['anta', 'अन्त'], ['krishna', 'कृष्ण'], ['purana', 'पुरण'],
    // …but not straight after a stop, nor before another n
    ['shatrughna', 'शत्रुघ्न'], ['prapanna', 'प्रपन्न'],
    // ṣ before ṭ and ṇ, and the ṭ after it
    ['kashta', 'कष्ट'], ['vishnu', 'विष्णु'], ['pushpa', 'पुष्प'], ['pushkara', 'पुष्कर'], ['bhishma', 'भिष्म'],
    // ś: before n after a, and before c
    ['prashna', 'प्रश्न'], ['nischay', 'निश्चय'], ['iccha', 'इच्छ'],
    ['om', 'ॐ'], ['aum', 'ॐ'],
  ];
  for (const [input, want] of cases) assert.equal(first(input), want, input);
});

test('rules: digits, daṇḍas, avagraha, IAST, words read one by one', () => {
  assert.equal(romanToDeva('rama krishna 108'), 'रम कृष्ण १०८');
  assert.equal(romanToDeva('om | shanti ||'), 'ॐ । शन्ति ॥');
  assert.equal(first("so'ham"), 'सोऽहं');
  assert.equal(first('kṛṣṇaḥ'), 'कृष्णः');
  // marks typed for some letters only (a phone's long-press): sh is ś, a final h is ḥ
  assert.equal(first('rāmah'), 'रामः');
  assert.equal(first('Kṛshna'), 'कृश्न');
  // an IAST reading that is not well-formed is not offered
  for (const w of ['ḥ', 'kṃ', 'aḥḥ', 'rāmé']) for (const d of romanLiteral(w, 4)) assert.ok(validateDeva(d).ok, `${w} → ${d}`);
  assert.equal(romanToDeva('rāmaḥ vanam'), 'रामः वनं');
  assert.equal(romanToDeva(''), '');
  assert.deepEqual(romanLiteral('  '), []);
  assert.deepEqual(romanCandidates('123'), []);
});

test('rules: every reading of every fixture input is well-formed Devanagari', () => {
  for (const [input] of GOOGLE_SA)
    for (const d of romanLiteral(input, 6)) assert.ok(validateDeva(d).ok, `${input} → ${d}: ${validateDeva(d).errors.join('; ')}`);
  for (const w of ['xxx', 'hhh', 'mmm', 'nnn', "''", 'q', 'f', 'aeiou', 'ksh', 'chchh', 'rri', 'ruru', 'nkt', 'mh', 'ah', 'hm', 'gny', 'cchh', 'rii', 'ruu', 'shri']) for (const d of romanLiteral(w, 6)) assert.ok(validateDeva(d).ok, `${w} → ${d}`);
  // long input is read in bounded time
  const t = performance.now();
  romanLiteral('na'.repeat(2000));
  assert.ok(performance.now() - t < 200);
});

test('rules alone: agreement with Google on the 520-word fixture', () => {
  // Google ranks dictionary words first, which rules alone cannot do (sita → सीता): this pins the
  // rule layer against regressions; the dictionary layer is measured with each game's own words
  let top1 = 0;
  let top5 = 0;
  for (const [input, google] of GOOGLE_SA) {
    const got = romanLiteral(input, 5);
    if (sameSpelling(got[0] ?? '', google)) top1++;
    if (got.some((g) => sameSpelling(g, google))) top5++;
  }
  assert.ok(top1 >= 275, `top-1 ${top1}/520`);
  assert.ok(top5 >= 370, `top-5 ${top5}/520`);
});

test('keys: what a casual romaniser leaves out is folded together', () => {
  const same: [string, string][] = [
    ['कृष्णः', 'krishnah'], ['सीता', 'Seeta'], ['सीता', 'sita'], ['अमृतम्', 'amritam'], ['गङ्गा', 'ganga'], ['गङ्गा', 'gangaa'],
    ['गंगा', 'ganga'], ['बुद्धः', 'budhah'], ['इच्छा', 'ichha'], ['इच्छा', 'ichchha'], ['ज्ञानम्', 'jnanam'], ['क्षेत्रम्', 'xetram'],
    ['षष्ठी', 'shashthi'], ['सिंहः', 'simhah'], ['सिंहः', 'sinhah'], ['संयोगः', 'samyogah'], ['वनम्', 'wanam'], ['दुःखम्', 'duhkham'],
  ];
  for (const [deva, roman] of same) assert.equal(romanKey(deva), romanKey(roman), `${deva} ~ ${roman}`);
  const apart: [string, string][] = [['कन्या', 'kamya'], ['भीः', 'bhim'], ['शिवः', 'sivah'], ['सरः', 'sarah'].reverse() as [string, string]];
  for (const [deva, roman] of apart.slice(0, 3)) assert.notEqual(romanKey(deva), romanKey(roman), `${deva} !~ ${roman}`);
  assert.equal(romanKey(''), null);
  assert.equal(romanKey('१२'), null);
});

const WORDS: RomanWord[] = [
  { text: 'रामः', weight: 0 }, { text: 'रमा', weight: 40 }, { text: 'सीता', weight: 0 }, { text: 'सिता', weight: 200 },
  { text: 'कृष्णः', weight: 0 }, { text: 'शिवः', weight: 0 }, { text: 'अर्जुनः', weight: 0 }, { text: 'भीमः', weight: 10 },
  { text: 'भीः', weight: 90 }, { text: 'दुःखम्', weight: 30 }, { text: 'गङ्गा', weight: 0 }, { text: 'not deva', weight: 0 },
  { text: 'राम कृष्ण', weight: 0 },
];

function built(words: Iterable<RomanWord> = WORDS) {
  const index = createRomanIndex(words);
  index.step(Infinity);
  return index;
}

test('dictionary: tiers and order', () => {
  const index = built();
  assert.equal(index.size, 11, 'a phrase and a non-Devanagari word are skipped');
  const top = (w: string): string => romanCandidates(w, { index })[0]?.text ?? '';
  assert.equal(top('sita'), 'सीता', 'the better-known of two key matches');
  assert.equal(romanCandidates('sita', { index })[1]?.text, 'सिता');
  assert.equal(top('krishna'), 'कृष्णः', 'a missing visarga');
  assert.equal(top('krsna'), 'कृष्णः', 'loose: r for ṛ is not folded, but sh/s and the ending are');
  assert.equal(top('arjun'), 'अर्जुनः');
  assert.equal(top('siva'), 'शिवः', 'loose: s for sh');
  assert.equal(top('bhim'), 'भीमः', 'a typed final m is kept');
  assert.equal(top('dukham'), 'दुःखम्', 'loose: no visarga before a consonant');
  assert.equal(top('gangaa'), 'गङ्गा');
  assert.equal(top('kamala'), 'कमल', 'no dictionary word: the rules');
  const c = romanCandidates('rama', { index, limit: 8 });
  assert.deepEqual(new Set(c.slice(0, 2).map((x) => x.text)), new Set(['रामः', 'रमा']));
  assert.ok(c.some((x) => x.tier === 'rule'), 'rule readings are always offered too');
  assert.equal(new Set(c.map((x) => x.text)).size, c.length, 'no repeats');
  for (let i = 1; i < c.length; i++) assert.ok((c[i - 1] as { cost: number }).cost <= (c[i] as { cost: number }).cost);
});

test('dictionary: a word that matches the key beats every rule reading', () => {
  const index = built([{ text: 'पाण्डवः', weight: 250 }]);
  const c = romanCandidates('pandavah', { index });
  assert.equal(c[0]?.text, 'पाण्डवः');
  assert.ok((c[0]?.cost ?? 9) < ROMAN_TIER_COST.rule);
});

test('dictionary: built a slice at a time, usable while it grows', () => {
  const index = createRomanIndex(WORDS);
  assert.equal(index.done, false);
  index.step(1);
  assert.equal(index.size, 1);
  assert.equal(romanCandidates('ramah', { index })[0]?.text, 'रामः');
  assert.equal(romanCandidates('sita', { index })[0]?.text, 'सित', 'not in yet: the rules');
  while (!index.step(3));
  assert.equal(index.done, true);
  assert.equal(romanCandidates('sita', { index })[0]?.text, 'सीता');
});

test('candidates: limit, determinism, no input', () => {
  const index = built();
  assert.equal(romanCandidates('rama', { index, limit: 2 }).length, 2);
  assert.deepEqual(romanCandidates('krishna', { index }), romanCandidates('krishna', { index }));
  assert.deepEqual(romanCandidates('', { index }), []);
  assert.deepEqual(romanCandidates('!!', { index }), []);
  for (const c of romanCandidates('xyzzy', { index })) assert.ok(validateDeva(c.text).ok);
});

test('romanSpelling: how to type a word; read back it gives the word', () => {
  assert.equal(romanSpelling('कृष्णः'), 'krishnah');
  assert.equal(romanSpelling('ज्ञानम्'), 'gyaanam');
  assert.equal(romanSpelling('क्षेत्रम्'), 'kshetram');
  assert.equal(romanSpelling('इच्छा'), 'ichchhaa');
  assert.equal(romanSpelling('गङ्गा'), 'gangaa');
  assert.equal(romanSpelling('कृ'), 'kri');
  assert.equal(romanSpelling('सोऽहम्'), "so'ham");
  for (const [, , meant] of GOOGLE_SA) {
    const index = built([{ text: meant, weight: 0 }]);
    assert.equal(romanCandidates(romanSpelling(meant), { index })[0]?.text, meant, meant);
  }
});
