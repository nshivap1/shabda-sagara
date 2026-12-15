/**
 * Śabdasāgaraḥ — content tests: where every answer comes from, how it is tiered, and the
 * game-local Sanskrit (PRD.md → Acceptance tests, the three `content.test.ts` lines).
 *
 * Tests marked `todo: 'BUG: …'` fail on purpose: they pin a defect of content.ts (or a place where
 * PRD.md and the code disagree) that is written up in notes/test-findings.md. Do not weaken them.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DHATUS, LAKARAS, PREFIXED } from '@content/dhatu';
import { SAMASAS, SAMASA_TYPES } from '@content/samasa';
import { SENTENCES } from '@content/sentences';
import { SANDHI_EXAMPLES } from '@content/sandhi';
import { SHABDA } from '@content/shabda';
import { VERSES } from '@content/subhashita';
import { GENDER_NAMES, LAKARA_NAMES, type Lakara, PURUSHA_NAMES, type Pada, VACANA_NAMES, VIBHAKTI_NAMES } from '@content/types';
import { VOCAB, VOCAB_CATEGORIES } from '@content/vocab';
import { aksharaParts, cardinal, cardinalVariants, devaToSlp1, ordinal, spellingKey, splitAksharas, validateDeva } from '@sanskrit';
import { type Level, type Skill, hashString } from '@sdk';
import {
  type Answer,
  FAMILIES,
  type Family,
  KRT,
  LOCAL_SANSKRIT,
  MAX_TIER_POINTS,
  CROSS_LISTS,
  MIN_BANK,
  MIN_ENDING_BANK,
  MIN_REACHABLE,
  MISS_EMOJI,
  PACK_FAMILIES,
  PACK_MIN_LEVEL,
  type Prompt,
  type Sense,
  TIERS,
  TITLE_SA,
  YOJANAS_PER_POINT,
  ZONES,
  getPrompt,
  jewelCount,
  lexicon,
  topicOf,
  promptInfos,
  tierOf,
  zoneFor,
} from './content';
import { check } from './match';
import { manifest } from './manifest';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const INFOS = promptInfos();
/** Every prompt, built once (about 0.15 s for all 37,000 answers). */
const PROMPTS: readonly Prompt[] = INFOS.map((i) => {
  const p = getPrompt(i.id);
  assert.ok(p, `promptInfos() lists ${i.id} but getPrompt() cannot build it`);
  return p;
});
const BY_ID = new Map(PROMPTS.map((p) => [p.id, p]));
const prompt = (id: string): Prompt => {
  const p = BY_ID.get(id);
  assert.ok(p, `no prompt ${id}`);
  return p;
};
const ofFamily = (f: Family): Prompt[] => PROMPTS.filter((p) => p.family === f);
const answer = (p: Prompt, sa: string): Answer => {
  const a = p.answers.find((x) => x.key === spellingKey(sa));
  assert.ok(a, `${p.id}: ${sa} is not in the bank`);
  return a;
};
const keysOf = (forms: Iterable<string>): Set<string> => new Set([...forms].map((f) => spellingKey(f)));
const sorted = (s: Iterable<string>): string[] => [...s].sort();
const accepted = (v: ReturnType<typeof check>): void => assert.equal(v.kind, 'accepted', `${v.typed}: ${v.kind}${v.kind === 'refused' ? ` (${v.reason})` : ''}`);

// ── Pack lookups (the oracle side of the provenance tests) ──────────────────────────────────

const VOCAB_BY_ID = new Map(VOCAB.map((v) => [v.id, v]));
const SHABDA_BY_ID = new Map(SHABDA.map((p) => [p.id, p]));
const DHATU_BY_ID = new Map(DHATUS.map((d) => [d.id, d]));
const PREFIXED_BY_ID = new Map(PREFIXED.map((p) => [p.id, p]));
const SAMASA_BY_ID = new Map(SAMASAS.map((s) => [s.id, s]));

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
/** The mastery-id patterns of PRD.md → Modes, levels, scoring. */
const ID_PATTERNS = {
  vocab: new RegExp(`^vocab:(${SLUG})$`),
  shabda: new RegExp(`^shabda:(${SLUG}):([1-8])\\.([123])$`),
  verb: new RegExp(`^dhatu:(${SLUG}):(lat|lan|lrt|lot|vidhilin)\\.(P|A)\\.([123])\\.([123])$`),
  krt: new RegExp(`^dhatu:(${SLUG}):krt\\.(ktva|tumun|kta)$`),
  prefixed: new RegExp(`^dhatu:prefixed:(${SLUG})$`),
  sankhya: /^sankhya:([1-9][0-9]{0,2})$/,
  samasa: new RegExp(`^samasa:(${SLUG})$`),
} as const;
type IdKind = keyof typeof ID_PATTERNS;

interface Resolved {
  kind: IdKind;
  /** Every spelling the cited pack cell (or engine call) holds. */
  forms: readonly string[];
  /** The bare stem the pack gives for a lemma (vocab only). */
  stem?: string;
  level: Level;
  skill: Skill;
  /** Pieces of the id, for the family checks. */
  parts: readonly string[];
}

/** Resolves a sense's itemId against the packs, independently of content.ts. Throws when it does not resolve. */
function resolve(sense: Sense): Resolved {
  const id = sense.itemId;
  let m: RegExpExecArray | null;
  if ((m = ID_PATTERNS.vocab.exec(id))) {
    const v = VOCAB_BY_ID.get(m[1] ?? '');
    assert.ok(v, `${id}: no such vocab entry`);
    const out: Resolved = { kind: 'vocab', forms: [v.sa], level: v.level, skill: v.pos === 'verb' ? 'kriyapada' : v.pos === 'avyaya' ? 'avyaya' : 'shabdakosha', parts: [v.id] };
    if (v.stem !== undefined) out.stem = v.stem;
    return out;
  }
  if ((m = ID_PATTERNS.shabda.exec(id))) {
    const p = SHABDA_BY_ID.get(m[1] ?? '');
    assert.ok(p, `${id}: no such paradigm`);
    const cell = p.forms[Number(m[2]) - 1]?.[Number(m[3]) - 1];
    assert.ok(cell && cell.length > 0, `${id}: the paradigm has no such cell`);
    return { kind: 'shabda', forms: cell, stem: p.stem, level: p.level, skill: 'vibhakti', parts: [p.id, m[2] ?? '', m[3] ?? ''] };
  }
  if ((m = ID_PATTERNS.prefixed.exec(id))) {
    const p = PREFIXED_BY_ID.get(m[1] ?? '');
    assert.ok(p, `${id}: no such prefixed verb`);
    return { kind: 'prefixed', forms: [p.lat3s], level: p.level, skill: 'kriyapada', parts: [p.id] };
  }
  if ((m = ID_PATTERNS.verb.exec(id))) {
    const d = DHATU_BY_ID.get(m[1] ?? '');
    assert.ok(d, `${id}: no such dhātu`);
    const cell = d.forms[m[2] as Lakara]?.[m[3] as Pada]?.[Number(m[4]) - 1]?.[Number(m[5]) - 1];
    assert.ok(cell && cell.length > 0, `${id}: the dhātu has no such cell`);
    return { kind: 'verb', forms: cell, level: d.level, skill: 'kriyapada', parts: [d.id, m[2] ?? '', m[3] ?? '', m[4] ?? '', m[5] ?? ''] };
  }
  if ((m = ID_PATTERNS.krt.exec(id))) {
    const d = DHATU_BY_ID.get(m[1] ?? '');
    assert.ok(d, `${id}: no such dhātu`);
    const cell = d.krdanta[m[2] as 'ktva' | 'tumun' | 'kta'];
    assert.ok(cell && cell.length > 0, `${id}: the dhātu has no such kṛdanta`);
    return { kind: 'krt', forms: cell, level: d.level, skill: 'krdanta', parts: [d.id, m[2] ?? ''] };
  }
  if ((m = ID_PATTERNS.sankhya.exec(id))) {
    const n = Number(m[1]);
    assert.ok(n >= 1 && n <= 100, `${id}: out of range`);
    return { kind: 'sankhya', forms: [cardinal(n), ...cardinalVariants(n)], level: sense.level, skill: 'sankhya', parts: [String(n)] };
  }
  if ((m = ID_PATTERNS.samasa.exec(id))) {
    const s = SAMASA_BY_ID.get(m[1] ?? '');
    assert.ok(s, `${id}: no such compound`);
    return { kind: 'samasa', forms: [s.compound], level: s.level, skill: 'samasa', parts: [s.id] };
  }
  assert.fail(`${id}: not one of the documented mastery-id patterns`);
}

const firstSound = (sa: string): string => {
  const a = splitAksharas(sa)[0];
  assert.ok(a !== undefined, `no akṣara in ${sa}`);
  const parts = aksharaParts(a);
  return parts.consonants[0] ?? parts.vowel;
};
const hasConjunct = (sa: string): boolean => splitAksharas(sa).some((a) => aksharaParts(a).consonants.length >= 2);
/** The vocabulary entries the word prompts draw on: single typed words of the four open word classes. */
const WORD_ENTRIES = VOCAB.filter((v) => ['noun', 'adjective', 'verb', 'avyaya'].includes(v.pos) && !/[\s-]/.test(v.sa));

/** "Exact counts are asserted in content.test.ts" (PRD → Content). As built on 15 Dec 2026, 10:05. */
const PINNED = {
  total: 369,
  byLevel: [50, 91, 281, 333, 369],
  byFamily: { cat: 26, adi: 25, linga: 7, aksharas: 4, sankhya: 4, vibhakti: 8, shabda: 157, lakara: 7, dhatu: 110, krt: 3, upasarga: 10, samasa: 8 } as Record<Family, number>,
};

// ── Inventory ───────────────────────────────────────────────────────────────────────────────

test('inventory: ≥ 300 prompts with unique ids, each built with its info; the counts of PRD → Minimum content', () => {
  assert.ok(INFOS.length >= 300, `only ${INFOS.length} prompts`);
  assert.equal(new Set(INFOS.map((i) => i.id)).size, INFOS.length, 'prompt ids are unique');
  assert.equal(promptInfos(), INFOS, 'promptInfos() is computed once');
  for (const i of INFOS) {
    const p = prompt(i.id);
    assert.equal(p.id, i.id);
    assert.equal(p.family, i.family);
    assert.ok(FAMILIES.includes(p.family), `${p.id}: family ${p.family}`);
    assert.ok(p.title.length > 0 && p.ask.length > 0, `${p.id}: title and instruction`);
    assert.equal(getPrompt(i.id), p, `${i.id}: getPrompt returns the cached prompt`);
  }
  const upTo = (l: Level): number => INFOS.filter((i) => i.minLevel <= l).length;
  assert.ok(upTo(1) >= 40, `L1 has ${upTo(1)} prompts`);
  assert.ok(upTo(2) >= 80, `L2 has ${upTo(2)} prompts`);
  // "Exact counts are asserted in content.test.ts" (PRD → Content). They change only when a pack grows.
  assert.equal(INFOS.length, PINNED.total, 'pinned prompt count: update PINNED (and PRD → Minimum content) when a pack or a rule changes');
  assert.deepEqual(LEVELS.map(upTo), PINNED.byLevel);
  const perFamily = Object.fromEntries(FAMILIES.map((f) => [f, INFOS.filter((i) => i.family === f).length]));
  assert.deepEqual(perFamily, PINNED.byFamily);
  assert.equal(getPrompt('cat:no-such-topic'), undefined);
  assert.equal(getPrompt(''), undefined);
});

test('every bank has at least MIN_BANK answers, sorted keys are unique and each answer is internally consistent', () => {
  assert.equal(MIN_BANK, 8);
  assert.equal(MIN_REACHABLE, 6);
  let answers = 0;
  for (const p of PROMPTS) {
    assert.ok(p.answers.length >= MIN_BANK, `${p.id}: only ${p.answers.length} answers`);
    const keys = new Set<string>();
    const stems = new Set<string>();
    for (const a of p.answers) {
      answers++;
      assert.equal(a.key, spellingKey(a.sa), `${p.id}: key of ${a.sa}`);
      assert.ok(!keys.has(a.key), `${p.id}: ${a.sa} is in the bank twice`);
      keys.add(a.key);
      assert.ok(a.senses.length > 0, `${p.id}: ${a.sa} has no sense`);
      assert.equal(new Set(a.senses.map((s) => s.itemId)).size, a.senses.length, `${p.id}: ${a.sa} repeats a sense`);
      assert.equal(a.level, Math.min(...a.senses.map((s) => s.level)), `${p.id}: level of ${a.sa}`);
      assert.ok(Number.isFinite(a.rarity), `${p.id}: rarity of ${a.sa}`);
    }
    for (const a of p.answers) {
      for (const s of a.stems) {
        assert.ok(!keys.has(s), `${p.id}: stem ${s} of ${a.sa} is another answer's spelling`);
        assert.ok(!stems.has(s), `${p.id}: stem ${s} belongs to two answers`);
        stems.add(s);
      }
    }
  }
  assert.ok(answers > 30000, `only ${answers} answers in all banks`);
});

