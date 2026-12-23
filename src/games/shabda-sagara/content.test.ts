/**
 * Śabdasāgaraḥ v2 — content tests (PRD.md → Acceptance tests 4–15, and the coordinator's round-4 list):
 * the kośa pack as data (integrity, MECE kinds, Sanskrit sanity), what content.ts builds from it (banks,
 * tiers, lexicon, labels, the swipe dictionary), the grammar pack kept from version 1, and the
 * game-local Sanskrit.
 *
 * The kośa files are data that changes: nothing here names a kośa prompt id, a count or a member word,
 * except the one table `PINNED` just below. Everything else walks whatever the catalogue holds.
 *
 * Tests marked `todo: 'BUG …'` fail on purpose: each pins a defect of the code or of the pack that is
 * written up in notes/test-findings.md. "BUG (data)" = fix in the kośa build; "BUG (code)" = fix in the game.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { DHATUS, LAKARAS, PREFIXED } from '@content/dhatu';
import { SAMASAS, SAMASA_TYPES } from '@content/samasa';
import { SENTENCES } from '@content/sentences';
import { SANDHI_EXAMPLES } from '@content/sandhi';
import { SHABDA } from '@content/shabda';
import { VERSES } from '@content/subhashita';
import type { Lakara, Pada } from '@content/types';
import { VOCAB } from '@content/vocab';
import { cardinal, cardinalVariants, devaToSlp1, normalizeDeva, spellingKey, splitAksharas, validateDeva } from '@sanskrit';
import { type Level, type Skill, hashString } from '@sdk';
import { applyKey } from '@ui';
import {
  type Answer,
  FAMILIES,
  type Family,
  GRAMMAR_FAMILIES,
  KOSHA_FAMILIES,
  KRT,
  LOCAL_SANSKRIT,
  MAX_TIER_POINTS,
  MIN_BANK,
  MIN_ENDING_BANK,
  MIN_REACHABLE,
  MISS_EMOJI,
  PACKS,
  PACK_FAMILIES,
  PACK_MIN_LEVEL,
  type Prompt,
  type Sense,
  TIERS,
  TITLE_SA,
  FLOOR_DEPTH,
  YOJANAS_PER_POINT,
  ZONES,
  bankOverlap,
  filedUnder,
  HYMN_LOCI,
  DEITY_CARDS,
  filterMiss,
  getPrompt,
  grammarInfos,
  headProblems,
  isGrammar,
  isKoshaId,
  jewelCount,
  koshaInfos,
  infoSteps,
  koshaTierSizes,
  lexicon,
  locusOf,
  promptInfos,
  promptLabel,
  promptSteps,
  swipeWords,
  tierOf,
  zoneFor,
} from './content';
import { BEST_KEY, UNIT_KEY, WORDS, WORKS, convertBests } from './light';
import { keySequence } from './glide';
import { KOSHA_KINDS, type KoshaKind, type KoshaPrompt, MAX_RARITY, type MemberRow, TAIL_RARITY, type WordRow, installKosha, kosha, loadKosha } from './kosha';
import { check } from './match';
import { manifest } from './manifest';

await loadKosha();

// ════════════════════════════════════════════════════════════════════════════════════════════
// PINNED DATA SANITY — the only values in this file that come from the kośa files. Wide on purpose.
// Refresh this table (and nothing else) when a new pack lands.
// ════════════════════════════════════════════════════════════════════════════════════════════
const PINNED = {
  /** prompts in catalog.json: at least, at most (07:19 build: 166; round 5, 17:44 build: 268 — 102 meaning cards added; round 8: 284) */
  prompts: [230, 320],
  /** at least this many prompts of each kind (07:19: syn 84, kind 42, lore 16, shape 18, verb 6 — syn:eye + syn:ear → syn:eye-or-ear, syn:army back; the Verbs pack needs five: D3, logic.MIN_PACK; round 5: syn 132, kind 67, lore 45, shape 18, verb 6; round 8: syn 149, kind 66, lore 45, shape 18, verb 6) */
  kindFloor: { syn: 115, kind: 58, lore: 38, shape: 14, verb: 5 } as Record<KoshaKind, number>,
  /** kosha/README.md → Rarity: 300–799 tail in the word's primary sense, 800–999 a secondary sense (D1 counts only primary senses) */
  secondarySense: 800,
  /** word rows in pack.json: at least, at most (07:19: 20,971; round 5: 22,096; round 8: 22,037; round 13, the dictionary standard on the spelling cards: 31,499; round 14, the sahasranāmas: 33,047) */
  words: [15000, 36000],
  /** memberships (member rows of all prompts): at least, at most (07:19: 36,234; round 5: 40,461; round 8: 39,632; round 13: 51,131; round 14: 53,797) */
  memberships: [33000, 58000],
  /** v2-spec §2: "bank ≥ 20 answers"; D3 lowers the floor of verb cards to 15 (verb:eating); round 8 (v4): a card of one person's names 12, an Amarakośa synonym card 15 (kosha/build/ids.lock.json "floors", checked card by card in gates.mts and validate.py; smallest now syn:draupadi, 13) */
  smallestBank: 12,
  smallestVerbBank: 15,
  /** at least this share of the prompts is marked for the daily */
  dailyShare: 0.9,
  /**
   * bytes on disk of the files every first visit downloads. Since v2.6 the game loads pack.json and catalog.json stored by column
   * (kosha/build/05c_columns.py; round 13: 1.11 MB and 0.69 MB, against 1.95 MB and 1.22 MB as rows; round 14, the three
   * sahasranāmas and ten cards: 1.17 MB and 0.73 MB). Budgets: the size of the latest round + 5 %.
   */
  maxBytes: { 'pack.columns.json': 1_230_000, 'catalog.columns.json': 762_000, 'filters.json': 108_000 } as Record<string, number>,
  /** gzipped bytes, what a phone downloads (v2.6: 215 KB, 224 KB and 21 KB; v2.7: 227 KB, 235 KB and 23 KB; v2.5 as rows: 240 + 234 KB) */
  maxGzip: { 'pack.columns.json': 239_000, 'catalog.columns.json': 247_000, 'filters.json': 24_000 } as Record<string, number>,
  /** the three together, gzipped as this test does (v2.6: 462 KB; v2.7: 484 KB; v2.5: 495 KB): the kośa's share of a first visit. A fixed budget: only a performance review raises it (review r14 P2-2) */
  maxGzipTotal: 509_000,
} as const;

/** The grammar pack is built from the platform packs, which do not move with the kośa build: exact counts. */
const GRAMMAR_PINNED = {
  total: 310,
  byLevel: [3, 33, 222, 274, 310],
  byFamily: { linga: 7, vibhakti: 8, shabda: 157, lakara: 7, dhatu: 110, krt: 3, upasarga: 10, samasa: 8 } as Record<string, number>,
};

const HERE = fileURLToPath(new URL('.', import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const { pack: PACK, catalog: CATALOG } = kosha();
const word = (i: number): WordRow => {
  const w = PACK.words[i];
  assert.ok(w, `no word row ${i}`);
  return w;
};
const nom = (m: MemberRow): string => word(m[0])[0];
const sorted = (s: Iterable<string>): string[] => [...s].sort();
const keysOf = (forms: Iterable<string>): Set<string> => new Set([...forms].map((f) => spellingKey(f)));
/** Fails with the number of offenders and the first of them (a data list is read by a person). */
function none(offenders: readonly string[], what: string): void {
  assert.equal(offenders.length, 0, `${what}: ${offenders.length} — ${offenders.slice(0, 14).join(' | ')}${offenders.length > 14 ? ' …' : ''}`);
}

/** Every open prompt, built once and held here (content.ts itself keeps only the last 28). */
const KPROMPTS: readonly Prompt[] = CATALOG.map((e) => {
  const p = getPrompt(e.id);
  assert.ok(p, `the catalogue lists ${e.id} but getPrompt() cannot build it`);
  return p;
});
const KBY_ID = new Map(KPROMPTS.map((p) => [p.id, p]));
const built = (e: KoshaPrompt): Prompt => KBY_ID.get(e.id) as Prompt;
const ofKind = (k: KoshaKind): KoshaPrompt[] => CATALOG.filter((e) => e.kind === k);
const SLP_VOWELS = 'aAiIuUfFxXeEoO';

// ── Pinned data sanity ──────────────────────────────────────────────────────────────────────

test('pinned data sanity: the size of the catalogue and of the pack are in the expected range (PINNED, top of this file)', () => {
  assert.ok(CATALOG.length >= PINNED.prompts[0] && CATALOG.length <= PINNED.prompts[1], `${CATALOG.length} prompts`);
  for (const k of KOSHA_KINDS) assert.ok(ofKind(k).length >= PINNED.kindFloor[k], `only ${ofKind(k).length} ${k} prompts`);
  assert.ok(PACK.words.length >= PINNED.words[0] && PACK.words.length <= PINNED.words[1], `${PACK.words.length} word rows`);
  const memberships = CATALOG.reduce((n, e) => n + e.members.length, 0);
  assert.ok(memberships >= PINNED.memberships[0] && memberships <= PINNED.memberships[1], `${memberships} memberships`);
  none(CATALOG.filter((e) => e.members.length < (e.kind === 'verb' ? PINNED.smallestVerbBank : PINNED.smallestBank)).map((e) => `${e.id} (${e.members.length})`), `banks under ${PINNED.smallestBank} (verb cards ${PINNED.smallestVerbBank})`);
  const daily = CATALOG.filter((e) => e.daily).length;
  assert.ok(daily >= CATALOG.length * PINNED.dailyShare, `only ${daily} of ${CATALOG.length} prompts are marked for the daily`);
  let total = 0;
  for (const [file, max] of Object.entries(PINNED.maxBytes)) {
    const size = statSync(join(HERE, 'kosha', file)).size;
    assert.ok(size <= max, `${file} is ${size} bytes (budget ${max})`);
    const gz = gzipSync(readFileSync(join(HERE, 'kosha', file))).length;
    assert.ok(gz <= (PINNED.maxGzip[file] ?? 0), `${file} is ${gz} bytes gzipped (budget ${PINNED.maxGzip[file]})`);
    total += gz;
  }
  assert.ok(total <= PINNED.maxGzipTotal, `the kośa files are ${total} bytes gzipped together (budget ${PINNED.maxGzipTotal})`);
});

// ── Pack integrity: the word rows ───────────────────────────────────────────────────────────

test('pack rows: [nominative, stem, gender, frequency] — one row per (nominative, stem, gender), a known gender code, a whole non-negative frequency', () => {
  const genders = new Set(['m', 'f', 'n', 'mf', 'mn', 'fn', 'mfn', 'x']);
  const seen = new Set<string>();
  const bad: string[] = [];
  PACK.words.forEach((w, i) => {
    if (w.length !== 4) bad.push(`${i}: ${w.length} columns`);
    if (!genders.has(w[2])) bad.push(`${i}: gender ${w[2]}`);
    if (!Number.isInteger(w[3]) || w[3] < 0) bad.push(`${i}: frequency ${w[3]}`);
    const row = `${w[0]}|${w[1]}|${w[2]}`;
    if (seen.has(row)) bad.push(`${i}: ${row} twice`);
    seen.add(row);
  });
  none(bad, 'word rows');
  assert.equal(PACK.version, 1);
  assert.match(PACK.built, /^\d{4}-\d\d-\d\d$/);
  // every row is used: a word no prompt lists would be "known elsewhere" with nowhere to go
  const used = new Uint8Array(PACK.words.length);
  for (const e of CATALOG) for (const m of e.members) used[m[0]] = 1;
  none(PACK.words.filter((_w, i) => used[i] === 0).map((w) => w[0]), 'word rows no prompt uses');
});

test('Sanskrit accuracy: every nominative and stem is one typed word in valid NFC Devanagari (validateDeva)', () => {
  const bad: string[] = [];
  for (const w of PACK.words) {
    for (const s of [w[0], w[1]]) {
      if (s !== s.normalize('NFC')) bad.push(`${s}: not NFC`);
      else if (!validateDeva(s).ok) bad.push(`${s}: ${validateDeva(s).errors.join('; ')}`);
      else if (!/^[ऀ-ॿ]+$/.test(s) || /[।॥०-९ॐ]/.test(s)) bad.push(`${s}: not a single word`);
    }
  }
  none(bad, 'spellings');
  assert.equal(validateDeva('गजःx').ok, false, 'the validator does refuse something');
});

test('Sanskrit accuracy: no nominative is a bare consonant stem that ends in a conjunct (भवन्त्, महत्त्)', () => {
  none(
    PACK.words.filter((w) => /[^aAiIuUfFxXeEoOMH][^aAiIuUfFxXeEoOMH]$/.test(devaToSlp1(w[0]))).map((w) => w[0]),
    'nominatives that end in a conjunct',
  );
});

/** Sounds a finished Sanskrit word can end in: a vowel, visarga, anusvāra, or one of क् ट् त् प् ङ् ण् न् म् ल्. */
const WORD_FINALS = `${SLP_VOWELS}kwtpNRnmlHM`;

test('Sanskrit accuracy: every nominative ends in a sound a word can end in', () => {
  none(
    PACK.words.filter((w) => w[2] !== 'x' && !WORD_FINALS.includes(devaToSlp1(w[0]).slice(-1))).map((w) => `${w[0]} (${w[2]}., stem ${w[1]})`),
    'nominatives that end in a stem-final consonant',
  );
});

/**
 * Words whose citation form is a nominative plural (आपः, दाराः, वर्षाः), as the curated data documents them: a must-accept
 * entry whose evidence says "plural only", or a closed-list item whose note says it is a plural. Nothing is listed by hand here.
 */
const PLURAL_ONLY: ReadonlySet<string> = (() => {
  const out = new Set<string>();
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x !== null && typeof x === 'object') {
      const o = x as Record<string, unknown>;
      const said = `${String(o['evidence'] ?? '')} ${String(o['note'] ?? '')}`;
      if (typeof o['sa'] === 'string' && /\bplural\b/i.test(said)) out.add(spellingKey(o['sa']));
      Object.values(o).forEach(walk);
    }
  };
  for (const f of ['must-accept.json', 'closed-lists.json']) {
    const path = join(HERE, 'kosha', 'build', 'curated', f);
    if (existsSync(path)) walk(JSON.parse(readFileSync(path, 'utf8')) as unknown);
  }
  return out;
})();

test('Sanskrit accuracy: the nominative of a regular stem follows from its stem and gender (-अ m. → -अः, -अ n. → -अम्, -आ / -ई f. → the stem itself; a plural-only word the curated data documents → its nominative plural)', () => {
  const bad: string[] = [];
  for (const w of PACK.words) {
    const [n, s, g] = [devaToSlp1(w[0]), devaToSlp1(w[1]), w[2]];
    const end = s.slice(-1);
    let want = end === 'a' && g === 'm' ? [`${s}H`] : end === 'a' && g === 'n' ? [`${s}m`] : (end === 'A' || end === 'I') && g === 'f' ? [s, `${s}H`] : null;
    // दाराः ← दार m. (MW, AK 2.6.6, "plural only"): -अ m. → -आः; -आ f. → -आः
    if (want !== null && PLURAL_ONLY.has(spellingKey(w[0]))) want = end === 'a' && g === 'm' ? [`${s.slice(0, -1)}AH`] : end === 'A' && g === 'f' ? [`${s}H`] : want;
    if (want !== null && !want.includes(n)) bad.push(`${w[0]} ← ${w[1]} (${g}.)`);
  }
  none(bad, 'nominatives that do not follow from their stem');
});

test('Sanskrit accuracy: one spelling convention — no doubled consonant after र् (कर्ण्ण for कर्ण)', () => {
  // a doubling the platform itself spells is etymological, not the old orthography: कार्त्तिकः (kṛttikā → kārttika, MW; vocab:karttika)
  const doubled = /r([kKgGcCjJwWqQRtTdDnpPbBmyvl])\1/;
  none(
    PACK.words.flatMap((w) => [w[0], ...(w[2] === 'x' ? [] : [w[1]])].filter((s) => doubled.test(devaToSlp1(s)) && !PLATFORM_WORDS.has(spellingKey(s)))),
    'spellings with a doubled consonant after र्',
  );
});

test('verb rows (gender x): an indeclinable or a finished verb form — its "stem" is the form itself', () => {
  none(PACK.words.filter((w) => w[2] === 'x' && w[0] !== w[1]).map((w) => `${w[0]} / ${w[1]}`), 'x rows whose stem differs');
  assert.ok(PACK.words.some((w) => w[2] === 'x'), 'no x row at all');
});

test('every word can be typed on the on-screen keyboard: its key sequence, typed through applyKey, gives the word back', () => {
  const bad: string[] = [];
  for (const w of PACK.words) {
    for (const s of new Set([w[0], w[1]])) {
      const keys = keySequence(s);
      if (keys === null || keys.length === 0) bad.push(`${s}: no key sequence`);
      else if (keys.reduce((t, k) => applyKey(t, k), '') !== normalizeDeva(s)) bad.push(s);
    }
  }
  none(bad, 'words the keyboard cannot type');
});

// ── Pack integrity: refs and glosses ────────────────────────────────────────────────────────

test('no dictionary text is shipped: no gloss carries a dictionary\'s abbreviations ("N. of", "cf.", "L.", "MBh." …), and none is empty or repeated', () => {
  const marks = /\bN\. of\b|\bcf\.|\bL\.(?=\s|$)|\bMBh\b|\bRV\b|\bq\.v\.|&c\b|\bib\.|\bid\.|\bW\.(?=\s|$)|\bLex\b|\bBhP\b|\bR\.(?=\s|$)|\bHariv\b|\bŚBr\b|\bmfn\b|\[|\]/;
  none(PACK.glosses.filter((g) => marks.test(g)), 'glosses that read like a dictionary entry');
  none(PACK.glosses.filter((g) => g.trim() === '' || g !== g.trim()), 'empty or padded glosses');
  assert.equal(new Set(PACK.glosses).size, PACK.glosses.length, 'a gloss is listed twice');
  assert.equal(new Set(PACK.refs).size, PACK.refs.length, 'a ref is listed twice');
  none(PACK.refs.filter((r) => r.trim() === '' || r !== r.trim()), 'empty or padded refs');
  // accepted beside rejected
  assert.ok(marks.test('N. of a tree L.') && !marks.test('a name of Viṣṇu'));
});

