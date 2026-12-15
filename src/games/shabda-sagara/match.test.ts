/**
 * Śabdasāgaraḥ — answer checking: exact spellings and stems are accepted, a named slip of exactly
 * one answer earns a suggestion, everything else is refused with its reason
 * (PRD.md → Spelling tolerance; Acceptance tests, the two `match.test.ts` lines).
 *
 * Fixture words are read from the packs or are the real-word cases of the Sanskrit and UX reviews;
 * a "typed" slip is a pack word with a slip of the PRD table, never invented Sanskrit. Tests marked
 * `todo: 'BUG: …'` fail on purpose and are written up in notes/test-findings.md. Do not weaken them.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DHATUS } from '@content/dhatu';
import { SAMASAS } from '@content/samasa';
import { SANDHI_EXAMPLES } from '@content/sandhi';
import { SENTENCES } from '@content/sentences';
import { VERSES } from '@content/subhashita';
import { VOCAB } from '@content/vocab';
import { devaToSlp1, slp1ToDeva, spellingKey, validateDeva } from '@sanskrit';
import { type Level, type Rng, createRng } from '@sdk';
import { type Answer, LOCAL_SANSKRIT, type Prompt, getPrompt, lexicon, promptInfos } from './content';
import { MAX_SLIP, NO_SLIP, type RefusalReason, type Verdict, acceptedSpellings, check, cleanTyped, slipBudget, slipDistance, splitEnding } from './match';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const INFOS = promptInfos();
const PROMPTS: readonly Prompt[] = INFOS.map((i) => {
  const p = getPrompt(i.id);
  assert.ok(p, `cannot build ${i.id}`);
  return p;
});
const BY_ID = new Map(PROMPTS.map((p) => [p.id, p]));
const prompt = (id: string): Prompt => {
  const p = BY_ID.get(id);
  assert.ok(p, `no prompt ${id}`);
  return p;
};
const LEX = lexicon();
const slp = (deva: string): string => devaToSlp1(spellingKey(cleanTyped(deva)));
const dist = (a: string, b: string): number => slipDistance(slp(a), slp(b));
const sounds = (deva: string): number => slp(deva).length;
/** A vocab word by its pack id, so that a fixture cannot drift from the pack. */
const word = (id: string): string => {
  const v = VOCAB.find((x) => x.id === id);
  assert.ok(v, `no vocab entry ${id}`);
  return v.sa;
};
const describe = (v: Verdict): string => (v.kind === 'accepted' ? `accepted (${v.via}) as ${v.answer.sa}` : v.kind === 'suggest' ? `suggests ${v.answer.sa} (${v.distance})` : `refused: ${v.reason}${v.near ? ` ~ ${v.near.sa}` : ''}`);

function accepted(v: Verdict, sa: string, via: 'exact' | 'stem', why: string): Extract<Verdict, { kind: 'accepted' }> {
  assert.ok(v.kind === 'accepted', `${why}: ${describe(v)}`);
  assert.equal(v.answer.key, spellingKey(sa), `${why}: ${describe(v)}`);
  assert.equal(v.via, via, `${why}: ${describe(v)}`);
  return v;
}
function suggested(v: Verdict, sa: string, why: string): Extract<Verdict, { kind: 'suggest' }> {
  assert.ok(v.kind === 'suggest', `${why}: ${describe(v)}`);
  assert.equal(v.answer.key, spellingKey(sa), `${why}: ${describe(v)}`);
  return v;
}
function refused(v: Verdict, why: string, ...reasons: RefusalReason[]): Extract<Verdict, { kind: 'refused' }> {
  assert.ok(v.kind === 'refused', `${why}: ${describe(v)}`);
  if (reasons.length > 0) assert.ok(reasons.includes(v.reason), `${why}: ${describe(v)}, expected ${reasons.join(' or ')}`);
  return v;
}

/** Every accepted spelling of a prompt in SLP1, computed once per prompt. */
const SPELLINGS = new WeakMap<Prompt, { a: Answer; x: string }[]>();
function spellingsOf(p: Prompt): { a: Answer; x: string }[] {
  let have = SPELLINGS.get(p);
  if (have === undefined) {
    have = p.answers.flatMap((a) => [a.key, ...a.stems].map((k) => ({ a, x: devaToSlp1(k) })));
    SPELLINGS.set(p, have);
  }
  return have;
}

/** The first sound is the answer's own; the one exception the PRD names is ज्ञ written ग्य (either way round). */
const ownOnset = (answer: string, typed: string): boolean => answer.charAt(0) === typed.charAt(0) || (/^jY/.test(answer) && /^gy/.test(typed)) || (/^gy/.test(answer) && /^jY/.test(typed));

interface Close {
  /** answers within their own budget, with the distance */
  within: Map<Answer, number>;
  /** answers one slip (0.5) away that are too short to be suggested: they still make the typed word ambiguous */
  rivals: Set<Answer>;
}

/**
 * The PRD rule, written out independently of check(): the answers that have a spelling with the typed word's
 * first sound and ending whose body is within its budget of named slips (a missing final virāma costs 0.5),
 * and the answers one slip away whose own budget does not reach that far.
 */