test('every spelling a prompt shows or accepts is valid NFC Devanagari (validateDeva)', () => {
  let n = 0;
  for (const p of PROMPTS) {
    for (const h of p.head) {
      assert.equal(validateDeva(h).ok, true, `${p.id}: head ${h}`);
      n++;
    }
    for (const a of p.answers) {
      for (const s of [a.sa, a.key, ...a.stems]) {
        assert.equal(s, s.normalize('NFC'), `${p.id}: ${s} is not NFC`);
        const v = validateDeva(s);
        assert.equal(v.ok, true, `${p.id}: ${s}: ${v.errors.join('; ')}`);
        assert.ok(!/[\s\-।॥०-९]/.test(s), `${p.id}: ${JSON.stringify(s)} is not a single typed word`);
        n++;
      }
    }
  }
  assert.ok(n > 40000);
  assert.equal(validateDeva('गजःx').ok, false, 'the validator does refuse something');
});

// ── Provenance ──────────────────────────────────────────────────────────────────────────────

/** The skill a reading is filed under: the pack's own, except where the prompt asks for the word in another role. */
function expectedSkill(r: Resolved, family: Family, promptId: string): Skill {
  // a question word is a question word in every case: on that topic the forms of किम् and कति are form readings
  if (r.kind === 'shabda' && promptId === 'cat:questions' && (CROSS_LISTS.CROSS_FORMS.questions ?? []).includes(r.parts[0] ?? '')) return 'vibhakti';
  if (r.kind === 'shabda') return family === 'vibhakti' || family === 'shabda' ? 'vibhakti' : family === 'sankhya' ? 'sankhya' : 'shabdakosha';
  if (r.kind === 'vocab' && family === 'vibhakti') return 'vibhakti'; // a neuter noun's dictionary form as its द्वितीया
  return r.skill;
}

test('provenance: every sense id matches a documented pattern and resolves to a pack cell that holds the spelling', () => {
  const seen: Record<IdKind, number> = { vocab: 0, shabda: 0, verb: 0, krt: 0, prefixed: 0, sankhya: 0, samasa: 0 };
  for (const p of PROMPTS) {
    for (const a of p.answers) {
      const packStems = new Set<string>();
      for (const s of a.senses) {
        const r = resolve(s);
        seen[r.kind]++;
        assert.ok(keysOf(r.forms).has(a.key), `${p.id}: ${a.sa} is not among the forms of ${s.itemId} (${r.forms.join(', ')})`);
        // the numerals 1–4 are beginners' words whatever level their full tables have
        assert.equal(s.level, r.kind === 'shabda' && p.family === 'sankhya' ? 1 : r.level, `${p.id}: level of ${s.itemId}`);
        assert.equal(s.skill, expectedSkill(r, p.family, p.id), `${p.id}: skill of ${s.itemId}`);
        assert.ok(s.gloss.trim().length > 0, `${p.id}: ${s.itemId} has no gloss`);
        if (r.stem !== undefined) packStems.add(spellingKey(r.stem));
        if (r.kind === 'vocab') {
          const v = VOCAB_BY_ID.get(r.parts[0] ?? '');
          assert.equal(s.gender, v?.gender, `${p.id}: gender of ${s.itemId}`);
        }
        if (r.kind === 'shabda' && s.gender !== undefined) assert.equal(s.gender, SHABDA_BY_ID.get(r.parts[0] ?? '')?.gender, `${p.id}: gender of ${s.itemId}`);
      }
      // the display spelling is one of the pack's own strings, not a normalised or rebuilt one
      assert.ok(a.senses.some((s) => resolve(s).forms.includes(a.sa)), `${p.id}: display spelling ${a.sa} is not a pack string`);
      for (const stem of a.stems) assert.ok(packStems.has(stem), `${p.id}: stem ${stem} of ${a.sa} is not the pack stem of any of its senses`);
    }
  }
  for (const [kind, n] of Object.entries(seen)) assert.ok(n > 0, `no ${kind} sense was checked`);
  // a rejected case beside the accepted ones: the resolver does refuse ids that do not exist
  const fake = (itemId: string): Sense => ({ itemId, skill: 'shabdakosha', gloss: 'x', level: 1 });
  assert.throws(() => resolve(fake('vocab:no-such-word')));
  assert.throws(() => resolve(fake('shabda:rama-m:9.1')));
  assert.throws(() => resolve(fake('dhatu:path-1p:lit.P.1.1')));
  assert.throws(() => resolve(fake('sankhya:101')));
  assert.throws(() => resolve(fake('gaja')));
});

test('provenance: pack ids are stable slugs, so the mastery ids cannot collide or be misparsed', () => {
  const slug = new RegExp(`^${SLUG}$`);
  for (const [name, ids] of [
    ['vocab', VOCAB.map((v) => v.id)],
    ['shabda', SHABDA.map((p) => p.id)],
    ['dhatu', DHATUS.map((d) => d.id)],
    ['prefixed', PREFIXED.map((p) => p.id)],
    ['samasa', SAMASAS.map((s) => s.id)],
  ] as const) {
    assert.ok(ids.length > 0, name);
    assert.equal(new Set(ids).size, ids.length, `${name}: ids are unique`);
    for (const id of ids) assert.match(id, slug, `${name}: ${id}`);
  }
  assert.equal(DHATU_BY_ID.has('prefixed'), false, 'a dhātu called "prefixed" would make dhatu:prefixed:<id> ambiguous');
});

/** Topics that also take the words of narrower topics, and the three topics that are a part of speech. Pinned. */
const ALSO: Readonly<Record<string, readonly string[]>> = { time: ['days', 'months'], people: ['family', 'professions'], food: ['fruits', 'vegetables'], animals: ['birds'], house: ['kitchen'] };
const POS_TOPIC: Readonly<Record<string, string>> = { avyaya: 'avyaya', qualities: 'adjective', verbs: 'verb' };
const SINGLE_WORDS = VOCAB.filter((v) => !/[\s-]/.test(v.sa));
/**
 * PRD → Content: "every single-word entry of the vocab pack, the citation form of every śabda paradigm, the
 * present 'he / she' form of every dhātu, and the pack's prefixed verbs".
 */
const DICTIONARY_FORMS: readonly string[] = [
  ...SINGLE_WORDS.map((v) => v.sa),
  ...SHABDA.filter((x) => !/\s/.test(x.citation) && (x.forms[0] ?? []).some((cell) => cell.includes(x.citation))).map((x) => x.citation),
  ...DHATUS.map((d) => d.forms.lat?.P?.[0]?.[0]?.[0] ?? d.forms.lat?.A?.[0]?.[0]?.[0]).filter((f): f is string => f !== undefined),
  ...PREFIXED.map((x) => x.lat3s),
  ...SAMASAS.filter((x) => !/\s/.test(x.compound)).map((x) => x.compound),
];
/** Cross-listing (content.ts → CROSS_LISTS): a topic also takes these vocab ids, these paradigms' citation forms, and every form of these paradigms. */
const crossVocab = (topic: string | undefined): readonly string[] => CROSS_LISTS.CROSS[topic ?? ''] ?? [];
const crossTables = (topic: string | undefined): readonly string[] => CROSS_LISTS.CROSS_TABLES[topic ?? ''] ?? [];
const crossForms = (topic: string | undefined): readonly string[] => CROSS_LISTS.CROSS_FORMS[topic ?? ''] ?? [];
/** एक "one" has no dual in the game (its dual cells are left out on purpose). */
const noDual = (pid: string, n: number): boolean => pid.startsWith('eka-') && n === 2;

/** The form families are closed sets: exactly these spellings, re-derived from the packs without content.ts. */
function exactKeys(p: Prompt): Set<string> | null {
  const [kind, a] = p.id.split(':');
  const cases = (keep: (pid: string, v: number, n: number, kindOf: string) => boolean): string[] => {
    const out: string[] = [];
    for (const par of SHABDA) par.forms.forEach((row, vi) => row.forEach((cell, ni) => !noDual(par.id, ni + 1) && keep(par.id, vi + 1, ni + 1, par.kind) && out.push(...cell)));
    return out;
  };
  const verbs = (keep: (did: string, lakara: Lakara, pu: number) => boolean): string[] => {
    const out: string[] = [];
    for (const d of DHATUS) for (const l of LAKARAS) for (const pada of ['P', 'A'] as const) (d.forms[l]?.[pada] ?? []).forEach((row, pi) => row.forEach((cell) => keep(d.id, l, pi + 1) && out.push(...cell)));
    return out;
  };
  const numbers = (lo: number, hi: number, keep: (n: number) => boolean): string[] => {
    const out: string[] = [];
    for (let n = lo; n <= hi; n++) if (keep(n)) out.push(cardinal(n), ...cardinalVariants(n));
    return out;
  };
  const nominatives = (stem: string, n: number): string[] => SHABDA.filter((x) => x.kind === 'numeral' && x.id.startsWith(`${stem}-`)).flatMap((x) => x.forms[0]?.[n - 1] ?? []);
  switch (kind) {
    case 'num':
      return keysOf(
        a === '1-10'
          ? [...numbers(1, 10, () => true), ...nominatives('eka', 1), ...nominatives('dvi', 2), ...nominatives('tri', 3), ...nominatives('chatur', 3)]
          : a === '11-19'
            ? numbers(11, 19, () => true)
            : a === 'tens'
              ? numbers(10, 100, (n) => n % 10 === 0)
              : numbers(21, 99, (n) => n % 10 !== 0),
      );
    case 'vibhakti':
      // a neuter noun's dictionary form is also its द्वितीया एकवचनम्: the vocabulary's neuters count there
      return keysOf([...cases((_p, v) => v === Number(a)), ...(a === '2' ? WORD_ENTRIES.filter((v) => v.pos === 'noun' && v.gender === 'n').map((v) => v.sa) : [])]);
    case 'vacana':
      return keysOf(cases((_p, _v, n) => n === Number(a)));
    case 'sarvanama':
      return keysOf(cases((pid, _v, _n, k) => k === 'pronoun' || pid.startsWith('eka-')));
    case 'shabda':
      return keysOf(cases((pid) => pid === a));
    case 'lakara':
      // the present also takes the packs' prefixed verbs and everyday verbs, which are present-tense forms
      return keysOf([...verbs((_d, l) => l === a), ...(a === 'lat' ? [...PREFIXED.map((x) => x.lat3s), ...WORD_ENTRIES.filter((v) => v.pos === 'verb').map((v) => v.sa)] : [])]);
    case 'purusha':
      return keysOf(verbs((_d, _l, pu) => pu === Number(a)));
    case 'dhatu':
      return keysOf(verbs((did) => did === a));
    case 'krt':
      return keysOf(DHATUS.flatMap((d) => d.krdanta[a as 'ktva' | 'tumun' | 'kta'] ?? []));
    case 'upa':
      return keysOf(PREFIXED.filter((x) => a === 'any' || x.upasarga.split('+')[0] === p.head[0]).map((x) => x.lat3s));
    case 'samasa':
      return keysOf(SAMASAS.filter((s) => s.type === a && !/\s/.test(s.compound)).map((s) => s.compound));
    default:
      return null;
  }
}

const s0 = (r: Resolved): string => `${r.kind} ${r.parts[0] ?? ''}`;