test('no dictionary text is shipped: no gloss is longer than six words', () => {
  none(PACK.glosses.filter((g) => g.trim().split(/\s+/).length > 6), 'glosses of more than six words');
});

test('source refs shown to players name a source, never an internal list or file', () => {
  const used = new Set<number>();
  for (const e of CATALOG) for (const m of e.members) used.add(m[2]);
  const internal = /^list:|^[a-z]+(-[a-z]+)+$|\.(json|py|ts|mts)\b|_/;
  none([...used].map((i) => PACK.refs[i] as string).filter((r) => internal.test(r)), 'internal refs');
  assert.ok(internal.test('list:sage') && internal.test('ramayana-yatra') && !internal.test('AK 1.10.3') && !internal.test('pack:vocab') && !internal.test('DCS Rāmāyaṇa'));
});

// ── Pack integrity: the catalogue ───────────────────────────────────────────────────────────

test('catalogue rows: ids are <kind>:<slug> and unique, indices are in range, rarity is a whole number 0–999, members run from most to least familiar, no word twice', () => {
  const ids = new Set<string>();
  const bad: string[] = [];
  for (const e of CATALOG) {
    if (!/^(syn|kind|lore|shape|verb):[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) bad.push(`${e.id}: not <kind>:<slug>`);
    if (e.id.split(':')[0] !== e.kind) bad.push(`${e.id}: kind ${e.kind}`);
    if (ids.has(e.id)) bad.push(`${e.id}: twice`);
    ids.add(e.id);
    if (!Number.isInteger(e.gloss) || e.gloss < 0 || e.gloss >= PACK.glosses.length) bad.push(`${e.id}: gloss ${e.gloss}`);
    const words = new Set<number>();
    const spellings = new Set<string>();
    let prev = -1;
    e.members.forEach((m, i) => {
      const [w, rarity, ref, gloss, headId] = m;
      if (m.length !== 5) bad.push(`${e.id}[${i}]: ${m.length} columns`);
      if (!Number.isInteger(w) || w < 0 || w >= PACK.words.length) return void bad.push(`${e.id}[${i}]: word ${w}`);
      if (!Number.isInteger(rarity) || rarity < 0 || rarity > MAX_RARITY) bad.push(`${e.id}[${i}]: rarity ${rarity}`);
      if (!Number.isInteger(ref) || ref < 0 || ref >= PACK.refs.length) bad.push(`${e.id}[${i}]: ref ${ref}`);
      if (!Number.isInteger(gloss) || gloss < -1 || gloss >= PACK.glosses.length) bad.push(`${e.id}[${i}]: gloss ${gloss}`);
      if (headId !== null && (typeof headId !== 'string' || headId === '')) bad.push(`${e.id}[${i}]: headId ${String(headId)}`);
      if (rarity < prev) bad.push(`${e.id}[${i}]: ${nom(m)} (${rarity}) after a member of rarity ${prev}`);
      prev = rarity;
      if (words.has(w)) bad.push(`${e.id}: ${nom(m)} is listed twice`);
      words.add(w);
      // two rows of one spelling (अर्णः m. and n.) would be one answer on the card
      const key = spellingKey(nom(m));
      if (spellings.has(key)) bad.push(`${e.id}: the spelling ${key} is listed twice`);
      spellings.add(key);
    });
  }
  none(bad, 'catalogue rows');
});

test('jewels: one to three per prompt, each a member; a jewel is a kośa-only word (rarity ≥ 300) wherever the bank has one', () => {
  const bad: string[] = [];
  for (const e of CATALOG) {
    const rarity = new Map(e.members.map((m) => [m[0], m[1]]));
    if (e.jewels.length < 1 || e.jewels.length > 3) bad.push(`${e.id}: ${e.jewels.length} jewels`);
    if (new Set(e.jewels).size !== e.jewels.length) bad.push(`${e.id}: a jewel twice`);
    const hasTail = e.members.some((m) => m[1] >= TAIL_RARITY);
    for (const j of e.jewels) {
      const r = rarity.get(j);
      if (r === undefined) bad.push(`${e.id}: jewel ${PACK.words[j]?.[0] ?? j} is not a member`);
      else if (hasTail && r < TAIL_RARITY) bad.push(`${e.id}: jewel ${word(j)[0]} is a taught word (rarity ${r})`);
    }
  }
  none(bad, 'jewels');
});

/** Where in its prompt a member stands: 0 = the most familiar, 1 = the rarest (members are sorted by rarity). */
const standing = (e: KoshaPrompt, wordAt: number): number => e.members.findIndex((m) => m[0] === wordAt) / Math.max(1, e.members.length - 1);

test('jewels can be found and typed: each is 2–6 akṣaras long — except on a one-akṣara card', () => {
  const bad: string[] = [];
  let checked = 0;
  for (const e of CATALOG) {
    const oneAkshara = e.members.every((m) => splitAksharas(nom(m)).length === 1);
    for (const j of e.jewels) {
      const m = e.members.find((x) => x[0] === j);
      if (m === undefined) continue;
      checked++;
      const n = splitAksharas(nom(m)).length;
      if (!oneAkshara && (n < 2 || n > 6)) bad.push(`${e.id}: ${nom(m)} has ${n} akṣaras`);
    }
  }
  assert.ok(checked >= CATALOG.length);
  none(bad, 'jewels outside the rule');
});

test('jewels (decision D1): a primary-sense member, in the rarer half of the prompt\'s primary-sense members, the jewel of one prompt only; rarity ≥ 300 except in an all-head closed list', () => {
  const bad: string[] = [];
  const owner = new Map<string, string>();
  for (const e of CATALOG) {
    const primary = e.members.filter((m) => m[1] < PINNED.secondarySense);
    const allHead = e.members.every((m) => m[1] < TAIL_RARITY);
    for (const j of e.jewels) {
      const m = e.members.find((x) => x[0] === j);
      if (m === undefined) continue; // reported by the test above
      const r = m[1];
      if (r >= PINNED.secondarySense) bad.push(`${e.id}: ${nom(m)} (${r}) is a secondary sense`);
      if (!allHead && r < TAIL_RARITY) bad.push(`${e.id}: ${nom(m)} (${r}) is a taught word in a bank with kośa words`);
      // the rarer half: at least half of the other primary-sense members are more familiar
      const more = primary.filter((x) => x[1] < r).length;
      if (more < Math.floor((primary.length - 1) / 2)) bad.push(`${e.id}: ${nom(m)} (${r}) — only ${more} of ${primary.length} primary-sense members are more familiar`);
      const key = spellingKey(nom(m));
      const other = owner.get(key);
      if (other !== undefined && other !== e.id) bad.push(`${nom(m)} is a jewel of ${other} and of ${e.id}`);
      owner.set(key, e.id);
    }
  }
  none(bad, 'jewels against D1');
});

test('a headId means a platform word: rarity under 300, and never on a kośa-only row; rarity bands 0–99 / 100–199 / 200–299 are all in use', () => {
  none(
    CATALOG.flatMap((e) => e.members.filter((m) => m[4] !== null && m[1] >= TAIL_RARITY).map((m) => `${e.id}: ${nom(m)} (${m[1]}) ${m[4]}`)),
    'members with a headId and a tail rarity',
  );
  const bands = [0, 0, 0, 0];
  for (const e of CATALOG) for (const m of e.members) { const b = m[1] < 100 ? 0 : m[1] < 200 ? 1 : m[1] < TAIL_RARITY ? 2 : 3; bands[b] = (bands[b] ?? 0) + 1; }
  for (const [i, n] of bands.entries()) assert.ok(n > 0, `no member in rarity band ${i}`);
  assert.ok((bands[3] as number) > (bands[0] as number) + (bands[1] as number) + (bands[2] as number), 'the tail is the larger part of the pack');
});

// ── headIds resolve (independently of content.ts) ───────────────────────────────────────────

const VOCAB_BY_ID = new Map(VOCAB.map((v) => [v.id, v]));
const SHABDA_BY_ID = new Map(SHABDA.map((p) => [p.id, p]));
const DHATU_BY_ID = new Map(DHATUS.map((d) => [d.id, d]));
const PREFIXED_BY_ID = new Map(PREFIXED.map((p) => [p.id, p]));
const SAMASA_BY_ID = new Map(SAMASAS.map((s) => [s.id, s]));

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
/** The mastery-id patterns of the platform packs. */
const ID_PATTERNS = {
  vocab: new RegExp(`^vocab:(${SLUG})$`),
  shabda: new RegExp(`^shabda:(${SLUG}):([1-8])\\.([123])$`),
  verb: new RegExp(`^dhatu:(${SLUG}):(lat|lan|lrt|lot|vidhilin)\\.(P|A)\\.([123])\\.([123])$`),
  krt: new RegExp(`^dhatu:(${SLUG}):krt\\.(ktva|tumun|kta)$`),
  prefixed: new RegExp(`^dhatu:prefixed:(${SLUG})$`),
  samasa: new RegExp(`^samasa:(${SLUG})$`),
} as const;
type IdKind = keyof typeof ID_PATTERNS;

interface Resolved {
  kind: IdKind;
  /** Every spelling the cited pack cell holds. */
  forms: readonly string[];
  /** The bare stem the pack gives for a lemma. */
  stem?: string;
  level: Level;
  skill: Skill;
  /** Pieces of the id, for the family checks. */
  parts: readonly string[];
}

/** Resolves a mastery id against the platform packs, independently of content.ts. Throws when it does not resolve. */
function resolveId(id: string): Resolved {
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
  if ((m = ID_PATTERNS.samasa.exec(id))) {
    const s = SAMASA_BY_ID.get(m[1] ?? '');
    assert.ok(s, `${id}: no such compound`);
    return { kind: 'samasa', forms: [s.compound], level: s.level, skill: 'samasa', parts: [s.id] };
  }
  assert.fail(`${id}: not one of the documented mastery-id patterns`);
}
const resolve = (sense: Sense): Resolved => resolveId(sense.itemId);

test('every headId resolves to a real platform item whose own spelling (or stem) is the member\'s; headProblems() agrees', () => {
  const bad: string[] = [];
  const kinds = new Set<string>();
  let n = 0;
  for (const e of CATALOG) {
    for (const m of e.members) {
      if (m[4] === null) continue;
      n++;
      let r: Resolved;
      try {
        r = resolveId(m[4]);
      } catch (err) {
        bad.push(`${e.id}: ${nom(m)} → ${(err as Error).message}`);
        continue;
      }
      kinds.add(r.kind);
      const w = word(m[0]);
      const theirs = keysOf([...r.forms, ...(r.stem !== undefined ? [r.stem] : [])]);
      if (!theirs.has(spellingKey(w[0]))) bad.push(`${e.id}: ${w[0]} points at ${m[4]}, which is spelt ${r.forms.join(' / ')}`);
      // a verb prompt's member is the "he / she" form of the present, nothing else
      if (e.kind === 'verb' && r.kind === 'verb' && !(r.parts[1] === 'lat' && r.parts[3] === '1' && r.parts[4] === '1')) bad.push(`${e.id}: ${w[0]} points at the cell ${m[4]}, not the present "he / she" form`);
      // a noun or a name is its nominative singular
      if (r.kind === 'shabda' && r.parts[1] !== '1') bad.push(`${e.id}: ${w[0]} points at ${m[4]}, an oblique case`);
    }
  }
  none(bad, 'headIds');
  assert.ok(n > 1000, `only ${n} headIds`);
  assert.ok(kinds.has('vocab') && kinds.size >= 2, `headIds of ${[...kinds].join(', ')} only`);
  assert.deepEqual(headProblems(), []);
  assert.throws(() => resolveId('vocab:no-such-word'));
  assert.throws(() => resolveId('shabda:rama-m:9.1'));
  assert.throws(() => resolveId('gaja'));
});

test('a platform word is taught at about its pack level: a member with a headId is never filed two levels more familiar than its pack says', () => {
  // band 0–99 = level 1, 100–199 = level 2, 200–299 = level 3 and up. A secondary sense may be rarer than its word; an
  // everyday word may be filed one level more familiar than its pack says (मृत्युः, लक्ष्मीः), never two.
  const bad: string[] = [];
  for (const e of CATALOG) {
    for (const m of e.members) {
      if (m[4] === null) continue;
      const level = resolveId(m[4]).level;
      const band = m[1] < 100 ? 1 : m[1] < 200 ? 2 : 3;
      if (band < Math.min(level, 3) - 1) bad.push(`${e.id}: ${nom(m)} (${m[4]}, level ${level}) has rarity ${m[1]}`);
    }
  }
  none(bad, 'platform words filed as more familiar than their pack level');
});

// ── Titles, labels, chips ───────────────────────────────────────────────────────────────────

test('titles: one sentence that starts with "Name ", at most 12 words outside one optional bracket of at most 5 words, no full stop; Sanskrit in a title is valid', () => {
  const bad: string[] = [];
  for (const e of CATALOG) {
    const t = e.title;
    const brackets = t.match(/\([^()]*\)/g) ?? [];
    const outside = t.replace(/\([^()]*\)/g, ' ').trim().split(/\s+/);
    if (t !== t.trim() || /\s{2,}/.test(t)) bad.push(`${e.id}: stray spaces`);
    if (!t.startsWith('Name ')) bad.push(`${e.id}: "${t}" does not start with "Name "`);
    if (outside.length > 12) bad.push(`${e.id}: ${outside.length} words — "${t}"`);
    if (outside.length < 3) bad.push(`${e.id}: "${t}" names nothing`);
    if (brackets.length > 1 || /[()]/.test(t.replace(/\([^()]*\)/g, ''))) bad.push(`${e.id}: more than one bracket — "${t}"`);
    for (const b of brackets) if (b.slice(1, -1).trim().split(/\s+/).length > 5) bad.push(`${e.id}: the bracket ${b} has more than 5 words`);
    if (/[.!?]\s*$/.test(t) || /[.!?;:]\s+\S/.test(t)) bad.push(`${e.id}: more than one sentence, or a full stop — "${t}"`);
    for (const run of t.match(/[ऀ-ॿ]+/g) ?? []) if (!validateDeva(run).ok || run !== run.normalize('NFC')) bad.push(`${e.id}: ${run} in the title`);
  }
  none(bad, 'titles');
  assert.equal(new Set(CATALOG.map((e) => e.title)).size, CATALOG.length, 'two prompts with the same sentence');
});

test('labels: every prompt has one, at most three words, unique (a refusal says "Filed under <label>.")', () => {
  const bad: string[] = [];
  const seen = new Map<string, string>();
  for (const e of CATALOG) {
    if (e.label === undefined || e.label.trim() === '') {
      bad.push(`${e.id}: no label`);
      continue;
    }
    if (e.label !== e.label.trim() || e.label.split(/\s+/).length > 3) bad.push(`${e.id}: "${e.label}"`);
    if (/^name\b/i.test(e.label) || /[.!?]$/.test(e.label)) bad.push(`${e.id}: "${e.label}" is a sentence`);
    for (const run of e.label.match(/[ऀ-ॿ]+/g) ?? []) if (!validateDeva(run).ok) bad.push(`${e.id}: ${run} in the label`);
    const other = seen.get(e.label.toLowerCase());
    if (other !== undefined) bad.push(`${e.id} and ${other} share the label "${e.label}"`);
    seen.set(e.label.toLowerCase(), e.id);
    assert.equal(built(e).label, e.label, e.id);
  }
  none(bad, 'labels');
});

/** Every single-word spelling the platform packs hold, gathered without content.ts. */
const PLATFORM_WORDS: ReadonlySet<string> = (() => {
  const out = new Set<string>();
  const add = (s: string): void => {
    if (s !== '' && !/\s/.test(s)) out.add(spellingKey(s));
  };
  for (const v of VOCAB) {
    add(v.sa);
    if (v.stem !== undefined) add(v.stem);
  }
  for (const p of SHABDA) {
    add(p.citation);
    add(p.stem);
    for (const f of p.forms.flat(2)) add(f);
  }
  for (const d of DHATUS) {
    add(d.dhatu);
    for (const l of LAKARAS) for (const pada of ['P', 'A'] as const) for (const f of (d.forms[l]?.[pada] ?? []).flat(2)) add(f);
    for (const forms of Object.values(d.krdanta)) for (const f of forms ?? []) add(f);
  }
  for (const p of PREFIXED) add(p.lat3s);
  for (const s of SAMASAS) {
    add(s.compound);
    for (const m of s.members) add(m);
    for (const w of s.vigraha.split(/\s+/)) add(w);
  }
  for (const s of SENTENCES) for (const w of s.words) add(w.sa);
  for (const v of VERSES) for (const w of v.words ?? []) for (const part of w.sa.split(/\s+/)) add(part);
  for (const e of SANDHI_EXAMPLES) for (const w of [e.first, e.second]) add(w.trim());
  return out;
})();

test('the chip is the prompt\'s first member — its most familiar answer, फेनः, and the one a hint never names', () => {
  const bad: string[] = [];
  let chips = 0;
  for (const e of CATALOG) {
    if (e.chip === null) {
      assert.deepEqual(built(e).head, [], e.id);
      assert.deepEqual(built(e).generic, [], e.id);
      continue;
    }
    chips++;
    if (!validateDeva(e.chip).ok || /\s/.test(e.chip)) bad.push(`${e.id}: chip ${e.chip} is not one valid word`);
    const first = e.members[0] as MemberRow;
    if (spellingKey(nom(first)) !== spellingKey(e.chip)) bad.push(`${e.id}: the chip is ${e.chip}, the first member ${nom(first)}`);
    const p = built(e);
    assert.deepEqual(p.head, [e.chip], e.id);
    const a = p.answers[0] as Answer;
    if (a.key !== spellingKey(e.chip) || a.tier !== 0) bad.push(`${e.id}: the chip ${e.chip} is not the first, फेनः answer (first is ${a.sa}, tier ${a.tier})`);
    assert.deepEqual(p.generic, p.answers.some((x) => x.key === spellingKey(e.chip ?? '')) ? [spellingKey(e.chip)] : [], e.id);
    // copying the card must be the cheapest answer: no other member is as familiar as the chip
    if ((e.members[1]?.[1] ?? Infinity) <= first[1] && e.members.length > 1) bad.push(`${e.id}: ${nom(e.members[1] as MemberRow)} is as familiar (${first[1]}) as the chip`);
  }
  assert.ok(chips >= CATALOG.length / 2, `only ${chips} prompts have a chip`);
  none(bad, 'chips');
});

test('the chip (decision D2) is a word a learner has met: a platform word with its headId, or a reviewed familiar row — rarity under 300 either way, never a kośa-only word', () => {
  const bad: string[] = [];
  let reviewed = 0;
  for (const e of CATALOG) {
    if (e.chip === null) continue;
    const first = e.members[0] as MemberRow;
    if (first[1] >= TAIL_RARITY) bad.push(`${e.id}: the chip ${e.chip} has rarity ${first[1]}`);
    if (first[4] === null) reviewed++;
    else if (!PLATFORM_WORDS.has(spellingKey(e.chip)) && !PLATFORM_WORDS.has(spellingKey(word(first[0])[1]))) bad.push(`${e.id}: the chip ${e.chip} has the headId ${first[4]} but no platform pack spells it`);
  }
  none(bad, 'chips');
  // D2 allows reviewed rows; it is not the rule for most cards
  assert.ok(reviewed <= CATALOG.filter((e) => e.chip !== null).length / 2, `${reviewed} chips are reviewed rows without a headId`);
});

test('the head of a card is unambiguous: no two of a prompt\'s twenty most familiar members share a rarity', () => {
  const bad: string[] = [];
  for (const e of CATALOG) {
    for (let i = 1; i < Math.min(20, e.members.length); i++) {
      const [a, b] = [e.members[i - 1] as MemberRow, e.members[i] as MemberRow];
      if (a[1] === b[1]) bad.push(`${e.id}: ${nom(a)} = ${nom(b)} = ${a[1]}`);
    }
  }
  none(bad, 'ties in the first twenty');
});

test('every prompt can be answered by a learner: at least three members a first-year learner knows (rarity < 100), or four a second-year learner knows (< 200)', () => {
  none(
    CATALOG.filter((e) => e.daily)
      .map((e) => ({ e, easy: e.members.filter((m) => m[1] < 100).length, known: e.members.filter((m) => m[1] < 200).length }))
      .filter((x) => x.easy < 3 && x.known < 4)
      .map((x) => `${x.e.id} (${x.easy} under 100, ${x.known} under 200)`),
    'daily prompts without an easy head',
  );
});

// ── MECE: six kinds, each prompt exactly one ────────────────────────────────────────────────

test('MECE: five open kinds from the catalogue, the filter cards and the grammar pack; every prompt has exactly one kind; the retired families are gone', () => {
  assert.deepEqual([...KOSHA_FAMILIES], ['syn', 'kind', 'lore', 'shape', 'verb', 'filter']);
  assert.deepEqual([...GRAMMAR_FAMILIES], ['linga', 'vibhakti', 'shabda', 'lakara', 'dhatu', 'krt', 'upasarga', 'samasa']);
  assert.deepEqual([...FAMILIES], [...KOSHA_FAMILIES, ...GRAMMAR_FAMILIES]);
  const infos = promptInfos();
  assert.equal(new Set(infos.map((i) => i.id)).size, infos.length, 'a prompt id twice');
  assert.deepEqual(infos.map((i) => i.id), [...CATALOG.map((e) => e.id), ...kosha().filters.map((e) => e.id), ...grammarInfos().map((i) => i.id)], 'open prompts in catalogue order, the filter cards in theirs, then the grammar pack');
  for (const i of infos) {
    assert.ok(FAMILIES.includes(i.family), `${i.id}: family ${i.family}`);
    assert.equal(isKoshaId(i.id), !isGrammar(i.family), `${i.id}: open or grammar, never both`);
    assert.ok(!/^(cat|adi|len|samyukta|num|aksharas|sankhya):?/.test(i.id), `${i.id} is of a retired family`);
  }
  for (const f of ['cat', 'adi', 'aksharas', 'sankhya']) assert.ok(!(FAMILIES as readonly string[]).includes(f), f);
  for (const id of ['cat:animals', 'adi:k', 'len:4', 'samyukta', 'num:1-10', '']) assert.equal(getPrompt(id), undefined, id);
  // the open kinds are data: content.ts adds or drops nothing
  for (const k of KOSHA_KINDS) assert.deepEqual(infos.filter((i) => i.family === k).map((i) => i.id), ofKind(k).map((e) => e.id));
  assert.deepEqual(infos.filter((i) => i.family === 'filter').map((i) => i.id), kosha().filters.map((e) => e.id));
  assert.equal(isGrammar('syn'), false);
  assert.equal(isGrammar('filter'), false);
  assert.equal(isGrammar('vibhakti'), true);
});

test('catalogue → prompt: id, kind, title, chip, label and daily are the catalogue\'s; the info agrees with the rows; grammar prompts are never daily', () => {
  const infos = koshaInfos();
  assert.equal(infos.length, CATALOG.length + kosha().filters.length, 'the catalogue, then the filter cards');
  CATALOG.forEach((e, at) => {
    const p = built(e);
    const i = infos[at];
    assert.ok(i);
    assert.deepEqual([p.id, p.family, p.title, p.daily, p.grammar, p.minLevel, p.note], [e.id, e.kind, e.title, e.daily, false, 1, undefined], e.id);
    assert.deepEqual([i.id, i.family, i.daily, i.minLevel, i.size], [e.id, e.kind, e.daily, 1, e.members.length], e.id);
    assert.equal(i.easy, e.members.filter((m) => m[1] < 100).length, `${e.id}: easy`);
    assert.equal(i.heads, e.members.filter((m) => m[1] < TAIL_RARITY).length, `${e.id}: heads`);
    assert.deepEqual([...i.jewels], e.jewels.map((j) => spellingKey(word(j)[0])), `${e.id}: jewels`);
  });
  for (const i of grammarInfos()) assert.equal(i.daily, false, `${i.id} is a grammar prompt marked for the daily`);
});

test('filter cards (PRD → Filter cards): built like any open prompt from their base\'s rows — the same rarity, source and gloss, tiers by absolute counts, the jewels last; the info names the base', () => {
  const infos = new Map(koshaInfos().map((i) => [i.id, i]));
  const { filters, byId } = kosha();
  assert.ok(filters.length >= 100, `${filters.length} filter cards`);
  const bad: string[] = [];
  for (const e of filters) {
    const p = getPrompt(e.id);
    const i = infos.get(e.id);
    const base = byId.get(e.base as string) as KoshaPrompt;
    if (!p || !i) {
      bad.push(`${e.id}: not built`);
      continue;
    }
    const b = getPrompt(base.id) as Prompt;
    if (p.family !== 'filter' || p.grammar || p.minLevel !== 1 || p.daily !== e.daily || p.title !== e.title || p.head.length !== 0) bad.push(`${e.id}: ${p.family} ${p.daily} ${p.title}`);
    if (i.base !== base.id || i.family !== 'filter' || i.size !== e.members.length) bad.push(`${e.id}: info ${JSON.stringify([i.base, i.family, i.size])}`);
    if (p.label !== e.label) bad.push(`${e.id}: label ${p.label}`);
    // every answer is the base's answer with the same rarity, source, gloss and senses (a filter card adds no fact)
    for (const a of p.answers) {
      const same = b.answers.find((x) => x.key === a.key);
      if (!same || same.rarity !== a.rarity || same.ref !== a.ref || same.gloss !== a.gloss || same.tail !== a.tail || same.senses.length !== a.senses.length) bad.push(`${e.id}: ${a.sa} differs from ${base.id}`);
    }
    const jewelTier = p.answers.filter((a) => a.tier === 5).map((a) => a.key);
    if (jewelTier.length === 0 || jewelTier.join() !== p.answers.slice(p.answers.length - jewelTier.length).map((a) => a.key).join()) bad.push(`${e.id}: jewels not last`);
    const rest = p.answers.length - jewelTier.length;
    if (p.tierCounts.slice(0, 5).join() !== koshaTierSizes(rest).join()) bad.push(`${e.id}: tiers ${p.tierCounts.join('/')}`);
  }
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length} problems`);
});

test('filter cards for the play screen (UX review v3 P1-2, P2-6): the prompt carries its condition; a word of the base that misses the letter or ending gets the condition from filterMiss, and filedUnder never names the base; a card\'s own word, or a word of neither, gets null', () => {
  const { filters, byId, pack } = kosha();
  let missed = 0;
  const bad: string[] = [];
  for (const e of filters) {
    const p = getPrompt(e.id) as Prompt;
    const cond = e.filter as NonNullable<KoshaPrompt['filter']>;
    if (p.filter?.type !== cond.type || p.filter.value !== cond.value) bad.push(`${e.id}: prompt filter ${JSON.stringify(p.filter)}`);
    const base = byId.get(e.base as string) as KoshaPrompt;
    const mine = new Set(e.members.map((m) => m[0]));
    const other = base.members.find((m) => !mine.has(m[0]) && !e.members.some((x) => spellingKey(word(x[0])[0]) === spellingKey(word(m[0])[0])));
    const own = (pack.words[(e.members[0] as MemberRow)[0]] as WordRow)[0];
    if (filterMiss(own, e.id) !== null) bad.push(`${e.id}: its own ${own} counted as a miss`);
    if (filterMiss('\u0915\u0916\u0917\u0918', e.id) !== null) bad.push(`${e.id}: a non-word counted as a miss`);
    if (other === undefined) continue;
    const typed = word(other[0])[0];
    const miss = filterMiss(typed, e.id);
    if (miss?.type !== cond.type || miss.value !== cond.value) bad.push(`${e.id}: ${typed} (in ${base.id}) gives ${JSON.stringify(miss)}`);
    else missed++;
    const label = filedUnder(typed, e.id);
    if (label !== undefined && label === built(base).label) bad.push(`${e.id}: ${typed} filed under its base ${label}`);
  }
  assert.deepEqual(bad.slice(0, 8), [], `${bad.length} problems`);
  assert.ok(missed > filters.length / 2, `only ${missed} filter cards tried with a miss`);
  // a meaning card has no condition
  const meaning = CATALOG.find((e) => e.kind === 'syn') as KoshaPrompt;
  assert.equal(getPrompt(meaning.id)?.filter, undefined);
  assert.equal(filterMiss(word((meaning.members[0] as MemberRow)[0])[0], meaning.id), null);
});

test('the example on a card\'s chip always scores as foam (UX review v3 P1-6): it heads the answers with tier 0; the info keys are the chip and the three most familiar members (UX review v3 P1-7)', () => {
  const infos = new Map(koshaInfos().map((i) => [i.id, i]));
  const bad: string[] = [];
  for (const e of CATALOG.filter((x) => x.chip !== null && x.kind !== 'shape').slice(0, 120)) {
    const p = getPrompt(e.id) as Prompt;
    const chip = spellingKey(e.chip as string);
    const a = p.answers.find((x) => x.key === chip);
    if (a !== undefined && a.tier !== 5 && (p.answers[0] !== a || a.tier !== 0)) bad.push(`${e.id}: chip ${e.chip} at ${p.answers.indexOf(a)} tier ${a.tier}`);
    const keys = infos.get(e.id)?.keys ?? [];
    const head = [...new Set(e.members.map((m) => spellingKey(word(m[0])[0])))].slice(0, 3);
    if (!keys.includes(chip) || !head.every((k) => keys.includes(k))) bad.push(`${e.id}: keys ${keys.join(' ')}`);
  }
  assert.deepEqual(bad.slice(0, 8), [], `${bad.length} problems`);
});

test('kind by kind: a synonym card has a chip or one stated sense; a verb card holds finished present forms only; an open card of nouns holds no verb form', () => {
  const bad: string[] = [];
  for (const e of CATALOG) {
    const rows = e.members.map((m) => word(m[0]));
    if (e.kind === 'verb') {
      for (const w of rows) {
        if (w[2] !== 'x') bad.push(`${e.id}: ${w[0]} has gender ${w[2]}`);
        // the present "he / she" form ends in -ति or -ते; retroflex after ष् (चष्टे, वष्टि); -धि / -ढि, -धे / -ढे in the second class after a final ह् or ध् (दोग्धि, लेढि, दुग्धे)
        if (!/[twDQ][ie]$/.test(devaToSlp1(w[0])) && IRREGULAR_PRESENT[w[0]] === undefined) bad.push(`${e.id}: ${w[0]} does not end in -ति / -ते (or -धि / -ढि), and is no documented irregular present`);
      }
      if (!/\bverb\b/.test(e.title)) bad.push(`${e.id}: the title does not say "verb"`);
      continue;
    }
    if (e.kind === 'syn' && e.chip === null && (PACK.glosses[e.gloss] ?? '') === '') bad.push(`${e.id}: neither chip nor sense`);
    // a finite verb is no answer to a card of nouns; indeclinables (अद्य on a card of time words) are x rows too
    for (const w of rows) if (w[2] === 'x' && /[tw][ie]$/.test(devaToSlp1(w[0])) && e.kind !== 'shape' && PLATFORM_WORDS.has(spellingKey(w[0])) && VOCAB.some((v) => v.pos === 'verb' && spellingKey(v.sa) === spellingKey(w[0]))) bad.push(`${e.id}: the verb ${w[0]}`);
    // a card of things or names does not take a word from a hand-keyed list of another world, as far as the refs can tell
    if (e.kind === 'kind') for (const m of e.members) if (/^list:/.test(PACK.refs[m[2]] ?? '')) bad.push(`${e.id}: ${nom(m)} comes from the name list ${PACK.refs[m[2]]}`);
  }
  none(bad, 'members that do not fit their card\'s kind');
});

/**
 * Present 3rd singular forms that do not end in -ति / -ते and are still the he/she form, each with its rule. Documented
 * exceptions to the ending check of the verb cards; a form joins only with a grammar reference.
 */
const IRREGULAR_PRESENT: Readonly<Record<string, string>> = {
  आह: 'ब्रू, the substitute आह for ब्रवीति (Aṣṭādhyāyī 3.4.84 ब्रुवः पञ्चानामादित आहो ब्रुवः)',
};

/** The upasargas as a finished verb form begins with them (sandhi spellings included: उद् → उत्/उच्/उज्/उद्, निस् → निर्/निष्/निः …). */
const UPASARGA_STARTS = ['प्रति', 'परि', 'परा', 'प्र', 'अप', 'सम्', 'सं', 'अनु', 'अव', 'निर्', 'निस्', 'निष्', 'निः', 'दुर्', 'दुस्', 'दुष्', 'वि', 'नि', 'अधि', 'अपि', 'अति', 'सु', 'उत्', 'उद्', 'उच्', 'उज्', 'उप', 'अभि', 'आ'];

test('verb cards (decision D3) are classes of action, never a form: no title names a form, a prefix or an ending, the form-shaped cards are gone, and no card is held together by its spelling', () => {
  const bad: string[] = [];
  const verbs = ofKind('verb');
  for (const id of ['verb:prefixed', 'verb:ends-te']) if (CATALOG.some((e) => e.id === id)) bad.push(`${id} is still in the catalogue (D3 drops it)`);
  for (const e of verbs) {
    if (/\bform\b|\bprefix|\bending\b|\bstarting\b|\(he\/she|-[ऀ-ॿ]|[ऀ-ॿ]-/i.test(e.title)) bad.push(`${e.id}: "${e.title}" names a form`);
    const forms = e.members.map(nom);
    const prefixed = forms.filter((f) => UPASARGA_STARTS.some((u) => f.startsWith(u) && f.length > u.length + 2)).length / forms.length;
    const te = forms.filter((f) => /te$/.test(devaToSlp1(f))).length / forms.length;
    if (prefixed >= 0.9) bad.push(`${e.id}: ${(prefixed * 100).toFixed(0)} % of the members begin with an upasarga`);
    if (te >= 0.9) bad.push(`${e.id}: ${(te * 100).toFixed(0)} % of the members end in -ते`);
  }
  none(bad, 'verb cards against D3');
  // the Verbs pack is offered from five verb cards (logic.MIN_PACK)
  assert.ok(verbs.length >= 5, `${verbs.length} verb cards`);
});

/**
 * What a `shape` card asks, read from its title alone: "ending in -X or -Y", "starting with X- or Y-",
 * "containing X or Y", "of one akṣara", "ending in a consonant (not म् or a visarga)", with "feminine" / "neuter".
 * D4 (lead's decision, round 9): the word must be longer than what the title names -- पतिः is no answer to "ending in -पतिः",
 * महा none to "starting with महा-" (the round-9 example, त्वम् for -त्वम्, went with that card in v2.6).
 * Null for a title this reader does not know.
 */
function shapeRule(title: string): ((w: WordRow) => boolean) | null {
  const plain = title.replace(/\([^()]*\)/g, ' ');
  const gender = /\bfeminine\b/.test(plain) ? 'f' : /\bneuter\b/.test(plain) ? 'n' : /\bmasculine\b/.test(plain) ? 'm' : null;
  const runs = (plain.match(/-?[ऀ-ॿ]+-?/g) ?? []).map((r) => r.replace(/^-|-$/g, ''));
  let fits: ((sa: string) => boolean) | null = null;
  if (/\bof one (?:akṣara|syllable)\b/.test(plain)) fits = (sa) => splitAksharas(sa).length === 1;
  else if (/\bending in a consonant\b/.test(plain)) {
    const not = (title.match(/\(not ([^)]*)\)/)?.[1] ?? '').match(/[ऀ-ॿ]+/g) ?? [];
    fits = (sa) => {
      const last = devaToSlp1(sa).slice(-1);
      return !SLP_VOWELS.includes(last) && !'HM'.includes(last) && !not.some((n) => sa.endsWith(n));
    };
  } else if (/\bending in\b/.test(plain) && runs.length > 0) fits = (sa) => runs.some((r) => sa.endsWith(r)) && !runs.includes(sa);
  else if (/\bstarting with\b/.test(plain) && runs.length > 0) {
    // a prefix in -र् meets the next sound by sandhi: दुर्- is also दुष्-, दुस्-, दुश्-, दुः- (चतुर्- → चतुष्पथः)
    const forms = runs.flatMap((r) => (r.endsWith('र्') ? [r, ...['ष्', 'स्', 'श्', 'ः'].map((x) => `${r.slice(0, -2)}${x}`)] : [r]));
    fits = (sa) => forms.some((r) => sa.startsWith(r)) && !forms.includes(sa);
  }
  else if (/\bcontaining\b/.test(plain) && runs.length > 0) fits = (sa) => runs.some((r) => sa.includes(r)) && !runs.includes(sa);
  if (fits === null) return null;
  const f = fits;
  return (w) => f(w[0]) && (gender === null || w[2].includes(gender));
}

test('shape cards: every member really has the shape the title states (re-derived from the title with the platform\'s akṣara tools)', () => {
  const bad: string[] = [];
  const read: string[] = [];
  const unread: string[] = [];
  for (const e of ofKind('shape')) {
    const rule = shapeRule(e.title);
    if (rule === null) {
      unread.push(e.title);
      continue;
    }
    read.push(e.title);
    for (const m of e.members) if (!rule(word(m[0]))) bad.push(`${e.id}: ${nom(m)} (${word(m[0])[2]}.) is not "${e.title}"`);
  }
  none(bad, 'members without the stated shape');
  assert.ok(read.length >= 4 && unread.length <= ofKind('shape').length / 4, `titles this test cannot read: ${unread.join(' | ')}`);
  // the reader itself, on the four shapes the brief names (platform words only)
  const row = (id: string): WordRow => {
    const v = VOCAB_BY_ID.get(id);
    assert.ok(v, id);
    return [v.sa, v.stem ?? v.sa, v.gender ?? 'x', 0];
  };
  const tva = PACK.words.find((w) => /.tvam$/.test(devaToSlp1(w[0])));
  const maha = PACK.words.find((w) => /^mahA./.test(devaToSlp1(w[0])));
  const pati = PACK.words.find((w) => /.patiH$/.test(devaToSlp1(w[0])));
  const one = PACK.words.find((w) => splitAksharas(w[0]).length === 1);
  assert.ok(tva && maha && pati && one, 'the pack has a word of each of the four shapes');
  const sample = (t: string): ((w: WordRow) => boolean) => shapeRule(t) as (w: WordRow) => boolean;
  const [tvaT, mahaT, patiT] = [`Name a word ending in -${tva[0].slice(-5)}`, `Name a word starting with ${maha[0].slice(0, 3)}-`, `Name a word ending in -${pati[0].slice(-4)}`];
  assert.equal(sample(tvaT)(tva), true);
  assert.equal(sample(tvaT)(row('gaja')), false);
  assert.equal(sample(mahaT)(maha), true);
  assert.equal(sample(mahaT)(row('gaja')), false);
  assert.equal(sample(patiT)(pati), true);
  assert.equal(sample(patiT)(row('phala')), false);
  assert.equal(sample('Name a word of one akṣara')(one), true);
  assert.equal(sample('Name a word of one akṣara')(row('gaja')), false);
  assert.equal(shapeRule('Name a tree'), null);
  // D4: the ending, the prefix or the cluster itself is no answer
  assert.equal(sample('Name a word ending in -पतिः')(['पतिः', 'पति', 'm', 0]), false);
  assert.equal(sample('Name a word starting with महा-')(['महा', 'महा', 'x', 0]), false);
  assert.equal(sample('Name a word starting with सु- or दुर्-')(['दुः', 'दुः', 'x', 0]), false);
});

/** D4's "whole verified word set": every kośa row, and every platform head word (a one-word vocab entry, with its gender). */
const WORD_SET: readonly WordRow[] = [
  ...PACK.words,
  ...VOCAB.filter((v) => !/\s/.test(v.sa) && v.pos !== 'verb').map((v): WordRow => [v.sa, v.stem ?? v.sa, (v.gender ?? 'x') as WordRow[2], 0]),
];

test('shape cards are complete (decision D4): a shape card is the spelling filter over the whole verified word set — every kośa word and every platform head word with the stated shape is an answer, and the word is longer than the ending, prefix or cluster the title names (पतिः is no answer to -पतिः)', () => {
  const bad: string[] = [];
  for (const e of ofKind('shape')) {
    const rule = shapeRule(e.title);
    if (rule === null) continue;
    const have = new Set(e.members.map((m) => spellingKey(nom(m))));
    const missing = [...new Set(WORD_SET.filter((w) => rule(w) && !have.has(spellingKey(w[0]))).map((w) => w[0]))];
    if (missing.length > 0) bad.push(`"${e.title}" refuses ${missing.length}: ${missing.slice(0, 4).join(' ')}`);
  }
  none(bad, 'shape cards that refuse words of their shape');
});

test('the prompt\'s own gloss (PRD 15a, 3b): an open prompt carries the catalogue gloss (\'\' for -1); a member without a gloss of its own has exactly it; grammar prompts have none', () => {
  const bad: string[] = [];
  let inherited = 0;
  for (const e of CATALOG) {
    const p = built(e);
    const own = e.gloss === -1 ? '' : (PACK.glosses[e.gloss] as string);
    if (p.gloss !== own) bad.push(`${e.id}: prompt gloss "${p.gloss}", catalogue "${own}"`);
    const byKey = new Map(p.answers.map((x) => [x.key, x]));
    const rows = new Map<string, number>();
    for (const m of e.members) rows.set(spellingKey(nom(m)), (rows.get(spellingKey(nom(m))) ?? 0) + 1);
    for (const m of e.members) {
      if (m[3] !== -1 || m[4] !== null) continue;
      const key = spellingKey(nom(m));
      const a = byKey.get(key);
      if (a === undefined || (rows.get(key) ?? 0) > 1) continue; // homographs: tested elsewhere
      inherited++;
      if (a.gloss !== p.gloss) bad.push(`${e.id}: ${a.sa} has "${a.gloss}", the prompt "${p.gloss}"`);
    }
  }
  for (const i of grammarInfos().slice(0, 40)) if ((getPrompt(i.id)?.gloss ?? '') !== '') bad.push(`${i.id}: a grammar prompt with a gloss`);
  assert.ok(inherited > 1000, `${inherited} members inherit the prompt gloss`);
  none(bad, 'prompt glosses');
});

test('locusOf (PRD 15b): a verse number or an epic is a locus; boilerplate sources are not', () => {
  const cases: [string, string | null][] = [
    ['Amarakośa 2.5.1', 'Amarakośa 2.5.1'],
    ['AK 2.6.56', 'Amarakośa 2.6.56'],
    ['Rāmāyaṇa (corpus)', 'Rāmāyaṇa'],
    ['Mahābhārata (corpus)', 'Mahābhārata'],
    ['Mahābhārata 13.135', 'Mahābhārata 13.135'],
    ['Mahābhārata 13.17', 'Mahābhārata 13.17'],
    ['Brahmāṇḍapurāṇa', 'Brahmāṇḍapurāṇa'],
    ['dictionary', null],
    ['corpus (DCS)', null],
    ['curated list', null],
    ['course vocabulary', null],
    ['Amarakośa', null],
    ['Śabdakalpadruma', null],
    ['', null],
  ];
  for (const [ref, want] of cases) assert.equal(locusOf(ref), want, ref);
  // every ref of the pack gets an answer, and a locus is never "dictionary" / "corpus" boilerplate
  for (const ref of PACK.refs) {
    const l = locusOf(ref);
    assert.ok(l === null || (!/dictionary|corpus|curated|course/i.test(l) && l.length > 3), `${ref} → ${l}`);
  }
});

test('names from the hymns (PRD 15f, round 14): every sahasranāma name answers its card with the hymn as its locus; what was left out stays out', () => {
  type Hymn = { card: string; word: string; source: { ref: string }; hymn: boolean };
  const H = JSON.parse(readFileSync(join(HERE, 'kosha/build/curated/sahasra-names.json'), 'utf8')) as Hymn[];
  const LOCUS: Record<string, string> = { 'syn:vishnu': 'Mahābhārata 13.135', 'syn:shiva': 'Mahābhārata 13.17', 'syn:lalita': 'Brahmāṇḍapurāṇa' };
  const bad: string[] = [];
  const counts: Record<string, number> = {};
  const hymnOnly: Record<string, number> = {};
  for (const [card, locus] of Object.entries(LOCUS)) {
    const p = getPrompt(card);
    assert.ok(p, `${card} is not built`);
    const byKey = new Map(p.answers.map((a) => [a.key, a]));
    const mine = H.filter((h) => h.card === card);
    counts[card] = mine.length;
    for (const h of mine) {
      const a = byKey.get(spellingKey(h.word));
      if (!a) { bad.push(`${card}: ${h.word} is not an answer`); continue; }
      if (h.source.ref !== locus) bad.push(`${card}: ${h.word} cites ${h.source.ref}`);
      if (a.ref !== locus) continue;      // an answer before the hymn (हरिः on Viṣṇu's card) keeps its own source and familiarity
      hymnOnly[card] = (hymnOnly[card] ?? 0) + 1;
      if (a.rarity < 300) bad.push(`${card}: ${h.word} is a familiar answer (${a.rarity})`);
      if (locusOf(a.ref) !== locus) bad.push(`${card}: ${h.word} shows no locus`);
    }
  }
  none(bad, 'hymn names');
  assert.ok(hymnOnly['syn:vishnu']! > 600 && hymnOnly['syn:shiva']! > 600 && hymnOnly['syn:lalita']! > 800, JSON.stringify(hymnOnly));
  assert.ok(counts['syn:vishnu']! > 700 && counts['syn:shiva']! > 700 && counts['syn:lalita']! > 700, JSON.stringify(counts));
  // a hymn's name is its god's: "Name a deity" does not take विश्वम् or अन्नम्
  const deity = getPrompt('lore:deity');
  assert.ok(deity);
  const deityKeys = new Set(deity.answers.map((a) => a.key));
  for (const sa of ['विश्वम्', 'अन्नम्', 'भूतकृत्']) assert.ok(!deityKeys.has(spellingKey(sa)), `lore:deity takes ${sa}`);
  // left out (sahasra/make.py): the hymns' erotic, genital, drink and varṇa words, the probes, other gods' familiar names
  const out: [string, string][] = [['syn:lalita', 'रतिप्रिया'], ['syn:lalita', 'मदशालिनी'], ['syn:lalita', 'विप्रप्रिया'], ['syn:vishnu', 'विश्वयोनिः'],
    ['syn:vishnu', 'ब्राह्मणप्रियः'], ['syn:vishnu', 'रुद्रः'], ['syn:vishnu', 'शिवः'], ['syn:shiva', 'ऊर्ध्वरेताः'], ['syn:shiva', 'हरिः'], ['syn:shiva', 'विष्णुः'], ['syn:shiva', 'शक्रः'],
    ['syn:lalita', 'भगाराध्या'], ['syn:lalita', 'लोलाक्षीकामरूपिणी'], ['syn:shiva', 'लिङ्गाध्यक्षः'], ['syn:shiva', 'सुबीजः']];
  for (const [card, sa] of out) assert.ok(!getPrompt(card)!.answers.some((a) => a.key === spellingKey(sa)), `${card} takes ${sa}`);
  // the Lalitā card: its familiar answers, and the goddesses' group
  const lalita = getPrompt('syn:lalita')!;
  for (const sa of ['ललिता', 'भवानी', 'अम्बिका', 'उमा', 'गौरी', 'दुर्गा']) assert.ok(lalita.answers.some((a) => a.key === spellingKey(sa) && a.rarity < 200), `${sa} is not a familiar answer of ललिता`);
  // "Filed under" points to a hymn's card only from a card of gods (UX review r14 P1-4); Pārvatī keeps her names
  const label = (id: string): string => getPrompt(id)!.label;
  assert.equal(filedUnder('हरिः', 'syn:shiva'), label('syn:vishnu'));
  assert.equal(filedUnder('विश्वम्', 'lore:deity'), label('syn:vishnu'));
  for (const [sa, on] of [['जगत्', 'syn:earth'], ['वसुः', 'syn:wealth'], ['कान्ता', 'syn:water']] as const) {
    const f = filedUnder(sa, on);
    assert.ok(f === undefined || ![label('syn:vishnu'), label('syn:shiva'), label('syn:lalita')].includes(f), `${sa} on ${on}: Filed under ${f}`);
  }
  assert.equal(filedUnder('भवानी', 'syn:lakshmi'), label('syn:parvati'));
  // the school card: the course's school words
  const school = getPrompt('kind:school-thing');
  assert.ok(school);
  for (const sa of ['पुस्तकम्', 'लेखनी', 'विद्यालयः', 'शिक्षकः', 'परीक्षा']) assert.ok(school.answers.some((a) => a.key === spellingKey(sa)), `kind:school-thing has no ${sa}`);
});

test('the Karṇa card (PRD 15g, round 15): built, dealt, सूतपुत्रः by the owner decision; कर्णः is the person, not the ear; card titles name people in Devanagari', () => {
  const karna = getPrompt('syn:karna');
  assert.ok(karna, 'syn:karna is not built');
  assert.equal(karna.title, 'Name कर्ण by any of his names');
  assert.ok(karna.daily, 'syn:karna is not a daily card');
  const of = (sa: string): Answer | undefined => karna.answers.find((a) => a.key === spellingKey(sa));
  for (const sa of ['कर्णः', 'राधेयः', 'सूतपुत्रः', 'वसुषेणः']) assert.ok((of(sa)?.rarity ?? 999) < 200, `${sa} is not a familiar answer of syn:karna`);
  for (const sa of ['सूर्यपुत्रः', 'राधासुतः', 'आदित्यतनयः', 'वैकर्तनः', 'अङ्गराजः', 'अङ्गेश्वरः', 'अङ्गपतिः', 'अर्कपुत्रः']) assert.ok(of(sa), `syn:karna refuses ${sa}`);
  // the prize names Karṇa alone: रवितनयः is also Saturn and Yama in MW (Sanskrit review r15 P2-1)
  assert.notEqual(of('रवितनयः')?.tier, 5, 'रवितनयः is the jewel of syn:karna');
  for (const sa of ['सौतिः', 'वृषसेनः']) assert.ok(!of(sa), `syn:karna takes ${sa}`);
  assert.equal(of('कर्णः')!.gloss, karna.answers.find((a) => a.key === spellingKey('राधेयः'))!.gloss, 'कर्णः on the Karṇa card shows a gloss of its own (the ear?)');
  assert.ok(!/\bear\b/.test(of('कर्णः')!.gloss), `कर्णः on syn:karna: ${of('कर्णः')!.gloss}`);
  assert.ok(getPrompt('syn:epic-hero')!.answers.some((a) => a.key === spellingKey('सूतपुत्रः')), 'syn:epic-hero refuses सूतपुत्रः');
  // the course's कर्णः is still the ear
  for (const id of ['syn:eye-or-ear', 'kind:body-part']) assert.ok(getPrompt(id)!.answers.some((a) => a.key === spellingKey('कर्णः')), `${id} refuses कर्णः`);
  // no name card left with a Roman name (they had no diacritic for the converter to see)
  const cat = JSON.parse(readFileSync(join(HERE, 'kosha/catalog.json'), 'utf8')) as { id: string; title: string; label: string }[];
  assert.ok(cat.length > 250);
  const roman = cat.filter((c) => /\b(Indra|Yama|Arjuna|Buddha|Karṇa)\b/.test(`${c.title} ${c.label}`)).map((c) => `${c.id}: ${c.title}`);
  none(roman, 'card titles with a Roman name');
  for (const [id, name] of [['syn:indra', 'इन्द्र'], ['syn:yama', 'यम'], ['syn:arjuna', 'अर्जुन'], ['syn:buddha', 'बुद्ध']] as const) assert.equal(getPrompt(id)!.title, `Name ${name} by any of his names`);
});

test('MW entry senses (PRD 15h, round 16): अजा and छागी answer the goat card; a she-/female/young head noun counts, a small river does not; the review drops stay out', () => {
  const on = (id: string, sa: string): Answer | undefined => getPrompt(id)!.answers.find((a) => a.key === spellingKey(sa));
  // the owner's report (23 Dec): अजा refused on "Name a word for a goat or a sheep", filed under Mammals
  for (const sa of ['अजा', 'छागी', 'छागा']) {
    const a = on('syn:goat-or-sheep', sa);
    assert.ok(a, `syn:goat-or-sheep refuses ${sa}`);
    assert.notEqual(a.tier, 5, `${sa} is the jewel of syn:goat-or-sheep: a word this round finds is never the prize`);
  }
  // a sense from a later MW headword is a deep answer: the corpus count is the first headword's (सवनम् is the soma pressing)
  for (const [id, sa] of [['syn:boar-or-buffalo', 'महिषी'], ['syn:horse', 'वडबा'], ['syn:fire', 'सवनम्']] as const)
    assert.ok(on(id, sa)!.rarity >= 650, `${sa} on ${id} scores as a common answer`);
  assert.ok(on('kind:animal', 'अजा'), 'kind:animal lost अजा');
  // (b) a sex or age word before the card's noun; (c) "id." read as the entry before it
  for (const [id, sa] of [['syn:swan', 'हंसी'], ['syn:snake', 'भुजगी'], ['syn:king', 'क्ष्मापतिः']] as const) assert.ok(on(id, sa), `${id} refuses ${sa}`);
  assert.ok(!on('syn:river', 'कुल्या'), 'syn:river takes कुल्या ("a small river", a canal)');
  // the round-16 Sanskrit review's drops: unattested nominatives, another word's case form, the teen rule
  for (const [id, sa] of [['syn:anger-or-fear', 'भियाः'], ['syn:heaven-or-hell', 'व्योमा'], ['syn:mother', 'अम्बया'], ['syn:king', 'रायः'], ['syn:woman', 'नवकालिका'], ['syn:woman', 'मध्या'], ['syn:minister-or-envoy', 'दूती']] as const)
    assert.ok(!on(id, sa), `${id} takes ${sa}`);
  assert.ok(!on('kind:feeling', 'भियाः'), 'a dropped word reached a class card through the feed');
});

test('Amarakośa sets of a young, old, female or other kind of an animal (PRD 15i, round 17)', () => {
  const on = (id: string, sa: string): Answer | undefined => getPrompt(id)!.answers.find((a) => a.key === spellingKey(sa));
  const cases = [['syn:cow-or-bull', 'जरद्गवः', '2.9.61'], ['syn:cow-or-bull', 'महोक्षः', '2.9.61'], ['syn:cow-or-bull', 'नैचिकी', '2.9.67'],
    ['syn:fish-or-frog', 'भेकी', '1.10.24'], ['syn:elephant', 'करिशावकः', '2.8.35'], ['syn:horse', 'आजानेयः', '2.8.44'], ['syn:goat-or-sheep', 'अजा', '2.9.76']] as const;
  for (const [id, sa, ref] of cases) {
    const a = on(id, sa);
    assert.ok(a, `${id} refuses ${sa}`);
    assert.match(a.ref ?? '', new RegExp(ref.replace(/\./g, '\\.')), `${sa} on ${id} is not sourced to its Amarakośa set ${ref}`);
  }
  // no word only a newly linked set brings is a card's prize
  for (const [id, sa] of cases.slice(0, 6)) assert.notEqual(on(id, sa)!.tier, 5, `${sa} is the jewel of ${id}`);
  // the round-17 review's drops: adjectives the Amarakośa line uses to explain the horse word, a caste sense, a woman's word
  for (const [id, sa] of [['syn:horse', 'सितः'], ['syn:horse', 'जवाधिकः'], ['syn:horse', 'कुलीनः'], ['syn:cow-or-bull', 'वन्ध्या']] as const)
    assert.ok(!on(id, sa), `${id} takes ${sa}`);
});

test('depth doubled (PRD 25d, 2.7.2): a best saved in the old unit is converted once; a new player and a converted one are left alone', () => {
  const mem = (init: Record<string, unknown>) => {
    const m = new Map(Object.entries(init));
    return { m, get: <T>(k: string, f: T): T => (m.has(k) ? (m.get(k) as T) : f), set: <T>(k: string, v: T): void => void m.set(k, v) };
  };
  const old = mem({ [`${BEST_KEY}:2`]: 27000, [`${BEST_KEY}:5`]: 4500 });
  convertBests(old, [1, 2, 3, 4, 5]);
  assert.deepEqual([old.m.get(`${BEST_KEY}:1`), old.m.get(`${BEST_KEY}:2`), old.m.get(`${BEST_KEY}:5`), old.m.get(UNIT_KEY)], [undefined, 54000, 9000, YOJANAS_PER_POINT]);
  convertBests(old, [1, 2, 3, 4, 5]);
  assert.equal(old.m.get(`${BEST_KEY}:2`), 54000, 'converted twice');
  const fresh = mem({});
  convertBests(fresh, [1, 2, 3, 4, 5]);
  assert.deepEqual([...fresh.m.keys()], [UNIT_KEY], 'a new player gets only the unit mark');
  const done = mem({ [UNIT_KEY]: YOJANAS_PER_POINT, [`${BEST_KEY}:3`]: 60000 });
  convertBests(done, [1, 2, 3, 4, 5]);
  assert.equal(done.m.get(`${BEST_KEY}:3`), 60000);
});

// ── Curated regression (rules R5, R6: kosha/build/curated/, written by the data build) ───────

/** One curated entry: a word for a prompt, and the evidence (must-accept) or the reason (must-reject). */
interface Curated {
  id: string;
  word: string;
  evidence: string | null;
}
const CURATED_DIR = join(HERE, 'kosha', 'build', 'curated');
/**
 * Reads kosha/build/curated/must-accept.json (`{ prompts: { <id>: { accept: [{ sa, evidence }], no_source: [...] } }, id_aliases }`)
 * or must-reject.json (`{ prompts: { <id>: [{ sa, reason }] }, id_aliases }`). An id that is not a prompt is taken through
 * `id_aliases`. Entries under `no_source` have no evidence and are not asserted. Null when the file is not there yet.
 */
function curated(file: string): { entries: Curated[]; unknownIds: string[]; noSource: number } | null {
  const path = join(CURATED_DIR, file);
  if (!existsSync(path)) return null;
  const raw = JSON.parse(readFileSync(path, 'utf8')) as { prompts?: Record<string, unknown>; id_aliases?: Record<string, string> };
  assert.ok(raw.prompts !== undefined && typeof raw.prompts === 'object', `${file}: no "prompts"`);
  const ids = new Set(CATALOG.map((e) => e.id));
  const entries: Curated[] = [];
  const unknownIds: string[] = [];
  let noSource = 0;
  for (const [given, body] of Object.entries(raw.prompts)) {
    const alias = raw.id_aliases?.[given];
    const id = ids.has(given) ? given : alias !== undefined && ids.has(alias) ? alias : null;
    if (id === null) {
      unknownIds.push(given);
      continue;
    }
    const list = Array.isArray(body) ? body : ((body as { accept?: unknown[] }).accept ?? []);
    if (!Array.isArray(body)) noSource += ((body as { no_source?: unknown[] }).no_source ?? []).length;
    for (const x of list as Record<string, unknown>[]) {
      const w = x['sa'] ?? x['word'];
      assert.equal(typeof w, 'string', `${file}: an entry of ${given} has no word: ${JSON.stringify(x)}`);
      const ev = x['evidence'] ?? x['reason'];
      entries.push({ id, word: w as string, evidence: typeof ev === 'string' && ev.trim() !== '' ? ev : null });
    }
  }
  return { entries, unknownIds, noSource };
}
const MUST_ACCEPT = curated('must-accept.json');
const MUST_REJECT = curated('must-reject.json');
/** kosha/build/must-accept-unresolved.json: the must-accept entries the build could not add, each with its reason — the only ones allowed to be refused. */
const UNRESOLVED: ReadonlySet<string> = (() => {
  const path = join(HERE, 'kosha', 'build', 'must-accept-unresolved.json');
  if (!existsSync(path)) return new Set<string>();
  const raw = JSON.parse(readFileSync(path, 'utf8')) as { unresolved?: { prompt: string; sa: string; reason?: string }[] };
  for (const u of raw.unresolved ?? []) assert.ok(typeof u.reason === 'string' && u.reason !== '', `unresolved ${u.prompt} ${u.sa} has no reason`);
  return new Set((raw.unresolved ?? []).map((u) => `${u.prompt}|${spellingKey(u.sa)}`));
})();

test('must-accept (R6): every curated answer with its evidence is accepted, exactly, on its prompt by the real check() — except exactly the entries of must-accept-unresolved.json, which are still refused', { skip: MUST_ACCEPT === null ? 'kosha/build/curated/must-accept.json is not written yet' : false }, () => {
  const { entries, unknownIds } = MUST_ACCEPT ?? { entries: [], unknownIds: [] };
  assert.deepEqual(unknownIds, [], 'prompt ids in must-accept.json that are neither prompts nor aliases of one');
  const bad: string[] = [];
  const refused = new Set<string>();
  let checked = 0;
  for (const c of entries) {
    if (c.evidence === null) continue;
    const p = getPrompt(c.id) as Prompt;
    checked++;
    if (!validateDeva(c.word).ok) bad.push(`${c.id}: ${c.word} is not valid Devanagari`);
    const v = check(p, c.word, 1);
    if (v.kind === 'accepted') continue;
    refused.add(`${c.id}|${spellingKey(c.word)}`);
    if (!UNRESOLVED.has(`${c.id}|${spellingKey(c.word)}`)) bad.push(`${c.id}: ${c.word} — ${v.kind === 'refused' ? `refused (${v.reason})` : `suggests ${v.answer.sa}`} [${c.evidence}]`);
  }
  assert.ok(checked > 1000, `${checked} entries with evidence`);
  none(bad, `must-accept words that are not accepted (${checked} checked)`);
});

test('must-accept-unresolved.json is exact: every entry on it is a must-accept entry that the game still refuses (an accepted one must leave the list)', { skip: MUST_ACCEPT === null ? 'kosha/build/curated/must-accept.json is not written yet' : false }, () => {
  const stale: string[] = [];
  for (const u of UNRESOLVED) {
    const [id = '', key = ''] = u.split('|');
    const entry = (MUST_ACCEPT?.entries ?? []).find((c) => c.id === id && spellingKey(c.word) === key);
    if (entry === undefined) stale.push(`${id}: ${key} is not in must-accept.json`);
    else if (check(getPrompt(id) as Prompt, entry.word, 1).kind === 'accepted') stale.push(`${id}: ${entry.word} is accepted now`);
  }
  none(stale, 'stale entries of must-accept-unresolved.json');
});

test('must-reject (R6): no curated wrong answer is accepted on its prompt by the real check()', { skip: MUST_REJECT === null ? 'kosha/build/curated/must-reject.json is not written yet' : false }, () => {
  const { entries, unknownIds } = MUST_REJECT ?? { entries: [], unknownIds: [] };
  const bad: string[] = [];
  for (const c of entries) {
    // the most generous level: a word refused at level 1 is refused at every level (the slip budget only shrinks)
    const v = check(getPrompt(c.id) as Prompt, c.word, 1);
    if (v.kind === 'accepted') bad.push(`${c.id}: ${c.word} (${c.evidence}) — accepted as ${v.answer.sa}`);
  }
  assert.ok(entries.length > 300, `${entries.length} entries`);
  none(bad, `must-reject words that are accepted (${entries.length} checked; ids skipped as retired: ${unknownIds.join(', ') || 'none'})`);
});

test('must-reject (R6): a real word on the list is refused outright — only an entry the file calls a misspelling may earn "Did you mean …?" (PRD: a slip is a question)', { skip: MUST_REJECT === null ? 'kosha/build/curated/must-reject.json is not written yet' : false }, () => {
  const bad: string[] = [];
  for (const c of MUST_REJECT?.entries ?? []) {
    const v = check(getPrompt(c.id) as Prompt, c.word, 1);
    if (v.kind === 'suggest' && !/misspell/i.test(c.evidence ?? '')) bad.push(`${c.id}: ${c.word} (${c.evidence}) — suggests ${v.answer.sa}`);
  }
  none(bad, 'real words on must-reject that are suggested away');
});

/**
 * kosha/build/curated/sensitive.json (rule R5): `{ words: [{ sa, reason, evidence }], rule_fragments: { contains: [...], except: { word: why } } }`.
 * A word is sensitive when it is listed, or when its nominative contains a listed fragment and is not excepted. Null when the file is not written yet.
 */
function readSensitive(path: string | URL): ((sa: string, stem?: string) => boolean) | null {
  let raw: { words?: { sa?: string; word?: string }[]; rule_fragments?: { contains?: string[]; except?: Record<string, string> | string[] } };
  try {
    raw = JSON.parse(readFileSync(path, 'utf8')) as typeof raw;
  } catch {
    return null;
  }
  const words = new Set((raw.words ?? []).map((w) => spellingKey(w.sa ?? w.word ?? '')).filter((w) => w !== ''));
  const fragments = raw.rule_fragments?.contains ?? [];
  const ex = raw.rule_fragments?.except ?? [];
  const except = new Set((Array.isArray(ex) ? ex : Object.keys(ex)).map((w) => spellingKey(w)));
  assert.ok(words.size > 0, 'sensitive.json lists no word');
  // the except list names whole words (मुष्ककः "a tree", शूद्रकः …): it covers the row, its stem included
  return (sa: string, stem?: string): boolean => {
    const k = spellingKey(sa);
    const ks = stem === undefined ? null : spellingKey(stem);
    if (words.has(k) || (ks !== null && words.has(ks))) return true;
    if (except.has(k) || (ks !== null && except.has(ks))) return false;
    return fragments.some((f) => sa.includes(f) || (stem ?? '').includes(f));
  };
}
const IS_SENSITIVE = readSensitive(join(HERE, 'kosha', 'build', 'curated', 'sensitive.json'));

test('sensitive words (R5): no word of kosha/build/curated/sensitive.json (listed, or by a fragment not excepted) is a member, a stem, a chip or a jewel of any prompt', { skip: IS_SENSITIVE === null ? 'kosha/build/curated/sensitive.json is not written yet' : false }, () => {
  const isSensitive = IS_SENSITIVE as (sa: string, stem?: string) => boolean;
  const bad: string[] = [];
  for (const e of CATALOG) {
    const jewels = new Set(e.jewels);
    for (const m of e.members) {
      const w = word(m[0]);
      if (isSensitive(w[0], w[2] === 'x' ? undefined : w[1])) bad.push(`${e.id}: ${w[0]}${jewels.has(m[0]) ? ' (a jewel)' : ''}`);
    }
    if (e.chip !== null && isSensitive(e.chip)) bad.push(`${e.id}: the chip ${e.chip}`);
  }
  none(bad, 'sensitive words in the catalogue');
});

// ── Tiers of the open prompts (v2-spec §4) ──────────────────────────────────────────────────

/** v2-spec §4 written out again, from the spec's text: sizes of the five tiers below the jewels for n answers. */
function specTierSizes(n: number): number[] {
  const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
  // "Banks under 30 scale down": the sizes at 30 (3, 2, 4) times n / 30, at least one each
  const want = n < 30 ? [3, 2, 4].map((s) => Math.max(1, Math.round((s * n) / 30))) : [clamp(Math.round(2 + n / 80), 3, 8), clamp(Math.round(n / 60), 2, 8), clamp(Math.round(n * 0.1), 4, 40)];
  const sizes = [0, 0, 0, 0, 0];
  let left = n;
  for (let t = 0; t < 5 && left > 0; t++) {
    // "every tier that can be non-empty is": never take what the later tiers need to have one each
    const spare = Math.max(1, left - (4 - t));
    const wish = t < 3 ? (want[t] as number) : t === 3 ? Math.max(1, Math.round(left * 0.35)) : left;
    sizes[t] = t === 4 ? left : Math.min(wish, spare);
    left -= sizes[t] as number;
  }
  return sizes;
}

test('koshaTierSizes: the formula of v2-spec §4 at 30, 60, 150, 1,000 and 5,000 answers; sums to n; every tier non-empty from five answers; below five the easy tiers first', () => {
  // worked by hand from the spec: clamp(round(2 + n/80), 3, 8) · clamp(round(n/60), 2, 8) · clamp(round(n/10), 4, 40) · 35 % of the rest · the rest
  assert.deepEqual(koshaTierSizes(30), [3, 2, 4, 7, 14]);
  assert.deepEqual(koshaTierSizes(60), [3, 2, 6, 17, 32]);
  assert.deepEqual(koshaTierSizes(150), [4, 3, 15, 45, 83]);
  assert.deepEqual(koshaTierSizes(1000), [8, 8, 40, 330, 614]);
  assert.deepEqual(koshaTierSizes(5000), [8, 8, 40, 1730, 3214]);
  assert.deepEqual(koshaTierSizes(0), [0, 0, 0, 0, 0]);
  assert.deepEqual([1, 2, 3, 4].map((n) => koshaTierSizes(n)), [
    [1, 0, 0, 0, 0],
    [1, 1, 0, 0, 0],
    [1, 1, 1, 0, 0],
    [1, 1, 1, 1, 0],
  ]);
  let prev = [0, 0, 0, 0, 0];
  for (let n = 0; n <= 6000; n += n < 400 ? 1 : 37) {
    const sizes = koshaTierSizes(n);
    assert.deepEqual(sizes, specTierSizes(n), `n = ${n}`);
    assert.equal(sizes.reduce((s, x) => s + x, 0), n, `n = ${n}: the sizes do not sum to n`);
    for (const x of sizes) assert.ok(Number.isInteger(x) && x >= 0, `n = ${n}: ${sizes.join(' ')}`);
    if (n >= 5) assert.ok(sizes.every((x) => x >= 1), `n = ${n}: an empty tier (${sizes.join(' ')})`);
    // the three easy tiers never shrink when a bank grows, and stay small: Krillion's head is a handful of answers
    for (let t = 0; t < 3; t++) assert.ok((sizes[t] as number) >= (prev[t] as number) || n < 31, `n = ${n}: tier ${t} shrank`);
    assert.ok((sizes[0] as number) <= 8 && (sizes[1] as number) <= 8 && (sizes[2] as number) <= 40);
    prev = sizes;
  }
  assert.deepEqual(koshaTierSizes(-3), [0, 0, 0, 0, 0]);
  assert.deepEqual(koshaTierSizes(60.9), koshaTierSizes(60));
});

test('tiers of every open prompt: the jewels are the catalogue\'s and come last; the rest is cut by the absolute counts, in order of rarity; फेनः and रत्नम् are never empty', () => {
  for (const e of CATALOG) {
    const p = built(e);
    const counts = [0, 0, 0, 0, 0, 0];
    for (const a of p.answers) counts[a.tier] = (counts[a.tier] ?? 0) + 1;
    assert.deepEqual(p.tierCounts, counts, `${e.id}: tierCounts`);
    assert.equal(p.answers.length, e.members.length, `${e.id}: one answer per member`);
    // the jewels: exactly the catalogue's words
    const jewels = p.answers.filter((a) => a.tier === 5);
    assert.deepEqual(sorted(jewels.map((a) => a.key)), sorted(e.jewels.map((j) => spellingKey(word(j)[0]))), `${e.id}: jewels`);
    assert.deepEqual(p.answers.slice(-jewels.length), jewels, `${e.id}: the jewels are listed last`);
    assert.ok(jewels.length >= 1, `${e.id}: no jewel`);
    // the rest: the spec's sizes, re-derived here
    const rest = p.answers.length - jewels.length;
    assert.deepEqual(p.tierCounts.slice(0, 5), specTierSizes(rest), `${e.id}: tiers of ${rest} answers`);
    assert.ok((p.tierCounts[0] ?? 0) >= 1, `${e.id}: no फेनः answer`);
    if (rest >= 5) for (const t of TIERS) assert.ok((p.tierCounts[t.id] ?? 0) >= 1, `${e.id}: no ${t.en} answer`);
    // monotone: along the list neither the tier nor (below the jewels) the rarity ever falls; ties keep the catalogue's order
    for (let i = 1; i < p.answers.length; i++) {
      const [a, b] = [p.answers[i - 1] as Answer, p.answers[i] as Answer];
      assert.ok(a.tier <= b.tier, `${e.id}: ${a.sa} is tier ${a.tier}, the next answer ${b.sa} tier ${b.tier}`);
      if (b.tier === 5) continue;
      assert.ok(a.rarity < b.rarity || (a.rarity === b.rarity && a.order < b.order), `${e.id}: ${a.sa} (${a.rarity}) is listed before ${b.sa} (${b.rarity})`);
    }
  }
});

test('answers of every open prompt are the pack rows, unchanged: spelling, rarity, sense, source, head or tail, stems', () => {
  let stems = 0;
  let noSense = 0;
  for (const e of CATALOG) {
    const p = built(e);
    const fallback = PACK.glosses[e.gloss] as string;
    const byKey = new Map(p.answers.map((a) => [a.key, a]));
    assert.equal(byKey.size, p.answers.length, `${e.id}: an answer key twice`);
    const ownedStems = new Map<string, Answer>();
    for (const a of p.answers) {
      for (const s of a.stems) {
        assert.ok(!byKey.has(s), `${e.id}: stem ${s} of ${a.sa} is another answer's spelling`);
        assert.ok(!ownedStems.has(s), `${e.id}: stem ${s} is owned twice`);
        ownedStems.set(s, a);
        stems++;
      }
    }
    e.members.forEach((m, at) => {
      const w = word(m[0]);
      const a = byKey.get(spellingKey(w[0]));
      assert.ok(a, `${e.id}: ${w[0]} is a member but not an answer`);
      assert.equal(a.sa, w[0], `${e.id}: the display spelling is the pack's own string`);
      assert.deepEqual([a.rarity, a.order, a.tail], [m[1], at, m[1] >= TAIL_RARITY], `${e.id}: ${w[0]}`);
      assert.equal(a.ref, PACK.refs[m[2]], `${e.id}: source of ${w[0]}`);
      assert.equal(a.gloss, m[3] >= 0 ? PACK.glosses[m[3]] : fallback, `${e.id}: sense of ${w[0]}`);
      assert.ok(a.gloss.trim() !== '' && a.ref.trim() !== '', `${e.id}: ${w[0]} has no sense or no source`);
      // mastery only where the catalogue names a platform item
      assert.equal(a.senses.length, m[4] === null ? 0 : 1, `${e.id}: senses of ${w[0]}`);
      if (m[4] === null) noSense++;
      else {
        const s = a.senses[0] as Sense;
        const r = resolveId(m[4]);
        assert.equal(s.itemId, m[4]);
        assert.equal(s.level, r.level, `${e.id}: level of ${m[4]}`);
        assert.equal(s.skill, r.kind === 'shabda' ? 'shabdakosha' : r.skill, `${e.id}: skill of ${m[4]}`);
        assert.ok(s.gloss.trim() !== '');
      }
      // the level a learner is expected to know it at follows the rarity band
      assert.equal(a.level, m[1] >= TAIL_RARITY ? 5 : m[1] < 100 ? 1 : m[1] < 200 ? 2 : Math.max(3, a.senses[0]?.level ?? 3), `${e.id}: level of ${w[0]}`);
      // the stem: accepted for every row but a verb form or indeclinable, unless it is another answer's own spelling
      const stem = spellingKey(w[1]);
      if (w[2] === 'x') assert.deepEqual(a.stems, [], `${e.id}: the verb form ${w[0]} has a stem`);
      else if (stem !== a.key && !byKey.has(stem)) assert.ok(ownedStems.has(stem), `${e.id}: the stem ${w[1]} of ${w[0]} is accepted for no answer`);
      for (const s of a.stems) assert.equal(s, stem, `${e.id}: ${a.sa} owns the stem ${s}, its row says ${w[1]}`);
    });
    // a stem two answers share (two genders of one stem) goes to the better-scoring answer
    for (const m of e.members) {
      const w = word(m[0]);
      const owner = w[2] === 'x' ? undefined : ownedStems.get(spellingKey(w[1]));
      if (owner === undefined) continue;
      const other = byKey.get(spellingKey(w[0])) as Answer;
      assert.ok(other.tier <= owner.tier, `${e.id}: the stem ${w[1]} belongs to ${owner.sa} (tier ${owner.tier}) although ${other.sa} scores better (tier ${other.tier})`);
    }
    if (e.kind === 'verb') for (const a of p.answers) assert.deepEqual(a.stems, [], `${e.id}: ${a.sa}`);
  }
  assert.ok(stems > 5000 && noSense > 10000, `${stems} stems, ${noSense} kośa-only answers`);
});

