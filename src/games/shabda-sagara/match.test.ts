/**
 * Śabdasāgaraḥ v2 — answer checking (PRD.md → Spelling tolerance; Acceptance tests 16–21, and the
 * coordinator's round-4 list): exact spellings and stems are accepted, a named slip of the one answer
 * that is meant earns a question, everything else is refused with its reason — now on banks of
 * thousands of kośa words.
 *
 * Fixtures: the grammar prompts (linga:m, lakara:lat, vibhakti:3 …) are built from the platform packs
 * and do not move with the kośa build, so their ids and words may be named. Kośa prompts are never
 * named: they are picked by kind and size at run time. A "typed" slip is a pack word with a slip of
 * the PRD table, never invented Sanskrit. Tests marked `todo: 'BUG …'` fail on purpose and are
 * written up in notes/test-findings.md. Do not weaken them.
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
import { type Answer, LOCAL_SANSKRIT, type Prompt, filedUnder, getPrompt, grammarInfos, lexicon, promptInfos } from './content';
import { type KoshaKind, type KoshaPrompt, type MemberRow, TAIL_RARITY, type WordRow, installKosha, kosha, loadKosha } from './kosha';
import { MAX_SLIP, NO_SLIP, type RefusalReason, type Verdict, acceptedSpellings, answerByKey, check, cleanTyped, slipBudget, slipDistance, splitEnding, warmSteps } from './match';

await loadKosha();

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const INFOS = promptInfos();
/** Every prompt, built once and held here (content.ts keeps only the last 28 open banks). */
const PROMPTS: readonly Prompt[] = INFOS.map((i) => {
  const p = getPrompt(i.id);
  assert.ok(p, `cannot build ${i.id}`);
  return p;
});
const BY_ID = new Map(PROMPTS.map((p) => [p.id, p]));
/** A grammar prompt by its id (platform data: stable). */
const prompt = (id: string): Prompt => {
  const p = BY_ID.get(id);
  assert.ok(p && p.grammar, `no grammar prompt ${id}`);
  return p;
};
const GRAMMAR: readonly Prompt[] = PROMPTS.filter((p) => p.grammar);
/** The open prompts, largest bank first. */
const OPEN: readonly Prompt[] = PROMPTS.filter((p) => !p.grammar).sort((a, b) => b.answers.length - a.answers.length);
const openOf = (kind: KoshaKind): Prompt[] => OPEN.filter((p) => p.family === kind);
const LARGEST = OPEN.slice(0, 5);
const { pack: PACK, catalog: CATALOG } = kosha();
const rowOf = (m: MemberRow): WordRow => PACK.words[m[0]] as WordRow;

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
/** The grammar prompt that holds a word as an answer of its own: a noun under its gender, a verb under the present, else whichever has it. Null if none. */
const HOLDER_ORDER = ['linga:m', 'linga:f', 'linga:n', 'lakara:lat', 'krt:ktva', 'krt:tumun', 'krt:kta', 'sarvanama', 'vibhakti:2', 'vibhakti:3'];
function holder(sa: string): Prompt | null {
  const key = spellingKey(sa);
  for (const id of HOLDER_ORDER) if (prompt(id).answers.some((a) => a.key === key)) return prompt(id);
  return GRAMMAR.find((p) => p.answers.some((a) => a.key === key)) ?? null;
}
const holding = (sa: string): Prompt => {
  const p = holder(sa);
  assert.ok(p, `no grammar prompt has ${sa} as an answer`);
  return p;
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

/** Every accepted spelling of a prompt in SLP1, grouped by its last sound (the oracle below reads one or two groups). */
const SPELLINGS = new WeakMap<Prompt, Map<string, { a: Answer; x: string }[]>>();
function spellingsOf(p: Prompt, last: string): { a: Answer; x: string }[] {
  let have = SPELLINGS.get(p);
  if (have === undefined) {
    have = new Map();
    for (const a of p.answers) {
      for (const k of [a.key, ...a.stems]) {
        const x = devaToSlp1(k);
        const group = have.get(x.slice(-1));
        if (group) group.push({ a, x });
        else have.set(x.slice(-1), [{ a, x }]);
      }
    }
    SPELLINGS.set(p, have);
  }
  return have.get(last) ?? [];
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
  const shapes = [{ ...splitEnding(t), cost: 0, full: t }];
  if (/[^aAiIuUfFxXeEoOMH~']a$/.test(t)) shapes.push({ ...splitEnding(t.slice(0, -1)), cost: 0.5, full: t.slice(0, -1) });
  const within = new Map<Answer, number>();
  const rivals = new Set<Answer>();
  for (const s of shapes) {
    // the ending is the answer's own, so the last sound is too
    for (const { a, x } of spellingsOf(p, s.full.slice(-1))) {
      if (!ownOnset(x, t)) continue;
      const mine = splitEnding(x);
      if (s.ending !== mine.ending) continue;
      const d = slipDistance(s.body, mine.body) + s.cost;
      if (d === 0 || d >= NO_SLIP) continue;
      if (d <= slipBudget(x.length, level)) {
        if (d < (within.get(a) ?? NO_SLIP)) within.set(a, d);
      } else if (d <= 0.5) rivals.add(a);
    }
  }
  for (const a of within.keys()) rivals.delete(a);
  return { within, rivals };
}
const withinBudget = (p: Prompt, typed: string, level: Level): Map<Answer, number> => close(p, typed, level).within;

/** A taught word: any answer of a grammar prompt, and on an open prompt a member of rarity under 300. */
const taught = (p: Prompt, a: Answer): boolean => p.grammar || a.rarity < TAIL_RARITY;

/**
 * PRD rule 2d, written out independently: the one answer that is meant, or null. A single close answer with no
 * rival; or, among several, the one taught word when every other close answer is a kośa-only word that is no closer.
 */
function meant(p: Prompt, c: Close): Answer | null {
  const all = [...c.within.keys()];
  if (all.length === 0) return null;
  if (all.length === 1 && c.rivals.size === 0) return all[0] as Answer;
  const heads = all.filter((a) => taught(p, a));
  if (heads.length !== 1) return null;
  const head = heads[0] as Answer;
  const d = c.within.get(head) as number;
  for (const a of all) if (a !== head && (c.within.get(a) as number) < d) return null;
  // a rival is one half slip away: a taught rival, or one that is closer than the head, leaves it open
  for (const r of c.rivals) if (taught(p, r) || d > 0.5) return null;
  return head;
}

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
    assert.ok(p.answers.includes(v.answer), `${where}: the answer is not of this prompt`);
    return;
  }
  if (v.kind === 'suggest') {
    const key = spellingKey(v.typed);
    assert.equal(LEX.has(key), false, `${where}: a word the packs know was suggested away`);
    assert.notEqual(key, v.answer.key);
    const c = close(p, v.typed, level);
    assert.ok(c.within.has(v.answer), `${where}: the answer offered is not within its budget (within: ${[...c.within.keys()].map((a) => a.sa).join(', ')})`);
    assert.equal(meant(p, c), v.answer, `${where}: by rule 2d the answer meant is ${meant(p, c)?.sa ?? 'open'} (within: ${[...c.within].map(([a, d]) => `${a.sa} ${d}${taught(p, a) ? '' : ' tail'}`).join(', ')}; rivals: ${[...c.rivals].map((a) => a.sa).join(', ')})`);
    assert.equal(v.distance, c.within.get(v.answer), where);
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
  const c = close(p, v.typed, level);
  assert.equal(meant(p, c), null, `${where}: rule 2d says ${meant(p, c)?.sa} is meant`);
  // "check the spelling" exactly when two or more answers are that close, counting the ones too short to be suggested
  if (v.reason === 'near') assert.ok(c.within.size + c.rivals.size >= 2, `${where}: fewer than two answers are close`);
  else {
    assert.equal(c.within.size, 0, `${where}: an answer is within budget`);
    assert.ok(c.rivals.size <= 1, `${where}: ${[...c.rivals].map((a) => a.sa).join(', ')} are each one slip away, which is "check the spelling"`);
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
  for (const p of [...OPEN.slice(0, 20), ...GRAMMAR.slice(0, 20)]) for (const a of p.answers.slice(0, 20)) assert.equal(cleanTyped(a.sa), a.sa, `${a.sa} is changed by cleaning`);
});

// ── Exact answers and aliases ───────────────────────────────────────────────────────────────

test('spellingKey equivalences are accepted as exact: final anusvāra for म्, anusvāra for a class nasal — on open and on grammar banks', () => {
  accepted(checked(prompt('linga:n'), 'फलं', 1), word('phala'), 'exact', 'फलं for फलम्');
  accepted(checked(prompt('linga:n'), 'पुस्तकं', 5), word('pustaka'), 'exact', 'पुस्तकं');
  const NASAL: readonly (readonly [string, string])[] = [
    ['ङ', 'कखगघ'],
    ['ञ', 'चछजझ'],
    ['ण', 'टठडढ'],
    ['न', 'तथदध'],
    ['म', 'पफबभ'],
  ];
  let finals = 0;
  let medials = 0;
  for (const p of [...OPEN.filter((_p, i) => i % 4 === 0), ...GRAMMAR.filter((q) => ['linga', 'samasa', 'krt'].includes(q.family))]) {
    for (const a of p.answers) {
      if (a.key.endsWith('म्')) {
        finals++;
        accepted(check(p, `${a.key.slice(0, -2)}ं`, 3), a.sa, 'exact', `${p.id}: final anusvāra for ${a.sa}`);
      }
      let variant = a.key;
      for (const [nasal, stops] of NASAL) variant = variant.replace(new RegExp(`${nasal}्(?=[${stops}])`, 'g'), 'ं');
      if (variant !== a.key && validateDeva(variant).ok) {
        medials++;
        assert.equal(spellingKey(variant), a.key, `${variant} is not the same spelling as ${a.key}`);
        accepted(check(p, variant, 3), a.sa, 'exact', `${p.id}: ${variant} for ${a.sa}`);
      }
    }
  }
  assert.ok(finals > 300, `only ${finals} final-म् answers tried`);
  assert.ok(medials > 60, `only ${medials} class-nasal answers tried`);
  // the pack may spell a word with an anusvāra where the platform writes the class nasal: both are the same answer
  let packSpelling = 0;
  for (const p of OPEN) {
    for (const a of p.answers) {
      if (a.sa === a.key) continue;
      packSpelling++;
      const mine = accepted(check(p, a.sa, 1), a.sa, 'exact', `${p.id}: the pack's own spelling ${a.sa}`);
      assert.equal(accepted(check(p, a.key, 1), a.sa, 'exact', `${p.id}: the platform spelling ${a.key}`).answer, mine.answer);
    }
  }
  assert.ok(packSpelling >= 0);
  // a true anusvāra (before a sibilant or ह) is not a class nasal: सिंहः is its own key
  assert.equal(spellingKey(word('simha')), word('simha'));
  // rejected beside accepted: म् for a visarga is not an equivalence — it is another ending
  refused(checked(prompt('linga:m'), 'गजम्', 1), 'गजम् on masculine nouns', 'ending', 'elsewhere');
});

test('stem and citation form both resolve (वृक्षः/वृक्ष, फलम्/फल, पिता/पितृ, राजा/राजन्); a verb has no stem and its root is not an answer', () => {
  for (const [id, stem] of [
    ['vrksa', 'वृक्ष'],
    ['phala', 'फल'],
    ['pitr', 'पितृ'],
    ['rajan', 'राजन्'],
  ] as const) {
    const v = VOCAB.find((x) => x.id === id);
    assert.ok(v, id);
    assert.equal(v.stem, stem, `the pack stem of ${v.sa}`);
    const p = prompt(`linga:${v.gender}`);
    for (const level of LEVELS) {
      const viaCitation = accepted(checked(p, v.sa, level), v.sa, 'exact', `${v.sa} at L${level}`);
      const viaStem = accepted(checked(p, stem, level), v.sa, 'stem', `${stem} at L${level}`);
      assert.equal(viaStem.answer, viaCitation.answer, 'one and the same bank item');
      assert.equal(viaStem.typed, stem);
    }
  }
  const pathati = accepted(check(prompt('lakara:lat'), word('pathati'), 1), word('pathati'), 'exact', 'पठति');
  assert.deepEqual(pathati.answer.stems, []);
  refused(checked(prompt('lakara:lat'), 'पठ्', 1), 'the root is not the verb', 'elsewhere');
});

test('a kośa-only word is accepted by its nominative and by its bare stem, like a platform word; a verb card takes the finished form only — never a root', () => {
  let stems = 0;
  let roots = 0;
  for (const e of CATALOG) {
    const p = BY_ID.get(e.id) as Prompt;
    const tail = e.members.filter((m) => m[1] >= TAIL_RARITY);
    const step = Math.max(1, Math.floor(tail.length / 40));
    for (let i = 0; i < tail.length; i += step) {
      const w = rowOf(tail[i] as MemberRow);
      const exact = accepted(check(p, w[0], 3), w[0], 'exact', `${e.id}: ${w[0]}`);
      assert.equal(exact.answer.tail, true);
      assert.deepEqual(exact.answer.senses, [], `${e.id}: a kośa-only word has no platform item behind it`);
      if (w[2] === 'x') {
        assert.deepEqual(exact.answer.stems, [], `${e.id}: ${w[0]}`);
        continue;
      }
      if (spellingKey(w[1]) === spellingKey(w[0])) continue;
      const v = check(p, w[1], 3);
      assert.ok(v.kind === 'accepted', `${e.id}: the stem ${w[1]} of ${w[0]} — ${describe(v)}`);
      // the stem belongs to this word, unless it is another member's own spelling or a better-scoring twin owns it
      if (v.answer === exact.answer) {
        assert.equal(v.via, 'stem');
        stems++;
      } else assert.ok(v.via === 'exact' || v.answer.tier >= exact.answer.tier, `${e.id}: ${w[1]} was taken as ${v.answer.sa}`);
    }
    if (e.kind !== 'verb') continue;
    // a root of the platform's dhātu pack behind a member: known, but not an answer of a verb card
    for (const m of e.members) {
      const d = m[4] === null ? undefined : DHATUS.find((x) => m[4]?.startsWith(`dhatu:${x.id}:`));
      if (d === undefined || p.answers.some((a) => a.key === spellingKey(d.dhatu))) continue;
      roots++;
      refused(checked(p, d.dhatu, 2), `${e.id}: the root ${d.dhatu} of ${rowOf(m)[0]}`, 'elsewhere');
    }
  }
  assert.ok(stems > 1500, `only ${stems} tail stems tried`);
  assert.ok(roots > 20, `only ${roots} roots tried`);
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
  assert.ok(n > 400000, `only ${n} spellings checked`);
});

test('answerByKey: the answer for its own key, null for a stem, for another prompt\'s word and for nothing', () => {
  let stems = 0;
  for (const p of [...LARGEST, ...openOf('verb').slice(0, 2), prompt('linga:m'), prompt('vibhakti:3')]) {
    const other = PROMPTS.find((q) => q !== p && q.answers.some((a) => !p.answers.some((b) => b.key === a.key || b.stems.includes(a.key))));
    for (const a of p.answers.filter((_a, i) => i % 7 === 0)) {
      assert.equal(answerByKey(p, a.key), a, `${p.id}: ${a.key}`);
      for (const s of a.stems) {
        stems++;
        assert.equal(answerByKey(p, s), null, `${p.id}: the stem ${s} is a spelling, not a key`);
      }
    }
    assert.equal(answerByKey(p, ''), null);
    assert.equal(answerByKey(p, spellingKey('गजगजगज')), null);
    const foreign = other?.answers.find((a) => !p.answers.some((b) => b.key === a.key || b.stems.includes(a.key)));
    if (foreign) assert.equal(answerByKey(p, foreign.key), null, `${p.id}: ${foreign.key} is an answer of ${other?.id}`);
  }
  assert.ok(stems > 300);
});

test('no stem steals: a stem that is another answer\'s own spelling belongs to that answer', () => {
  let shared = 0;
  for (const e of CATALOG) {
    const p = BY_ID.get(e.id) as Prompt;
    const keys = new Map(p.answers.map((a) => [a.key, a]));
    for (const m of e.members) {
      const w = rowOf(m);
      if (w[2] === 'x') continue;
      const other = keys.get(spellingKey(w[1]));
      if (other === undefined || other.key === spellingKey(w[0])) continue;
      shared++;
      accepted(check(p, w[1], 1), other.sa, 'exact', `${p.id}: ${w[1]} is the stem of ${w[0]} and the spelling of ${other.sa}`);
    }
  }
  for (const p of GRAMMAR.filter((q) => q.family === 'linga')) {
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
  assert.ok(shared > 0, 'no bank holds a stem that is also another word (then this test needs a new example)');
});

// ── Refusals ────────────────────────────────────────────────────────────────────────────────

test('refusals name their reason: empty, not a word, known elsewhere, another ending, unknown', () => {
  const nouns = prompt('linga:m');
  assert.deepEqual(check(nouns, '', 1), { kind: 'refused', reason: 'empty', typed: '' });
  assert.deepEqual(check(nouns, '  । ', 1), { kind: 'refused', reason: 'empty', typed: '' });
  // not a complete word: Roman letters, a sign with nothing to sit on, no vowel at all, a vowel three times
  for (const text of ['gajah', 'ाग', '🐘', 'क्', 'ग्ज्', 'आआआ', 'अअअगजः']) assert.deepEqual(check(nouns, text, 1), { kind: 'refused', reason: 'malformed', typed: cleanTyped(text) }, text);
  for (const p of LARGEST) assert.deepEqual(check(p, 'ग्ज्', 1), { kind: 'refused', reason: 'malformed', typed: 'ग्ज्' }, p.id);
  // कर "hand" on a card of verb forms is refused with what it is
  const verbs = prompt('lakara:lat');
  const kara = refused(checked(verbs, 'कर', 1), 'कर on present forms', 'elsewhere');
  assert.match(kara.gloss ?? '', /^hand/);
  assert.equal(kara.near, undefined);
  refused(checked(verbs, word('kara'), 3), 'करः on present forms', 'elsewhere');
  // …and the same word is an answer where it belongs
  accepted(checked(nouns, 'कर', 1), word('kara'), 'stem', 'कर on masculine nouns');
  // a string no pack knows
  for (const p of [nouns, verbs, ...LARGEST]) assert.deepEqual(check(p, 'गजगजगज', 1), { kind: 'refused', reason: 'unknown', typed: 'गजगजगज' }, p.id);
  // accepted beside the refusals
  accepted(checked(nouns, ' गज: ', 1), word('gaja'), 'exact', 'a typed colon and spaces');
});

test('another ending of an answer is refused as that, with the answer named — never suggested (searched over grammar and open banks)', () => {
  // an answer in -अः typed with -ई, -उ or -ऊ: where the result is no known word and no slip of anything, it is "another ending" of that body
  let named = 0;
  for (const p of [prompt('linga:m'), prompt('vibhakti:3'), ...LARGEST.slice(0, 3), ...openOf('syn').slice(0, 3)]) {
    for (const a of p.answers.slice(0, 120)) {
      const { body } = splitEnding(devaToSlp1(a.key));
      if (body.length < 2) continue;
      for (const end of ['U', 'O']) {
        const typed = slp1ToDeva(`${body}${end}`);
        if (!validateDeva(typed).ok || LEX.has(spellingKey(typed))) continue;
        const v = checked(p, typed, 1);
        assert.notEqual(v.kind, 'accepted', `${p.id}: ${typed}`);
        if (v.kind !== 'refused' || v.reason !== 'ending') continue;
        named++;
        const first = p.answers.find((x) => [x.key, ...x.stems].some((k) => splitEnding(devaToSlp1(k)).body === body));
        assert.equal(v.near, first, `${p.id}: ${typed} names ${v.near?.sa}; the most familiar answer with this body is ${first?.sa}`);
      }
    }
  }
  assert.ok(named >= 200, `only ${named} ending refusals`);
  // pinned as built, on platform banks
  const tritiya = refused(checked(prompt('vibhakti:3'), 'रामु', 2), 'रामु on any तृतीया form', 'ending');
  assert.equal(tritiya.near?.sa, 'रामैः');
  assert.equal(refused(checked(prompt('lakara:lot'), 'गच्छा', 2), 'गच्छा on any लोट् form', 'ending', 'elsewhere').reason === 'elsewhere', LEX.has('गच्छा'));
  // a body of one sound names nothing
  refused(checked(prompt('linga:m'), 'गू', 1), 'गू', 'unknown', 'elsewhere');
});

test('a Roman typist\'s final h (गजह्) is read as a visarga when the word is not otherwise known', () => {
  const nouns = prompt('linga:m');
  const v = accepted(checked(nouns, 'गजह्', 1), word('gaja'), 'exact', 'गजह्');
  assert.equal(v.typed, word('gaja'), 'the word is shown as it was understood');
  // where गजः is no answer it is still read as गजः, and refused as that word
  const elsewhere = refused(checked(prompt('linga:n'), 'गजह्', 1), 'गजह् on neuter nouns', 'elsewhere');
  assert.equal(elsewhere.typed, word('gaja'));
  assert.match(elsewhere.gloss ?? '', /^elephant/);
  // only a final ह् after a vowel
  refused(checked(nouns, 'गह्जः', 1), 'ह् inside the word');
  let roman = 0;
  for (const p of [nouns, ...LARGEST.slice(0, 2), ...openOf('syn').slice(0, 2)]) {
    for (const a of p.answers.slice(0, 150)) {
      const typed = `${a.sa.slice(0, -1)}ह्`;
      if (!a.sa.endsWith('ः') || LEX.has(spellingKey(typed))) continue;
      roman++;
      accepted(checked(p, typed, 2), a.sa, 'exact', `${p.id}: ${typed}`);
    }
  }
  assert.ok(roman > 150, `only ${roman} words tried`);
});

test('garbage never throws and never gets an unsound verdict: long strings, digits, signs, mixed scripts', () => {
  const rng = createRng(99);
  const alphabet = [...'कखगघचजटडतदनपबमयरलवशषसह', 'ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ो', '्', 'ं', 'ः', 'अ', 'इ', 'उ', 'ऋ', 'ॐ', 'ऽ', '१', ' ', '-', ':', 'a', 'Z', '‍'];
  const some = [prompt('linga:m'), prompt('sarvanama'), prompt('lakara:lat'), prompt('shabda:rama-m'), prompt('samasa:dvandva'), ...LARGEST, ...openOf('verb').slice(0, 1), ...openOf('lore').slice(0, 1)];
  const reasons = new Set<string>();
  for (let i = 0; i < 800; i++) {
    const text = Array.from({ length: rng.range(1, 40) }, () => rng.pick(alphabet)).join('');
    const v = checked(rng.pick(some), text, rng.pick(LEVELS));
    reasons.add(v.kind === 'refused' ? v.reason : v.kind);
  }
  assert.ok(reasons.has('malformed') && reasons.has('unknown'), [...reasons].join(' '));
  refused(checked(prompt('lakara:lat'), 'गच्छति'.repeat(40), 1), 'a very long word');
  refused(checked(LARGEST[0] as Prompt, 'गच्छति'.repeat(40), 1), 'a very long word on the largest bank');
});

// ── Known elsewhere: the kośa knows where ───────────────────────────────────────────────────

test('a kośa word of another card is "known elsewhere" — never unknown, never a suggestion — and filedUnder names a card that holds it', () => {
  const rng = createRng(1601);
  const labels = new Map(CATALOG.map((e) => [e.id, (BY_ID.get(e.id) as Prompt).label]));
  const shapeLabels = new Set(CATALOG.filter((e) => e.kind === 'shape').map((e) => labels.get(e.id)));
  let foreign = 0;
  let filed = 0;
  let asked = 0;
  for (const p of [...rng.sample(OPEN, 24), prompt('linga:m'), prompt('vibhakti:3'), prompt('lakara:lat')]) {
    const mine = new Set(p.answers.flatMap((a) => [a.key, ...a.stems]));
    for (const w of rng.sample(PACK.words, 400)) {
      for (const typed of w[2] === 'x' ? [w[0]] : [w[0], w[1]]) {
        const key = spellingKey(typed);
        if (mine.has(key)) continue;
        foreign++;
        const v = check(p, typed, 2);
        assert.ok(v.kind === 'refused' && v.reason === 'elsewhere', `${p.id}: the kośa word ${typed} — ${describe(v)}`);
        assert.equal(v.gloss, LEX.get(key));
        // where it does belong: an open card other than this one and not a word-shape card, or nothing if only shape cards list it
        if (asked++ % 40 !== 0) continue; // filedUnder walks the whole pack: a sample is enough
        const label = filedUnder(typed, p.id);
        if (label === undefined) continue;
        filed++;
        assert.ok(!shapeLabels.has(label), `${typed}: filed under the shape card ${label}`);
        assert.notEqual(label, p.grammar ? null : p.label, `${typed} typed on ${p.id} is filed under ${p.id} itself`);
        const home = CATALOG.find((e) => labels.get(e.id) === label);
        assert.ok(home && home.members.some((m) => spellingKey(rowOf(m)[0]) === key || (rowOf(m)[2] !== 'x' && spellingKey(rowOf(m)[1]) === key)), `${typed}: filed under ${label}, which does not hold it`);
      }
    }
  }
  assert.ok(foreign > 15000 && filed > 150, `${foreign} foreign words, ${filed} of the sampled ones with a card to name`);
});

// ── The distance: named slips only ──────────────────────────────────────────────────────────

/** [row of the PRD table, pack word, the slip as typed, its price] — for the distance itself; what check() makes of a slip is searched on real banks below */
const NAMED: readonly (readonly [string, string, string, number, string])[] = [
  ['vowel length अ/आ', word('gaja'), 'गाजः', 0.5, '*'],
  ['vowel length उ/ऊ', word('musaka'), 'मुषकः', 0.5, '*'],
  ['vowel length इ/ई', word('pariksa'), 'परिक्षा', 0.5, '*'],
  ['vowel length ऋ/ॠ', word('srgala'), 'शॄगालः', 0.5, '*'],
  ['ए/ऐ', word('mesa'), 'मैषः', 0.5, '*'],
  ['ओ/औ', word('pautra'), 'पोत्रः', 0.5, '*'],
  ['ऋ written रि', word('vrksa'), 'व्रिक्षः', 0.5, '*'],
  ['ऋ written रु', word('vrksa'), 'व्रुक्षः', 0.5, '*'],
  ['ऋ written र (PRD: ह्रदयम्)', word('hrdaya'), 'ह्रदयम्', 0.5, '*'],
  ['ज्ञ written ग्य', word('vijnana'), 'विग्यानम्', 0.5, '*'],
  ['aspiration त/थ', word('bhratr'), 'भ्राथा', 0.5, '*'],
  ['aspiration ज/झ', word('aja'), 'अझः', 0.5, '*'],
  ['aspiration द/ध', word('vidyalaya'), 'विध्यालयः', 0.5, '*'],
  ['dental ↔ retroflex ट/त', word('kutumba'), 'कुतुम्बम्', 0.5, '*'],
  ['dental ↔ retroflex ण/न', word('harina'), 'हरिनः', 0.5, '*'],
  ['sibilant ष/स', word('vrksa'), 'वृक्सः', 0.5, '*'],
  ['nasal ण्/न्', word('manduka'), 'मन्डूकः', 0.5, '*'],
  ['anusvāra / nasal', word('simha'), 'सिम्हः', 0.5, '*'],
  ['ब/व', word('parvata'), 'पर्बतः', 0.5, '*'],
  ['single consonant written double', word('pustaka'), 'पुस्तक्कम्', 0.5, '*'],
  ['double consonant written single', word('kukkura'), 'कुकुरः', 0.5, '*'],
  ['PRD: पत्रम् / पत्त्रम्', word('patra'), 'पत्त्रम्', 0.5, '*'],
  ['PRD: गछति / गच्छति', word('gacchati'), 'गछति', 0.5, '*'],
  ['two neighbouring sounds swapped', word('pustaka'), 'पुत्सकम्', 1, '*'],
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

/** The rows of the PRD slip table, by the label namedSlips() gives them. */
const SLIP_ROWS: Readonly<Record<string, string>> = {
  aA: 'vowel length अ/आ', iI: 'vowel length इ/ई', uU: 'vowel length उ/ऊ', fF: 'vowel length ऋ/ॠ', eE: 'ए/ऐ', oO: 'ओ/औ',
  kK: 'aspiration क/ख', gG: 'aspiration ग/घ', cC: 'aspiration च/छ', jJ: 'aspiration ज/झ', wW: 'aspiration ट/ठ', qQ: 'aspiration ड/ढ', tT: 'aspiration त/थ', dD: 'aspiration द/ध', pP: 'aspiration प/फ', bB: 'aspiration ब/भ',
  tw: 'dental ↔ retroflex त/ट', TW: 'dental ↔ retroflex थ/ठ', dq: 'dental ↔ retroflex द/ड', DQ: 'dental ↔ retroflex ध/ढ',
  Sz: 'sibilants श/ष', Ss: 'sibilants श/स', zs: 'sibilants ष/स', bv: 'ब/व', nasal: 'a nasal or anusvāra for another', 'ऋ written out': 'ऋ written रि, रु or र', 'ज्ञ → ग्य': 'ज्ञ written ग्य',
  doubled: 'a single consonant written double', undoubled: 'a doubled consonant written single', swapped: 'two neighbouring sounds swapped', 'missing virāma': 'a missing virāma on a final consonant',
};

test('suggestions: every row of the slip table earns a question on real banks — a suggestion of the word that was meant, at the row\'s price, never an acceptance', () => {
  // searched, not listed: the kośa makes many a slip of one word the spelling of another, so fixed examples do not last
  const found = new Map<string, number>();
  const banks = [prompt('linga:m'), prompt('linga:f'), prompt('linga:n'), prompt('lakara:lat'), prompt('vibhakti:3'), prompt('krt:ktva'), ...openOf('syn').slice(0, 6), ...openOf('kind').slice(0, 4), ...openOf('lore').slice(0, 2)];
  for (const p of banks) {
    for (const a of p.answers.slice(0, 250)) {
      const s = devaToSlp1(a.key);
      for (const sl of namedSlips(s)) {
        if ((found.get(sl.row) ?? 0) >= 12) continue;
        const typed = slp1ToDeva(sl.text);
        if (!validateDeva(typed).ok || LEX.has(spellingKey(typed)) || sl.cost > slipBudget(s.length, 1)) continue;
        const c = close(p, typed, 1);
        if (c.within.size !== 1 || c.rivals.size !== 0) continue; // another answer is as close: the ambiguity tests' matter
        const v = suggested(checked(p, typed, 1), a.sa, `${p.id}: ${typed} (${SLIP_ROWS[sl.row] ?? sl.row})`);
        assert.equal(v.distance, sl.cost, `${typed} for ${a.sa}`);
        assert.equal(v.typed, typed, 'the card shows what was typed');
        found.set(sl.row, (found.get(sl.row) ?? 0) + 1);
      }
    }
  }
  const missing = Object.keys(SLIP_ROWS).filter((row) => (found.get(row) ?? 0) === 0);
  // ॠ and ढ are too rare to turn up in every pack build; every other row must be met
  assert.deepEqual(missing.filter((r) => !['fF', 'qQ', 'DQ', 'TW'].includes(r)), [], `rows of the slip table that never earned a suggestion: ${missing.map((r) => SLIP_ROWS[r]).join('; ')}`);
  assert.ok(found.size >= 26, `${found.size} rows met`);
  // the examples of the PRD and of the reviews, on platform banks (each skipped only if the kośa now knows the slip as a word)
  let asked = 0;
  for (const [good, typed, cost] of [
    [word('gaja'), 'गाजः', 0.5],
    [word('vijnana'), 'विग्यानम्', 0.5],
    [word('hrdaya'), 'ह्रदयम्', 0.5],
    [word('vidyalaya'), 'विध्यालयः', 0.5],
    [word('pustaka'), 'पुस्तक्कम्', 0.5],
    [word('pustaka'), 'पुत्सकम्', 1],
    [word('phala'), 'फलम', 0.5],
    [word('pustaka'), 'पुस्तकम', 0.5],
    [word('gacchati'), 'गछति', 0.5],
    ['रामेण', 'रामेन', 0.5],
    ['देवेन', 'देवेण', 0.5],
    ['हरिणा', 'हरिना', 0.5],
    ['दत्त्वा', 'दत्वा', 0.5],
    ['दृष्ट्वा', 'द्रष्ट्वा', 0.5],
    ['शृणु', 'श्रुणु', 0.5],
    [word('pibati'), 'पिवति', 0.5],
  ] as const) {
    const p = holding(good);
    accepted(check(p, good, 2), good, 'exact', `${good} on ${p.id}`);
    assert.equal(dist(typed, good), cost === 0.5 && typed.endsWith('म') ? NO_SLIP : cost, `${typed} for ${good}`);
    if (LEX.has(spellingKey(typed))) continue;
    const c = close(p, typed, 2);
    if (c.within.size !== 1 || c.rivals.size !== 0) {
      refused(checked(p, typed, 2), `${typed} on ${p.id}, where ${[...c.within.keys()].map((a) => a.sa).join(' and ')} are as close`, 'near');
      continue;
    }
    asked++;
    assert.equal(suggested(checked(p, typed, 2), good, `${typed} on ${p.id}`).distance, cost);
  }
  assert.ok(asked >= 10, `only ${asked} of the reviewed examples still earn a question`);
});

test('suggestions: none over budget — by length and by level', () => {
  let over = 0;
  let within = 0;
  for (const [good, typed] of [
    [word('gaja'), 'गाजः'], // 0.5 on 5 sounds
    [word('gaja'), 'गाझः'], // 1 on 5 sounds: never
    [word('musaka'), 'मुसकः'], // 1 on 7 sounds: not at L5
    [word('pustaka'), 'पुत्सकम्'], // a swap (1) on 8 sounds: not at L5
    [word('vidyalaya'), 'वीध्यलयः'], // 1.5 on 10 sounds: not at L4 or L5
    [word('vidyalaya'), 'विध्यलयः'], // 1 on 10 sounds: not at L5
    [word('jihva'), 'जिव्हा'], // a swap on 5 sounds: never
  ] as const) {
    const p = holding(good);
    const cost = dist(typed, good);
    assert.ok(cost >= 0.5 && cost <= 1.5, `${typed} for ${good}: ${cost}`);
    if (LEX.has(spellingKey(typed))) continue;
    for (const level of LEVELS) {
      const v = checked(p, typed, level);
      const fits = cost <= slipBudget(sounds(good), level);
      if (!fits) {
        over++;
        assert.ok(!(v.kind === 'suggest' && v.answer.key === spellingKey(good)), `${typed} at L${level}: ${cost} is over the budget of ${good}, yet it is offered`);
      } else {
        within++;
        assert.ok(v.kind === 'suggest' || (v.kind === 'refused' && v.reason === 'near'), `${typed} at L${level}: within budget of ${good}, yet ${describe(v)}`);
      }
      // the exact word is accepted at every level, whatever the budget
      accepted(check(p, good, level), good, 'exact', `L${level}`);
    }
  }
  assert.ok(over >= 8 && within >= 12, `${over} over budget, ${within} within`);
  assert.equal(sounds(word('gaja')), 5);
  assert.equal(sounds(word('musaka')), 7);
  assert.equal(sounds(word('vidyalaya')), 10);
});

test('no suggestion when the ending differs: another case, number or gender is refused as that (Sanskrit review P0-1 a, b)', () => {
  // [the answer it is close to, typed real words] — on the grammar card that holds the answer
  const cases: readonly (readonly [string, readonly string[]])[] = [
    ['गजः', ['गजाः', 'गजम्']],
    ['अश्वः', ['अश्वाः', 'अश्वा']],
    ['सिंहः', ['सिंहाः']],
    ['मृगः', ['मृगाः']],
    ['वानरः', ['वानराः']],
    ['अजः', ['अजाः']],
    ['वृषभः', ['वृषभाः']],
    ['केशः', ['केशाः']],
    ['दन्तः', ['दन्ताः']],
    ['हस्तः', ['हस्तम्']],
    ['कर्णः', ['कर्णम्']],
    ['पुत्रः', ['पुत्राः']],
    ['दीपः', ['दीपाः']],
    ['रसः', ['रसाः']],
    ['मासः', ['मासाः']],
    ['पठितः', ['पठितम्']],
    ['दृष्टः', ['दृष्टम्']],
    ['हरिणः', ['हरिणी']],
    ['मार्जारः', ['मार्जारी']],
    ['कुक्कुरः', ['कुक्कुरी']],
    ['शृगालः', ['शृगाली']],
    ['महिषः', ['महिषी']],
    ['बालः', ['बाला']],
    ['वीरः', ['वीरा']],
    ['चरणः', ['चरणम्']],
    ['कुमारः', ['कुमारी']],
    ['कमलम्', ['कमला']],
    ['गीतम्', ['गीता']],
    ['नगरम्', ['नगरी']],
    ['फलम्', ['फलः']],
    ['वनम्', ['वनः']],
    ['नयनम्', ['नयनः']],
    ['आम्रम्', ['आम्रः']],
    ['गच्छन्ति', ['गच्छन्ती']],
    ['अङ्गुली', ['अङ्गुलिः']],
    ['युवतिः', ['युवती']],
    ['ओदनम्', ['ओदनः']],
    ['कपिः', ['कपीः']],
    ['पठति', ['पठतिः', 'पठतिं']],
  ];
  let n = 0;
  for (const [closeTo, typedWords] of cases) {
    const p = holder(closeTo);
    if (p === null) continue; // the platform pack dropped the word
    accepted(check(p, closeTo, 3), closeTo, 'exact', `${closeTo} on ${p.id}`);
    for (const typed of typedWords) {
      if (p.answers.some((a) => a.key === spellingKey(typed) || a.stems.includes(spellingKey(typed)))) continue; // an answer of its own on this card
      for (const level of [2, 5] as const) {
        n++;
        const v = refused(checked(p, typed, level), `${p.id} L${level}: ${typed}`, 'ending', 'elsewhere');
        // when the packs do not know the word it is named as another ending of the answer it is close to
        if (v.reason === 'ending') assert.equal(v.near?.sa, closeTo, `${p.id}: ${typed}`);
        else assert.ok(LEX.has(spellingKey(typed)), typed);
      }
    }
  }
  assert.ok(n >= 70, `only ${n} cases`);
});

test('no suggestion of a different word: the real-word tables of the reviews (P0-1 c, d, e; the UX review; round 1)', () => {
  // real words typed on a card that does not hold them: refused outright — whatever the reason, nothing is offered
  const refusedCases: readonly (readonly [string, readonly string[]])[] = [
    ['linga:m', ['मूषिकः', 'चक्रः', 'वक्रः', 'शक्रः', 'सृगालः', 'नायकः', 'प्रवालः', 'हरः', 'शरः']],
    ['linga:f', ['कालिका', 'मालिका', 'शक्तिः', 'भुक्तिः', 'सृष्टिः', 'पृथ्वी']],
    ['linga:n', ['शरः', 'उदकम्', 'आननम्', 'मरणम्']],
    ['lakara:lat', ['आगच्छन्ति', 'आनयसि', 'आनयन्ति']],
    ['lakara:lan', ['आगच्छत्', 'आनयन्', 'आगच्छः']],
    ['lakara:lrt', ['आनेष्यति', 'आगमिष्यथ']],
    ['lakara:lot', ['आनयतु', 'आनयन्तु']],
    ['vibhakti:2', ['आपणम्']],
    ['vibhakti:6', ['द्वादशः', 'एकादशी', 'नवदशः']],
    ['krt:tumun', ['आगन्तुम्', 'गमितुम्']],
    ['krt:ktva', ['नंष्ट्वा', 'करित्वा', 'पूजित्वा', 'भक्षित्वा', 'नमित्वा', 'क्रीणित्वा', 'वर्तित्वा', 'शामित्वा']],
  ];
  let n = 0;
  for (const [pid, typedWords] of refusedCases) {
    const p = prompt(pid);
    for (const typed of typedWords) {
      if (p.answers.some((a) => a.key === spellingKey(typed) || a.stems.includes(spellingKey(typed)))) continue;
      for (const level of [1, 3, 5] as const) {
        n++;
        refused(checked(p, typed, level), `${pid} L${level}: ${typed}`, 'unknown', 'elsewhere', 'ending');
      }
    }
  }
  assert.ok(n >= 100, `only ${n} cases`);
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
    const v = checked(prompt('krt:ktva'), typed, 3);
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
  assert.ok(exact > 1000 && elsewhere > 300000, `${exact} answers, ${elsewhere} refusals`);
  assert.equal(narrow.length, 14, 'five open kinds, the filter cards and eight grammar families');
  // one of each kind the PRD lists: a stem, a root, a sentence word, an ordinal, a tier and a depth of the game, the title
  const nouns = prompt('linga:f');
  for (const [typed, what] of [
    ['राम', 'a śabda stem'],
    ['पठ्', 'a root'],
    ['आगच्छन्ति', 'a sentence word'],
    ['प्रथमः', 'an ordinal'],
    ['प्रवालः', 'a tier of the game'],
    ['पातालम्', 'a depth of the game'],
    ['शब्दसागरः', 'the title'],
  ] as const) {
    const v = refused(checked(nouns, typed, 1), `${typed} (${what})`, 'elsewhere');
    assert.equal(v.gloss, LEX.get(spellingKey(typed)), what);
  }
  assert.ok(SENTENCES.some((s) => s.words.some((w) => w.sa === 'आगच्छन्ति')) && DHATUS.some((d) => d.dhatu === 'पठ्') && SAMASAS.length > 0);
  for (const name of LOCAL_SANSKRIT.slice(0, 15)) assert.ok(LEX.has(spellingKey(name)), `${name} is one of the game's own names`);
});

test('the chip on a card is never an answer by suggestion: on an open card it is the first answer; a root or a grammar label is a known word', () => {
  let chips = 0;
  for (const p of PROMPTS) {
    for (const chip of p.head.flatMap((h) => h.split(/\s+/))) {
      chips++;
      const v = check(p, chip, 1);
      assert.notEqual(v.kind, 'suggest', `${p.id}: the chip ${chip} — ${describe(v)}`);
      if (!p.grammar) accepted(v, chip, 'exact', `${p.id}: the chip`);
      // a stem or a root on a grammar card is a word the packs know
      else if (['shabda', 'dhatu'].includes(p.family) && p.head.indexOf(chip) === 0) assert.ok(v.kind === 'accepted' || (v.kind === 'refused' && v.reason === 'elsewhere'), `${p.id}: the chip ${chip} — ${describe(v)}`);
    }
  }
  assert.ok(chips > 350);
  refused(checked(prompt('dhatu:path-1p'), 'पठ्', 1), 'पठ् on its own prompt', 'elsewhere');
});

// ── Ambiguity ───────────────────────────────────────────────────────────────────────────────

test('two taught answers within budget → "check the spelling": nothing is suggested and nothing is revealed', () => {
  // पथति is one slip from पठति (aspiration) and one from पतति (also aspiration)
  const verbs = prompt('lakara:lat');
  accepted(check(verbs, word('pathati'), 1), word('pathati'), 'exact', 'पठति');
  accepted(check(verbs, word('patati'), 1), word('patati'), 'exact', 'पतति');
  assert.equal(dist('पथति', word('pathati')), 0.5);
  assert.equal(dist('पथति', word('patati')), 0.5);
  if (!LEX.has('पथति')) for (const level of LEVELS) assert.deepEqual(checked(verbs, 'पथति', level), { kind: 'refused', reason: 'near', typed: 'पथति' });
  // a search over whole banks: every named slip that is within budget of two taught answers is refused as near
  let ties = 0;
  for (const p of [verbs, prompt('krt:kta'), prompt('vibhakti:3'), prompt('linga:m'), prompt('dhatu:path-1p')]) {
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

/** A real pair of answers of one open bank that a single typed slip is close to: typed is `dA` from `a` and `dB` from `b`. */
interface Twin {
  p: Prompt;
  a: Answer;
  b: Answer;
  typed: string;
  dA: number;
  dB: number;
}
/** Searched in the largest open banks: slips of an answer that are within budget of exactly one other answer too, and of no short rival. */
function twins(max: number): Twin[] {
  const out: Twin[] = [];
  for (const p of OPEN.slice(0, 12)) {
    for (const a of p.answers) {
      if (out.length >= max) return out;
      const s = devaToSlp1(a.key);
      if (s.length < 6) continue;
      for (const sl of namedSlips(s)) {
        if (sl.cost !== 0.5) continue;
        const typed = slp1ToDeva(sl.text);
        if (!validateDeva(typed).ok || LEX.has(spellingKey(typed))) continue;
        const c = close(p, typed, 1);
        if (c.within.size !== 2 || c.rivals.size !== 0 || !c.within.has(a)) continue;
        const b = [...c.within.keys()].find((x) => x !== a) as Answer;
        out.push({ p, a, b, typed, dA: c.within.get(a) as number, dB: c.within.get(b) as number });
        break;
      }
    }
  }
  return out;
}

test('head over tail (PRD rule 2d), on fixture cards built from real twin words: one taught word and a kośa-only word no closer → the taught word; two taught words → check the spelling; a kośa-only word strictly closer → check the spelling; a lone kośa-only word → suggested', () => {
  const found = twins(14); // twelve are used; the search runs the oracle over the largest banks and is the cost of this test
  assert.ok(found.length >= 4, `only ${found.length} twin pairs in the largest banks`);
  const real = kosha();
  const rowIndex = new Map(real.pack.words.map((w, i) => [`${spellingKey(w[0])}`, i]));
  const filler = (CATALOG.find((e) => e.kind === 'verb') as KoshaPrompt).members.slice(0, 12).map((m): MemberRow => [m[0], 400, m[2], m[3], null]);
  const cases = { headWins: 0, twoHeads: 0, tailCloser: 0, loneTail: 0, jewel: 0 };
  // twelve twins, each with six fixture cards: `a` and `b` at the given rarities (and twelve verb forms as filler, which
  // share no ending with them). All 72 cards go in with ONE install: an install rebuilds the word lists.
  const usable = found.map((t) => ({ t, ia: rowIndex.get(t.a.key), ib: rowIndex.get(t.b.key) })).filter((x): x is { t: Twin; ia: number; ib: number } => x.ia !== undefined && x.ib !== undefined).slice(0, 12);
  const specsOf = (ib: number): Record<string, [number, number | null, number[]]> => ({ 'head-tail': [150, 600, []], 'tail-head': [600, 150, []], 'head-head': [120, 180, []], 'tail-tail': [500, 600, []], 'lone-tail': [700, null, []], jewel: [150, 900, [ib]] });
  installKosha(real.pack, [
    ...real.catalog,
    ...usable.flatMap(({ ia, ib }, n) =>
      Object.entries(specsOf(ib)).map(([name, [ra, rb, jewels]]): KoshaPrompt => {
        const rows: MemberRow[] = [[ia, ra, 0, -1, null], ...filler];
        if (rb !== null) rows.push([ib, rb, 0, -1, null]);
        return { id: `kind:zz-twin-${n}-${name}`, kind: 'kind', title: 'Name a twin', label: `Twin ${n} ${name}`, chip: null, gloss: 0, daily: false, members: rows.sort((x, y) => x[1] - y[1]), jewels };
      }),
    ),
  ]);
  try {
    for (const [n, { t, ib }] of usable.entries()) {
      const card = (name: string, ..._rarities: unknown[]): Prompt => {
        const p = getPrompt(`kind:zz-twin-${n}-${name}`);
        assert.ok(p, name);
        return p;
      };
      // `a` taught, `b` kośa-only
      const ab = card('head-tail', 150, 600);
      const v = checked(ab, t.typed, 1);
      if (t.dA <= t.dB) {
        cases.headWins++;
        assert.equal(suggested(v, t.a.sa, `${t.typed}: taught ${t.a.sa} (${t.dA}) and kośa-only ${t.b.sa} (${t.dB})`).distance, t.dA);
      } else {
        cases.tailCloser++;
        refused(v, `${t.typed}: the kośa-only ${t.b.sa} (${t.dB}) is closer than the taught ${t.a.sa} (${t.dA})`, 'near');
      }
      // the other way round: `b` taught, `a` kośa-only
      const ba = card('tail-head', 600, 150);
      const w = checked(ba, t.typed, 1);
      if (t.dB <= t.dA) {
        cases.headWins++;
        suggested(w, t.b.sa, `${t.typed}: taught ${t.b.sa} (${t.dB}) and kośa-only ${t.a.sa} (${t.dA})`);
      } else {
        cases.tailCloser++;
        refused(w, `${t.typed}: the kośa-only ${t.a.sa} (${t.dA}) is closer than the taught ${t.b.sa} (${t.dB})`, 'near');
      }
      // both taught, both kośa-only: nobody can say which was meant
      cases.twoHeads++;
      refused(checked(card('head-head', 120, 180), t.typed, 1), `${t.typed}: two taught words`, 'near');
      refused(checked(card('tail-tail', 500, 600), t.typed, 1), `${t.typed}: two kośa-only words`, 'near');
      // a lone kośa-only word is suggested like any other
      cases.loneTail++;
      suggested(checked(card('lone-tail', 700, null), t.typed, 1), t.a.sa, `${t.typed}: ${t.a.sa} alone`);
      // a jewel is never offered in place of a taught word that is as close
      const jewelled = card('jewel', 150, 900, [ib]);
      assert.equal(jewelled.answers.find((x) => x.key === t.b.key)?.tier, 5);
      const j = checked(jewelled, t.typed, 1);
      cases.jewel++;
      assert.ok(!(j.kind === 'suggest' && j.answer.key === t.b.key && t.dA <= t.dB), `${t.typed}: the jewel ${t.b.sa} was offered although the taught ${t.a.sa} is as close`);
    }
  } finally {
    installKosha(real.pack, real.catalog, real.filterFile);
  }
  assert.ok(cases.headWins >= 4 && cases.twoHeads >= 4 && cases.loneTail >= 4 && cases.jewel >= 4, JSON.stringify(cases));
});

test('short answers (up to 3 sounds) are exact-only: no change earns a suggestion of one', () => {
  const oneAkshara = OPEN.filter((p) => p.answers.filter((a) => devaToSlp1(a.key).length <= 3).length >= 10).slice(0, 4);
  let tried = 0;
  for (const p of [...oneAkshara, prompt('sarvanama'), prompt('shabda:asmad'), prompt('linga:f'), prompt('lakara:lot')]) {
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

test('a short answer still makes a near-miss ambiguous: माम is माम् without its virāma, or मम with a long vowel', () => {
  for (const [pid, typed, short] of [
    ['sarvanama', 'माम', 'माम्'],
    ['shabda:asmad', 'माम', 'माम्'],
  ] as const) {
    const p = prompt(pid);
    accepted(check(p, short, 1), short, 'exact', `${short} is an answer of ${pid}`);
    assert.ok(sounds(short) <= 3);
    if (LEX.has(spellingKey(typed))) continue;
    for (const level of LEVELS) {
      const { within, rivals } = close(p, typed, level);
      assert.ok([...rivals].some((a) => a.sa === short), `${pid} L${level}: ${short} is one slip from ${typed}`);
      assert.ok(within.size >= 1, `${pid} L${level}: a longer answer is within budget of ${typed}`);
      assert.deepEqual(checked(p, typed, level), { kind: 'refused', reason: 'near', typed }, `${pid} L${level}: ${typed}`);
    }
  }
  // a whole-bank search: a short answer typed without its virāma is never suggested, never accepted
  let alone = 0;
  for (const p of PROMPTS) {
    for (const a of p.answers) {
      const x = devaToSlp1(a.key);
      if (x.length > 3 || !/[^aAiIuUfFxXeEoOMH]$/.test(x)) continue;
      const typed = slp1ToDeva(`${x}a`);
      if (!validateDeva(typed).ok || LEX.has(spellingKey(typed))) continue;
      const v = checked(p, typed, 1);
      // refused — or, by rule 2d, a question about a longer taught word that is as close (चित for चित्तम्, beside the short चित्)
      assert.ok(v.kind === 'refused' ? ['near', 'ending', 'unknown'].includes(v.reason) : v.kind === 'suggest' && v.answer !== a && taught(p, v.answer), `${p.id}: ${typed} for the short answer ${a.sa} — ${describe(v)}`);
      alone++;
    }
  }
  assert.ok(alone >= 30, `${alone} short answers tried`);
});

test('first sound: ज्ञ typed as ग्य is the one change of a first sound that earns a suggestion', () => {
  const nouns = prompt('linga:n');
  const jnana = word('jnana');
  assert.equal(devaToSlp1(spellingKey(jnana)).slice(0, 2), 'jY');
  if (!LEX.has(spellingKey('ग्यानम्'))) for (const level of LEVELS) assert.equal(suggested(checked(nouns, 'ग्यानम्', level), jnana, `ग्यानम् at L${level}`).distance, 0.5);
  // every answer that begins with ज्ञ, on every prompt: typed with ग्य it is that answer, a taught word as close (rule 2d), or a tie — never unknown
  let asked = 0;
  let ties = 0;
  for (const p of PROMPTS) {
    for (const a of p.answers) {
      const x = devaToSlp1(a.key);
      if (!x.startsWith('jY')) continue;
      const typed = slp1ToDeva(`gy${x.slice(2)}`);
      if (LEX.has(spellingKey(typed))) continue;
      const v = checked(p, typed, 1);
      if (x.length <= 3) {
        // too short for any slip (ज्ञा): never offered
        assert.ok(!(v.kind === 'suggest' && v.answer === a), `${p.id}: ${typed} — ${describe(v)}`);
        continue;
      }
      if (v.kind === 'suggest') {
        asked++;
        assert.ok(v.answer === a || (taught(p, v.answer) && !taught(p, a)), `${p.id}: ${typed} — ${describe(v)}`);
      } else {
        ties++;
        assert.ok(v.kind === 'refused' && v.reason === 'near', `${p.id}: ${typed} — ${describe(v)}`);
      }
    }
  }
  assert.ok(asked >= 80 && ties <= asked / 4, `${asked} suggestions, ${ties} ties`);
  // rejected beside accepted: the exception is ज्ञ/ग्य only, and only where the word is an answer
  refused(checked(prompt('lakara:lat'), 'ग्यानम्', 1), 'ग्यानम् among verb forms', 'unknown', 'elsewhere');
  refused(checked(nouns, 'ञानम्', 1), 'ज्ञ written ञ', 'unknown', 'ending', 'elsewhere');
  const masc = prompt('linga:m');
  accepted(check(masc, word('gaja'), 1), word('gaja'), 'exact', 'गजः');
  if (!LEX.has(spellingKey('घजः'))) refused(checked(masc, 'घजः', 1), 'aspiration of the FIRST sound', 'unknown', 'ending');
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
    // after an anusvāra a change of the next letter can change how the anusvāra is spelt (सं-वे → सं-बे reads सम्बे): two changes
    for (const pair of HALF_PAIRS) if (pair.includes(ch)) push(body.slice(0, i) + (pair.charAt(0) === ch ? pair.charAt(1) : pair.charAt(0)) + body.slice(i + 1), prev === 'M' ? 2 : 0.5, pair);
    if (NASALS.includes(ch)) for (const n of NASALS) if (n !== ch) push(body.slice(0, i) + n + body.slice(i + 1), 0.5, 'nasal');
    if (ch === 'f') for (const v of ['ri', 'ru', 'ra']) push(body.slice(0, i) + v + body.slice(i + 1), 0.5, 'ऋ written out');
    if (ch === 'j' && next === 'Y') push(`${body.slice(0, i)}gy${body.slice(i + 2)}`, 0.5, 'ज्ञ → ग्य');
    if (SLP_CONSONANTS.includes(ch) && next !== ch && prev !== ch && SLP_VOWELS.includes(prev)) push(body.slice(0, i) + ch + body.slice(i), 0.5, 'doubled');
    if (SLP_CONSONANTS.includes(ch) && next === ch) push(body.slice(0, i) + body.slice(i + 1), 0.5, 'undoubled');
    // a swap right after an anusvāra changes how the anusvāra is spelt (सं-स्थ → सं-थ्स reads सन्थ्स): two changes, not one
    if (next !== '' && next !== ch) push(body.slice(0, i) + next + ch + body.slice(i + 2), prev === 'M' ? 2 : 1, 'swapped');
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

test('property: 2,000 seeded single named slips of bank answers, over every prompt — every verdict is sound, and most are questions', () => {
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
  assert.ok((tally['suggest'] ?? 0) > 800, JSON.stringify(tally));
  assert.ok((tally['near'] ?? 0) > 5 && (tally['elsewhere'] ?? 0) > 5, JSON.stringify(tally));
});

/** A suggestion for a slip of `original` is right when it names the original — or, by rule 2d, a taught word that is no farther from what was typed. */
function rightlyOffered(c: Corruption): boolean {
  const v = c.verdict;
  if (v.kind !== 'suggest') return false;
  if (v.answer === c.answer) return true;
  const near = close(c.prompt, c.typed, c.level).within;
  return taught(c.prompt, v.answer) && !taught(c.prompt, c.answer) && (near.get(v.answer) ?? NO_SLIP) <= (near.get(c.answer) ?? NO_SLIP);
}

/** The question is about another answer of the card that the typed text is strictly nearer to than to its own answer. */
function nearerOther(c: Corruption): boolean {
  const v = c.verdict;
  if (v.kind !== 'suggest' || v.answer === c.answer) return false;
  const near = close(c.prompt, c.typed, c.level).within;
  return (near.get(v.answer) ?? NO_SLIP) < (near.get(c.answer) ?? NO_SLIP);
}

test('property (PRD): for 2,000 seeded single named slips the verdict is a question about the original answer or a refusal — never an acceptance, and another answer only when the slip is nearer to it', () => {
  const wrong: string[] = [];
  let original = 0;
  let head = 0;
  let nearer = 0;
  for (const c of namedRun()) {
    const v = c.verdict;
    if (LEX.has(spellingKey(c.typed))) continue; // the slip made another pack word: that is a word, not a slip (previous test)
    if (v.kind === 'refused') continue;
    if (v.kind === 'suggest' && v.answer === c.answer) original++;
    else if (rightlyOffered(c)) head++; // a kośa-only word was mistyped into reach of a taught one: the taught word is asked about
    else if (nearerOther(c)) nearer++; // the slip landed nearer another answer of the card (क्रषकः: a slip of कर्षकः, nearer कृषकः)
    else wrong.push(`${c.prompt.id} L${c.level}: ${c.answer.sa} typed as ${c.typed} (${c.slip.row}) → ${describe(v)}`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(nearer <= 20, `${nearer} of 2,000 slips were nearer another answer than their own`);
  assert.ok(original > 800, `only ${original} suggestions of the original`);
  assert.ok(head <= original / 20, `${head} slips of kośa-only words were answered with a taught word`);
});

test('property, the five largest banks: 1,200 seeded named slips are never accepted and never answered with another word; the share that ends in "check the spelling" is counted', (t) => {
  const rng = createRng(20261216);
  const out: Corruption[] = [];
  let guard = 0;
  while (out.length < 1200) { // 2,000 until 16 Dec; 1,200 keeps the unit run under a minute
    assert.ok(++guard < 200000, 'could not build enough slips');
    const p = rng.pick(LARGEST);
    const a = rng.pick(p.answers);
    const all = namedSlips(devaToSlp1(a.key));
    if (all.length === 0) continue;
    const slip = rng.pick(all);
    const typed = slp1ToDeva(slip.text);
    if (!validateDeva(typed).ok || spellingKey(typed) === a.key) continue;
    const level = rng.pick(LEVELS);
    out.push({ prompt: p, answer: a, slip, typed, level, verdict: check(p, typed, level) });
  }
  const tally = { word: 0, asked: 0, head: 0, near: 0, over: 0 };
  const wrong: string[] = [];
  for (const c of out) {
    assertSound(c.prompt, c.typed, c.level, c.verdict);
    const v = c.verdict;
    const where = `${c.prompt.id} L${c.level}: ${c.answer.sa} typed as ${c.typed} (${c.slip.row}) → ${describe(v)}`;
    if (LEX.has(spellingKey(c.typed))) {
      // the slip is itself a word of the pack: that word, never a slip
      tally.word++;
      assert.ok(v.kind === 'accepted' ? [v.answer.key, ...v.answer.stems].includes(spellingKey(c.typed)) : v.kind === 'refused' && v.reason === 'elsewhere', where);
      continue;
    }
    assert.notEqual(v.kind, 'accepted', where);
    if (v.kind === 'suggest') {
      if (v.answer === c.answer) tally.asked++;
      else if (rightlyOffered(c)) tally.head++;
      else wrong.push(where);
    } else if (v.kind === 'refused' && v.reason === 'near') tally.near++;
    else {
      tally.over++;
      assert.ok(c.slip.cost > slipBudget(devaToSlp1(c.answer.key).length, c.level), `${where}: within budget, yet neither asked about nor ambiguous`);
    }
  }
  assert.deepEqual(wrong, []);
  const inReach = tally.asked + tally.head + tally.near;
  t.diagnostic(`five largest banks (${LARGEST.map((p) => `${p.id} ${p.answers.length}`).join(', ')}): of 1,200 slips ${tally.word} are words of the pack, ${tally.over} over budget; of the ${inReach} in reach ${tally.asked} ask about the word meant, ${tally.head} about a taught word as close, ${tally.near} say "check the spelling" (${((100 * tally.near) / Math.max(1, inReach)).toFixed(1)} %)`);
  // the suggestion feature must still do its work on banks of thousands: most slips in reach get their question
  assert.ok(tally.asked > inReach * 0.6, `only ${tally.asked} of ${inReach} slips in reach are asked about (${tally.near} are "check the spelling")`);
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
  assert.ok((tally['ending'] ?? 0) > 100 && (tally['unknown'] ?? 0) > 100 && (tally['elsewhere'] ?? 0) > 5, JSON.stringify(tally));
  assert.ok(offered < 250, `${offered} suggestions for changes that are not slips`);
});

// ── Real words of the other platform packs ──────────────────────────────────────────────────

test('verse and sandhi-pack words are real Sanskrit too: the lexicon holds every one, and none is suggested away on any kind of card', () => {
  const words = new Set<string>();
  for (const v of VERSES) for (const w of v.words ?? []) for (const part of w.sa.split(/\s+/)) if (part !== '' && validateDeva(cleanTyped(part)).ok) words.add(spellingKey(cleanTyped(part)));
  for (const e of SANDHI_EXAMPLES) for (const w of [e.first, e.second]) if (w.trim() !== '' && !/\s/.test(w.trim()) && validateDeva(cleanTyped(w)).ok) words.add(spellingKey(cleanTyped(w)));
  assert.ok(words.size > 800, `only ${words.size} words`);
  assert.deepEqual([...words].filter((k) => !LEX.has(k)).slice(0, 10), [], 'words the lexicon lacks');
  let checks = 0;
  for (const p of [...openOf('syn').slice(0, 4), ...openOf('kind').slice(0, 4), ...openOf('lore').slice(0, 2), ...openOf('shape').slice(0, 2), ...openOf('verb').slice(0, 2), prompt('linga:m'), prompt('vibhakti:6'), prompt('lakara:lot')]) {
    for (const k of words) {
      checks++;
      const v = check(p, k, 2);
      assert.ok(v.kind === 'accepted' || (v.kind === 'refused' && v.reason === 'elsewhere'), `${p.id}: ${k} → ${describe(v)}`);
    }
  }
  assert.ok(checks > 12000);
});

// ── Speed, and warming up ───────────────────────────────────────────────────────────────────

test('check() on the largest bank: p95 under 5 ms over 4,000 mixed inputs (answers, stems, slips, words of other cards, garbage) — best of three runs', () => {
  const p = LARGEST[0] as Prompt;
  const rng = createRng(4000);
  const inputs: string[] = [];
  const others = PACK.words;
  while (inputs.length < 4000) {
    const a = rng.pick(p.answers);
    const roll = inputs.length % 8;
    if (roll < 2) inputs.push(a.sa);
    else if (roll === 2) inputs.push(a.stems[0] ?? a.sa);
    else if (roll < 6) {
      const slips = namedSlips(devaToSlp1(a.key));
      const typed = slips.length > 0 ? slp1ToDeva(rng.pick(slips).text) : a.sa;
      inputs.push(validateDeva(typed).ok ? typed : a.sa);
    } else if (roll === 6) inputs.push((rng.pick(others) as WordRow)[0]);
    else inputs.push(`${a.sa}${(rng.pick(others) as WordRow)[0]}`.slice(0, 24));
  }
  check(p, 'गजगजगज', 1); // the tables are built by the first refused word: not part of a key press that follows a warm-up
  let best = Infinity;
  const kinds = new Set<string>();
  for (let run = 0; run < 3; run++) {
    const times: number[] = [];
    for (const text of inputs) {
      const t0 = performance.now();
      const v = check(p, text, 2);
      times.push(performance.now() - t0);
      kinds.add(v.kind === 'refused' ? v.reason : v.kind);
    }
    times.sort((x, y) => x - y);
    best = Math.min(best, times[Math.floor(times.length * 0.95)] as number);
    if (best < 2) break;
  }
  assert.ok(best < 5, `p95 of check() on ${p.id} (${p.answers.length} answers) is ${best.toFixed(2)} ms`);
  for (const k of ['accepted', 'suggest', 'elsewhere', 'unknown']) assert.ok(kinds.has(k), `the inputs never met "${k}" (${[...kinds].join(', ')})`);
});

test('warmSteps(ids) run to its end leaves every verdict as a cold check() gives it — also when a check interrupts the warm-up', () => {
  const ids = [(OPEN[1] as Prompt).id, (OPEN[40] as Prompt).id, (openOf('verb')[0] as Prompt).id, 'vibhakti:3'];
  const rng = createRng(77);
  const probes = new Map<string, string[]>();
  for (const id of ids) {
    const p = BY_ID.get(id) as Prompt;
    const texts: string[] = [];
    for (const a of rng.sample(p.answers, Math.min(60, p.answers.length))) {
      texts.push(a.sa, ...a.stems.slice(0, 1));
      const slips = namedSlips(devaToSlp1(a.key));
      if (slips.length > 0) texts.push(slp1ToDeva(rng.pick(slips).text));
    }
    texts.push('गजगजगज', (rng.pick(PACK.words) as WordRow)[0], '');
    probes.set(id, texts.filter((x) => x === '' || validateDeva(x).ok));
  }
  const plain = (v: Verdict): string => (v.kind === 'refused' ? `refused ${v.reason} ${v.near?.key ?? ''} ${v.gloss ?? ''}` : `${v.kind} ${v.answer.key} ${v.kind === 'suggest' ? v.distance : v.via}`);
  // cold: the prompts this file built at the top, checked with nothing prepared
  const cold = new Map(ids.map((id) => [id, (probes.get(id) as string[]).map((x) => plain(check(BY_ID.get(id) as Prompt, x, 2)))]));
  // push the open banks out of content.ts's cache, so that warming builds them afresh
  for (const p of OPEN.slice(60, 95)) getPrompt(p.id);
  const steps = warmSteps(ids);
  let n = 0;
  let r = steps.next();
  while (!r.done) {
    n++;
    // a key press in the middle of the warm-up must already get the right verdict
    if (n === 3) assert.equal(plain(check(getPrompt(ids[1] as string) as Prompt, (probes.get(ids[1] as string) as string[])[2] as string, 2)), (cold.get(ids[1] as string) as string[])[2]);
    r = steps.next();
  }
  assert.ok(n >= 5, `the warm-up ran in ${n} steps`);
  for (const id of ids) {
    const warm = getPrompt(id);
    assert.ok(warm);
    if (!warm.grammar) assert.notEqual(warm, BY_ID.get(id), `${id}: the bank was not rebuilt, so this compares a prompt with itself`);
    assert.deepEqual((probes.get(id) as string[]).map((x) => plain(check(warm, x, 2))), cold.get(id), `${id}: verdicts after the warm-up`);
  }
  // an unknown id is passed over
  assert.doesNotThrow(() => [...warmSteps(['kind:zz-no-such-prompt'])]);
});