/** Open word prompts: why an answer does not fit what the prompt asks, or null when it does. */
function misfit(p: Prompt, ans: Answer): string | null {
  const [kind, a, b] = p.id.split(':');
  const readings = ans.senses.map((s) => ({ s, r: resolve(s) }));
  const vocabOf = (r: Resolved): (typeof VOCAB)[number] | undefined => (r.kind === 'vocab' ? VOCAB_BY_ID.get(r.parts[0] ?? '') : undefined);
  const tableOf = (r: Resolved): (typeof SHABDA)[number] | undefined => (r.kind === 'shabda' ? SHABDA_BY_ID.get(r.parts[0] ?? '') : undefined);
  /** A dictionary form: a vocabulary word, a table word's citation, a root's present "he / she" form, a prefixed verb. */
  const formOfTopic = (r: Resolved): boolean => kind === 'cat' && r.kind === 'shabda' && crossForms(a).includes(r.parts[0] ?? '');
  const dictionaryForm = readings.every(
    ({ r }) => r.kind === 'vocab' || r.kind === 'prefixed' || r.kind === 'samasa' || formOfTopic(r) || (r.kind === 'shabda' && tableOf(r)?.citation === ans.sa) || (r.kind === 'verb' && r.parts[1] === 'lat' && r.parts[3] === '1' && r.parts[4] === '1'),
  );
  if (!dictionaryForm) return 'not a dictionary form';
  switch (kind) {
    case 'cat': {
      const pos = POS_TOPIC[a ?? ''];
      for (const { r } of readings) {
        const v = vocabOf(r);
        if (pos === undefined) {
          // a word fits a topic if the pack files it there, under a narrower topic, or it is cross-listed
          const filed = v !== undefined && (new Set([a, ...(ALSO[a ?? ''] ?? [])]).has(v.category) || crossVocab(a).includes(v.id));
          const table = r.kind === 'shabda' && (crossTables(a).includes(r.parts[0] ?? '') || crossForms(a).includes(r.parts[0] ?? ''));
          if (!filed && !table) return `not a word of the topic (${s0(r)})`;
        } else if (v !== undefined) {
          if (v.pos !== pos) return `a ${v.pos}`;
        } else if (pos === 'verb' ? r.kind !== 'verb' && r.kind !== 'prefixed' : pos === 'adjective' ? tableOf(r)?.kind !== 'adjective' : true) return `a ${r.kind} reading`;
      }
      return null;
    }
    case 'adi':
      return firstSound(ans.sa) === p.head[0] ? null : `begins with ${firstSound(ans.sa)}`;
    case 'linga':
      for (const { s, r } of readings) {
        if (s.gender !== a) return `gender ${s.gender}`;
        if (vocabOf(r) !== undefined && vocabOf(r)?.pos !== 'noun') return 'not a noun';
        if (tableOf(r) !== undefined && tableOf(r)?.kind !== 'noun') return 'not a noun table';
        if (b !== undefined && !devaToSlp1(r.stem ?? '').endsWith(b)) return `stem ${r.stem}`;
      }
      return null;
    case 'len': {
      const n = splitAksharas(ans.sa).length;
      return (a === '1' ? n === 1 : a === '4' ? n === 4 : n >= 5) ? null : `${n} akṣaras`;
    }
    case 'samyukta':
      return hasConjunct(ans.sa) ? null : 'no conjunct';
    default:
      return `unknown prompt kind ${kind}`;
  }
}

/** Open word prompts: the vocabulary words that PRD → Content says the bank must hold. */
function required(p: Prompt): string[] {
  const [kind, a, b] = p.id.split(':');
  switch (kind) {
    case 'cat':
      return [
        ...WORD_ENTRIES.filter((v) => (POS_TOPIC[a ?? ''] !== undefined ? v.pos === POS_TOPIC[a ?? ''] : v.category === a || (ALSO[a ?? ''] ?? []).includes(v.category))).map((v) => v.sa),
        ...(POS_TOPIC[a ?? ''] === undefined ? crossVocab(a).map((id) => VOCAB_BY_ID.get(id)?.sa ?? `(no vocab entry ${id})`) : []),
        ...(POS_TOPIC[a ?? ''] === undefined ? crossTables(a).map((id) => SHABDA_BY_ID.get(id)?.citation ?? `(no paradigm ${id})`) : []),
        ...(POS_TOPIC[a ?? ''] === undefined ? crossForms(a).flatMap((id) => SHABDA_BY_ID.get(id)?.forms.flat(2) ?? [`(no paradigm ${id})`]) : []),
        ...(a === 'qualities' ? SHABDA.filter((x) => x.kind === 'adjective').map((x) => x.citation) : []),
        ...(a === 'verbs' ? [...DHATUS.map((d) => d.forms.lat?.P?.[0]?.[0]?.[0] ?? d.forms.lat?.A?.[0]?.[0]?.[0]).filter((f): f is string => f !== undefined), ...PREFIXED.map((x) => x.lat3s)] : []),
      ];
    case 'adi':
      return DICTIONARY_FORMS.filter((sa) => firstSound(sa) === p.head[0]);
    case 'linga':
      return [
        ...WORD_ENTRIES.filter((v) => v.pos === 'noun' && v.gender === a && (b === undefined || devaToSlp1(v.stem ?? '').endsWith(b))).map((v) => v.sa),
        ...SHABDA.filter((x) => x.kind === 'noun' && !x.genderless && x.gender === a && (b === undefined || devaToSlp1(x.stem).endsWith(b)) && (x.forms[0] ?? []).some((cell) => cell.includes(x.citation))).map((x) => x.citation),
      ];
    case 'len':
      return DICTIONARY_FORMS.filter((sa) => (a === '1' ? splitAksharas(sa).length === 1 : a === '4' ? splitAksharas(sa).length === 4 : splitAksharas(sa).length >= 5));
    case 'samyukta':
      return DICTIONARY_FORMS.filter((sa) => hasConjunct(sa));
    default:
      return [];
  }
}

test('form prompts hold exactly the pack cells they ask for: nothing that does not fit, nothing left out', () => {
  const kinds = new Set<string>();
  for (const p of PROMPTS) {
    const want = exactKeys(p);
    if (want === null) continue;
    kinds.add(p.id.split(':')[0] ?? '');
    const have = new Set(p.answers.map((x) => x.key));
    assert.deepEqual(
      sorted(have).filter((k) => !want.has(k)),
      [],
      `${p.id}: answers that do not fit the prompt`,
    );
    assert.deepEqual(
      sorted(want).filter((k) => !have.has(k)),
      [],
      `${p.id}: pack items that fit the prompt but are missing from the bank`,
    );
  }
  assert.deepEqual(sorted(kinds), ['dhatu', 'krt', 'lakara', 'num', 'purusha', 'samasa', 'sarvanama', 'shabda', 'upa', 'vacana', 'vibhakti']);
});

test('word prompts: every answer is a dictionary form that fits the prompt, and every dictionary-form word of the packs that fits is an answer', () => {
  const kinds = new Set<string>();
  let answers = 0;
  let needed = 0;
  for (const p of PROMPTS) {
    if (exactKeys(p) !== null) continue;
    kinds.add(p.id.split(':')[0] ?? '');
    for (const a of p.answers) {
      answers++;
      const why = misfit(p, a);
      assert.equal(why, null, `${p.id}: ${a.sa} does not fit — ${why}`);
    }
    const have = new Set(p.answers.map((x) => x.key));
    for (const sa of required(p)) {
      needed++;
      assert.ok(have.has(spellingKey(sa)), `${p.id}: the pack word ${sa} fits the prompt but is not an answer`);
    }
  }
  assert.deepEqual(sorted(kinds), ['adi', 'cat', 'len', 'linga', 'samyukta']);
  assert.ok(answers > 5000 && needed > 4000, `${answers} answers, ${needed} required words`);
  // rejected beside accepted: the predicates do refuse a wrong word
  const gaja = answer(prompt('cat:animals'), 'गजः');
  assert.equal(misfit(prompt('cat:animals'), gaja), null);
  assert.notEqual(misfit(prompt('cat:fruits'), gaja), null);
  assert.notEqual(misfit(prompt('adi:s'), gaja), null);
  assert.notEqual(misfit(prompt('linga:f'), gaja), null);
  assert.notEqual(misfit(prompt('len:4'), gaja), null);
  assert.notEqual(misfit(prompt('samyukta'), gaja), null);
});

test('banks say what the prompts say: the pinned cases of PRD → Acceptance tests', () => {
  const has = (id: string, sa: string): boolean => prompt(id).answers.some((x) => x.key === spellingKey(sa));
  // part-of-speech topics hold every such pack word
  for (const v of WORD_ENTRIES) {
    if (v.pos === 'avyaya') assert.ok(has('cat:avyaya', v.sa), `${v.sa} (${v.category}) is an indeclinable`);
    if (v.pos === 'adjective') assert.ok(has('cat:qualities', v.sa), `${v.sa} (${v.category}) is an adjective`);
    if (v.pos === 'verb') assert.ok(has('cat:verbs', v.sa), `${v.sa} is a verb`);
  }
  for (const x of PREFIXED) assert.ok(has('cat:verbs', x.lat3s) && has('lakara:lat', x.lat3s) && has('upa:any', x.lat3s), `${x.lat3s} is a present-tense verb with a prefix`);
  // 1–4 in three genders, read from the śabda pack
  for (const [stem, n] of [['eka', 0], ['dvi', 1], ['tri', 2], ['chatur', 2]] as const) {
    const forms = SHABDA.filter((x) => x.id.startsWith(`${stem}-`)).flatMap((x) => x.forms[0]?.[n] ?? []);
    assert.ok(new Set(forms).size >= 2, `${stem}: nominatives`);
    for (const f of forms) assert.ok(has('num:1-10', f), `${f} is a number from 1 to 4`);
  }
  // the second case takes a neuter noun's dictionary form
  const neuters = WORD_ENTRIES.filter((v) => v.pos === 'noun' && v.gender === 'n');
  assert.ok(neuters.length > 150);
  for (const v of neuters) assert.ok(has('vibhakti:2', v.sa), `${v.sa} is its own द्वितीया`);
  assert.equal(has('vibhakti:3', 'फलम्'), false, 'but not its तृतीया');
  // the pronoun prompt takes एक; no bank holds a dual of एक
  const eka = SHABDA.filter((x) => x.id.startsWith('eka-'));
  assert.equal(eka.length, 3);
  for (const x of eka) for (const f of [...(x.forms[0]?.[0] ?? []), ...(x.forms[3]?.[0] ?? [])]) assert.ok(has('sarvanama', f), `${f} is a form of the pronominal एक`);
  let ekaSenses = 0;
  for (const p of PROMPTS) {
    for (const a of p.answers) {
      for (const sense of a.senses) {
        if (!sense.itemId.startsWith('shabda:eka-')) continue;
        ekaSenses++;
        assert.ok(!sense.itemId.endsWith('.2'), `${p.id}: ${a.sa} is read as a dual of एक (${sense.itemId})`);
      }
    }
  }
  assert.ok(ekaSenses > 100);
  // a verb with two prefixes is filed under the first
  const two = PREFIXED.filter((x) => x.upasarga.includes('+'));
  assert.ok(two.length > 0, 'the pack has no two-prefix verb any more');
  for (const x of two) {
    const first = x.upasarga.split('+')[0] ?? '';
    const own = ofFamily('upasarga').find((q) => q.head[0] === first);
    if (own) assert.ok(own.answers.some((y) => y.key === spellingKey(x.lat3s)), `${x.lat3s} (${x.upasarga}) is not under ${first}`);
    for (const q of ofFamily('upasarga')) if (q.id !== 'upa:any' && q.head[0] !== first) assert.ok(!q.answers.some((y) => y.senses.some((z) => z.itemId === `dhatu:prefixed:${x.id}`)), `${x.lat3s} is also under ${q.head[0]}`);
  }
});