test('every accepted spelling of an open prompt is valid NFC Devanagari, and check() takes each row by its nominative and by its stem', () => {
  let viaStem = 0;
  for (const e of CATALOG) {
    const p = built(e);
    for (const a of p.answers) {
      for (const s of [a.sa, a.key, ...a.stems]) {
        assert.equal(s, s.normalize('NFC'));
        assert.equal(validateDeva(s).ok, true, `${e.id}: ${s}`);
      }
    }
    // a sample of rows per prompt, spread over the bank (the whole sweep is match.test.ts's)
    const step = Math.max(1, Math.floor(e.members.length / 25));
    for (let i = 0; i < e.members.length; i += step) {
      const w = word((e.members[i] as MemberRow)[0]);
      const v = check(p, w[0], 1);
      assert.ok(v.kind === 'accepted' && v.via === 'exact' && v.answer.sa === w[0], `${e.id}: ${w[0]} → ${v.kind}`);
      if (w[2] === 'x' || spellingKey(w[1]) === spellingKey(w[0])) continue;
      const s = check(p, w[1], 1);
      assert.equal(s.kind, 'accepted', `${e.id}: the stem ${w[1]} of ${w[0]} → ${s.kind}`);
      if (s.kind === 'accepted' && s.via === 'stem') viaStem++;
    }
  }
  assert.ok(viaStem > 1000, `only ${viaStem} stems checked`);
});