function close(p: Prompt, typed: string, level: Level): Close {
  const t = devaToSlp1(spellingKey(typed));
  const shapes = [{ ...splitEnding(t), cost: 0 }];
  if (/[^aAiIuUfFxXeEoOMH~']a$/.test(t)) shapes.push({ ...splitEnding(t.slice(0, -1)), cost: 0.5 });
  const within = new Map<Answer, number>();
  const rivals = new Set<Answer>();
  for (const { a, x } of spellingsOf(p)) {
    if (!ownOnset(x, t)) continue;
    const mine = splitEnding(x);
    for (const s of shapes) {
      if (s.ending !== mine.ending) continue;
      const d = slipDistance(s.body, mine.body) + s.cost;
      if (d === 0) continue;
      if (d <= slipBudget(x.length, level)) {
        if (d < (within.get(a) ?? NO_SLIP)) within.set(a, d);
      } else if (d <= 0.5) rivals.add(a);
    }
  }
  for (const a of within.keys()) rivals.delete(a);
  return { within, rivals };
}
const withinBudget = (p: Prompt, typed: string, level: Level): Map<Answer, number> => close(p, typed, level).within;

/** What every verdict must satisfy, whatever was typed. */
function assertSound(p: Prompt, text: string, level: Level, v: Verdict): void {
  const where = `${p.id} L${level}: ${JSON.stringify(text)} → ${describe(v)}`;
  const cleaned = cleanTyped(text);
  // the typed word is shown as cleaned — or, for a Roman final h, as it was understood
  assert.ok(v.typed === cleaned || (cleaned.endsWith('ह्') && v.typed === `${cleaned.slice(0, -2)}ः`), `${where}: typed is ${v.typed}`);
  if (v.kind === 'accepted') {
    // nothing is ever accepted that is not an exact spelling or a stem
    const key = spellingKey(v.typed);
    assert.ok(key === v.answer.key ? v.via === 'exact' : v.answer.stems.includes(key) && v.via === 'stem', where);
    return;
  }
  if (v.kind === 'suggest') {
    const key = spellingKey(v.typed);
    assert.equal(LEX.has(key), false, `${where}: a word the packs know was suggested away`);
    assert.notEqual(key, v.answer.key);
    const { within, rivals } = close(p, v.typed, level);
    assert.deepEqual(
      [...within.keys()].map((a) => a.sa),
      [v.answer.sa],
      `${where}: the answers within budget`,
    );
    assert.deepEqual([...rivals].map((a) => a.sa), [], `${where}: a short answer is one slip away too`);
    assert.equal(v.distance, within.get(v.answer), where);
    assert.ok(v.distance >= 0.5 && v.distance <= MAX_SLIP && v.distance * 2 === Math.round(v.distance * 2), where);
    return;
  }
  assert.equal(v.gloss !== undefined, v.reason === 'elsewhere', `${where}: a meaning is shown exactly for a known word`);
  assert.equal(v.near !== undefined, v.reason === 'ending', `${where}: an answer is named exactly for a different ending`);
  if (v.reason === 'elsewhere') assert.equal(v.gloss, LEX.get(spellingKey(v.typed)), where);
  if (v.reason === 'ending') {
    const body = splitEnding(devaToSlp1(spellingKey(v.typed))).body;
    assert.ok([v.near?.key ?? '', ...(v.near?.stems ?? [])].some((k) => splitEnding(devaToSlp1(k)).body === body), `${where}: the answer named does not share the typed word's body`);
  }
  if (v.reason !== 'near' && v.reason !== 'unknown' && v.reason !== 'ending') return;
  const { within, rivals } = close(p, v.typed, level);
  // "check the spelling" exactly when two or more answers are that close, counting the ones too short to be suggested
  if (v.reason === 'near') assert.ok(within.size + rivals.size >= 2, `${where}: fewer than two answers are close`);
  else {
    assert.equal(within.size, 0, `${where}: an answer is within budget`);
    assert.ok(rivals.size <= 1, `${where}: ${[...rivals].map((a) => a.sa).join(', ')} are each one slip away, which is "check the spelling"`);
  }
}

/** check(), with the soundness of its verdict asserted. */
function checked(p: Prompt, text: string, level: Level): Verdict {
  const v = check(p, text, level);
  assertSound(p, text, level, v);
  return v;
}

// ── Cleaning ────────────────────────────────────────────────────────────────────────────────

test('cleanTyped: NFC, no spaces, joiners or punctuation; a colon after a letter is the visarga', () => {
  const gaja = word('gaja');
  assert.equal(gaja, 'गजः');
  assert.equal(cleanTyped('गज:'), gaja);
  assert.equal(cleanTyped(' ग जः ।'), gaja);
  assert.equal(cleanTyped('“गजः”!'), gaja);
  assert.equal(cleanTyped('गज‍ः'), gaja, 'zero-width joiner');
  assert.equal(cleanTyped('ग‌जः'), gaja, 'zero-width non-joiner');
  assert.equal(cleanTyped(':गजः'), gaja, 'a colon that follows nothing is punctuation');
  assert.equal(cleanTyped('दु:खम्'), word('duhkha'));
  assert.equal(cleanTyped(''), '');
  assert.equal(cleanTyped(' \t।॥ '), '');
  assert.equal(cleanTyped(gaja.normalize('NFD')), gaja);
  assert.equal(cleanTyped('gaja'), 'gaja', 'Roman text is not transliterated here (input.ts does that before the check)');
  for (const p of PROMPTS.slice(0, 30)) for (const a of p.answers.slice(0, 20)) assert.equal(cleanTyped(a.sa), a.sa, `${a.sa} is changed by cleaning`);
});

// ── Exact answers and aliases ───────────────────────────────────────────────────────────────

test('spellingKey equivalences are accepted as exact: final anusvāra for म्, anusvāra for a class nasal', () => {
  accepted(checked(prompt('cat:fruits'), 'फलं', 1), word('phala'), 'exact', 'फलं for फलम्');
  accepted(checked(prompt('cat:school'), 'पुस्तकं', 5), word('pustaka'), 'exact', 'पुस्तकं');
  const NASAL: readonly (readonly [string, string])[] = [
    ['ङ', 'कखगघ'],
    ['ञ', 'चछजझ'],
    ['ण', 'टठडढ'],
    ['न', 'तथदध'],
    ['म', 'पफबभ'],
  ];
  let finals = 0;
  let medials = 0;
  for (const p of PROMPTS) {
    if (!['cat', 'samasa', 'krt', 'sankhya'].includes(p.family)) continue;
    for (const a of p.answers) {
      if (a.key.endsWith('म्')) {
        finals++;
        accepted(check(p, `${a.key.slice(0, -2)}ं`, 3), a.sa, 'exact', `${p.id}: final anusvāra for ${a.sa}`);
      }
      let variant = a.key;
      for (const [nasal, stops] of NASAL) variant = variant.replace(new RegExp(`${nasal}्(?=[${stops}])`, 'g'), 'ं');
      if (variant !== a.key) {
        medials++;
        assert.equal(spellingKey(variant), a.key, `${variant} is not the same spelling as ${a.key}`);
        accepted(check(p, variant, 3), a.sa, 'exact', `${p.id}: ${variant} for ${a.sa}`);
      }
    }
  }
  assert.ok(finals > 300, `only ${finals} final-म् answers tried`);
  assert.ok(medials > 60, `only ${medials} class-nasal answers tried`);
  // a true anusvāra (before a sibilant or ह) is not a class nasal: सिंहः is its own key
  assert.equal(spellingKey(word('simha')), word('simha'));
  // rejected beside accepted: म् for a visarga is not an equivalence — it is another ending
  refused(checked(prompt('cat:animals'), 'गजम्', 1), 'गजम् on animals', 'ending', 'elsewhere');
});

test('stem and citation form both resolve (the PRD pairs वृक्षः/वृक्ष, फलम्/फल, पिता/पितृ, राजा/राजन्)', () => {
  for (const [id, stem, topic] of [
    ['vrksa', 'वृक्ष', 'cat:nature'],
    ['phala', 'फल', 'cat:fruits'],
    ['pitr', 'पितृ', 'cat:family'],
    ['rajan', 'राजन्', 'cat:people'],
  ] as const) {
    const v = VOCAB.find((x) => x.id === id);
    assert.ok(v, id);
    assert.equal(v.stem, stem, `the pack stem of ${v.sa}`);
    for (const level of LEVELS) {
      const viaCitation = accepted(checked(prompt(topic), v.sa, level), v.sa, 'exact', `${v.sa} at L${level}`);
      const viaStem = accepted(checked(prompt(topic), stem, level), v.sa, 'stem', `${stem} at L${level}`);
      assert.equal(viaStem.answer, viaCitation.answer, 'one and the same bank item');
      assert.equal(viaStem.typed, stem);
    }
  }
  // a stem is an alias only where the pack gives one: a verb has none, and the root is not an alias
  const pathati = accepted(check(prompt('cat:verbs'), word('pathati'), 1), word('pathati'), 'exact', 'पठति');
  assert.deepEqual(pathati.answer.stems, []);
  refused(checked(prompt('cat:verbs'), 'पठ्', 1), 'the root is not the verb', 'elsewhere');
});

test('alias integrity: every accepted spelling of every prompt resolves to its own answer, exactly, at every level', () => {
  let n = 0;
  for (const p of PROMPTS) {
    const owner = new Map<string, Answer>();
    for (const a of p.answers) {
      for (const s of [a.key, ...a.stems]) {
        assert.equal(owner.has(s), false, `${p.id}: ${s} is accepted for ${owner.get(s)?.sa} and for ${a.sa}`);
        owner.set(s, a);
      }
    }
    assert.deepEqual([...acceptedSpellings(p)].sort(), [...owner.keys()].sort(), `${p.id}: acceptedSpellings`);
    for (const a of p.answers) {
      for (const level of LEVELS) {
        for (const s of [a.sa, ...a.stems]) {
          n++;
          const v = check(p, s, level);
          if (v.kind !== 'accepted' || v.answer !== a || v.typed !== s || v.via !== (s === a.sa ? 'exact' : 'stem')) {
            assert.fail(`${p.id} L${level}: ${s} should be ${a.sa} ${s === a.sa ? 'exactly' : 'by its stem'}, got ${describe(v)}`);
          }
        }
      }
    }
  }
  assert.ok(n > 200000, `only ${n} spellings checked`);
});

test('no stem steals: a stem that is another answer\'s own spelling belongs to that answer', () => {
  let shared = 0;
  for (const p of PROMPTS) {
    if (!['cat', 'adi', 'linga', 'aksharas'].includes(p.family)) continue;
    const keys = new Map(p.answers.map((a) => [a.key, a]));
    for (const a of p.answers) {
      for (const s of a.senses) {
        const v = VOCAB.find((x) => `vocab:${x.id}` === s.itemId);
        if (v?.stem === undefined) continue;
        const other = keys.get(spellingKey(v.stem));
        if (other === undefined || other === a) continue;
        shared++;
        accepted(check(p, v.stem, 1), other.sa, 'exact', `${p.id}: ${v.stem} is the stem of ${a.sa} and the spelling of ${other.sa}`);
      }
    }
  }
  assert.ok(shared > 0, 'the packs hold no stem that is also another word (then this test needs a new example)');
});

// ── Refusals ────────────────────────────────────────────────────────────────────────────────

test('refusals name their reason: empty, not a word, known elsewhere, another ending, unknown', () => {
  const animals = prompt('cat:animals');
  assert.deepEqual(check(animals, '', 1), { kind: 'refused', reason: 'empty', typed: '' });
  assert.deepEqual(check(animals, '  । ', 1), { kind: 'refused', reason: 'empty', typed: '' });
  // not a complete word: Roman letters, a sign with nothing to sit on, no vowel at all, a vowel three times
  for (const text of ['gajah', 'ाग', '🐘', 'क्', 'ग्ज्', 'आआआ', 'अअअगजः']) assert.deepEqual(check(animals, text, 1), { kind: 'refused', reason: 'malformed', typed: cleanTyped(text) }, text);
  // the PRD's own case: कर "hand" is refused with what it is
  const kara = refused(checked(animals, 'कर', 1), 'कर on animals', 'elsewhere');
  assert.match(kara.gloss ?? '', /^hand/);
  assert.equal(kara.near, undefined);
  refused(checked(animals, word('kara'), 3), 'करः on animals', 'elsewhere');
  // …and the same word is an answer where it belongs
  accepted(checked(prompt('cat:body'), 'कर', 1), word('kara'), 'stem', 'कर on body');
  // another ending of an answer: the answer is named, nothing is suggested
  const mare = refused(checked(animals, 'अश्वा', 1), 'अश्वा on animals', 'ending');
  assert.equal(mare.near?.sa, word('asva'));
  assert.equal(mare.gloss, undefined);
  assert.deepEqual(check(animals, 'गजगजगज', 1), { kind: 'refused', reason: 'unknown', typed: 'गजगजगज' });
  // accepted beside the refusals
  accepted(checked(animals, ' गज: ', 1), word('gaja'), 'exact', 'a typed colon and spaces');
});

test('a Roman typist\'s final h (गजह्) is read as a visarga when the word is not otherwise known', () => {
  const v = accepted(checked(prompt('cat:animals'), 'गजह्', 1), word('gaja'), 'exact', 'गजह्');
  assert.equal(v.typed, word('gaja'), 'the word is shown as it was understood');
  // where गजः is no answer it is still read as गजः, and refused as that word
  const elsewhere = refused(checked(prompt('cat:fruits'), 'गजह्', 1), 'गजह् on fruits', 'elsewhere');
  assert.equal(elsewhere.typed, word('gaja'));
  assert.match(elsewhere.gloss ?? '', /^elephant/);
  // only a final ह् after a vowel
  refused(checked(prompt('cat:animals'), 'गह्जः', 1), 'ह् inside the word');
  let roman = 0;
  for (const a of prompt('cat:animals').answers) {
    if (!a.sa.endsWith('ः')) continue;
    roman++;
    accepted(checked(prompt('cat:animals'), `${a.sa.slice(0, -1)}ह्`, 2), a.sa, 'exact', a.sa);
  }
  assert.ok(roman > 40);
});

test('garbage never throws and never gets an unsound verdict: long strings, digits, signs, mixed scripts', () => {
  const rng = createRng(99);
  const alphabet = [...'कखगघचजटडतदनपबमयरलवशषसह', 'ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ो', '्', 'ं', 'ः', 'अ', 'इ', 'उ', 'ऋ', 'ॐ', 'ऽ', '१', ' ', '-', ':', 'a', 'Z', '‍'];
  const some = [prompt('cat:animals'), prompt('len:1'), prompt('num:1-10'), prompt('lakara:lat'), prompt('shabda:rama-m'), prompt('samasa:dvandva')];
  const reasons = new Set<string>();
  for (let i = 0; i < 500; i++) {
    const text = Array.from({ length: rng.range(1, 40) }, () => rng.pick(alphabet)).join('');
    const v = checked(rng.pick(some), text, rng.pick(LEVELS));
    reasons.add(v.kind === 'refused' ? v.reason : v.kind);
  }
  assert.ok(reasons.has('malformed') && reasons.has('unknown'), [...reasons].join(' '));
  refused(checked(prompt('lakara:lat'), 'गच्छति'.repeat(40), 1), 'a very long word');
});

// ── The distance: named slips only ──────────────────────────────────────────────────────────

/** [row of the PRD table, pack word, the slip as typed, its price, the prompt that holds the word] */
const NAMED: readonly (readonly [string, string, string, number, string])[] = [
  ['vowel length अ/आ', word('gaja'), 'गाजः', 0.5, 'cat:animals'],
  ['vowel length उ/ऊ', word('musaka'), 'मुषकः', 0.5, 'cat:animals'],
  ['vowel length इ/ई', word('pariksa'), 'परिक्षा', 0.5, 'cat:school'],
  ['vowel length ऋ/ॠ', word('srgala'), 'शॄगालः', 0.5, 'cat:animals'],
  ['ए/ऐ', word('mesa'), 'मैषः', 0.5, 'cat:animals'],
  ['ओ/औ', word('pautra'), 'पोत्रः', 0.5, 'cat:family'],
  ['ऋ written रि', word('vrksa'), 'व्रिक्षः', 0.5, 'cat:nature'],
  ['ऋ written रु', word('vrksa'), 'व्रुक्षः', 0.5, 'cat:nature'],
  ['ऋ written र (PRD: ह्रदयम्)', word('hrdaya'), 'ह्रदयम्', 0.5, 'cat:body'],
  ['ज्ञ written ग्य', word('vijnana'), 'विग्यानम्', 0.5, 'cat:school'],
  ['aspiration त/थ', word('bhratr'), 'भ्राथा', 0.5, 'cat:family'],
  ['aspiration ज/झ', word('aja'), 'अझः', 0.5, 'cat:animals'],
  ['aspiration द/ध', word('vidyalaya'), 'विध्यालयः', 0.5, 'cat:school'],
  ['dental ↔ retroflex ट/त', word('kutumba'), 'कुतुम्बम्', 0.5, 'cat:family'],
  ['dental ↔ retroflex ण/न', word('harina'), 'हरिनः', 0.5, 'cat:animals'],
  ['sibilant ष/स', word('vrksa'), 'वृक्सः', 0.5, 'cat:nature'],
  ['nasal ण्/न्', word('manduka'), 'मन्डूकः', 0.5, 'cat:animals'],
  ['anusvāra / nasal', word('simha'), 'सिम्हः', 0.5, 'cat:animals'],
  ['ब/व', word('parvata'), 'पर्बतः', 0.5, 'cat:nature'],
  ['single consonant written double', word('pustaka'), 'पुस्तक्कम्', 0.5, 'cat:school'],
  ['double consonant written single', word('kukkura'), 'कुकुरः', 0.5, 'cat:animals'],
  ['PRD: पत्रम् / पत्त्रम्', word('patra'), 'पत्त्रम्', 0.5, 'cat:nature'],
  ['PRD: गछति / गच्छति', word('gacchati'), 'गछति', 0.5, 'cat:verbs'],
  ['two neighbouring sounds swapped', word('pustaka'), 'पुत्सकम्', 1, 'cat:school'],
];

test('slipDistance: every named slip of the PRD table has its price, in both directions; nothing else is a slip', () => {
  for (const [row, good, typed, cost] of NAMED) {
    assert.equal(dist(typed, good), cost, `${row}: ${typed} for ${good}`);
    assert.equal(dist(good, typed), cost, `${row}: ${good} for ${typed} (the reverse)`);
  }
  // slips add up
  assert.equal(dist('मुसकः', word('musaka')), 1);
  assert.equal(dist('वीध्यलयः', word('vidyalaya')), 1.5);
  // no letter may be swapped for an unrelated one, added or dropped — not even a final sign: those are endings
  assert.equal(NO_SLIP, 99);
  for (const [a, b, why] of [
    ['pustakam', 'pustagam', 'क for ग'],
    ['pustakam', 'pusatakam', 'a letter added'],
    ['pustakam', 'pustam', 'letters dropped'],
    ['gajaH', 'gaja', 'a final visarga'],
    ['Palam', 'Pala', 'a final म्'],
    ['Palam', 'Palama', 'a final अ (check() prices the missing virāma itself)'],
    ['gajaH', 'pustakam', 'two different words'],
    ['', 'ka', 'nothing'],
  ] as const) {
    assert.ok(slipDistance(a, b) >= NO_SLIP, `${why}: ${a} / ${b} = ${slipDistance(a, b)}`);
    assert.equal(slipDistance(a, b), slipDistance(b, a));
  }
  assert.equal(slipDistance('', ''), 0);
});

test('slipDistance: zero only for the same sounds, symmetric, and either a number of half steps or "no slip"', () => {
  const rng = createRng(4242);
  const words = rng.sample([...LEX.keys()], 150).map((k) => devaToSlp1(k));
  let pairs = 0;
  let slips = 0;
  for (const a of words) {
    assert.equal(slipDistance(a, a), 0);
    for (const b of [...words.slice(0, 40), ...namedSlips(a).map((s) => s.text)]) {
      pairs++;
      const d = slipDistance(a, b);
      assert.equal(d, slipDistance(b, a), `asymmetric: ${a} / ${b}`);
      assert.ok(d === NO_SLIP || (d < NO_SLIP && d * 2 === Math.round(d * 2)), `${a} / ${b} = ${d}`);
      assert.ok(d > 0 || a === b, `${a} / ${b} = 0`);
      if (d < NO_SLIP && d > 0) slips++;
    }
  }
  assert.ok(pairs > 6000 && slips > 500, `${pairs} pairs, ${slips} within reach of slips`);
});

test('splitEnding: the body, and the ending from the last vowel on', () => {
  assert.deepEqual(splitEnding('gajaH'), { body: 'gaj', ending: 'aH' });
  assert.deepEqual(splitEnding('Palam'), { body: 'Pal', ending: 'am' });
  assert.deepEqual(splitEnding('nadI'), { body: 'nad', ending: 'I' });
  assert.deepEqual(splitEnding('vAk'), { body: 'v', ending: 'Ak' });
  assert.deepEqual(splitEnding('a'), { body: '', ending: 'a' });
  assert.deepEqual(splitEnding('kzmp'), { body: 'kzmp', ending: '' });
  for (const k of createRng(5).sample([...LEX.keys()], 300)) {
    const s = devaToSlp1(k);
    const { body, ending } = splitEnding(s);
    assert.equal(body + ending, s);
    assert.ok(!/[aAiIuUfFxXeEoO]/.test(ending.slice(1)), `${s}: a vowel after the ending's first sound`);
  }
});

// ── Budgets ─────────────────────────────────────────────────────────────────────────────────

test('slipBudget: none up to 3 sounds, 0.5 for 4–5, 1 for 6–9, 1.5 from 10; capped at 1 for L4 and 0.5 for L5', () => {
  const row = (level: Level): number[] => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 20].map((n) => slipBudget(n, level));
  const full = [0, 0, 0, 0.5, 0.5, 1, 1, 1, 1, 1.5, 1.5, 1.5, 1.5];
  assert.deepEqual(row(1), full);
  assert.deepEqual(row(2), full);
  assert.deepEqual(row(3), full);
  assert.deepEqual(row(4), [0, 0, 0, 0.5, 0.5, 1, 1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(row(5), [0, 0, 0, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]);
  assert.equal(MAX_SLIP, 1.5);
});

// ── Suggestions ─────────────────────────────────────────────────────────────────────────────

test('suggestions: each row of the slip table earns a suggestion within budget — a question, never an acceptance', () => {
  for (const [row, good, typed, cost, pid] of NAMED) {
    const p = prompt(pid);
    accepted(check(p, good, 1), good, 'exact', `${row}: the word itself`);
    assert.equal(LEX.has(spellingKey(typed)), false, `${row}: the slip ${typed} is itself a pack word — pick another example`);
    assert.ok(cost <= slipBudget(sounds(good), 1), `${row}: ${good} is too short for a slip of ${cost}`);
    const v = suggested(checked(p, typed, 1), good, `${row}: ${typed} on ${pid}`);
    assert.equal(v.distance, cost, row);
    assert.equal(v.typed, typed, 'the card shows what was typed');
  }
  // a missing virāma on a final consonant
  for (const [good, typed, pid] of [
    [word('phala'), 'फलम', 'cat:fruits'],
    [word('pustaka'), 'पुस्तकम', 'cat:school'],
  ] as const) {
    const v = suggested(checked(prompt(pid), typed, 1), good, `${typed} for ${good}`);
    assert.equal(v.distance, 0.5);
  }
  // not a row of its own in the PRD table but in the code: च्छ written छ — the unaspirated half of an aspirated double
  assert.equal(suggested(checked(prompt('cat:animals'), 'कछपः', 1), word('kacchapa'), 'कछपः').distance, 0.5);
});

test('suggestions: none over budget — by length and by level', () => {
  const kinds = (pid: string, typed: string): string[] => LEVELS.map((l) => checked(prompt(pid), typed, l).kind);
  // 0.5 on a 5-sound word: every level
  assert.deepEqual(kinds('cat:animals', 'गाजः'), ['suggest', 'suggest', 'suggest', 'suggest', 'suggest']);
  // two half slips on a 5-sound word: never
  assert.equal(sounds(word('gaja')), 5);
  assert.equal(dist('गाझः', word('gaja')), 1);
  assert.deepEqual(kinds('cat:animals', 'गाझः'), ['refused', 'refused', 'refused', 'refused', 'refused']);
  // 1 on a 7-sound word (two half slips) and on an 8-sound word (a swap): not at L5
  assert.equal(sounds(word('musaka')), 7);
  assert.deepEqual(kinds('cat:animals', 'मुसकः'), ['suggest', 'suggest', 'suggest', 'suggest', 'refused']);
  assert.deepEqual(kinds('cat:school', 'पुत्सकम्'), ['suggest', 'suggest', 'suggest', 'suggest', 'refused']);
  // 1.5 on a 10-sound word: not at L4 or L5; 1 on it: not at L5
  assert.equal(sounds(word('vidyalaya')), 10);
  assert.deepEqual(kinds('cat:school', 'वीध्यलयः'), ['suggest', 'suggest', 'suggest', 'refused', 'refused']);
  assert.deepEqual(kinds('cat:school', 'विध्यलयः'), ['suggest', 'suggest', 'suggest', 'suggest', 'refused']);
  // a swap is a whole step: जिव्हा for जिह्वा (the example in match.ts) has five sounds and gets no suggestion
  assert.equal(dist('जिव्हा', word('jihva')), 1);
  assert.deepEqual(kinds('cat:body', 'जिव्हा'), ['refused', 'refused', 'refused', 'refused', 'refused']);
  // the exact word is accepted at every level, whatever the budget
  for (const l of LEVELS) accepted(check(prompt('cat:school'), word('vidyalaya'), l), word('vidyalaya'), 'exact', `L${l}`);
});

test('suggestions: the good teaching cases of the Sanskrit review stay suggestions', () => {
  for (const [pid, typed, good] of [
    ['vibhakti:3', 'रामेन', 'रामेण'],
    ['vibhakti:3', 'देवेण', 'देवेन'],
    ['vibhakti:3', 'पुष्पेन', 'पुष्पेण'],
    ['vibhakti:3', 'हरिना', 'हरिणा'],
    ['cat:school', 'विध्यालयः', 'विद्यालयः'],
    ['cat:school', 'परिक्षा', 'परीक्षा'],
    ['cat:verbs', 'गछति', 'गच्छति'],
    ['lakara:lat', 'गछति', 'गच्छति'],
    ['krt:ktva', 'दत्वा', 'दत्त्वा'],
    ['cat:body', 'ह्रदयम्', 'हृदयम्'],
    ['cat:verbs', 'प्रनमति', 'प्रणमति'],
    ['num:tens', 'षष्ठिः', 'षष्टिः'],
    ['lakara:lot', 'श्रुणु', 'शृणु'],
    ['cat:verbs', 'पिवति', 'पिबति'],
  ] as const) {
    accepted(check(prompt(pid), good, 2), good, 'exact', `${good} on ${pid}`);
    const v = suggested(checked(prompt(pid), typed, 2), good, `${typed} on ${pid}`);
    assert.equal(v.distance, 0.5, typed);
  }
});

test('no suggestion when the ending differs: another case, number or gender is refused as that (Sanskrit review P0-1 a, b)', () => {
  // [prompt, the answer it is close to, typed real words]
  const cases: readonly (readonly [string, string, readonly string[]])[] = [
    ['cat:animals', 'गजः', ['गजाः', 'गजम्']],
    ['cat:animals', 'अश्वः', ['अश्वाः', 'अश्वा']],
    ['cat:animals', 'सिंहः', ['सिंहाः']],
    ['cat:animals', 'मृगः', ['मृगाः']],
    ['cat:animals', 'वानरः', ['वानराः']],
    ['cat:animals', 'अजः', ['अजाः']],
    ['cat:animals', 'वृषभः', ['वृषभाः']],
    ['cat:body', 'केशः', ['केशाः']],
    ['cat:body', 'दन्तः', ['दन्ताः']],
    ['cat:body', 'हस्तः', ['हस्तम्']],
    ['cat:body', 'कर्णः', ['कर्णम्']],
    ['cat:family', 'पुत्रः', ['पुत्राः']],
    ['cat:house', 'दीपः', ['दीपाः']],
    ['cat:food', 'रसः', ['रसाः']],
    ['cat:time', 'मासः', ['मासाः']],
    ['krt:kta', 'पठितः', ['पठितम्']],
    ['krt:kta', 'दृष्टः', ['दृष्टम्']],
    ['linga:m', 'हरिणः', ['हरिणी']],
    ['linga:m', 'मार्जारः', ['मार्जारी']],
    ['linga:m', 'कुक्कुरः', ['कुक्कुरी']],
    ['linga:m', 'शृगालः', ['शृगाली']],
    ['linga:m', 'महिषः', ['महिषी']],
    ['linga:m', 'बालः', ['बाला']],
    ['linga:m', 'वीरः', ['वीरा']],
    ['linga:m', 'चरणः', ['चरणम्']],
    ['linga:m', 'कुमारः', ['कुमारी']],
    ['linga:n', 'कमलम्', ['कमला']],
    ['linga:n', 'गीतम्', ['गीता']],
    ['linga:n', 'नगरम्', ['नगरी']],
    ['linga:n', 'फलम्', ['फलः']],
    ['linga:n', 'वनम्', ['वनः']],
    ['linga:n', 'नयनम्', ['नयनः']],
    ['cat:directions', 'पूर्वः', ['पूर्वा']],
    ['cat:directions', 'उत्तरः', ['उत्तरा']],
    ['cat:directions', 'दक्षिणः', ['दक्षिणा']],
    ['cat:directions', 'पश्चिमः', ['पश्चिमा']],
    ['cat:colours', 'श्वेतः', ['श्वेता', 'श्वेतम्']],
    ['cat:colours', 'नीलः', ['नीला', 'नीलम्']],
    ['cat:colours', 'पीतः', ['पीता']],
    ['cat:colours', 'कृष्णः', ['कृष्णा']],
    ['cat:qualities', 'सुन्दरः', ['सुन्दरी', 'सुन्दरम्']],
    ['cat:qualities', 'दीर्घः', ['दीर्घा']],
    ['cat:qualities', 'उष्णः', ['उष्णम्']],
    ['cat:qualities', 'शीतः', ['शीतम्']],
    ['cat:people', 'बालः', ['बाला']],
    ['cat:fruits', 'आम्रम्', ['आम्रः']],
    ['lakara:lat', 'गच्छन्ति', ['गच्छन्ती']],
    ['cat:body', 'अङ्गुली', ['अङ्गुलिः']],
    ['cat:people', 'युवतिः', ['युवती']],
    ['cat:food', 'ओदनम्', ['ओदनः']],
    ['cat:animals', 'कपिः', ['कपीः']],
    ['cat:verbs', 'पठति', ['पठतिः', 'पठतिं']],
    ['cat:avyaya', 'प्रातः', ['प्रात']],
  ];
  let n = 0;
  for (const [pid, close, typedWords] of cases) {
    const p = prompt(pid);
    accepted(check(p, close, 3), close, 'exact', `${close} on ${pid}`);
    for (const typed of typedWords) {
      for (const level of [2, 5] as const) {
        n++;
        const v = refused(checked(p, typed, level), `${pid} L${level}: ${typed}`, 'ending', 'elsewhere');
        // when the packs do not know the word it is named as another ending of the answer it is close to
        if (v.reason === 'ending') assert.equal(v.near?.sa, close, `${pid}: ${typed}`);
        else assert.ok(LEX.has(spellingKey(typed)), typed);
      }
    }
  }
  assert.ok(n >= 110);
});

test('no suggestion of a different word: the real-word tables of the reviews (P0-1 c, d, e; the UX review; round 1)', () => {
  // refused outright — whatever the reason, nothing is offered
  const refusedCases: readonly (readonly [string, readonly string[]])[] = [
    ['cat:animals', ['मूषिकः', 'चक्रः', 'वक्रः', 'शक्रः', 'सृगालः']],
    ['cat:people', ['कालिका', 'मालिका', 'नायकः']],
    ['linga:f', ['कालिका', 'मालिका', 'शक्तिः', 'भुक्तिः', 'सृष्टिः']],
    ['samyukta', ['शक्तिः', 'भुक्तिः', 'प्रवालः']],
    ['linga:m', ['प्रवालः']],
    ['adi:p', ['प्रवालः']],
    ['cat:feelings', ['शक्तिः', 'भीतिः', 'मरणम्']],
    ['cat:clothing', ['हरः']],
    ['cat:nature', ['शरः', 'सृष्टिः', 'पृथ्वी']],
    ['linga:n', ['शरः']],
    ['cat:body', ['उदकम्']],
    ['cat:house', ['आननम्']],
    ['cat:professions', ['नायकः']],
    ['num:11-19', ['द्वादशः', 'एकादशी', 'नवदशः']],
    ['lakara:lat', ['आगच्छन्ति', 'आनयसि', 'आनयन्ति']],
    ['lakara:lan', ['आगच्छत्', 'आनयन्', 'आगच्छः']],
    ['lakara:lrt', ['आनेष्यति', 'आगमिष्यथ']],
    ['lakara:lot', ['आनयतु', 'आनयन्तु']],
    ['vibhakti:2', ['आपणम्']],
    ['krt:tumun', ['आगन्तुम्', 'गमितुम्']],
    ['krt:ktva', ['नंष्ट्वा', 'करित्वा', 'पूजित्वा', 'भक्षित्वा', 'नमित्वा', 'क्रीणित्वा', 'वर्तित्वा', 'शामित्वा']],
  ];
  let n = 0;
  for (const [pid, typedWords] of refusedCases) {
    for (const typed of typedWords) {
      for (const level of [1, 3, 5] as const) {
        n++;
        refused(checked(prompt(pid), typed, level), `${pid} L${level}: ${typed}`, 'unknown', 'elsewhere', 'ending');
      }
    }
  }
  assert.ok(n >= 150);
  // a named slip of exactly one answer, and no word the packs know: a question the player must answer — never credit
  const asked: readonly (readonly [string, string, string])[] = [
    ['krt:ktva', 'द्रष्ट्वा', 'दृष्ट्वा'], // the right root (ऋ written र), not दष्ट्वा of दंश्
    ['krt:tumun', 'दृष्टुम्', 'द्रष्टुम्'],
    ['cat:months', 'ज्येष्ठः', 'ज्यैष्ठः'],
    ['cat:months', 'कार्तिकः', 'कार्त्तिकः'],
    ['adi:c', 'चौरः', 'चोरः'],
    ['linga:f', 'भीतिः', 'भित्तिः'],
    ['cat:house', 'मालम्', 'मलम्'],
    ['cat:clothing', 'मला', 'माला'],
    ['linga:n', 'वदनम्', 'वादनम्'],
  ];
  for (const [pid, typed, offered] of asked) {
    const v = suggested(checked(prompt(pid), typed, 2), offered, `${pid}: ${typed}`);
    assert.ok(v.distance <= slipBudget(sounds(offered), 2));
  }
  // हरः / हारः and शक्तिः / भक्तिः: the neighbour is an answer, the typed word is not offered it
  accepted(check(prompt('cat:clothing'), 'हारः', 1), 'हारः', 'exact', 'हारः');
  accepted(check(prompt('cat:feelings'), 'भक्तिः', 1), 'भक्तिः', 'exact', 'भक्तिः');
  // the cross-root cases never offer another root's form
  const other = new Map([
    ['द्रष्ट्वा', 'दष्ट्वा'],
    ['करित्वा', 'चरित्वा'],
    ['पूजित्वा', 'कूजित्वा'],
    ['भक्षित्वा', 'रक्षित्वा'],
    ['नमित्वा', 'नशित्वा'],
    ['क्रीणित्वा', 'क्रीडित्वा'],
    ['वर्तित्वा', 'वर्धित्वा'],
    ['शामित्वा', 'शासित्वा'],
  ]);
  for (const [typed, wrongRoot] of other) {
    accepted(check(prompt('krt:ktva'), wrongRoot, 3), wrongRoot, 'exact', `${wrongRoot} is in the bank`);
    const v = check(prompt('krt:ktva'), typed, 3);
    assert.ok(v.kind === 'refused' || (v.kind === 'suggest' && v.answer.sa !== wrongRoot), `${typed}: ${describe(v)}`);
  }
});

test('a word the packs know in any way is never suggested away: it is an answer here, or it is refused with what it is', () => {
  const rng = createRng(2026);
  const keys = [...LEX.keys()];
  const perFamily = new Map<string, Prompt[]>();
  for (const p of PROMPTS) perFamily.set(p.family, [...(perFamily.get(p.family) ?? []), p]);
  const narrow = [...perFamily.values()].map((ps) => rng.pick(ps));
  const wide = rng.sample(PROMPTS, 60);
  let exact = 0;
  let elsewhere = 0;
  const run = (p: Prompt, k: string): void => {
    const v = check(p, k, 1);
    if (v.kind === 'accepted') {
      exact++;
      assert.ok([v.answer.key, ...v.answer.stems].includes(k), `${p.id}: ${k} was accepted as ${v.answer.sa}`);
    } else {
      elsewhere++;
      assert.ok(v.kind === 'refused' && v.reason === 'elsewhere', `${p.id}: the pack word ${k} — ${describe(v)}`);
      assert.equal(v.gloss, LEX.get(k), `${p.id}: meaning shown for ${k}`);
    }
  };
  for (const p of narrow) for (const k of keys) run(p, k);
  for (const p of wide) for (const k of rng.sample(keys, 400)) run(p, k);
  assert.ok(exact > 1000 && elsewhere > 100000, `${exact} answers, ${elsewhere} refusals`);
  assert.equal(narrow.length, 12);
  // one of each kind the PRD lists: a stem, a root, a sentence word, a compound member, an ordinal, a topic name, a game name
  const animals = prompt('cat:animals');
  const kinds: [string, string][] = [
    ['राम', 'a śabda stem'],
    ['पठ्', 'a root'],
    ['आगच्छन्ति', 'a sentence word'],
    ['उदकम्', 'a vigraha word'],
    ['प्रथमः', 'an ordinal'],
    ['वर्णाः', 'a topic name'],
    ['प्रवालः', 'a tier of the game'],
    ['पातालम्', 'a depth of the game'],
    ['शब्दसागरः', 'the title'],
  ];
  for (const [typed, what] of kinds) {
    const v = refused(checked(animals, typed, 1), `${typed} (${what})`, 'elsewhere');
    // "known" is one thing, a meaning another: a word met only inside a vigraha is refused as known, with no meaning claimed
    assert.equal(v.gloss, LEX.get(spellingKey(typed)), what);
    assert.equal(v.gloss === '', what === 'a vigraha word', `${typed} (${what}): the meaning shown is ${JSON.stringify(v.gloss)}`);
  }
  assert.ok(SENTENCES.some((s) => s.words.some((w) => w.sa === 'आगच्छन्ति')) && SAMASAS.some((s) => s.vigraha.split(/\s+/).some((w) => spellingKey(w) === 'उदकम्')) && DHATUS.some((d) => d.dhatu === 'पठ्'));
  for (const name of LOCAL_SANSKRIT.slice(0, 15)) assert.ok(LEX.has(spellingKey(name)), `${name} is one of the game's own names`);
});

test('the chip on the prompt card is never an answer by suggestion: the root shown (पठ्) and the topic name (वर्णाः) are known words', () => {
  let chips = 0;
  for (const p of PROMPTS) {
    for (const chip of p.head.flatMap((h) => h.split(/\s+/))) {
      chips++;
      const v = check(p, chip, 1);
      assert.notEqual(v.kind, 'suggest', `${p.id}: the chip ${chip} — ${describe(v)}`);
      // a topic name, a stem or a root on the card is a word the packs know (a bare letter or a grammar label need not be)
      if (['cat', 'shabda', 'dhatu'].includes(p.family) && p.head.indexOf(chip) === 0) assert.ok(v.kind === 'accepted' || (v.kind === 'refused' && v.reason === 'elsewhere'), `${p.id}: the chip ${chip} — ${describe(v)}`);
    }
  }
  assert.ok(chips > 350);
  refused(checked(prompt('dhatu:path-1p'), 'पठ्', 1), 'पठ् on its own prompt', 'elsewhere');
  refused(checked(prompt('cat:colours'), 'वर्णाः', 1), 'वर्णाः on Colours', 'elsewhere');
});

// ── Ambiguity ───────────────────────────────────────────────────────────────────────────────

test('two answers within budget → "check the spelling": nothing is suggested and nothing is revealed', () => {
  // पथति is one slip from पठति (aspiration) and one from पतति (also aspiration)
  const verbs = prompt('cat:verbs');
  accepted(check(verbs, word('pathati'), 1), word('pathati'), 'exact', 'पठति');
  accepted(check(verbs, word('patati'), 1), word('patati'), 'exact', 'पतति');
  assert.equal(dist('पथति', word('pathati')), 0.5);
  assert.equal(dist('पथति', word('patati')), 0.5);
  for (const level of LEVELS) assert.deepEqual(checked(verbs, 'पथति', level), { kind: 'refused', reason: 'near', typed: 'पथति' });
  // a search over whole banks: every named slip that is within budget of two answers is refused as near
  let ties = 0;
  for (const p of [verbs, prompt('krt:kta'), prompt('vibhakti:3'), prompt('cat:qualities'), prompt('samyukta'), prompt('dhatu:path-1p')]) {
    for (const a of p.answers.slice(0, 300)) {
      for (const sl of namedSlips(devaToSlp1(a.key))) {
        const typed = slp1ToDeva(sl.text);
        if (!validateDeva(typed).ok || LEX.has(spellingKey(typed))) continue;
        if (withinBudget(p, typed, 1).size < 2) continue;
        ties++;
        assert.deepEqual(check(p, typed, 1), { kind: 'refused', reason: 'near', typed }, `${p.id}: ${typed} (a slip of ${a.sa})`);
      }
    }
  }
  assert.ok(ties >= 10, `only ${ties} ties found`);
});

test('short answers (up to 3 sounds) are exact-only: no change earns a suggestion of one', () => {
  const one = prompt('len:1');
  const short = one.answers.filter((a) => devaToSlp1(a.key).length <= 3);
  assert.ok(short.length >= 10);
  accepted(check(one, word('dis'), 1), word('dis'), 'exact', 'दिक्');
  refused(checked(one, 'दीक्', 1), 'a long vowel in दिक्');
  refused(checked(one, 'चा', 1), 'चा for च');
  let tried = 0;
  for (const p of [one, prompt('cat:avyaya'), prompt('sarvanama'), prompt('adi:n'), prompt('adi:c'), prompt('shabda:asmad')]) {
    for (const a of p.answers) {
      const s = devaToSlp1(a.key);
      if (s.length > 3) continue;
      for (const sl of [...namedSlips(s), ...otherSlips(s)]) {
        const typed = slp1ToDeva(sl.text);
        if (!validateDeva(typed).ok) continue;
        tried++;
        const v = check(p, typed, 1);
        assert.ok(!(v.kind === 'suggest' && v.answer === a), `${p.id}: ${typed} earned a suggestion of the short word ${a.sa}`);
        assert.ok(v.kind !== 'accepted' || [v.answer.key, ...v.answer.stems].includes(spellingKey(typed)), `${p.id}: ${typed} — ${describe(v)}`);
      }
    }
  }
  assert.ok(tried > 150, `only ${tried} changes of short words tried`);
});

test('a short answer still makes a near-miss ambiguous (PRD → Acceptance tests): माम is माम् without its virāma, or मम with a long vowel', () => {
  const cases: [string, string, string][] = [
    ['sarvanama', 'माम', 'माम्'],
    ['shabda:asmad', 'माम', 'माम्'],
    ['lakara:lot', 'अत', 'अट'],
    ['purusha:2', 'अत', 'अट'],
  ];
  for (const [pid, typed, short] of cases) {
    const p = prompt(pid);
    accepted(check(p, short, 1), short, 'exact', `${short} is an answer of ${pid}`);
    assert.ok(sounds(short) <= 3);
    for (const level of LEVELS) {
      // one slip from the short answer and one from a longer one: "check the spelling", at every level
      const { within, rivals } = close(p, typed, level);
      assert.ok([...rivals].some((a) => a.sa === short), `${pid} L${level}: ${short} is one slip from ${typed}`);
      assert.ok(within.size >= 1, `${pid} L${level}: a longer answer is within budget of ${typed}`);
      assert.deepEqual(checked(p, typed, level), { kind: 'refused', reason: 'near', typed }, `${pid} L${level}: ${typed}`);
    }
  }
  // the short answer alone does not make "check the spelling": that line promises a word nearby that can be found
  const directions = prompt('cat:directions');
  accepted(check(directions, word('dis'), 1), word('dis'), 'exact', 'दिक्');
  assert.deepEqual([...close(directions, 'दिक', 1).rivals].map((a) => a.sa), [word('dis')]);
  assert.deepEqual(checked(directions, 'दिक', 1), { kind: 'refused', reason: 'unknown', typed: 'दिक' });
  // a whole-bank search: a short answer typed without its virāma is never suggested, never accepted
  let alone = 0;
  let tied = 0;
  for (const p of PROMPTS) {
    for (const a of p.answers) {
      const x = devaToSlp1(a.key);
      if (x.length > 3 || !/[^aAiIuUfFxXeEoOMH]$/.test(x)) continue;
      const typed = slp1ToDeva(`${x}a`);
      if (!validateDeva(typed).ok || LEX.has(spellingKey(typed))) continue;
      const v = refused(checked(p, typed, 1), `${p.id}: ${typed} for the short answer ${a.sa}`, 'near', 'ending', 'unknown');
      if (v.reason === 'near') tied++;
      else alone++;
    }
  }
  assert.ok(alone >= 50 && tied >= 2, `${alone} alone, ${tied} tied`);
});

test('first sound: ज्ञ typed as ग्य is the one change of a first sound that earns a suggestion', () => {
  const school = prompt('cat:school');
  const jnana = word('jnana');
  assert.equal(devaToSlp1(spellingKey(jnana)).slice(0, 2), 'jY');
  for (const level of LEVELS) assert.equal(suggested(checked(school, 'ग्यानम्', level), jnana, `ग्यानम् at L${level}`).distance, 0.5);
  // every answer that begins with ज्ञ, on every prompt: typed with ग्य it is that answer (or a tie), never another one
  let asked = 0;
  let ties = 0;
  for (const p of PROMPTS) {
    for (const a of p.answers) {
      const x = devaToSlp1(a.key);
      if (!x.startsWith('jY')) continue;
      const typed = slp1ToDeva(`gy${x.slice(2)}`);
      const v = checked(p, typed, 1);
      if (v.kind === 'suggest') {
        asked++;
        assert.equal(v.answer, a, `${p.id}: ${typed} — ${describe(v)}`);
      } else {
        ties++;
        // ग्यास्यतः is ज्ञास्यतः, or with two slips ज्ञास्यथः
        assert.ok(v.kind === 'refused' && v.reason === 'near', `${p.id}: ${typed} — ${describe(v)}`);
      }
    }
  }
  assert.ok(asked >= 80 && ties <= asked / 10, `${asked} suggestions, ${ties} ties`);
  // rejected beside accepted: the exception is ज्ञ/ग्य only, and only where ज्ञानम् is an answer
  refused(checked(prompt('cat:animals'), 'ग्यानम्', 1), 'ग्यानम् among the animals', 'unknown');
  refused(checked(school, 'जानम्', 1), 'ज्ञ written ज', 'unknown', 'ending');
  refused(checked(school, 'ञानम्', 1), 'ज्ञ written ञ', 'unknown', 'ending');
  const animals = prompt('cat:animals');
  accepted(check(animals, word('gaja'), 1), word('gaja'), 'exact', 'गजः');
  refused(checked(animals, 'घजः', 1), 'aspiration of the FIRST sound', 'unknown', 'ending');
  suggested(checked(animals, 'गझः', 1), word('gaja'), 'the same slip inside the word');
});

// ── The seeded property ─────────────────────────────────────────────────────────────────────

interface Slip {
  text: string;
  cost: number;
  row: string;
}

const HALF_PAIRS: readonly string[] = ['aA', 'iI', 'uU', 'fF', 'eE', 'oO', 'kK', 'gG', 'cC', 'jJ', 'wW', 'qQ', 'tT', 'dD', 'pP', 'bB', 'tw', 'TW', 'dq', 'DQ', 'Sz', 'Ss', 'zs', 'bv'];
const NASALS = 'NYRnmM';
const SLP_VOWELS = 'aAiIuUfFeEoO';
const SLP_CONSONANTS = 'kKgGNcCjJYwWqQRtTdDnpPbBmyrlvSzsh';

/** Every single NAMED slip of the PRD table that can be made in an SLP1 word without touching its first sound or its ending. */
function namedSlips(s: string): Slip[] {
  const out: Slip[] = [];
  const { body } = splitEnding(s);
  const tail = s.slice(body.length);
  const push = (b: string, cost: number, row: string): void => {
    if (b !== body) out.push({ text: b + tail, cost, row });
  };
  for (let i = 1; i < body.length; i++) {
    const ch = body.charAt(i);
    const next = body.charAt(i + 1);
    const prev = body.charAt(i - 1);
    for (const pair of HALF_PAIRS) if (pair.includes(ch)) push(body.slice(0, i) + (pair.charAt(0) === ch ? pair.charAt(1) : pair.charAt(0)) + body.slice(i + 1), 0.5, pair);
    if (NASALS.includes(ch)) for (const n of NASALS) if (n !== ch) push(body.slice(0, i) + n + body.slice(i + 1), 0.5, 'nasal');
    if (ch === 'f') for (const v of ['ri', 'ru', 'ra']) push(body.slice(0, i) + v + body.slice(i + 1), 0.5, 'ऋ written out');
    if (ch === 'j' && next === 'Y') push(`${body.slice(0, i)}gy${body.slice(i + 2)}`, 0.5, 'ज्ञ → ग्य');
    if (SLP_CONSONANTS.includes(ch) && next !== ch && prev !== ch && SLP_VOWELS.includes(prev)) push(body.slice(0, i) + ch + body.slice(i), 0.5, 'doubled');
    if (SLP_CONSONANTS.includes(ch) && next === ch) push(body.slice(0, i) + body.slice(i + 1), 0.5, 'undoubled');
    if (next !== '' && next !== ch) push(body.slice(0, i) + next + ch + body.slice(i + 2), 1, 'swapped');
  }
  if (SLP_CONSONANTS.includes(s.charAt(s.length - 1))) out.push({ text: `${s}a`, cost: 0.5, row: 'missing virāma' });
  return out;
}

/** Changes that are NOT slips: another ending, another first sound, an unrelated letter, a letter dropped. */
function otherSlips(s: string): Slip[] {
  const out: Slip[] = [];
  const last = s.charAt(s.length - 1);
  if ('HmM'.includes(last)) out.push({ text: s.slice(0, -1), cost: NO_SLIP, row: 'final sign dropped' });
  if (SLP_VOWELS.includes(last)) out.push({ text: `${s}H`, cost: NO_SLIP, row: 'visarga added' }, { text: `${s}m`, cost: NO_SLIP, row: 'म् added' });
  for (const pair of ['aA', 'iI', 'uU']) if (pair.includes(last)) out.push({ text: s.slice(0, -1) + (pair.charAt(0) === last ? pair.charAt(1) : pair.charAt(0)), cost: NO_SLIP, row: 'final vowel length' });
  for (const pair of HALF_PAIRS) if (pair.includes(s.charAt(0))) out.push({ text: (pair.charAt(0) === s.charAt(0) ? pair.charAt(1) : pair.charAt(0)) + s.slice(1), cost: NO_SLIP, row: 'first sound' });
  for (let i = 1; i < s.length - 1; i++) {
    out.push({ text: s.slice(0, i) + s.slice(i + 1), cost: NO_SLIP, row: 'dropped' });
    if (SLP_CONSONANTS.includes(s.charAt(i))) out.push({ text: s.slice(0, i) + (s.charAt(i) === 'l' ? 'r' : 'l') + s.slice(i + 1), cost: NO_SLIP, row: 'changed' });
  }
  return out;
}

interface Corruption {
  prompt: Prompt;
  answer: Answer;
  slip: Slip;
  typed: string;
  level: Level;
  verdict: Verdict;
}

/** `count` seeded single changes of bank answers, spread over all prompts and levels, with their verdicts. */
function corruptions(rng: Rng, count: number, slipsOf: (s: string) => Slip[]): Corruption[] {
  const out: Corruption[] = [];
  let guard = 0;
  while (out.length < count) {
    assert.ok(++guard < count * 80, 'could not build enough corruptions');
    const p = rng.pick(PROMPTS);
    const a = rng.pick(p.answers);
    const all = slipsOf(devaToSlp1(a.key));
    if (all.length === 0) continue;
    const slip = rng.pick(all);
    const typed = slp1ToDeva(slip.text);
    if (!validateDeva(typed).ok || spellingKey(typed) === a.key) continue;
    const level = rng.pick(LEVELS);
    out.push({ prompt: p, answer: a, slip, typed, level, verdict: check(p, typed, level) });
  }
  return out;
}

let NAMED_RUN: Corruption[] | null = null;
const namedRun = (): Corruption[] => (NAMED_RUN ??= corruptions(createRng(20261215), 2000, namedSlips));

test('property: 2,000 seeded single named slips of bank answers — every verdict is sound, and most are suggestions', () => {
  const tally: Record<string, number> = {};
  for (const c of namedRun()) {
    assertSound(c.prompt, c.typed, c.level, c.verdict);
    const kind = c.verdict.kind === 'refused' ? c.verdict.reason : c.verdict.kind;
    tally[kind] = (tally[kind] ?? 0) + 1;
    const key = spellingKey(c.typed);
    const where = `${c.prompt.id} L${c.level}: ${c.typed} (${c.slip.row} in ${c.answer.sa}) — ${describe(c.verdict)}`;
    // a slip that lands on another known word is that word: accepted if it is an answer, else refused with its meaning
    if (LEX.has(key)) assert.ok(c.verdict.kind === 'accepted' || (c.verdict.kind === 'refused' && c.verdict.reason === 'elsewhere'), where);
    else assert.notEqual(c.verdict.kind, 'accepted', where);
    // within the budget of its answer a named slip is never "unknown": it is asked about, or it is ambiguous
    if (!LEX.has(key) && c.slip.cost <= slipBudget(devaToSlp1(c.answer.key).length, c.level)) {
      assert.ok(c.verdict.kind === 'suggest' || (c.verdict.kind === 'refused' && c.verdict.reason === 'near'), where);
    }
  }
  assert.equal(namedRun().length, 2000);
  assert.ok((tally.suggest ?? 0) > 1000, JSON.stringify(tally));
  assert.ok((tally.near ?? 0) > 5 && (tally.elsewhere ?? 0) > 5, JSON.stringify(tally));
});

test('property (PRD): for 2,000 seeded single named slips the verdict is a suggestion of the original answer or a refusal — never an acceptance, never another answer', () => {
  const wrong: string[] = [];
  let original = 0;
  for (const c of namedRun()) {
    const v = c.verdict;
    if (LEX.has(spellingKey(c.typed))) continue; // the slip made another pack word: that is a word, not a slip (previous test)
    if (v.kind === 'refused') continue;
    if (v.kind === 'suggest' && v.answer === c.answer) original++;
    else wrong.push(`${c.prompt.id} L${c.level}: ${c.answer.sa} typed as ${c.typed} (${c.slip.row}) → ${describe(v)}`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(original > 1000, `only ${original} suggestions of the original`);
});

test('property: 2,000 seeded changes that are not named slips (another ending or first sound, a letter changed or dropped) are never treated as slips of the original', () => {
  const tally: Record<string, number> = {};
  let offered = 0;
  for (const c of corruptions(createRng(808), 2000, otherSlips)) {
    assertSound(c.prompt, c.typed, c.level, c.verdict);
    const v = c.verdict;
    const kind = v.kind === 'refused' ? v.reason : v.kind;
    tally[kind] = (tally[kind] ?? 0) + 1;
    const where = `${c.prompt.id} L${c.level}: ${c.answer.sa} typed as ${c.typed} (${c.slip.row}) — ${describe(v)}`;
    if (v.kind === 'accepted') assert.ok([v.answer.key, ...v.answer.stems].includes(spellingKey(c.typed)), where);
    if (v.kind !== 'suggest') continue;
    offered++;
    // an ending or a first sound is never a slip; a dropped letter is one only as the half of a double
    if (c.slip.row !== 'dropped' && c.slip.row !== 'changed') assert.notEqual(v.answer, c.answer, `${where}: an ending or first sound was treated as a slip`);
  }
  assert.ok((tally.ending ?? 0) > 200 && (tally.unknown ?? 0) > 200 && (tally.elsewhere ?? 0) > 5, JSON.stringify(tally));
  assert.ok(offered < 200, `${offered} suggestions for changes that are not slips`);
});

// ── Real words the lexicon does not hold ────────────────────────────────────────────────────

/** Single words of the two verified packs the game does not read: verse words (padaccheda) and the parts of sandhi examples. */
function otherPackWords(): Map<string, string> {
  const out = new Map<string, string>();
  const add = (sa: string, from: string): void => {
    const c = cleanTyped(sa);
    if (c === '' || /\s/.test(sa.trim()) || !validateDeva(c).ok) return;
    const k = spellingKey(c);
    if (!LEX.has(k) && !out.has(k)) out.set(k, from);
  };
  for (const v of VERSES) for (const w of v.words ?? []) add(w.sa, `verse word “${w.en}”`);
  for (const e of SANDHI_EXAMPLES) {
    add(e.first, 'sandhi example');
    add(e.second, 'sandhi example');
    add(e.result, 'sandhi example');
  }
  return out;
}

test('a word of the verse or sandhi packs is real Sanskrit too: the lexicon holds every one, so none is met with "Did you mean …?"', () => {
  // nothing of the two packs is left outside the lexicon
  assert.deepEqual([...otherPackWords().keys()].slice(0, 10), []);
  // round-2 cases: each was a suggestion or "another ending" of an unrelated answer before the lexicon read these packs
  const pinned: [string, string][] = [
    ['vibhakti:6', 'मारुतः'],
    ['cat:places', 'प्रसादः'],
    ['cat:food', 'जालम्'],
    ['cat:qualities', 'सम्मानः'],
    ['krt:kta', 'पाठितः'],
    ['cat:feelings', 'मानः'],
    ['cat:nature', 'सारः'],
    ['cat:places', 'पतनम्'],
    ['lakara:lot', 'इह'],
    ['lakara:lot', 'देहे'],
    ['cat:avyaya', 'खलः'],
    ['cat:people', 'नेति'],
    ['krt:kta', 'भूतिः'],
  ];
  for (const [pid, typed] of pinned) {
    const v = check(prompt(pid), typed, 2);
    assert.ok(v.kind === 'accepted' || (v.kind === 'refused' && v.reason === 'elsewhere'), `${pid}: ${typed} → ${v.kind}${v.kind === 'refused' ? ` (${v.reason})` : ''}`);
  }
});

test('verse and sandhi-pack words are never suggested away on any topic prompt', () => {
  const words = new Set<string>();
  for (const v of VERSES) for (const w of v.words ?? []) if (!/\s/.test(w.sa.trim()) && validateDeva(cleanTyped(w.sa)).ok) words.add(spellingKey(cleanTyped(w.sa)));
  for (const e of SANDHI_EXAMPLES) for (const w of [e.first, e.second]) if (!/\s/.test(w.trim()) && validateDeva(cleanTyped(w)).ok) words.add(spellingKey(cleanTyped(w)));
  assert.ok(words.size > 800, `only ${words.size} words`);
  let checks = 0;
  for (const p of PROMPTS.filter((q) => q.family === 'cat')) {
    for (const k of words) {
      checks++;
      const v = checked(p, k, 2);
      assert.ok(v.kind === 'accepted' ? v.via !== undefined : v.kind === 'refused' && v.reason !== 'ending' && v.reason !== 'near', `${p.id}: ${k} → ${v.kind}`);
    }
  }
  assert.ok(checks > 20000);
});

test('"close to X, but the ending is different" names the most familiar answer that shares the typed word\'s body', () => {
  // PRD rule 4, pinned as built. On the prompts where the ending IS the answer this names an answer for a stem and any ending:
  const tritiya = refused(checked(prompt('vibhakti:3'), 'रामु', 2), 'रामु on any तृतीया form', 'ending');
  assert.equal(tritiya.near?.sa, 'रामैः');
  accepted(check(prompt('vibhakti:3'), tritiya.near?.sa ?? '', 2), 'रामैः', 'exact', 'the answer named in the refusal scores');
  assert.equal(refused(checked(prompt('linga:m'), 'बाला', 2), 'बाला on a masculine noun', 'ending').near?.sa, 'बालः');
  assert.equal(refused(checked(prompt('lakara:lot'), 'गच्छा', 2), 'गच्छा on any लोट् form', 'ending').near?.sa, 'गच्छ');
  // a body of one sound names nothing
  refused(checked(prompt('cat:animals'), 'गू', 1), 'गू', 'unknown');
  let named = 0;
  for (const p of [prompt('shabda:rama-m'), prompt('cat:animals'), prompt('dhatu:path-1p')]) {
    for (const a of p.answers.slice(0, 40)) {
      const { body } = splitEnding(devaToSlp1(a.key));
      if (body.length < 2) continue;
      const typed = slp1ToDeva(`${body}U`);
      if (!validateDeva(typed).ok || LEX.has(spellingKey(typed))) continue;
      const v = checked(p, typed, 1);
      if (v.kind !== 'refused' || v.reason !== 'ending') continue;
      named++;
      const first = p.answers.find((x) => [x.key, ...x.stems].some((k) => splitEnding(devaToSlp1(k)).body === body));
      assert.equal(v.near, first, `${p.id}: ${typed}`);
    }
  }
  assert.ok(named >= 30, `only ${named} ending refusals`);
});