test('cross-listing: every id in CROSS_LISTS resolves to a pack entry, and each cross-listed word is an answer of its topic', () => {
  const topics = new Set(VOCAB_CATEGORIES.map((c) => c.id));
  let words = 0;
  for (const [what, table] of Object.entries(CROSS_LISTS)) {
    for (const [topic, ids] of Object.entries(table)) {
      assert.ok(topics.has(topic), `${what}: ${topic} is not a vocab topic`);
      assert.equal(POS_TOPIC[topic], undefined, `${what}: ${topic} is a part-of-speech topic, cross words are not read there`);
      const p = prompt(`cat:${topic}`);
      assert.equal(new Set(ids).size, ids.length, `${what}.${topic} lists an id twice`);
      for (const id of ids) {
        words++;
        if (what === 'CROSS') {
          const v = VOCAB_BY_ID.get(id);
          assert.ok(v, `CROSS.${topic}: no vocab entry ${id}`);
          assert.ok(!/[\s-]/.test(v.sa), `CROSS.${topic}: ${v.sa} is not one word and would be dropped silently`);
          assert.ok(v.category !== topic || !WORD_ENTRIES.includes(v), `CROSS.${topic}: ${v.sa} is in the topic already`);
          const a = p.answers.find((x) => x.key === spellingKey(v.sa));
          assert.ok(a?.senses.some((x) => x.itemId === `vocab:${id}`), `${v.sa} is cross-listed under ${topic} but is not an answer there`);
          assert.equal(check(p, v.sa, 1).kind, 'accepted');
          continue;
        }
        const par = SHABDA_BY_ID.get(id);
        assert.ok(par, `${what}.${topic}: no paradigm ${id}`);
        if (what === 'CROSS_TABLES') {
          const a = p.answers.find((x) => x.key === spellingKey(par.citation));
          assert.ok(a?.senses.some((x) => x.itemId.startsWith(`shabda:${id}:1.`) && x.skill === 'shabdakosha'), `${par.citation} is cross-listed under ${topic} but is not an answer there`);
          assert.equal(check(p, par.stem, 1).kind, 'accepted', `${par.stem}: the stem of a cross-listed table word`);
        } else {
          for (const form of par.forms.flat(2)) assert.equal(check(p, form, 1).kind, 'accepted', `${form} (${id}) on ${topic}`);
        }
      }
    }
  }
  assert.ok(words >= 100, `only ${words} cross-listed ids`);
  // the cases the acceptance review asked for
  for (const [topic, sa] of [
    ['time', 'अद्य'],
    ['questions', 'कः'],
    ['questions', 'कस्य'],
    ['questions', 'केन'],
    ['professions', 'शिक्षकः'],
    ['places', 'विद्यालयः'],
    ['body', 'चक्षुः'],
    ['nature', 'जलम्'],
    ['modern', 'घटी'],
    ['house', 'स्थालिका'],
  ] as const) {
    assert.equal(check(prompt(`cat:${topic}`), sa, 1).kind, 'accepted', `${sa} on ${topic}`);
  }
  assert.equal(check(prompt('len:4'), 'हिमालयः', 1).kind, 'accepted', 'a compound is a four-akṣara word');
  // rejected beside accepted: cross-listing is per topic, not a free pass
  assert.equal(check(prompt('cat:fruits'), 'अद्य', 1).kind, 'refused');
  assert.equal(check(prompt('cat:time'), 'कः', 1).kind, 'refused');
});

test('gender-and-ending prompts exist only with at least MIN_ENDING_BANK words', () => {
  assert.equal(MIN_ENDING_BANK, 30);
  const have = new Map(ofFamily('linga').filter((p) => p.id.split(':').length === 3).map((p) => [p.id, p]));
  assert.deepEqual([...have.keys()].sort(), ['linga:f:A', 'linga:f:I', 'linga:m:a', 'linga:n:a']);
  for (const g of ['m', 'f', 'n'] as const) {
    for (const end of ['a', 'A', 'i', 'I', 'u', 'U', 'f']) {
      const raw =
        WORD_ENTRIES.filter((v) => v.pos === 'noun' && v.gender === g && devaToSlp1(v.stem ?? '').endsWith(end)).length +
        SHABDA.filter((x) => x.kind === 'noun' && !x.genderless && x.gender === g && devaToSlp1(x.stem).endsWith(end) && (x.forms[0] ?? []).some((cell) => cell.includes(x.citation))).length;
      assert.equal(have.has(`linga:${g}:${end}`), raw >= MIN_ENDING_BANK, `linga:${g}:${end}: ${raw} words`);
    }
  }
  for (const p of have.values()) assert.ok(p.answers.length >= MIN_ENDING_BANK, `${p.id}: ${p.answers.length} answers`);
});

test('generic answers (what a hint must not point at): the chip words, the topic\'s own name, a paradigm\'s stem, a compound type\'s name', () => {
  let chipAnswers = 0;
  for (const p of PROMPTS) {
    const keys = new Set(p.answers.map((a) => a.key));
    for (const k of p.generic) assert.ok(keys.has(k), `${p.id}: generic ${k} is not an answer`);
    if (!['cat', 'shabda', 'samasa'].includes(p.family)) continue;
    for (const chip of p.head.slice(0, 1).flatMap((h) => h.split(/\s+/))) {
      if (!keys.has(spellingKey(chip))) continue;
      chipAnswers++;
      assert.ok(p.generic.includes(spellingKey(chip)), `${p.id}: the chip ${chip} is an answer but not generic`);
    }
  }
  assert.ok(chipAnswers >= 60, `only ${chipAnswers} chip words are answers`);
  assert.deepEqual(prompt('cat:animals').generic, ['पशुः'], 'पशवः on the chip is not an answer; पशुः is the topic\'s own name');
  assert.deepEqual(prompt('shabda:rama-m').generic, ['राम']);
  assert.deepEqual(prompt('samasa:bahuvrihi').generic, ['बहुव्रीहिः']);
});

/** The topic prompts whose generic list names an answer that is neither on the chip nor the singular of a chip word. */
function ordinaryGenerics(): string[] {
  const out: string[] = [];
  for (const p of ofFamily('cat')) {
    const chips = p.head.flatMap((h) => h.split(/\s+/)).map((c) => devaToSlp1(spellingKey(c)));
    for (const k of p.generic) {
      if (chips.includes(devaToSlp1(k))) continue;
      // पशुः for the chip पशवः, दिक् for दिशः, पक्षी for पक्षिणः: the pack stem, less its last sound, begins the chip word
      const stems = VOCAB.filter((v) => spellingKey(v.sa) === k && v.stem !== undefined).map((v) => devaToSlp1(spellingKey(v.stem ?? '')).slice(0, -1));
      if (stems.some((st) => st.length >= 2 && chips.some((c) => c.startsWith(st)))) continue;
      out.push(`${p.id}: ${k}`);
    }
  }
  return out;
}

test('generic answers of a topic are its own name only — never an ordinary word of the topic', () => {
  assert.deepEqual(ordinaryGenerics(), []);
});

test('generic answers of a topic: no ordinary word of a topic is generic (round 3 had six: पिता, वैद्यः, दूरवाणी, चैत्रः, सुखम्, कुत्र)', () => {
  assert.deepEqual(ordinaryGenerics(), []);
  // accepted beside rejected: on the other topics the generic word IS the topic's name
  assert.deepEqual(prompt('cat:animals').generic, ['पशुः']);
  assert.deepEqual(prompt('cat:directions').generic, ['दिक्']);
  assert.deepEqual(prompt('cat:birds').generic, ['पक्षी']);
});

test('compounds: no two compounds of one type share a rarity score (PRD → Rarity)', () => {
  const shared: string[] = [];
  for (const p of ofFamily('samasa')) {
    const seen = new Map<number, string>();
    for (const a of p.answers) {
      const other = seen.get(a.rarity);
      if (other !== undefined) shared.push(`${p.id}: ${other} / ${a.sa} (${a.rarity})`);
      seen.set(a.rarity, a.sa);
    }
  }
  assert.deepEqual(shared, []);
});

test('prompt heads are pack labels that match what the bank holds', () => {
  for (const p of ofFamily('cat')) {
    const c = VOCAB_CATEGORIES.find((x) => `cat:${x.id}` === p.id);
    assert.deepEqual(p.head, [c?.sa], p.id);
    assert.equal(p.title, c?.en, p.id);
  }
  for (const p of ofFamily('adi')) {
    assert.equal(p.head.length, 1, p.id);
    for (const a of p.answers) assert.equal(firstSound(a.sa), p.head[0], `${p.id}: ${a.sa}`);
  }
  for (const p of ofFamily('linga')) {
    const [, g, end] = p.id.split(':');
    const gender = GENDER_NAMES[g as 'm' | 'f' | 'n'].sa;
    if (end === undefined) {
      assert.deepEqual(p.head, [gender], p.id);
      continue;
    }
    assert.equal(p.head[1], gender, p.id);
    // the stem-ending label is the pack's own, read from a noun paradigm with that ending
    const witness = SHABDA.filter((x) => x.kind === 'noun' && x.anta === p.head[0]);
    assert.ok(witness.length > 0, `${p.id}: no noun paradigm is labelled ${p.head[0]}`);
    for (const w of witness) assert.ok(devaToSlp1(w.stem).endsWith(end), `${p.id}: ${p.head[0]} is also the label of ${w.stem}`);
  }
  for (const v of [2, 3, 4, 5, 6, 7] as const) assert.deepEqual(prompt(`vibhakti:${v}`).head, [VIBHAKTI_NAMES[v].sa]);
  assert.deepEqual(prompt('vacana:2').head, [VACANA_NAMES[2].sa]);
  for (const l of LAKARAS) assert.deepEqual(prompt(`lakara:${l}`).head, [LAKARA_NAMES[l].sa]);
  for (const pu of [2, 3] as const) assert.deepEqual(prompt(`purusha:${pu}`).head, [PURUSHA_NAMES[pu].sa]);
  for (const k of ['ktva', 'tumun', 'kta'] as const) assert.deepEqual(prompt(`krt:${k}`).head, [KRT[k].sa]);
  for (const p of ofFamily('shabda')) {
    const par = SHABDA_BY_ID.get(p.id.slice('shabda:'.length));
    assert.ok(par, p.id);
    assert.deepEqual(p.head, par.genderless ? [par.stem] : [par.stem, GENDER_NAMES[par.gender].sa], p.id);
  }
  for (const p of ofFamily('dhatu')) assert.deepEqual(p.head, [DHATU_BY_ID.get(p.id.slice('dhatu:'.length))?.dhatu], p.id);
  for (const p of ofFamily('samasa')) assert.deepEqual(p.head, [SAMASA_TYPES[p.id.slice('samasa:'.length) as keyof typeof SAMASA_TYPES].sa], p.id);
});

test('form families cover the packs as the PRD table says: every dhātu of level ≤ 2, every paradigm with a big enough bank', () => {
  assert.equal(SHABDA.length, 173, 'PRD → Sanskrit rules quotes 173 paradigms');
  const withPrompt = new Set(ofFamily('shabda').map((p) => p.id.slice('shabda:'.length)));
  const tooSmall = SHABDA.filter((p) => keysOf(p.forms.flat(2)).size < MIN_BANK).map((p) => p.id);
  // PRD says "every paradigm of the pack"; the real rule is "every paradigm with ≥ 8 distinct forms" (16 are smaller)
  assert.deepEqual(sorted(SHABDA.map((p) => p.id).filter((id) => !withPrompt.has(id))), sorted(tooSmall));
  assert.equal(withPrompt.size + tooSmall.length, SHABDA.length);
  assert.deepEqual(sorted(ofFamily('dhatu').map((p) => p.id)), sorted(DHATUS.filter((d) => d.level <= 2).map((d) => `dhatu:${d.id}`)));
  assert.equal(ofFamily('samasa').length, Object.keys(SAMASA_TYPES).length);
  assert.equal(ofFamily('upasarga').filter((p) => p.id !== 'upa:any').length, 9, 'PRD: 9 upasargas with ≥ 8 verbs');
});

// ── Levels ──────────────────────────────────────────────────────────────────────────────────

test('levels: promptInfos().minLevel equals the built prompt for every prompt (the lazy families use a rule, not a build)', () => {
  const lazy: Family[] = ['vibhakti', 'shabda', 'lakara', 'dhatu', 'krt'];
  let lazyChecked = 0;
  for (const i of INFOS) {
    const p = prompt(i.id);
    assert.equal(i.minLevel, p.minLevel, `${i.id}: info says L${i.minLevel}, the built bank says L${p.minLevel}`);
    if (lazy.includes(i.family)) lazyChecked++;
  }
  assert.equal(lazyChecked, PINNED.byFamily.vibhakti + PINNED.byFamily.shabda + PINNED.byFamily.lakara + PINNED.byFamily.dhatu + PINNED.byFamily.krt);
  // the rule itself, from PRD → Content ("From level")
  for (const p of ofFamily('shabda')) {
    const par = SHABDA_BY_ID.get(p.id.slice('shabda:'.length));
    assert.ok(par);
    assert.equal(p.minLevel, Math.min(5, Math.max(2, par.level + 1)), `${p.id}: paradigm level + 1`);
  }
  for (const p of ofFamily('dhatu')) assert.equal(p.minLevel, 3, p.id);
  for (const p of ofFamily('krt')) assert.equal(p.minLevel, 3, p.id);
  assert.deepEqual(
    ofFamily('lakara').map((p) => `${p.id}@${p.minLevel}`),
    ['lakara:lat@2', 'lakara:lan@3', 'lakara:lrt@3', 'lakara:lot@2', 'lakara:vidhilin@3', 'purusha:3@3', 'purusha:2@3'],
  );
  assert.deepEqual(
    ofFamily('vibhakti').map((p) => `${p.id}@${p.minLevel}`),
    ['vibhakti:2@2', 'vibhakti:3@2', 'vibhakti:4@3', 'vibhakti:5@3', 'vibhakti:6@2', 'vibhakti:7@2', 'vacana:2@3', 'sarvanama@2'],
  );
});