// ── Fixtures: the catalogue is data ─────────────────────────────────────────────────────────

/** Runs `body` with extra prompts appended to the real catalogue (and extra word rows to the real pack), then puts the real files back. */
function withFixture<T>(extraWords: readonly WordRow[], extra: (firstNewWord: number) => KoshaPrompt[], body: () => T): T {
  const real = kosha();
  const words = [...real.pack.words, ...extraWords];
  try {
    installKosha({ ...real.pack, words }, [...real.catalog, ...extra(real.pack.words.length)]);
    return body();
  } finally {
    installKosha(real.pack, real.catalog, real.filterFile);
  }
}
/** A real catalogue prompt to borrow rows from: the first of its kind with at least `min` members. */
const donor = (kind: KoshaKind, min: number): KoshaPrompt => {
  const e = CATALOG.find((x) => x.kind === kind && x.members.length >= min);
  assert.ok(e, `no ${kind} prompt with ${min} members`);
  return e;
};

test('a new catalogue entry is a new prompt with no code change; an entry whose headId names no platform item stops the build of its prompt', () => {
  const from = donor('kind', 40);
  const members = from.members.slice(0, 40);
  const jewel = (members[39] as MemberRow)[0];
  const entry: KoshaPrompt = { id: 'kind:zz-fixture-new', kind: 'kind', title: 'Name a fixture', label: 'Fixtures', chip: null, gloss: from.gloss, daily: false, members, jewels: [jewel] };
  const broken: KoshaPrompt = { ...entry, id: 'kind:zz-fixture-broken', members: [[(members[0] as MemberRow)[0], 0, 0, -1, 'vocab:zz-no-such-word'], ...members.slice(1)] };
  const cell: KoshaPrompt = { ...entry, id: 'kind:zz-fixture-cell', members: [[(members[0] as MemberRow)[0], 0, 0, -1, 'shabda:rama-m:9.9'], ...members.slice(1)] };
  withFixture([], () => [entry, broken, cell], () => {
    const p = getPrompt(entry.id);
    assert.ok(p);
    assert.deepEqual([p.family, p.title, p.label, p.daily, p.grammar, p.head, p.answers.length], ['kind', 'Name a fixture', 'Fixtures', false, false, [], 40]);
    assert.deepEqual(p.tierCounts, [...specTierSizes(39), 1]);
    assert.equal(p.answers[39]?.key, spellingKey(word(jewel)[0]));
    assert.equal(check(p, word((members[3] as MemberRow)[0])[0], 1).kind, 'accepted');
    assert.throws(() => getPrompt(broken.id), /kośa pack: .*vocab:zz-no-such-word/);
    assert.throws(() => getPrompt(cell.id), /kośa pack: .*shabda:rama-m:9\.9/);
  });
  assert.equal(kosha().byId.has(entry.id), false, 'the fixture was not removed');
});