test('levels: a prompt offered at level L has ≥ MIN_REACHABLE answers of content level ≤ L, and is not held back without a reason', () => {
  let offered = 0;
  let heldBack = 0;
  for (const p of PROMPTS) {
    const reachable = (l: number): number => p.answers.filter((a) => a.level <= l).length;
    for (const l of LEVELS) {
      if (l < p.minLevel) continue;
      offered++;
      assert.ok(reachable(l) >= MIN_REACHABLE, `${p.id} is offered at L${l} with only ${reachable(l)} answers a level-${l} player has met`);
    }
    // topics and first sounds have no floor of their own: they start at the first level that can answer them
    if ((p.family === 'cat' || p.family === 'adi') && p.minLevel > 1) {
      heldBack++;
      assert.ok(reachable(p.minLevel - 1) < MIN_REACHABLE, `${p.id}: already answerable at L${p.minLevel - 1} but offered only from L${p.minLevel}`);
    }
  }
  assert.ok(offered > 1000);
  assert.ok(heldBack >= 2, 'some topics are held back by their vocabulary');
  assert.equal(prompt('cat:vegetables').minLevel, 2);
  assert.equal(prompt('cat:months').minLevel, 2);
  assert.equal(prompt('cat:animals').minLevel, 1);
});

test('levels: the number prompts start at the levels of the PRD table (1–10 at L1, 11–19 and the tens at L2, 21–99 at L3)', () => {
  assert.deepEqual(
    ofFamily('sankhya').map((p) => `${p.id}@${p.minLevel}`),
    ['num:1-10@1', 'num:11-19@2', 'num:tens@2', 'num:21-99@3'],
  );
  // every other family starts where the table says
  const first = (f: Family): number => Math.min(...ofFamily(f).map((p) => p.minLevel));
  assert.deepEqual(
    FAMILIES.map((f) => `${f}@${first(f)}`),
    ['cat@1', 'adi@1', 'linga@1', 'aksharas@2', 'sankhya@1', 'vibhakti@2', 'shabda@2', 'lakara@2', 'dhatu@3', 'krt@3', 'upasarga@3', 'samasa@4'],
  );
  assert.deepEqual(ofFamily('linga').filter((p) => p.minLevel === 1).map((p) => p.id), ['linga:m', 'linga:f', 'linga:n'], 'gender alone at L1, gender and stem ending from L2');
});

// ── Tiers ───────────────────────────────────────────────────────────────────────────────────

test('tiers: the six tiers and the eight zones are the PRD tables', () => {
  assert.deepEqual(
    TIERS.map((t) => [t.id, t.sa, t.emoji, t.points, t.after]),
    [
      [0, 'फेनः', '🫧', 10, 'Plankton'],
      [1, 'शुक्तिः', '🐚', 15, 'Too Clever'],
      [2, 'मत्स्यः', '🐟', 30, 'Schooler'],
      [3, 'प्रवालः', '🪸', 60, 'Rare'],
      [4, 'मुक्ता', '🦪', 85, 'Deep Cut'],
      [5, 'रत्नम्', '💎', 100, 'One in a Krillion'],
    ],
  );
  for (const t of TIERS) assert.equal(tierOf(t.id), t);
  assert.equal(MAX_TIER_POINTS, 100);
  assert.equal(MISS_EMOJI, '✖️');
  assert.equal(YOJANAS_PER_POINT, 100);
  assert.deepEqual(
    ZONES.map((z) => [z.sa, z.from]),
    [
      ['समुद्रः', 0],
      ['अतलम्', 10000],
      ['वितलम्', 20000],
      ['सुतलम्', 30000],
      ['तलातलम्', 40000],
      ['महातलम्', 50000],
      ['रसातलम्', 60000],
      ['पातालम्', 70000],
    ],
  );
  // each jewel sinks the diver exactly one world
  for (let jewels = 0; jewels <= 7; jewels++) assert.equal(zoneFor(jewels * MAX_TIER_POINTS * YOJANAS_PER_POINT), ZONES[jewels]);
  assert.equal(zoneFor(9900).sa, 'समुद्रः');
  assert.equal(zoneFor(10000).sa, 'अतलम्');
  assert.equal(zoneFor(34500).sa, 'सुतलम्');
  assert.equal(zoneFor(69900).sa, 'रसातलम्');
  assert.equal(zoneFor(-5).sa, 'समुद्रः');
  assert.equal(zoneFor(1e9).sa, 'पातालम्');
});

test('tiers: jewelCount, the starting point of the jewel cut, is 1.2 % of the bank, at least 1 and at most 30', () => {
  assert.deepEqual(
    [1, 8, 41, 120, 125, 208, 433, 2336, 2486, 2500, 4159, 100000].map(jewelCount),
    [1, 1, 1, 1, 2, 2, 5, 28, 30, 30, 30, 30],
  );
  for (let n = 1; n < 5000; n += 7) {
    const j = jewelCount(n);
    assert.ok(j >= 1 && j <= 30 && Number.isInteger(j));
    assert.ok(jewelCount(n + 7) >= j, 'monotone in the bank size');
  }
});

const MAX_JEWELS = 40;
/** The answers of a prompt that share the score of its least rare jewel, split into jewels and others. */
function boundaryClass(p: Prompt): { jewels: number; others: number; score: number } {
  const jewels = p.answers.filter((a) => a.tier === 5);
  const score = Math.min(...jewels.map((a) => a.rarity));
  return { jewels: jewels.filter((a) => a.rarity === score).length, others: p.answers.filter((a) => a.tier !== 5 && a.rarity === score).length, score };
}

test('tiers: every prompt has all six tiers non-empty, between 1 and 40 रत्नम्, and tierCounts that match the answers', () => {
  let moved = 0;
  for (const p of PROMPTS) {
    const n = p.answers.length;
    const counts = [0, 0, 0, 0, 0, 0];
    for (const a of p.answers) counts[a.tier] = (counts[a.tier] ?? 0) + 1;
    assert.deepEqual(p.tierCounts, counts, `${p.id}: tierCounts`);
    assert.equal(p.tierCounts.length, 6);
    assert.equal(
      p.tierCounts.reduce((s, c) => s + c, 0),
      n,
    );
    for (const t of TIERS) assert.ok((p.tierCounts[t.id] ?? 0) > 0, `${p.id}: no ${t.en} answer (${p.tierCounts.join(' ')})`);
    const jewels = p.tierCounts[5] ?? 0;
    assert.ok(jewels >= 1 && jewels <= MAX_JEWELS, `${p.id}: ${jewels} jewels`);
    if (jewels !== jewelCount(n)) {
      // the cut was moved: then it sits on the edge of a score class
      moved++;
      assert.equal(boundaryClass(p).others, 0, `${p.id}: ${jewels} jewels instead of ${jewelCount(n)}, and still inside a score class`);
    }
    assert.ok(jewels <= Math.max(jewelCount(n), 1) || boundaryClass(p).others === 0);
  }
  assert.ok(moved >= 10, `the cut was moved in only ${moved} prompts`);
  // the PRD's own example: all the duals of the level-4 stems are jewels together among the instrumental forms
  const tritiya = prompt('vibhakti:3');
  assert.equal(tritiya.tierCounts[5], 31);
  for (const a of tritiya.answers.filter((x) => x.tier === 5)) assert.ok(a.senses.every((s) => s.itemId.endsWith('.2')), `${a.sa} is a jewel of तृतीया but not a dual`);
});

/** The largest top score class that is taken whole as jewels: 15 % of the bank, at least 3, at most 40. */
const classLimit = (n: number): number => Math.min(MAX_JEWELS, Math.max(3, Math.floor(n * 0.15)));

test('tiers: a top score class is jewels together when it is small enough (≤ 15 % of the bank, ≤ 40, five others remain); otherwise the cut is narrowed to the next class', () => {
  let widened = 0;
  for (const p of PROMPTS) {
    const n = p.answers.length;
    const jewels = p.tierCounts[5] ?? 0;
    const c = boundaryClass(p);
    // more jewels than 1.2 % only as a whole class within the limit
    if (jewels > jewelCount(n)) {
      widened++;
      assert.equal(c.others, 0, `${p.id}: ${jewels} jewels, more than ${jewelCount(n)}, and still inside a score class`);
      assert.ok(jewels <= classLimit(n), `${p.id}: ${jewels} jewels in a bank of ${n} (limit ${classLimit(n)})`);
      assert.ok(n - jewels >= 5, `${p.id}: only ${n - jewels} answers are not jewels`);
    }
    if (c.others === 0) continue;
    // the cut runs through a class: only when that class could not be taken whole and there is no rarer class to narrow to
    const size = c.jewels + c.others;
    assert.ok(size > classLimit(n) || n - size < 5, `${p.id}: the class of ${size} (score ${c.score}) fits the limit of ${classLimit(n)} and leaves room, yet it is split`);
    assert.equal(c.jewels, jewels, `${p.id}: a rarer class exists (${jewels - c.jewels} jewels above the split class) — the cut should have been narrowed to it`);
    assert.equal(jewels, Math.min(jewelCount(n), n - 5), `${p.id}: a split class gives exactly the 1.2 % in pack order`);
  }
  assert.ok(widened >= 5, `only ${widened} prompts take a whole class`);
  // found in the acceptance review: a small bank must not turn half of itself into jewels
  assert.deepEqual(
    ['upa:pra', 'upa:anu', 'upa:ud', 'adi:j'].map((id) => [id, prompt(id).answers.length, prompt(id).tierCounts[5]]),
    [
      ['upa:pra', 22, 1],
      ['upa:anu', 8, 1],
      ['upa:ud', 11, 1],
      ['adi:j', 42, 1],
    ],
  );
  // compounds of one type no longer share a score (pack order is part of it), so every samāsa prompt has a clean cut
  for (const p of ofFamily('samasa')) {
    assert.equal(boundaryClass(p).others, 0, p.id);
    // pack order is part of the score (half a point a place), so equal scores are rare — a few pairs ten places apart
    // still meet (दुःखातीतः / पुस्तकालयः); they must at least land in the same tier
    const byScore = new Map<number, Answer[]>();
    for (const a of p.answers) if (a.rarity > -1000) byScore.set(a.rarity, [...(byScore.get(a.rarity) ?? []), a]);
    for (const [score, cls] of byScore) {
      assert.ok(cls.length <= 2, `${p.id}: ${cls.length} compounds share the score ${score}`);
      assert.equal(new Set(cls.map((a) => a.tier)).size, 1, `${p.id}: ${cls.map((a) => a.sa).join(' / ')} share a score but not a tier`);
    }
  }
  const shared = ofFamily('samasa').flatMap((p) => {
    const seen = new Map<number, string>();
    const pairs: string[] = [];
    for (const a of p.answers) {
      const other = seen.get(a.rarity);
      if (other !== undefined) pairs.push(`${other}/${a.sa}`);
      seen.set(a.rarity, a.sa);
    }
    return pairs;
  });
  assert.equal(shared.length, 0, `compounds that share a score: ${shared.join(', ')}`);
});

test('tiers: no prompt has a jewel cut that runs through a class of equal scores (round 3 had nine shape prompts, before compounds were scored by length and pack order)', () => {
  const split = PROMPTS.filter((p) => boundaryClass(p).others > 0);
  assert.deepEqual(split.map((p) => p.id).sort(), []);
  for (const p of split) {
    // the class is one kind of answer: compounds of the same pack level, ranked by nothing but pack order
    const c = boundaryClass(p);
    const cls = p.answers.filter((a) => a.rarity === c.score);
    assert.ok(cls.every((a) => a.senses.every((x) => x.itemId.startsWith('samasa:'))), `${p.id}: the split class is not all compounds`);
    assert.ok(cls.length > classLimit(p.answers.length), p.id);
  }
});

test('tiers: the shares of the five lower tiers are near 14 · 10 · 28 · 28 · 20 % (each cut within 8 % of the bank of its place)', () => {
  const cuts = [0.14, 0.24, 0.52, 0.8, 1];
  let checked = 0;
  const total = [0, 0, 0, 0, 0];
  let all = 0;
  for (const p of PROMPTS) {
    const rest = p.answers.length - (p.tierCounts[5] ?? 0);
    if (rest < 40) continue;
    checked++;
    const reach = Math.max(1, Math.round(rest * 0.08));
    let end = 0;
    cuts.forEach((f, t) => {
      end += p.tierCounts[t] ?? 0;
      total[t] = (total[t] ?? 0) + (p.tierCounts[t] ?? 0);
      assert.ok(Math.abs(end - rest * f) <= reach + 1, `${p.id}: tiers 0–${t} end at ${end} of ${rest}, expected about ${(rest * f).toFixed(1)} (± ${reach})`);
    });
    all += rest;
  }
  assert.ok(checked > 100);
  // over all banks together the shares are the documented ones
  [0.14, 0.1, 0.28, 0.28, 0.2].forEach((f, t) => assert.ok(Math.abs((total[t] ?? 0) / all - f) < 0.04, `tier ${t}: ${(((total[t] ?? 0) / all) * 100).toFixed(1)} % of all answers, documented ${f * 100} %`));
});

test('tiers: answers are listed from most to least familiar — by score, then pack order, then spelling, never by chance — and the tier never falls', () => {
  let ties = 0;
  for (const p of PROMPTS) {
    for (let i = 1; i < p.answers.length; i++) {
      const a = p.answers[i - 1] as Answer;
      const b = p.answers[i] as Answer;
      assert.ok(a.rarity <= b.rarity, `${p.id}: ${a.sa} (${a.rarity}) is listed before ${b.sa} (${b.rarity})`);
      assert.ok(a.tier <= b.tier, `${p.id}: ${a.sa} is tier ${a.tier} but the rarer ${b.sa} is tier ${b.tier}`);
      if (a.rarity !== b.rarity) continue;
      ties++;
      assert.ok(Number.isFinite(a.order) && Number.isFinite(b.order));
      assert.ok(a.order < b.order || (a.order === b.order && a.key < b.key), `${p.id}: the tie between ${a.sa} and ${b.sa} is not in pack order`);
    }
  }
  assert.ok(ties > 1000);
});

test('tiers: pinned sanity cases of the PRD', () => {
  // गजः is फेनः among animals
  assert.equal(answer(prompt('cat:animals'), 'गजः').tier, 0);
  // the laṭ prathama-puruṣa singular of every level-1 root is फेनः, in the lakāra prompt and in the root's own
  const lat = prompt('lakara:lat');
  const roots = DHATUS.filter((d) => d.level === 1);
  assert.ok(roots.length >= 20);
  for (const d of roots) {
    for (const pada of ['P', 'A'] as const) {
      const form = d.forms.lat?.[pada]?.[0]?.[0]?.[0];
      if (form === undefined) continue;
      assert.equal(answer(lat, form).tier, 0, `${form} in lakara:lat`);
      assert.equal(answer(prompt(`dhatu:${d.id}`), form).tier, 0, `${form} in dhatu:${d.id}`);
    }
  }
  // a dual is rarer than its singular: same paradigm, same case, display forms; homographs (रामौ is 1/2/8 dual)
  // are compared when every reading of the one is dual and every reading of the other singular
  let pairs = 0;
  for (const p of ofFamily('shabda')) {
    const pid = p.id.slice('shabda:'.length);
    const par = SHABDA_BY_ID.get(pid);
    assert.ok(par);
    const numbersOf = (a: Answer): Set<string> => new Set(a.senses.map((s) => s.itemId.split('.')[1] ?? ''));
    const display = (v: number, n: number): Answer | undefined => {
      const first = par.forms[v - 1]?.[n - 1]?.[0];
      const a = first === undefined ? undefined : p.answers.find((x) => x.key === spellingKey(first));
      return a && numbersOf(a).size === 1 ? a : undefined;
    };
    for (let v = 1; v <= 8; v++) {
      const sg = display(v, 1);
      const du = display(v, 2);
      const pl = display(v, 3);
      if (sg && du) {
        pairs++;
        assert.ok(du.rarity > sg.rarity && du.tier >= sg.tier, `${p.id}: dual ${du.sa} is not rarer than singular ${sg.sa}`);
      }
      if (pl && du) assert.ok(pl.rarity < du.rarity, `${p.id}: plural ${pl.sa} is not more familiar than dual ${du.sa}`);
    }
  }
  assert.ok(pairs > 500, `only ${pairs} singular/dual pairs compared`);
  const rama = prompt('shabda:rama-m');
  assert.ok(answer(rama, 'रामौ').rarity > answer(rama, 'रामः').rarity);
  assert.equal(answer(rama, 'रामः').tier, 0);
  // शतम् is not the jewel of the tens: the round numbers go by how well known they are, not by size
  const tens = prompt('num:tens');
  assert.ok(answer(tens, cardinal(100)).tier <= 1, 'शतम्');
  assert.ok(answer(tens, cardinal(10)).tier === 0 && answer(tens, cardinal(20)).tier <= 2, 'दश, विंशतिः');
  for (const n of [70, 80, 90]) assert.ok(answer(tens, cardinal(n)).tier >= 3, cardinal(n));
  assert.ok(answer(tens, cardinal(90)).tier === 5 || tens.answers.some((a) => a.tier === 5 && a.sa !== cardinal(100)));
  assert.equal(answer(prompt('cat:body'), 'शरीरम्').tier, 0);
  assert.equal(answer(rama, 'राम').tier, 0, 'the stem on the card is the vocative');
  // the homograph रामाभ्याम् (3/4/5 dual) is one answer described with all three readings
  assert.deepEqual(
    answer(rama, 'रामाभ्याम्').senses.map((s) => s.itemId),
    ['shabda:rama-m:3.2', 'shabda:rama-m:4.2', 'shabda:rama-m:5.2'],
  );
  assert.deepEqual(
    answer(prompt('vibhakti:4'), 'रामाभ्याम्').senses.map((s) => s.itemId),
    ['shabda:rama-m:4.2'],
  );
});

test('the word printed on the prompt\'s own chip is फेनः and the most familiar answer of its prompt (PRD → Content): copying the card earns the least', () => {
  const wrong: string[] = [];
  let chips = 0;
  for (const p of PROMPTS) {
    for (const h of p.head) {
      const i = p.answers.findIndex((x) => x.key === spellingKey(h));
      if (i < 0) continue;
      chips++;
      if (i !== 0 || p.answers[i]?.tier !== 0) wrong.push(`${p.id}: ${h} is answer #${i + 1}, tier ${p.answers[i]?.tier}`);
    }
  }
  assert.ok(chips >= 50, `only ${chips} chips are answers`);
  assert.deepEqual(wrong, []);
});

/** The editorial list of PRD → Rarity (`FAMILIAR` in content.ts), pinned: these words do not sit at their pack level. */
const NUDGED = new Set(['mrtyu', 'lobha', 'garva', 'nisa', 'yuga', 'isvara', 'rsi', 'muni', 'itihasa', 'adhunika', 'dharmasala', 'jagat', 'kriyapada', 'sarvanaman', 'avyaya', 'mala-n']);

test('tiers: the rarity score follows the orders documented in PRD → Rarity', () => {
  // words: the teaching level dominates everything else (the editorial list and the chip word apart)
  let levelSteps = 0;
  for (const p of ofFamily('cat')) {
    if (POS_TOPIC[p.id.slice(4)] !== undefined) continue;
    // vocab words only: a cross-listed table word (युवा, सुहृत् on People) is scored on the table scale, 60 a level
    const plain = p.answers.filter((a) => a.rarity > -1000 && a.senses.length === 1 && (a.senses[0] as Sense).itemId.startsWith('vocab:') && !NUDGED.has((a.senses[0] as Sense).itemId.slice('vocab:'.length)));
    for (const l of [1, 2, 3, 4] as const) {
      const lower = plain.filter((a) => a.level === l).map((a) => a.rarity);
      const higher = plain.filter((a) => a.level === l + 1).map((a) => a.rarity);
      if (lower.length === 0 || higher.length === 0) continue;
      levelSteps++;
      assert.ok(Math.max(...lower) < Math.min(...higher), `${p.id}: a level-${l} word is rarer than a level-${l + 1} word`);
    }
  }
  assert.ok(levelSteps > 40);
  for (const id of NUDGED) assert.ok(VOCAB_BY_ID.has(id), `the editorial list names ${id}, which is not a vocab id`);
  // noun forms: prathamā < dvitīyā < ṣaṣṭhī < saptamī < tṛtīyā < sambodhana < caturthī < pañcamī, within one number of one paradigm
  const caseOrder = [1, 2, 6, 7, 3, 8, 4, 5];
  let caseSteps = 0;
  for (const p of ofFamily('shabda')) {
    const pid = p.id.slice('shabda:'.length);
    const par = SHABDA_BY_ID.get(pid);
    assert.ok(par);
    const display = (v: number, n: number): Answer | undefined => {
      const first = par.forms[v - 1]?.[n - 1]?.[0];
      const a = first === undefined ? undefined : p.answers.find((x) => x.key === spellingKey(first));
      return a && a.senses.length === 1 && a.rarity > -1000 ? a : undefined;
    };
    for (const n of [1, 2, 3]) {
      const row = caseOrder.map((v) => display(v, n)).filter((a): a is Answer => a !== undefined);
      for (let i = 1; i < row.length; i++) {
        caseSteps++;
        assert.ok((row[i - 1] as Answer).rarity < (row[i] as Answer).rarity, `${p.id}: case order broken between ${(row[i - 1] as Answer).sa} and ${(row[i] as Answer).sa}`);
      }
    }
    // the second form of a vikalpa cell carries a small premium
    par.forms.forEach((rowForms, vi) =>
      rowForms.forEach((cell) => {
        const [first, second] = cell;
        if (first === undefined || second === undefined) return;
        const a = p.answers.find((x) => x.key === spellingKey(first));
        const b = p.answers.find((x) => x.key === spellingKey(second));
        if (a && b && a !== b && a.senses.length === 1 && b.senses.length === 1 && a.rarity > -1000) assert.ok(b.rarity > a.rarity && b.rarity - a.rarity <= 10, `${p.id}: vikalpa ${first} / ${second} in case ${vi + 1}`);
      }),
    );
  }
  assert.ok(caseSteps > 800, `only ${caseSteps} case steps compared`);
  // across paradigms: for the same case and number, a form of a lower-level paradigm is more familiar
  let levelPairs = 0;
  for (const v of [2, 3, 4, 5, 6, 7] as const) {
    const p = prompt(`vibhakti:${v}`);
    for (const n of [1, 2, 3]) {
      const byLevel = new Map<number, number[]>();
      for (const a of p.answers) {
        if (a.senses.length !== 1) continue;
        const m = ID_PATTERNS.shabda.exec((a.senses[0] as Sense).itemId);
        if (!m || Number(m[3]) !== n) continue;
        byLevel.set(a.level, [...(byLevel.get(a.level) ?? []), a.rarity]);
      }
      for (const [level, scores] of byLevel) {
        const next = byLevel.get(level + 1);
        if (next === undefined) continue;
        levelPairs++;
        assert.ok(Math.max(...scores) < Math.min(...next), `vibhakti:${v}, number ${n}: a level-${level} form is rarer than a level-${level + 1} form`);
      }
    }
  }
  assert.ok(levelPairs >= 40, `only ${levelPairs} level steps compared`);
  // …but number now outweighs one level: the dual of an easy paradigm is as rare as the plural of the next harder one
  const rama = prompt('vibhakti:3');
  assert.ok(answer(rama, 'रामाभ्याम्').rarity > answer(rama, 'रामैः').rarity + 20);
  // verb forms: laṭ < loṭ < laṅ < lṛṭ < vidhiliṅ; prathama < uttama < madhyama; singular < plural < dual; ātmanepada rarer
  const lakaraOrder: Lakara[] = ['lat', 'lot', 'lan', 'lrt', 'vidhilin'];
  let verbSteps = 0;
  for (const p of ofFamily('dhatu')) {
    const d = DHATU_BY_ID.get(p.id.slice('dhatu:'.length));
    assert.ok(d);
    const cell = (l: Lakara, pada: Pada, pu: number, n: number): Answer | undefined => {
      const first = d.forms[l]?.[pada]?.[pu - 1]?.[n - 1]?.[0];
      const a = first === undefined ? undefined : p.answers.find((x) => x.key === spellingKey(first));
      return a && a.senses.length === 1 ? a : undefined;
    };
    for (const pada of ['P', 'A'] as const) {
      const byLakara = lakaraOrder.map((l) => cell(l, pada, 1, 1)).filter((a): a is Answer => a !== undefined);
      for (let i = 1; i < byLakara.length; i++) {
        verbSteps++;
        assert.ok((byLakara[i - 1] as Answer).rarity < (byLakara[i] as Answer).rarity, `${p.id}: lakāra order at ${(byLakara[i] as Answer).sa}`);
      }
      const byPerson = [1, 3, 2].map((pu) => cell('lat', pada, pu, 1)).filter((a): a is Answer => a !== undefined);
      for (let i = 1; i < byPerson.length; i++) assert.ok((byPerson[i - 1] as Answer).rarity < (byPerson[i] as Answer).rarity, `${p.id}: person order at ${(byPerson[i] as Answer).sa}`);
      const byNumber = [1, 3, 2].map((n) => cell('lat', pada, 1, n)).filter((a): a is Answer => a !== undefined);
      for (let i = 1; i < byNumber.length; i++) assert.ok((byNumber[i - 1] as Answer).rarity < (byNumber[i] as Answer).rarity, `${p.id}: number order at ${(byNumber[i] as Answer).sa}`);
    }
    const p1 = cell('lat', 'P', 1, 1);
    const a1 = cell('lat', 'A', 1, 1);
    if (p1 && a1) assert.ok(p1.rarity < a1.rarity, `${p.id}: ātmanepada is rarer`);
  }
  assert.ok(verbSteps > 300);
  // kṛdantas: among forms of the same root level and length, one that no longer begins like its root is rarer
  let opaquePairs = 0;
  for (const k of ['ktva', 'tumun', 'kta'] as const) {
    const p = prompt(`krt:${k}`);
    const groups = new Map<string, { clear: number[]; opaque: number[] }>();
    for (const d of DHATUS) {
      const form = d.krdanta[k]?.[0];
      const a = form === undefined ? undefined : p.answers.find((x) => x.key === spellingKey(form));
      if (form === undefined || a === undefined || a.senses.length !== 1) continue;
      const g = `${d.level}|${splitAksharas(form).length}`;
      const entry = groups.get(g) ?? { clear: [], opaque: [] };
      (firstSound(form) === firstSound(d.dhatu) ? entry.clear : entry.opaque).push(a.rarity);
      groups.set(g, entry);
    }
    for (const [g, e] of groups) {
      if (e.clear.length === 0 || e.opaque.length === 0) continue;
      opaquePairs++;
      assert.ok(Math.min(...e.opaque) > Math.min(...e.clear), `krt:${k} ${g}: a form that hides its root is no rarer`);
    }
  }
  assert.ok(opaquePairs >= 3);
  // numbers: 1–10 by counting order, the masculine and feminine forms of 1–4 above the counting forms, variants rarest
  const one = prompt('num:1-10');
  for (let n = 2; n <= 10; n++) assert.ok(answer(one, cardinal(n - 1)).rarity < answer(one, cardinal(n)).rarity || n === 10, `counting order at ${n}`);
  const gendered = one.answers.filter((a) => a.senses.every((s) => s.itemId.startsWith('shabda:')));
  assert.equal(gendered.length, 7, 'एकः एका द्वौ त्रयः तिस्रः चत्वारः चतस्रः');
  for (const g of gendered) for (let n = 1; n <= 10; n++) assert.ok(g.rarity > answer(one, cardinal(n)).rarity, `${g.sa} is more familiar than ${cardinal(n)}`);
  for (const p of ofFamily('sankhya')) {
    const isVariant = (a: Answer): boolean => a.senses.every((s) => s.itemId.startsWith('sankhya:') && cardinal(Number(s.itemId.split(':')[1])) !== a.sa);
    const variants = p.answers.filter(isVariant);
    const plain = p.answers.filter((a) => !isVariant(a));
    assert.ok(plain.length >= 9, p.id);
    if (variants.length === 0) continue;
    assert.ok(Math.min(...variants.map((a) => a.rarity)) > Math.max(...plain.map((a) => a.rarity)), `${p.id}: a variant is more familiar than a plain number`);
    assert.ok(p.answers.filter((a) => a.tier === 5).every(isVariant), `${p.id}: the jewel is not a variant`);
  }
  assert.ok(answer(prompt('num:11-19'), cardinalVariants(19)[0] ?? '').tier === 5, 'एकोनविंशतिः is the jewel of 11–19');
});