test('homographs: two rows of one spelling are one answer, tiered by its better-scoring membership; a prompt with no usable jewel gives its rarest word', () => {
  const from = donor('syn', 40);
  const base = from.members.slice(0, 30).map((m, i): MemberRow => [m[0], 300 + i * 10, m[2], m[3], null]);
  const twin = (base[2] as MemberRow)[0];
  const w = word(twin);
  // the same nominative as row `twin`, as another row (another gender), listed again as the rarest member
  const extraRow: WordRow = [w[0], w[1], w[2] === 'm' ? 'n' : 'm', 0];
  withFixture(
    [extraRow],
    (at) => [
      { id: 'syn:zz-fixture-twin', kind: 'syn', title: 'Name a twin', label: 'Twins', chip: null, gloss: from.gloss, daily: false, members: [...base, [at, 990, 0, -1, null]], jewels: [] },
      { id: 'syn:zz-fixture-twin-jewel', kind: 'syn', title: 'Name a twin jewel', label: 'Twin jewels', chip: null, gloss: from.gloss, daily: false, members: [...base, [at, 990, 0, -1, null]], jewels: [at] },
      { id: 'syn:zz-fixture-stray-jewel', kind: 'syn', title: 'Name a stray', label: 'Strays', chip: null, gloss: from.gloss, daily: false, members: base, jewels: [(from.members[35] as MemberRow)[0]] },
    ],
    () => {
      const p = getPrompt('syn:zz-fixture-twin');
      assert.ok(p);
      assert.equal(p.answers.length, 30, 'the spelling listed twice is one answer');
      const a = p.answers.find((x) => x.key === spellingKey(w[0]));
      assert.ok(a);
      assert.equal(a.rarity, 990, 'the rarer membership is kept: it scores better');
      // no jewel in the catalogue row: the rarest word is the jewel — here the twin
      assert.equal(a.tier, 5);
      assert.deepEqual(p.tierCounts, [...specTierSizes(29), 1]);
      const q = getPrompt('syn:zz-fixture-twin-jewel');
      assert.equal(q?.answers.find((x) => x.key === spellingKey(w[0]))?.tier, 5, 'a jewel row makes the spelling a jewel');
      // a jewel that is no member of the prompt is not an answer; the rarest member takes its place
      const s = getPrompt('syn:zz-fixture-stray-jewel');
      assert.ok(s);
      assert.equal(s.answers.length, 30);
      assert.deepEqual(s.answers.filter((x) => x.tier === 5).map((x) => x.key), [spellingKey(word((base[29] as MemberRow)[0])[0])]);
    },
  );
});

// ── Building in steps; the whole catalogue in another process ───────────────────────────────

const digestOf = (p: Prompt): string => String(hashString(p.answers.map((a) => `${a.key}|${a.sa}|${a.tier}|${a.rarity}|${a.stems.join('+')}|${a.gloss}|${a.ref}|${a.tail ? 1 : 0}|${a.senses.map((s) => s.itemId).join('+')}`).join(',')));

test('promptSteps(id) builds the same bank as getPrompt(id), also when the two interrupt each other; a bank dropped from the cache is rebuilt the same', () => {
  // by now every open prompt has been built once and content.ts has dropped all but the last 28
  const first = CATALOG[0] as KoshaPrompt;
  const again = getPrompt(first.id);
  assert.ok(again);
  assert.notEqual(again, built(first), 'the oldest bank is still cached (MAX_KEPT changed?) — the test below then proves nothing');
  assert.deepEqual(again, built(first), 'a rebuilt bank differs from the first build');
  const big = [...CATALOG].sort((a, b) => b.members.length - a.members.length).slice(0, 3);
  for (const e of [...big, ...CATALOG.slice(1, 6)]) {
    // drop it from the cache by building 28 others, then build it in steps
    for (const other of CATALOG.filter((x) => x.id !== e.id).slice(0, 30)) getPrompt(other.id);
    const steps = promptSteps(e.id);
    let n = 0;
    let r = steps.next();
    while (!r.done && n < 2) {
      n++;
      r = steps.next();
    }
    // interrupted: getPrompt must finish the same build, not start a second one
    const p = getPrompt(e.id);
    assert.ok(p);
    assert.equal(digestOf(p), digestOf(built(e)), `${e.id}: stepped build differs`);
    assert.deepEqual(p.tierCounts, built(e).tierCounts);
    while (!r.done) r = steps.next(); // the generator ends quietly once the bank is there
    assert.equal(getPrompt(e.id), p, `${e.id}: a finished step run replaced the bank`);
  }
  // run to the end without interruption, in more than one step for a big bank
  const e = big[0] as KoshaPrompt;
  for (const other of CATALOG.filter((x) => x.id !== e.id).slice(0, 30)) getPrompt(other.id);
  let count = 0;
  for (const _ of promptSteps(e.id)) count++;
  assert.ok(count >= 2 || e.members.length < 800, `${e.id}: built in ${count} steps`);
  assert.equal(digestOf(getPrompt(e.id) as Prompt), digestOf(built(e)));
  assert.deepEqual([...promptSteps('kind:zz-no-such-prompt')], []);
});

test('tiers do not depend on level, seed, build order or process: another process that builds everything in reverse, in steps, gets the same banks and the same word list', () => {
  const ids = promptInfos().map((i) => i.id);
  const line = ids
    .slice()
    .sort()
    .map((id) => {
      const p = isKoshaId(id) ? (KBY_ID.get(id) ?? getPrompt(id)) : getPrompt(id);
      assert.ok(p, id);
      return `${id}@${p.minLevel}:${digestOf(p)}`;
    })
    .join(';');
  const lex = lexicon();
  const lexLine = [...lex].map(([k, g]) => `${k}=${g}`).sort().join(';');
  const script = `
    import { loadKosha } from './src/games/shabda-sagara/kosha.ts';
    import { promptInfos, getPrompt, promptSteps, lexiconSteps, lexicon } from './src/games/shabda-sagara/content.ts';
    import { hashString } from './src/sdk/index.ts';
    await loadKosha();
    const ids = promptInfos().map((i) => i.id).reverse();
    const word = lexiconSteps();
    const digest = (p) => String(hashString(p.answers.map((a) => a.key + '|' + a.sa + '|' + a.tier + '|' + a.rarity + '|' + a.stems.join('+') + '|' + a.gloss + '|' + a.ref + '|' + (a.tail ? 1 : 0) + '|' + a.senses.map((s) => s.itemId).join('+')).join(',')));
    const out = new Map();
    for (const id of ids) { for (const _ of promptSteps(id)) word.next(); const p = getPrompt(id); out.set(id, id + '@' + p.minLevel + ':' + digest(p)); }
    for (const _ of word) { /* the rest of the word list, step by step */ }
    const lex = [...lexicon()].map(([k, g]) => k + '=' + g).sort().join(';');
    console.log(ids.length + ' ' + hashString(ids.slice().sort().map((id) => out.get(id)).join(';')) + ' ' + lexicon().size + ' ' + hashString(lex));
  `;
  const out = execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', script], { cwd: REPO, encoding: 'utf8' }).trim();
  assert.equal(out, `${ids.length} ${hashString(line)} ${lex.size} ${hashString(lexLine)}`, 'the other process built different banks, tiers or word list');
  assert.equal(getPrompt.length, 1, 'a prompt takes no level and no seed');
});

test('infoSteps (PRD 15c): run to its end in a fresh process, it leaves koshaInfos() and grammarInfos() equal to a cold call', () => {
  const digest = (xs: readonly unknown[]): number => hashString(JSON.stringify(xs));
  const script = `
    import { loadKosha } from './src/games/shabda-sagara/kosha.ts';
    import { infoSteps, koshaInfos, grammarInfos } from './src/games/shabda-sagara/content.ts';
    import { hashString } from './src/sdk/index.ts';
    await loadKosha();
    let n = 0;
    for (const _ of infoSteps()) n++;
    console.log(n + ' ' + hashString(JSON.stringify(koshaInfos())) + ' ' + hashString(JSON.stringify(grammarInfos())));
  `;
  const out = execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', script], { cwd: REPO, encoding: 'utf8' }).trim().split(' ');
  assert.ok(Number(out[0]) > 5, `infoSteps took ${out[0]} steps`);
  assert.deepEqual(out.slice(1), [String(digest(koshaInfos())), String(digest(grammarInfos()))]);
});

// ── The lexicon ("a real word, but not an answer here") ─────────────────────────────────────