test('tiers do not depend on level, seed or build order: a second process that builds the banks in reverse order gets the same tiers', () => {
  const digest = (ids: readonly string[]): string =>
    String(
      hashString(
        ids
          .slice()
          .sort()
          .map((id) => {
            const p = prompt(id);
            return `${id}@${p.minLevel}:${hashString(p.answers.map((a) => `${a.key}|${a.sa}|${a.tier}|${a.rarity}|${a.stems.join('+')}`).join(','))}`;
          })
          .join(';'),
      ),
    );
  const here = digest(INFOS.map((i) => i.id));
  // same expression, other process, other order: first the infos reversed, the big banks before the small ones
  const script = `
    import { promptInfos, getPrompt } from './src/games/shabda-sagara/content.ts';
    import { hashString } from './src/sdk/index.ts';
    const ids = promptInfos().map((i) => i.id).reverse();
    for (const id of ids) getPrompt(id);
    const line = ids.slice().sort().map((id) => { const p = getPrompt(id); return id + '@' + p.minLevel + ':' + hashString(p.answers.map((a) => a.key + '|' + a.sa + '|' + a.tier + '|' + a.rarity + '|' + a.stems.join('+')).join(',')); }).join(';');
    console.log(ids.length + ' ' + hashString(line));
  `;
  const out = execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', script], { cwd: REPO, encoding: 'utf8' }).trim();
  assert.equal(out, `${INFOS.length} ${here}`, 'the other process built different banks or tiers');
  // and nothing about a prompt takes a level or a seed: the API has no such parameter, and the object is shared
  assert.equal(getPrompt.length, 1);
  for (const p of PROMPTS.slice(0, 40)) assert.equal(getPrompt(p.id), p);
});

// ── The lexicon ("a known word, but not an answer here") ────────────────────────────────────

test('lexicon: knows every spelling any prompt accepts and everything else the packs print or contain', () => {
  const lex = lexicon();
  assert.equal(lexicon(), lex, 'built once');
  assert.ok(lex.size > 15000, `only ${lex.size} entries`);
  for (const p of PROMPTS) for (const a of p.answers) for (const s of [a.key, ...a.stems]) assert.ok(lex.has(s), `${p.id}: accepted spelling ${s} is not in the lexicon`);
  const must: [string, string][] = [];
  const add = (what: string, ...words: (string | undefined)[]): void => {
    for (const w of words) if (w !== undefined && w !== '') must.push([what, w]);
  };
  for (const v of VOCAB) if (!/\s/.test(v.sa)) add('vocab word', v.sa, v.pos === 'pronoun' ? undefined : v.stem);
  for (const p of SHABDA) {
    add('śabda stem', p.stem);
    // every cell, the dual of एक too: it is no answer anywhere, but it is a known form
    p.forms.forEach((row) => row.forEach((cell) => add('śabda form', ...cell)));
  }
  for (const d of DHATUS) {
    add('root', d.dhatu);
    for (const l of LAKARAS) for (const pada of ['P', 'A'] as const) add('verb form', ...(d.forms[l]?.[pada] ?? []).flat(2));
    for (const forms of Object.values(d.krdanta)) add('kṛdanta', ...(forms ?? []));
    for (const l of d.lyap ?? []) add('lyap', l.form);
  }
  for (const x of PREFIXED) add('prefixed verb', x.lat3s);
  for (const x of SAMASAS) {
    if (!/\s/.test(x.compound)) add('compound', x.compound);
    add('compound member', ...x.members);
    add('vigraha word', ...x.vigraha.split(/\s+/));
  }
  for (const c of VOCAB_CATEGORIES) add('topic name', ...c.sa.split(/\s+/));
  for (const sentence of SENTENCES) add('sentence word', ...sentence.words.map((w) => w.sa));
  for (const v of VERSES) for (const w of v.words ?? []) add('verse word', ...w.sa.split(/\s+/));
  const partOnly = new Set<string>();
  for (const x of SAMASAS) for (const w of [...x.members, ...x.vigraha.split(/\s+/)]) partOnly.add(spellingKey(w));
  for (const e of SANDHI_EXAMPLES) {
    // the two parts are words; a joined result is one too, the halves of a spaced result are sandhi forms
    for (const w of [e.first, e.second, ...(/\s/.test(e.result.trim()) ? [] : [e.result])]) {
      if (w.trim() === '' || /\s/.test(w.trim())) continue;
      add('sandhi example', w.trim());
      partOnly.add(spellingKey(w.trim()));
    }
  }
  for (let n = 1; n <= 100; n++) add('number', cardinal(n), ...cardinalVariants(n));
  for (let n = 1; n <= 20; n++) for (const g of ['m', 'f', 'n'] as const) add('ordinal', ordinal(n, g));
  add('game name', ...LOCAL_SANSKRIT.filter((w) => !Object.values(KRT).some((k) => k.sa === w)));
  assert.ok(must.length > 20000, `only ${must.length} pack spellings collected`);
  for (const [what, sa] of must) assert.ok(lex.has(spellingKey(sa)), `${sa} (${what}) is something the packs know, but the lexicon does not`);
  let bare = 0;
  for (const [k, gloss] of lex) {
    assert.equal(k, spellingKey(k), `lexicon key ${k} is not a spellingKey`);
    assert.equal(typeof gloss, 'string');
    // "known" is lexicon().has(key); a meaning is claimed only where a pack gives one
    if (gloss !== '') continue;
    bare++;
    assert.ok(partOnly.has(k), `${k} is known without a meaning, but it is not a compound member, a vigraha word or a sandhi-example part`);
  }
  assert.ok(bare > 50, `only ${bare} words are known without a meaning`);
  for (const v of VOCAB) if (!/\s/.test(v.sa)) assert.ok((lex.get(spellingKey(v.sa)) ?? '') !== '', `the vocab word ${v.sa} has no meaning in the lexicon`);
  assert.equal(lex.get('श्रित'), '', 'a compound member: known, no meaning claimed');
  assert.equal(lex.get('एकौ'), 'a dual of “one”, which is not in use');
  assert.equal(lex.get('मारुतः'), 'wind (in our verses)');
  // rejected beside accepted: something that is in no pack
  assert.equal(lex.has(spellingKey('गजगजगज')), false);
  // a spelling with several readings shows the most familiar one and how many more there are
  assert.equal(lex.get(spellingKey('कर')), 'hand', 'readings without a meaning are not counted');
  assert.equal(lex.get('जलम्'), 'water (and 1 other reading)');
  assert.ok([...lex.values()].some((g) => /\(and \d+ other readings\)$/.test(g)));
  // a sentence gloss ranks ahead of a grammatical parse of the same spelling
  assert.match(lex.get('गजाः') ?? '', /\(in our sentences\)/);
  assert.equal(lex.get('पठ्'), 'the root “to read, to study”');
  assert.equal(lex.get('प्रवालः'), 'coral (a tier of this game)');
  // a pronoun's "stem" is another word, so it does not inherit a pronoun's meaning
  const kim = VOCAB.find((v) => v.pos === 'pronoun' && v.stem !== undefined && v.stem !== v.sa);
  assert.ok(kim?.stem !== undefined);
  assert.notEqual(lex.get(spellingKey(kim.stem)), kim.en);
});