test('lexicon: every kośa nominative and every stem of a declined row, every accepted spelling of every prompt, the number words and the game\'s own names', () => {
  const lex = lexicon();
  assert.equal(lexicon(), lex, 'built once');
  const missing: string[] = [];
  for (const w of PACK.words) {
    if (!lex.has(spellingKey(w[0]))) missing.push(w[0]);
    if (w[2] !== 'x' && !lex.has(spellingKey(w[1]))) missing.push(w[1]);
  }
  for (const p of KPROMPTS) for (const a of p.answers) for (const k of [a.key, ...a.stems]) if (!lex.has(k)) missing.push(`${p.id}: ${k}`);
  for (const i of grammarInfos()) for (const a of getPrompt(i.id)?.answers ?? []) for (const k of [a.key, ...a.stems]) if (!lex.has(k)) missing.push(`${i.id}: ${k}`);
  for (let n = 1; n <= 100; n++) for (const sa of [cardinal(n), ...cardinalVariants(n)]) if (!lex.has(spellingKey(sa))) missing.push(sa);
  for (const sa of LOCAL_SANSKRIT.slice(0, 15)) if (!lex.has(spellingKey(sa))) missing.push(sa);
  for (const sa of PLATFORM_WORDS) if (!lex.has(sa)) missing.push(sa);
  none(missing, 'known words the lexicon lacks');
  for (const [k, gloss] of lex) {
    assert.equal(k, spellingKey(k), `lexicon key ${k} is not a spellingKey`);
    assert.equal(typeof gloss, 'string');
  }
  // a platform word keeps its meaning; a kośa-only word is known with no meaning claimed here (its card says what it is)
  for (const v of VOCAB) if (!/\s/.test(v.sa)) assert.ok((lex.get(spellingKey(v.sa)) ?? '') !== '', `the vocab word ${v.sa} has no meaning in the lexicon`);
  const tailOnly = PACK.words.filter((w) => !PLATFORM_WORDS.has(spellingKey(w[0])));
  const silent = tailOnly.filter((w) => lex.get(spellingKey(w[0])) === '').length;
  assert.ok(tailOnly.length > 5000 && silent > tailOnly.length * 0.98, `${silent} of ${tailOnly.length} kośa-only words are known without a meaning`);
  // rejected beside accepted
  assert.equal(lex.has(spellingKey('गजगजगज')), false);
  assert.ok(lex.size > PACK.words.length, `${lex.size} spellings`);
});

// ── "Filed under …" ─────────────────────────────────────────────────────────────────────────

test('filedUnder: a word of one open prompt typed on another is told where it belongs — never a shape card, never the card it was typed on, nothing for a platform-only word', () => {
  const shapeLabels = new Set(ofKind('shape').map((e) => built(e).label));
  // every open, non-shape prompt that lists a spelling (by nominative or by stem), and how familiar it is there — gathered without content.ts
  const HOMES = new Map<string, { x: KoshaPrompt; rarity: number; hymn: boolean }[]>();
  for (const x of CATALOG) {
    if (x.kind === 'shape') continue;
    for (const y of x.members) {
      const row = word(y[0]);
      const hymn = HYMN_LOCI.has(PACK.refs[y[2]] ?? '');
      for (const k of new Set([spellingKey(row[0]), ...(row[2] === 'x' ? [] : [spellingKey(row[1])])])) HOMES.set(k, [...(HOMES.get(k) ?? []), { x, rarity: y[1], hymn }]);
    }
  }
  // round 14 (UX review P1-4): a hymn's name is a home only for a word typed on a card of gods
  const eligible = (hs: { x: KoshaPrompt; rarity: number; hymn: boolean }[], on?: string) => hs.filter((h) => !h.hymn || (on !== undefined && DEITY_CARDS.has(on)));
  let told = 0;
  let onlyShape = 0;
  for (const e of CATALOG) {
    const step = Math.max(1, Math.ceil(e.members.length / 3));
    for (let i = 0; i < e.members.length; i += step) {
      const m = e.members[i] as MemberRow;
      const w = word(m[0]);
      const all = HOMES.get(spellingKey(w[0])) ?? [];
      const homes = eligible(all);
      const label = filedUnder(w[0]);
      if (homes.length === 0) {
        onlyShape++;
        assert.equal(label, undefined, `${w[0]} is on shape cards (or, from this card, a hymn's card) only, yet filed under ${label}`);
        continue;
      }
      told++;
      const best = Math.min(...homes.map((h) => h.rarity));
      assert.ok(label !== undefined && homes.some((h) => h.rarity === best && built(h.x).label === label), `${w[0]}: filed under ${label}; it is best known on ${homes.filter((h) => h.rarity === best).map((h) => h.x.id).join(', ')}`);
      assert.ok(!shapeLabels.has(label), `${w[0]}: filed under the shape card ${label}`);
      // typed on its own card it is an answer; asked "where else?", the card itself is never named
      const others = eligible(all, e.id).filter((h) => h.x.id !== e.id);
      const elsewhere = filedUnder(w[0], e.id);
      if (others.length === 0) assert.equal(elsewhere, undefined, `${w[0]} is on ${e.id} only, yet filed under ${elsewhere}`);
      else assert.ok(elsewhere !== undefined && others.some((h) => built(h.x).label === elsewhere), `${w[0]} typed on ${e.id}: filed under ${elsewhere}`);
      // by its stem too
    }
  }
  assert.ok(told > 250, `${told} words placed`);
  assert.ok(onlyShape >= 0);
  // a platform word no open prompt lists: nothing to say
  const platformOnly = SHABDA.flatMap((p) => p.forms[2]?.[2] ?? []).find((f) => !PACK.words.some((w) => spellingKey(w[0]) === spellingKey(f) || spellingKey(w[1]) === spellingKey(f)));
  assert.ok(platformOnly, 'an instrumental plural that is no kośa word');
  assert.equal(filedUnder(platformOnly), undefined);
  assert.equal(filedUnder(''), undefined);
  assert.equal(filedUnder('गजगजगज'), undefined);
});

test('promptLabel: a short plural name from a title, for a catalogue without labels', () => {
  assert.equal(promptLabel('Name a word for water'), 'Words for water');
  assert.equal(promptLabel('Name a month or a season'), 'Months or seasons');
  assert.equal(promptLabel('Name a priest, an ascetic or a scholar'), 'Priests, ascetics or scholars');
  assert.equal(promptLabel('Name a tree'), 'Trees');
  assert.equal(promptLabel('Name an ornament'), 'Ornaments');
  assert.equal(promptLabel('Name a city'), 'Cities');
  assert.equal(promptLabel('Name a tree (not a species)'), 'Trees', 'the bracket is dropped');
  assert.equal(promptLabel('Name any instrumental form'), 'Instrumental forms');
  assert.equal(promptLabel('Dive deep.'), 'Dive deep', 'a title of another shape is kept, without its full stop');
  // on the real titles: never empty, never "Name …", no bracket, starts with a capital, and not longer than the title
  for (const e of CATALOG) {
    const label = promptLabel(e.title);
    assert.ok(label.trim() !== '' && !/^Name\b/.test(label) && !/[()]/.test(label), `${e.title} → ${label}`);
    assert.ok(label.length <= e.title.length + 3, `${e.title} → ${label}`);
    assert.equal(label.charAt(0), label.charAt(0).toUpperCase());
  }
  // a catalogue entry without a label gets this name
  const from = donor('kind', 30);
  withFixture([], () => [{ id: 'kind:zz-fixture-unlabelled', kind: 'kind', title: 'Name a fixture or a jig', chip: null, gloss: from.gloss, daily: false, members: from.members.slice(0, 30), jewels: [] }], () => {
    assert.equal(getPrompt('kind:zz-fixture-unlabelled')?.label, 'Fixtures or jigs');
  });
});

// ── Overlap of banks ────────────────────────────────────────────────────────────────────────

test('bankOverlap: the share of the smaller bank that the other also holds — symmetric, 1 with itself, 0 with a grammar prompt, re-counted here for sampled pairs', () => {
  const some = CATALOG.filter((_e, i) => i % 5 === 0);
  let high = 0;
  for (const a of some) {
    assert.equal(bankOverlap(a.id, a.id), 1);
    assert.equal(bankOverlap(a.id, 'vibhakti:3'), 0);
    assert.equal(bankOverlap('vibhakti:3', a.id), 0);
    assert.equal(bankOverlap(a.id, 'kind:zz-no-such-prompt'), 0);
    const mine = new Set(a.members.map((m) => m[0]));
    for (const b of CATALOG) {
      if (a === b) continue;
      const both = b.members.filter((m) => mine.has(m[0])).length;
      const want = both / Math.min(a.members.length, b.members.length);
      assert.equal(bankOverlap(a.id, b.id), want, `${a.id} × ${b.id}`);
      assert.equal(bankOverlap(b.id, a.id), want, `${b.id} × ${a.id}`);
      if (want > 0.5) high++;
    }
  }
  assert.equal(bankOverlap('vibhakti:3', 'vibhakti:3'), 1);
  // the catalogue does hold pairs that must never meet in a dive (a synonym set inside its class, a class inside a wider one)
  let pairs = 0;
  for (let i = 0; i < CATALOG.length; i++) for (let j = i + 1; j < CATALOG.length; j++) if (bankOverlap((CATALOG[i] as KoshaPrompt).id, (CATALOG[j] as KoshaPrompt).id) > 0.5) pairs++;
  assert.ok(pairs >= 3 && high >= 1, `${pairs} pairs of prompts share more than half of the smaller bank`);
});

// ── The swipe dictionary ────────────────────────────────────────────────────────────────────

test('swipeWords(): every kośa nominative and every platform spelling, weights 0–250, the same list whatever was played — never one prompt\'s bank', () => {
  const list = [...swipeWords()];
  const weight = new Map<string, number>();
  for (const w of list) {
    assert.ok(Number.isFinite(w.weight) && w.weight >= 0 && w.weight <= 250, `${w.text}: weight ${w.weight}`);
    assert.equal(w.text, spellingKey(w.text), `${w.text} is not in the platform spelling`);
    weight.set(w.text, Math.min(weight.get(w.text) ?? Infinity, w.weight));
  }
  const lex = lexicon();
  none(PACK.words.map((w) => spellingKey(w[0])).filter((k) => !weight.has(k)), 'kośa nominatives that cannot be swiped');
  none([...PLATFORM_WORDS].filter((k) => !weight.has(k)), 'platform spellings that cannot be swiped');
  none([...weight.keys()].filter((k) => !lex.has(k)), 'swipe words the lexicon does not know');
  // a kośa word weighs a quarter of its lowest rarity in any prompt
  const best = new Map<string, number>();
  for (const e of CATALOG) for (const m of e.members) best.set(spellingKey(nom(m)), Math.min(best.get(spellingKey(nom(m))) ?? Infinity, m[1]));
  let checked = 0;
  let exact = 0;
  for (const [k, r] of best) {
    // a spelling the platform also has is listed a second time with its platform rank: the lower weight counts
    assert.ok((weight.get(k) as number) <= r / 4, `${k}: rarity ${r}, weight ${weight.get(k)}`);
    if (PLATFORM_WORDS.has(k) || lex.get(k) !== '') continue;
    checked++;
    if (weight.get(k) !== r / 4) assert.ok(Math.abs((weight.get(k) as number) - r / 4) < 100, `${k}: rarity ${r}, weight ${weight.get(k)}`);
    else exact++;
  }
  assert.ok(checked > 5000 && exact > checked * 0.98, `${exact} of ${checked} kośa-only words weigh a quarter of their rarity`);
  // the dictionary is the whole word list: larger than any bank, and the same after a prompt has been "played"
  const largest = Math.max(...CATALOG.map((e) => e.members.length));
  assert.ok(weight.size > largest * 3, `${weight.size} swipe words, the largest bank has ${largest}`);
  getPrompt((CATALOG[3] as KoshaPrompt).id);
  const second = [...swipeWords()];
  assert.equal(second.length, list.length);
  assert.deepEqual(second.slice(0, 500), list.slice(0, 500));
  assert.equal(swipeWords.length, 0, 'swipeWords takes no prompt');
  // familiar words outrank rare ones: the first-year words weigh less than the tail on average
  const avg = (ks: string[]): number => ks.reduce((s, k) => s + (weight.get(k) ?? 0), 0) / Math.max(1, ks.length);
  const easy = [...best].filter(([, r]) => r < 100).map(([k]) => k);
  const tail = [...best].filter(([, r]) => r >= TAIL_RARITY).map(([k]) => k);
  assert.ok(avg(easy) < 40 && avg(tail) > 75, `first-year words weigh ${avg(easy).toFixed(0)}, tail words ${avg(tail).toFixed(0)}`);
});

// ── Packs ───────────────────────────────────────────────────────────────────────────────────

test('packs: Mixed, one per open kind, and Grammar from level 2; every family is in Mixed or in Grammar, never both', () => {
  assert.deepEqual([...PACKS], ['all', 'syn', 'kind', 'lore', 'shape', 'verb', 'grammar']);
  assert.deepEqual(PACK_MIN_LEVEL, { all: 1, syn: 1, kind: 1, lore: 1, shape: 1, verb: 1, grammar: 2 });
  assert.deepEqual([...PACK_FAMILIES.all], [...KOSHA_FAMILIES]);
  assert.deepEqual([...PACK_FAMILIES.grammar], [...GRAMMAR_FAMILIES]);
  for (const k of KOSHA_KINDS) assert.deepEqual([...PACK_FAMILIES[k]], [k]);
  for (const f of FAMILIES) assert.equal(Number(PACK_FAMILIES.all.includes(f)) + Number(PACK_FAMILIES.grammar.includes(f)), 1, f);
});

// ════════════════════════════════════════════════════════════════════════════════════════════
// The grammar pack: version 1's eight form families, with version 1's assertions
// ════════════════════════════════════════════════════════════════════════════════════════════

const GINFOS = grammarInfos();
/** Every grammar prompt, built once. Their ids come from the platform packs and are stable. */
const GPROMPTS: readonly Prompt[] = GINFOS.map((i) => {
  const p = getPrompt(i.id);
  assert.ok(p, `grammarInfos() lists ${i.id} but getPrompt() cannot build it`);
  return p;
});
const GBY_ID = new Map(GPROMPTS.map((p) => [p.id, p]));
const prompt = (id: string): Prompt => {
  const p = GBY_ID.get(id);
  assert.ok(p, `no grammar prompt ${id}`);
  return p;
};
const ofFamily = (f: Family): Prompt[] => GPROMPTS.filter((p) => p.family === f);
const answer = (p: Prompt, sa: string): Answer => {
  const a = p.answers.find((x) => x.key === spellingKey(sa));
  assert.ok(a, `${p.id}: ${sa} is not in the bank`);
  return a;
};
/** The vocabulary entries the word prompts draw on: single typed words of the four open word classes. */
const WORD_ENTRIES = VOCAB.filter((v) => ['noun', 'adjective', 'verb', 'avyaya'].includes(v.pos) && !/[\s-]/.test(v.sa));

test('grammar pack: the pinned inventory; every prompt is a grammar prompt, never daily, one sentence beginning "Name ", with platform answers only', () => {
  assert.equal(grammarInfos(), GINFOS, 'grammarInfos() is computed once');
  assert.equal(GINFOS.length, GRAMMAR_PINNED.total, 'pinned: update GRAMMAR_PINNED when a platform pack or a rule changes');
  assert.deepEqual(LEVELS.map((l) => GINFOS.filter((i) => i.minLevel <= l).length), GRAMMAR_PINNED.byLevel);
  assert.deepEqual(Object.fromEntries(GRAMMAR_FAMILIES.map((f) => [f, GINFOS.filter((i) => i.family === f).length])), GRAMMAR_PINNED.byFamily);
  for (const i of GINFOS) {
    const p = prompt(i.id);
    assert.deepEqual([p.id, p.family, p.grammar, p.daily], [i.id, i.family, true, false], i.id);
    assert.deepEqual([i.daily, i.size, i.easy, i.heads, [...i.jewels]], [false, 0, 0, 0, []], `${i.id}: info`);
    assert.ok(isGrammar(p.family) && !isKoshaId(p.id), i.id);
    assert.equal(getPrompt(i.id), p, `${i.id}: a grammar bank is built once and kept`);
    assert.match(p.title, /^Name \S/, `${i.id}: title`);
    assert.ok(!/[.!?]$/.test(p.title) && p.title.split(/\s+/).length <= 12, `${i.id}: "${p.title}"`);
    // the short name is the sentence without "Name"
    const rest = p.title.replace(/^Name\s+/, '');
    assert.equal(p.label, rest.charAt(0).toUpperCase() + rest.slice(1), i.id);
    for (const a of p.answers) {
      assert.equal(a.tail, false, `${i.id}: ${a.sa} is marked kośa-only`);
      assert.match(a.ref, /^pack:(vocab|shabda|dhatu|samasa)$/, `${i.id}: source of ${a.sa}`);
      assert.equal(a.ref, `pack:${(a.senses[0] as Sense).itemId.split(':')[0]}`, `${i.id}: source of ${a.sa}`);
      assert.equal(a.gloss, (a.senses[0] as Sense).gloss, `${i.id}: sense of ${a.sa}`);
    }
  }
  assert.equal(getPrompt('vibhakti:9'), undefined);
});

test('grammar pack: every bank has at least MIN_BANK answers, keys are unique and each answer is internally consistent', () => {
  assert.equal(MIN_BANK, 8);
  assert.equal(MIN_REACHABLE, 6);
  let answers = 0;
  for (const p of GPROMPTS) {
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
    for (const h of p.head) assert.equal(validateDeva(h).ok, true, `${p.id}: head ${h}`);
    for (const a of p.answers) {
      for (const s of [a.sa, a.key, ...a.stems]) {
        assert.equal(s, s.normalize('NFC'), `${p.id}: ${s} is not NFC`);
        assert.equal(validateDeva(s).ok, true, `${p.id}: ${s}`);
        assert.ok(!/[\s\-।॥०-९]/.test(s), `${p.id}: ${JSON.stringify(s)} is not a single typed word`);
      }
    }
  }
  assert.ok(answers > 20000, `only ${answers} answers in the grammar banks`);
});

/** The skill a reading is filed under: the pack's own, except where the prompt asks for the word in another role. */
function expectedSkill(r: Resolved, family: Family): Skill {
  if (r.kind === 'shabda') return family === 'vibhakti' || family === 'shabda' ? 'vibhakti' : 'shabdakosha';
  if (r.kind === 'vocab' && family === 'vibhakti') return 'vibhakti'; // a neuter noun's dictionary form as its द्वितीया
  return r.skill;
}

test('grammar pack provenance: every sense id matches a documented pattern and resolves to a pack cell that holds the spelling', () => {
  const seen: Record<IdKind, number> = { vocab: 0, shabda: 0, verb: 0, krt: 0, prefixed: 0, samasa: 0 };
  for (const p of GPROMPTS) {
    for (const a of p.answers) {
      const packStems = new Set<string>();
      for (const s of a.senses) {
        const r = resolve(s);
        seen[r.kind]++;
        assert.ok(keysOf(r.forms).has(a.key), `${p.id}: ${a.sa} is not among the forms of ${s.itemId} (${r.forms.join(', ')})`);
        assert.equal(s.level, r.level, `${p.id}: level of ${s.itemId}`);
        assert.equal(s.skill, expectedSkill(r, p.family), `${p.id}: skill of ${s.itemId}`);
        assert.ok(s.gloss.trim().length > 0, `${p.id}: ${s.itemId} has no gloss`);
        if (r.stem !== undefined) packStems.add(spellingKey(r.stem));
        if (r.kind === 'vocab') assert.equal(s.gender, VOCAB_BY_ID.get(r.parts[0] ?? '')?.gender, `${p.id}: gender of ${s.itemId}`);
        if (r.kind === 'shabda' && s.gender !== undefined) assert.equal(s.gender, SHABDA_BY_ID.get(r.parts[0] ?? '')?.gender, `${p.id}: gender of ${s.itemId}`);
      }
      // the display spelling is one of the pack's own strings, not a normalised or rebuilt one
      assert.ok(a.senses.some((s) => resolve(s).forms.includes(a.sa)), `${p.id}: display spelling ${a.sa} is not a pack string`);
      for (const stem of a.stems) assert.ok(packStems.has(stem), `${p.id}: stem ${stem} of ${a.sa} is not the pack stem of any of its senses`);
    }
  }
  for (const [kind, n] of Object.entries(seen)) assert.ok(n > 0, `no ${kind} sense was checked`);
  assert.throws(() => resolveId('dhatu:path-1p:lit.P.1.1'));
  assert.throws(() => resolveId('sankhya:5'), 'the number prompts are retired');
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
  switch (kind) {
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

test('grammar form prompts hold exactly the pack cells they ask for: nothing that does not fit, nothing left out', () => {
  const kinds = new Set<string>();
  for (const p of GPROMPTS) {
    const want = exactKeys(p);
    if (want === null) continue;
    kinds.add(p.id.split(':')[0] ?? '');
    const have = new Set(p.answers.map((x) => x.key));
    assert.deepEqual(sorted(have).filter((k) => !want.has(k)), [], `${p.id}: answers that do not fit the prompt`);
    assert.deepEqual(sorted(want).filter((k) => !have.has(k)), [], `${p.id}: pack items that fit the prompt but are missing from the bank`);
  }
  assert.deepEqual(sorted(kinds), ['dhatu', 'krt', 'lakara', 'purusha', 'samasa', 'sarvanama', 'shabda', 'upa', 'vacana', 'vibhakti']);
});

test('gender prompts: every answer is a noun of that gender (and stem ending) in its dictionary form, and every such pack noun is an answer', () => {
  let answers = 0;
  let needed = 0;
  const linga = GPROMPTS.filter((p) => exactKeys(p) === null);
  assert.deepEqual(sorted(new Set(linga.map((p) => p.family))), ['linga']);
  for (const p of linga) {
    const [, g, end] = p.id.split(':');
    for (const a of p.answers) {
      answers++;
      for (const s of a.senses) {
        const r = resolve(s);
        assert.equal(s.gender, g, `${p.id}: ${a.sa} is ${s.gender}`);
        const v = r.kind === 'vocab' ? VOCAB_BY_ID.get(r.parts[0] ?? '') : undefined;
        const table = r.kind === 'shabda' ? SHABDA_BY_ID.get(r.parts[0] ?? '') : undefined;
        assert.ok(v !== undefined || table !== undefined, `${p.id}: ${a.sa} is neither a vocab word nor a table word`);
        if (v !== undefined) assert.equal(v.pos, 'noun', `${p.id}: ${a.sa}`);
        if (table !== undefined) assert.ok(table.kind === 'noun' && table.citation === a.sa, `${p.id}: ${a.sa} is not the citation form of a noun table`);
        if (end !== undefined) assert.ok(devaToSlp1(r.stem ?? '').endsWith(end), `${p.id}: stem ${r.stem}`);
      }
    }
    const have = new Set(p.answers.map((x) => x.key));
    const required = [
      ...WORD_ENTRIES.filter((v) => v.pos === 'noun' && v.gender === g && (end === undefined || devaToSlp1(v.stem ?? '').endsWith(end))).map((v) => v.sa),
      ...SHABDA.filter((x) => x.kind === 'noun' && !x.genderless && x.gender === g && (end === undefined || devaToSlp1(x.stem).endsWith(end)) && (x.forms[0] ?? []).some((cell) => cell.includes(x.citation))).map((x) => x.citation),
    ];
    for (const sa of required) {
      needed++;
      assert.ok(have.has(spellingKey(sa)), `${p.id}: the pack noun ${sa} fits the prompt but is not an answer`);
    }
  }
  assert.ok(answers > 1000 && needed > 1000, `${answers} answers, ${needed} required words`);
  // rejected beside accepted
  assert.equal(check(prompt('linga:m'), 'गजः', 2).kind, 'accepted');
  assert.equal(check(prompt('linga:f'), 'गजः', 2).kind, 'refused');
  assert.equal(check(prompt('linga:n'), 'फलम्', 2).kind, 'accepted');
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

test('grammar form families cover the packs: every dhātu of level ≤ 2, every paradigm with a big enough bank, every compound type', () => {
  const withPrompt = new Set(ofFamily('shabda').map((p) => p.id.slice('shabda:'.length)));
  const tooSmall = SHABDA.filter((p) => keysOf(p.forms.flat(2)).size < MIN_BANK).map((p) => p.id);
  assert.deepEqual(sorted(SHABDA.map((p) => p.id).filter((id) => !withPrompt.has(id))), sorted(tooSmall));
  assert.equal(withPrompt.size + tooSmall.length, SHABDA.length);
  assert.deepEqual(sorted(ofFamily('dhatu').map((p) => p.id)), sorted(DHATUS.filter((d) => d.level <= 2).map((d) => `dhatu:${d.id}`)));
  assert.equal(ofFamily('samasa').length, Object.keys(SAMASA_TYPES).length);
  assert.equal(ofFamily('upasarga').filter((p) => p.id !== 'upa:any').length, 9, '9 upasargas with ≥ 8 verbs');
});

test('grammar levels: the info\'s level equals the built prompt\'s (the lazy families use a rule, not a build), and a prompt offered at L has ≥ MIN_REACHABLE answers of level ≤ L', () => {
  let offered = 0;
  for (const i of GINFOS) {
    const p = prompt(i.id);
    assert.equal(i.minLevel, p.minLevel, `${i.id}: info says L${i.minLevel}, the built bank says L${p.minLevel}`);
    const reachable = (l: number): number => p.answers.filter((a) => a.level <= l).length;
    for (const l of LEVELS) {
      if (l < p.minLevel) continue;
      offered++;
      assert.ok(reachable(l) >= MIN_REACHABLE, `${p.id} is offered at L${l} with only ${reachable(l)} answers a level-${l} player has met`);
    }
  }
  assert.ok(offered > 600, String(offered));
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

// ── Tiers: the tables, and the grammar pack's rule ──────────────────────────────────────────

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
  assert.equal(MISS_EMOJI, '⬛');
  assert.equal(YOJANAS_PER_POINT, 200, 'depth doubled in 2.7.2 (PRD 25d)');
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
  // each jewel sinks the diver exactly two worlds (2.7.2); four reach पातालम्, and deeper stays there
  for (let jewels = 0; jewels <= 7; jewels++) assert.equal(zoneFor(jewels * MAX_TIER_POINTS * YOJANAS_PER_POINT), ZONES[Math.min(7, 2 * jewels)]);
  assert.equal(FLOOR_DEPTH, 70000);
  assert.equal(zoneFor(9900).sa, 'समुद्रः');
  assert.equal(zoneFor(10000).sa, 'अतलम्');
  assert.equal(zoneFor(69900).sa, 'रसातलम्');
  assert.equal(zoneFor(-5).sa, 'समुद्रः');
  assert.equal(zoneFor(1e9).sa, 'पातालम्');
});

test('grammar tiers: jewelCount, the starting point of the jewel cut, is 1.2 % of the bank, at least 1 and at most 30', () => {
  assert.deepEqual([1, 8, 41, 120, 125, 208, 433, 2336, 2486, 2500, 4159, 100000].map(jewelCount), [1, 1, 1, 1, 2, 2, 5, 28, 30, 30, 30, 30]);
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
/** The largest top score class that is taken whole as jewels: 15 % of the bank, at least 3, at most 40. */
const classLimit = (n: number): number => Math.min(MAX_JEWELS, Math.max(3, Math.floor(n * 0.15)));

test('grammar tiers: all six tiers non-empty, 1–40 रत्नम्, tierCounts that match the answers; a top score class is jewels together when it is small enough, and no cut runs through a class', () => {
  let moved = 0;
  let widened = 0;
  for (const p of GPROMPTS) {
    const n = p.answers.length;
    const counts = [0, 0, 0, 0, 0, 0];
    for (const a of p.answers) counts[a.tier] = (counts[a.tier] ?? 0) + 1;
    assert.deepEqual(p.tierCounts, counts, `${p.id}: tierCounts`);
    for (const t of TIERS) assert.ok((p.tierCounts[t.id] ?? 0) > 0, `${p.id}: no ${t.en} answer (${p.tierCounts.join(' ')})`);
    const jewels = p.tierCounts[5] ?? 0;
    assert.ok(jewels >= 1 && jewels <= MAX_JEWELS, `${p.id}: ${jewels} jewels`);
    const c = boundaryClass(p);
    assert.equal(c.others, 0, `${p.id}: the jewel cut runs through the class of score ${c.score}`);
    if (jewels !== jewelCount(n)) moved++;
    if (jewels > jewelCount(n)) {
      widened++;
      assert.ok(jewels <= classLimit(n), `${p.id}: ${jewels} jewels in a bank of ${n} (limit ${classLimit(n)})`);
      assert.ok(n - jewels >= 5, `${p.id}: only ${n - jewels} answers are not jewels`);
    }
  }
  assert.ok(moved >= 10 && widened >= 5, `the cut was moved in ${moved} prompts, widened in ${widened}`);
  // all the duals of the level-4 stems are jewels together among the instrumental forms
  const tritiya = prompt('vibhakti:3');
  assert.equal(tritiya.tierCounts[5], 31);
  for (const a of tritiya.answers.filter((x) => x.tier === 5)) assert.ok(a.senses.every((s) => s.itemId.endsWith('.2')), `${a.sa} is a jewel of तृतीया but not a dual`);
  // a small bank must not turn half of itself into jewels
  assert.deepEqual(
    ['upa:pra', 'upa:anu', 'upa:ud'].map((id) => [id, prompt(id).answers.length, prompt(id).tierCounts[5]]),
    [
      ['upa:pra', 22, 1],
      ['upa:anu', 8, 1],
      ['upa:ud', 11, 1],
    ],
  );
  // no two compounds of a type share a score
  for (const p of ofFamily('samasa')) {
    const scores = p.answers.map((a) => a.rarity);
    assert.equal(new Set(scores).size, scores.length, `${p.id}: two compounds share a score`);
  }
});

test('grammar tiers: the shares of the five lower tiers are near 14 · 10 · 28 · 28 · 20 %; answers run from most to least familiar, ties in pack order, and the tier never falls', () => {
  const cuts = [0.14, 0.24, 0.52, 0.8, 1];
  let checked = 0;
  let ties = 0;
  for (const p of GPROMPTS) {
    for (let i = 1; i < p.answers.length; i++) {
      const a = p.answers[i - 1] as Answer;
      const b = p.answers[i] as Answer;
      assert.ok(a.rarity <= b.rarity, `${p.id}: ${a.sa} (${a.rarity}) is listed before ${b.sa} (${b.rarity})`);
      assert.ok(a.tier <= b.tier, `${p.id}: ${a.sa} is tier ${a.tier} but the rarer ${b.sa} is tier ${b.tier}`);
      if (a.rarity !== b.rarity) continue;
      ties++;
      assert.ok(a.order < b.order || (a.order === b.order && a.key < b.key), `${p.id}: the tie between ${a.sa} and ${b.sa} is not in pack order`);
    }
    const rest = p.answers.length - (p.tierCounts[5] ?? 0);
    if (rest < 40) continue;
    checked++;
    const reach = Math.max(1, Math.round(rest * 0.08));
    let end = 0;
    cuts.forEach((f, t) => {
      end += p.tierCounts[t] ?? 0;
      assert.ok(Math.abs(end - rest * f) <= reach + 1, `${p.id}: tiers 0–${t} end at ${end} of ${rest}, expected about ${(rest * f).toFixed(1)} (± ${reach})`);
    });
  }
  assert.ok(checked > 100 && ties > 500, `${checked} banks, ${ties} ties`);
});

test('grammar tiers: pinned sanity cases — a level-1 root\'s present "he / she" form is फेनः, a dual is rarer than its singular, the stem on a card is the cheapest answer', () => {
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
  let pairs = 0;
  for (const p of ofFamily('shabda')) {
    const par = SHABDA_BY_ID.get(p.id.slice('shabda:'.length));
    assert.ok(par);
    const numbersOf = (a: Answer): Set<string> => new Set(a.senses.map((s) => s.itemId.split('.')[1] ?? ''));
    const display = (v: number, n: number): Answer | undefined => {
      const first = par.forms[v - 1]?.[n - 1]?.[0];
      const a = first === undefined ? undefined : p.answers.find((x) => x.key === spellingKey(first));
      return a && numbersOf(a).size === 1 ? a : undefined;
    };
    for (let v = 1; v <= 8; v++) {
      const [sg, du, pl] = [display(v, 1), display(v, 2), display(v, 3)];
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
  assert.equal(answer(rama, 'राम').tier, 0, 'the stem on the card is the vocative');
  assert.deepEqual(answer(rama, 'रामाभ्याम्').senses.map((s) => s.itemId), ['shabda:rama-m:3.2', 'shabda:rama-m:4.2', 'shabda:rama-m:5.2']);
  assert.deepEqual(answer(prompt('vibhakti:4'), 'रामाभ्याम्').senses.map((s) => s.itemId), ['shabda:rama-m:4.2']);
  // the word printed on a grammar card's own chip is its most familiar answer, and the one a hint does not name
  const wrong: string[] = [];
  let chips = 0;
  for (const p of GPROMPTS) {
    for (const k of p.generic) assert.ok(p.answers.some((a) => a.key === k), `${p.id}: generic ${k} is not an answer`);
    for (const h of p.head) {
      const i = p.answers.findIndex((x) => x.key === spellingKey(h));
      if (i < 0) continue;
      chips++;
      if (i !== 0 || p.answers[i]?.tier !== 0) wrong.push(`${p.id}: ${h} is answer #${i + 1}, tier ${p.answers[i]?.tier}`);
      if (['shabda', 'samasa'].includes(p.family) && h === p.head[0]) assert.ok(p.generic.includes(spellingKey(h)), `${p.id}: the chip ${h} is an answer but a hint may name it`);
    }
  }
  assert.ok(chips >= 40, `only ${chips} chips are answers`);
  assert.deepEqual(wrong, []);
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
  const pinned = ['शब्दसागरः', 'फेनः', 'शुक्तिः', 'मत्स्यः', 'प्रवालः', 'मुक्ता', 'रत्नम्', 'समुद्रः', 'अतलम्', 'वितलम्', 'सुतलम्', 'तलातलम्', 'महातलम्', 'रसातलम्', 'पातालम्', 'क्त्वा', 'तुमुन्', 'क्त', 'योजनानि', 'कोशात्', 'निमज्ज', 'आरभस्व', 'अग्रिमम्', 'फलम्', 'समापय', 'प्रतिगच्छ', 'सं', 'अमरकोशः', 'रामायणम्', 'महाभारतम्', 'ब्रह्माण्डपुराणम्'];
  assert.deepEqual([...LOCAL_SANSKRIT], pinned, 'a change here needs PRD.md, REVIEW.md and a human reviewer');
  assert.equal(new Set(LOCAL_SANSKRIT).size, LOCAL_SANSKRIT.length, 'no string twice');
  for (const s of LOCAL_SANSKRIT) {
    assert.equal(s, s.normalize('NFC'), `${s} is not NFC`);
    assert.equal(validateDeva(s).ok, true, `${s}: ${validateDeva(s).errors.join('; ')}`);
    assert.match(s, /^[ऀ-ॿ]+$/, `${s} holds something that is not Devanagari`);
  }
  const fromPrd = tableStrings(PRD, /^### Game-local Sanskrit/m, 0);
  assert.equal(fromPrd.length, 31, `the PRD table lists ${fromPrd.length} strings`);
  assert.deepEqual(sorted(fromPrd), sorted(LOCAL_SANSKRIT), 'PRD.md → Game-local Sanskrit and content.ts disagree');
  // the list is assembled from the constants the game actually shows
  assert.equal(TITLE_SA, 'शब्दसागरः');
  assert.deepEqual([...LOCAL_SANSKRIT], [TITLE_SA, ...TIERS.map((t) => t.sa), ...ZONES.map((z) => z.sa), KRT.ktva.sa, KRT.tumun.sa, KRT.kta.sa, ...Object.values(WORDS).map((w) => w.sa), ...WORKS.map(([, sa]) => sa)]);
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