test('topicOf: the English title of the topic a vocabulary word is filed under, by citation form or noun stem', () => {
  assert.equal(topicOf('गजः'), 'Animals');
  assert.equal(topicOf('गज'), 'Animals', 'the bare stem');
  assert.equal(topicOf('गजं'), undefined, 'another form is not the word');
  assert.equal(topicOf('फलं'), 'Fruits', 'compared by spellingKey');
  assert.equal(topicOf('गजगजगज'), undefined);
  assert.equal(topicOf(''), undefined);
  assert.equal(topicOf('रामेण'), undefined, 'a paradigm form is not a vocabulary word');
  const titles = new Map(VOCAB_CATEGORIES.map((c) => [c.id, c.en]));
  let n = 0;
  for (const v of VOCAB) {
    if (/\s/.test(v.sa)) continue;
    n++;
    const got = topicOf(v.sa);
    // a spelling filed twice (पत्रम् "leaf" and "letter") reports the first
    const all = VOCAB.filter((x) => spellingKey(x.sa) === spellingKey(v.sa) || (x.stem !== undefined && x.pos !== 'pronoun' && spellingKey(x.stem) === spellingKey(v.sa))).map((x) => titles.get(x.category));
    assert.ok(got !== undefined && all.includes(got), `${v.sa}: ${got}`);
  }
  assert.ok(n > 1000);
  // a pronoun's stem is another word (किम् is not "who?"): it reports nothing of its own
  const pronoun = VOCAB.find((v) => v.pos === 'pronoun' && v.stem !== undefined && !VOCAB.some((x) => spellingKey(x.sa) === spellingKey(v.stem ?? '')));
  if (pronoun?.stem !== undefined) assert.equal(topicOf(pronoun.stem), undefined, pronoun.stem);
});

// ── Packs ───────────────────────────────────────────────────────────────────────────────────

test('themed packs: the families of PRD → Content, each family in exactly one themed pack', () => {
  assert.deepEqual(PACK_FAMILIES.all, FAMILIES);
  assert.deepEqual(PACK_FAMILIES.words, ['cat', 'adi', 'linga', 'aksharas', 'sankhya']);
  assert.deepEqual(PACK_FAMILIES.nouns, ['vibhakti', 'shabda']);
  assert.deepEqual(PACK_FAMILIES.verbs, ['lakara', 'dhatu', 'krt', 'upasarga']);
  const themed = [...PACK_FAMILIES.words, ...PACK_FAMILIES.nouns, ...PACK_FAMILIES.verbs];
  assert.equal(new Set(themed).size, themed.length);
  assert.deepEqual(
    sorted(FAMILIES.filter((f) => !themed.includes(f))),
    ['samasa'],
    'compounds are only in the mixed pack',
  );
  assert.deepEqual(PACK_MIN_LEVEL, { all: 1, words: 1, nouns: 2, verbs: 2 });
  assert.deepEqual(FAMILIES.length, new Set(FAMILIES).size);
  assert.deepEqual(manifest.levels, [1, 2, 3, 4, 5]);
});

// ── Game-local Sanskrit ─────────────────────────────────────────────────────────────────────

const DEVA_RUN = /[ऀ-ॿ]+/g;
/** A run that holds at least one letter (a vowel or a consonant), as opposed to a lone sign or daṇḍa. */
const HAS_LETTER = /[ऄ-हक़-ॡॲ-ॿ]/;

/**
 * Source text with its comments blanked out (line structure kept). A `//` or a block-comment opener counts as a
 * comment only outside string literals; quotes inside a regex literal are handled by treating a
 * line's code part as "what stands before a `//` that is preceded by an even number of quotes".
 */
function stripComments(source: string): string {
  let inBlock = false;
  return source
    .split('\n')
    .map((line) => {
      let out = '';
      let i = 0;
      while (i < line.length) {
        if (inBlock) {
          const end = line.indexOf('*/', i);
          if (end < 0) return out;
          inBlock = false;
          i = end + 2;
          continue;
        }
        const two = line.slice(i, i + 2);
        const before = line.slice(0, i);
        const balanced = ["'", '"', '`'].every((q) => (before.split(q).length - 1) % 2 === 0);
        if (two === '/*' && balanced) {
          inBlock = true;
          i += 2;
          continue;
        }
        if (two === '//' && balanced) return out;
        out += line.charAt(i);
        i++;
      }
      return out;
    })
    .join('\n');
}

/** Every Devanagari run in the code (not the comments) of a source text. */
function devaLiterals(source: string): string[] {
  return stripComments(source).match(DEVA_RUN) ?? [];
}

/** The game's own source files: everything a player's browser runs, no tests and no browser spec. */
function sourceFiles(): string[] {
  return readdirSync(HERE)
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && !/\.spec\.tsx?$/.test(f))
    .sort();
}

const PRD = readFileSync(join(HERE, 'PRD.md'), 'utf8');

/** First-column strings of a markdown table that follows a heading. */
function tableStrings(markdown: string, heading: RegExp, column: number): string[] {
  const start = markdown.search(heading);
  assert.ok(start >= 0, `heading ${heading} not found`);
  const out: string[] = [];
  let inTable = false;
  for (const line of markdown.slice(start).split('\n').slice(1)) {
    if (line.startsWith('|')) {
      inTable = true;
      const cell = line.split('|')[column + 1] ?? '';
      out.push(...(cell.match(DEVA_RUN) ?? []));
    } else if (inTable) break;
    else if (/^#{1,6} /.test(line)) break;
  }
  return out;
}

test('the source scanner sees code and ignores comments (self-test)', () => {
  assert.deepEqual(devaLiterals("const a = 'गजः'; // फलम् is a comment"), ['गजः']);
  assert.deepEqual(devaLiterals("/* रामः */ const b = \"वनम्\"; /* x */ const c = `नदी`;"), ['वनम्', 'नदी']);
  assert.deepEqual(devaLiterals("/**\n * अश्वः in a doc block\n */\nexport const x = 1;"), []);
  assert.deepEqual(devaLiterals("const url = 'https://example.org/'; const d = 'गृहम्';"), ['गृहम्'], 'a // inside a string is not a comment');
  assert.deepEqual(devaLiterals("s.replace(/[।॥'\"]/g, '');"), ['।॥'], 'a regex literal is code');
  // quotes inside a regex literal unbalance the line: what follows is then kept as code (the scanner errs towards reporting)
  assert.deepEqual(devaLiterals("s.replace(/[।॥']/g, ''); // दण्डः"), ['।॥', 'दण्डः']);
  assert.deepEqual(devaLiterals('return <p>जलम्</p>;'), ['जलम्'], 'JSX text counts too');
  assert.deepEqual(devaLiterals('const plain = 1; // nothing here'), []);
});

test('game-local Sanskrit: LOCAL_SANSKRIT is exactly the PRD table, pinned, and each string is valid NFC Devanagari', () => {
  const pinned = ['शब्दसागरः', 'फेनः', 'शुक्तिः', 'मत्स्यः', 'प्रवालः', 'मुक्ता', 'रत्नम्', 'समुद्रः', 'अतलम्', 'वितलम्', 'सुतलम्', 'तलातलम्', 'महातलम्', 'रसातलम्', 'पातालम्', 'क्त्वा', 'तुमुन्', 'क्त'];
  assert.deepEqual([...LOCAL_SANSKRIT], pinned, 'a change here needs PRD.md, REVIEW.md and a human reviewer');
  assert.equal(new Set(LOCAL_SANSKRIT).size, LOCAL_SANSKRIT.length, 'no string twice');
  for (const s of LOCAL_SANSKRIT) {
    assert.equal(s, s.normalize('NFC'), `${s} is not NFC`);
    assert.equal(validateDeva(s).ok, true, `${s}: ${validateDeva(s).errors.join('; ')}`);
    assert.match(s, /^[ऀ-ॿ]+$/, `${s} holds something that is not Devanagari`);
  }
  const fromPrd = tableStrings(PRD, /^### Game-local Sanskrit/m, 0);
  assert.equal(fromPrd.length, 18, `the PRD table lists ${fromPrd.length} strings`);
  assert.deepEqual(sorted(fromPrd), sorted(LOCAL_SANSKRIT), 'PRD.md → Game-local Sanskrit and content.ts disagree');
  // the list is assembled from the constants the game actually shows
  assert.equal(TITLE_SA, 'शब्दसागरः');
  assert.deepEqual([...LOCAL_SANSKRIT], [TITLE_SA, ...TIERS.map((t) => t.sa), ...ZONES.map((z) => z.sa), KRT.ktva.sa, KRT.tumun.sa, KRT.kta.sa]);
  // the three words the PRD says are also in the vocab pack really are
  for (const [id, sa] of [
    ['matsya', 'मत्स्यः'],
    ['ratna', 'रत्नम्'],
    ['samudra', 'समुद्रः'],
  ] as const) {
    assert.equal(VOCAB_BY_ID.get(id)?.sa, sa);
  }
});

test('game-local Sanskrit: REVIEW.md lists the same strings for the human reviewer', () => {
  const path = join(HERE, 'REVIEW.md');
  assert.ok(existsSync(path), 'PRD.md and content.ts point the reviewer to REVIEW.md, which does not exist');
  const listed = tableStrings(readFileSync(path, 'utf8'), /^## 1\. Game-local Sanskrit/m, 1);
  assert.deepEqual(sorted(listed), sorted(LOCAL_SANSKRIT));
});

test('game-local Sanskrit: no other Devanagari word is typed into the game source (content.ts, match.ts, logic.ts, manifest.ts, Game.tsx, input.ts …)', () => {
  const files = sourceFiles();
  for (const f of ['content.ts', 'match.ts', 'logic.ts', 'manifest.ts', 'Game.tsx']) assert.ok(files.includes(f), `${f} was not scanned`);
  const local = new Set(LOCAL_SANSKRIT);
  const found: Record<string, string[]> = {};
  for (const f of files) found[f] = devaLiterals(readFileSync(join(HERE, f), 'utf8')).filter((s) => HAS_LETTER.test(s));
  // content.ts: each local string is typed exactly once, and nothing else is
  assert.deepEqual(sorted(found['content.ts'] ?? []), sorted(LOCAL_SANSKRIT), 'content.ts holds a Devanagari literal that is not in LOCAL_SANSKRIT (or types one twice)');
  // manifest.ts: only the title, and it is the reviewed one
  assert.deepEqual(found['manifest.ts'], [TITLE_SA]);
  assert.equal(manifest.title.sa, TITLE_SA);
  for (const f of files) {
    if (f === 'content.ts' || f === 'manifest.ts') continue;
    assert.deepEqual(found[f], [], `${f} types Devanagari by hand: ${(found[f] ?? []).join(' ')} — it must come from a pack, @sanskrit or LOCAL_SANSKRIT`);
  }
  assert.ok(local.size > 0);
});

test('game-local Sanskrit: no lone Devanagari sign is typed either (match.ts and input.ts spell theirs as \\u escapes)', () => {
  const signs: Record<string, string[]> = {};
  for (const f of sourceFiles()) {
    const found = devaLiterals(readFileSync(join(HERE, f), 'utf8')).filter((x) => !HAS_LETTER.test(x));
    if (found.length > 0) signs[f] = found;
  }
  assert.deepEqual(signs, {});
});

// ── Found in the first round and fixed: kept as regression tests ─────────────────────────────

test('first-sound prompts accept every single-word vocabulary entry with that sound — pronoun forms and one-word phrases included', () => {
  let tried = 0;
  for (const p of ofFamily('adi')) {
    for (const v of VOCAB) {
      if (/[\s-]/.test(v.sa) || firstSound(v.sa) !== p.head[0]) continue;
      tried++;
      assert.equal(check(p, v.sa, 1).kind, 'accepted', `${p.id}: ${v.sa} (${v.pos}) begins with ${p.head[0]}`);
    }
  }
  assert.ok(tried > 900);
  accepted(check(prompt('adi:s'), 'सः', 1));
  assert.equal(check(prompt('adi:s'), 'गजः', 1).kind, 'refused', 'गजः does not begin with स');
});

test('"a number from 1 to 10 in words" accepts 1–4 in every gender (एकः, द्वौ, त्रयः, चत्वारः …), the counting forms, and nothing larger', () => {
  const p = prompt('num:1-10');
  for (const sa of ['एकः', 'एका', 'एकम्', 'द्वौ', 'द्वे', 'त्रयः', 'तिस्रः', 'त्रीणि', 'चत्वारः', 'चतस्रः', 'चत्वारि']) {
    assert.ok(SHABDA.some((x) => x.kind === 'numeral' && (x.forms[0] ?? []).some((cell) => cell.includes(sa))), `${sa} is not a nominative of a numeral paradigm`);
    accepted(check(p, sa, 1));
  }
  for (let n = 1; n <= 10; n++) accepted(check(p, cardinal(n), 1));
  assert.equal(check(p, cardinal(11), 1).kind, 'refused');
  // the plural of एक means "some": it is not a number from 1 to 10
  assert.equal(check(p, 'एके', 1).kind, 'refused');
  assert.ok(p.note?.includes(cardinal(1)) && p.note.includes(cardinal(2)));
});
