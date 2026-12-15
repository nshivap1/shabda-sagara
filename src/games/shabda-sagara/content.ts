/**
 * Śabdasāgaraḥ — prompts and answer banks.
 *
 * Every answer is a display or accepted form of a verified pack (`@content/vocab`, `shabda`,
 * `dhatu`, `samasa`) or the output of `cardinal` / `cardinalVariants`. Nothing here declines,
 * conjugates or joins anything. The only hand-typed Sanskrit is the short list at the top
 * (title, tier names, the lower worlds, three kṛt suffix names), which is mirrored in PRD.md and
 * REVIEW.md and pinned by content.test.ts.
 */
import { DHATUS, LAKARAS, PREFIXED, type DhatuEntry } from '@content/dhatu';
import { SAMASAS, SAMASA_TYPES } from '@content/samasa';
import { SANDHI_EXAMPLES } from '@content/sandhi';
import { SENTENCES } from '@content/sentences';
import { SHABDA, type ShabdaParadigm } from '@content/shabda';
import { VERSES } from '@content/subhashita';
import { GENDER_NAMES, LAKARA_NAMES, PURUSHA_NAMES, VACANA_NAMES, VIBHAKTI_NAMES, type Gender, type Lakara, type Pada, type Purusha, type Vacana, type Vibhakti } from '@content/types';
import { VOCAB, VOCAB_CATEGORIES, type VocabEntry } from '@content/vocab';
import { aksharaParts, cardinal, cardinalVariants, devaToSlp1, ordinal, spellingKey as rawSpellingKey, splitAksharas } from '@sanskrit';
import type { Level, Skill } from '@sdk';

// ── Game-local Sanskrit (see PRD.md → Content, and REVIEW.md) ───────────────────────────────

export const TITLE_SA = 'शब्दसागरः';

export type TierId = 0 | 1 | 2 | 3 | 4 | 5;

export interface Tier {
  id: TierId;
  /** Devanagari name. */
  sa: string;
  en: string;
  emoji: string;
  points: number;
  /** Krillion's name for the same tier (for the help text and the PRD). */
  after: string;
  /** One line shown on the reveal card. */
  line: string;
}

export const TIERS: readonly Tier[] = [
  { id: 0, sa: 'फेनः', en: 'foam', emoji: '🫧', points: 10, after: 'Plankton', line: 'One of the best-known answers on this card. It floats.' },
  { id: 1, sa: 'शुक्तिः', en: 'shell', emoji: '🐚', points: 15, after: 'Too Clever', line: 'It shone like silver — but it is still a well-known answer here.' },
  { id: 2, sa: 'मत्स्यः', en: 'fish', emoji: '🐟', points: 30, after: 'Schooler', line: 'A real move away from the obvious.' },
  { id: 3, sa: 'प्रवालः', en: 'coral', emoji: '🪸', points: 60, after: 'Rare', line: 'In the rarer half of this card.' },
  { id: 4, sa: 'मुक्ता', en: 'pearl', emoji: '🦪', points: 85, after: 'Deep Cut', line: 'A deep find: among the rarest answers on this card.' },
  { id: 5, sa: 'रत्नम्', en: 'jewel', emoji: '💎', points: 100, after: 'One in a Krillion', line: 'A jewel of this prompt. One whole world deeper.' },
];
export const MISS_EMOJI = '✖️';
export const MAX_TIER_POINTS = 100;

/** One point is this many yojanas of depth (Krillion: 10 m). */
export const YOJANAS_PER_POINT = 100;

export interface Zone {
  sa: string;
  en: string;
  /** Depth (yojanas) at which the zone begins. */
  from: number;
}

/** The sea, then the seven lower worlds, ten thousand yojanas apart (Bhāgavata Purāṇa 5.24.7). */
export const ZONES: readonly Zone[] = [
  { sa: 'समुद्रः', en: 'the sea', from: 0 },
  { sa: 'अतलम्', en: 'the first lower world', from: 10000 },
  { sa: 'वितलम्', en: 'the second lower world', from: 20000 },
  { sa: 'सुतलम्', en: 'the third lower world', from: 30000 },
  { sa: 'तलातलम्', en: 'the fourth lower world', from: 40000 },
  { sa: 'महातलम्', en: 'the fifth lower world', from: 50000 },
  { sa: 'रसातलम्', en: 'the sixth lower world', from: 60000 },
  { sa: 'पातालम्', en: 'the seventh and lowest world', from: 70000 },
];

export type KrtSuffix = 'ktva' | 'tumun' | 'kta';
export const KRT: Readonly<Record<KrtSuffix, { sa: string; en: string; ask: string; note: string }>> = {
  ktva: { sa: 'क्त्वा', en: 'gerund', ask: 'A gerund, “having done …”', note: 'Without a prefix. It ends in -tvā (by sandhi also -ṭvā, -dhvā, -ḍhvā); the -ya forms of prefixed verbs do not count here.' },
  tumun: { sa: 'तुमुन्', en: 'infinitive', ask: 'An infinitive, “to do …”', note: 'Without a prefix. It ends in -tum (by sandhi also -ṭum, -dhum, -ḍhum).' },
  kta: { sa: 'क्त', en: 'past participle', ask: 'A past participle, “done …”, in the masculine singular', note: 'Without a prefix. It ends in -taḥ or -naḥ (by sandhi also -ṭaḥ, -dhaḥ, -ḍhaḥ, -ṇaḥ), and a few roots have their own.' },
};

/** Every hand-typed Devanagari string of the game, for the tests and REVIEW.md. */
export const LOCAL_SANSKRIT: readonly string[] = [TITLE_SA, ...TIERS.map((t) => t.sa), ...ZONES.map((z) => z.sa), ...Object.values(KRT).map((k) => k.sa)];

// ── Types ───────────────────────────────────────────────────────────────────────────────────

export type Family = 'cat' | 'adi' | 'linga' | 'aksharas' | 'sankhya' | 'vibhakti' | 'shabda' | 'lakara' | 'dhatu' | 'krt' | 'upasarga' | 'samasa';
export const FAMILIES: readonly Family[] = ['cat', 'adi', 'linga', 'aksharas', 'sankhya', 'vibhakti', 'shabda', 'lakara', 'dhatu', 'krt', 'upasarga', 'samasa'];

/** One reading of an answer: the pack fact behind it. */
export interface Sense {
  /** Stable mastery id, e.g. `vocab:gaja`, `shabda:rama-m:3.1`, `dhatu:gam-1p:lan.P.1.1`. */
  itemId: string;
  skill: Skill;
  /** English description; may contain Devanagari (render with SaMixed). */
  gloss: string;
  level: Level;
  gender?: Gender;
}

export interface Answer {
  /** `spellingKey` of the display spelling; unique within a prompt. */
  key: string;
  /** Display spelling (Devanagari). */
  sa: string;
  /** Other accepted spellings (bare stems), as `spellingKey`s. Never contains `key`. */
  stems: string[];
  senses: Sense[];
  /** Lowest content level among the senses. */
  level: Level;
  emoji?: string;
  /** Familiarity score: lower = better known. */
  rarity: number;
  /** Position in the packs' teaching order: decides between answers of the same score. */
  order: number;
  tier: TierId;
}

export interface Prompt {
  id: string;
  family: Family;
  /** Lowest player level at which the prompt is offered. */
  minLevel: Level;
  /** Sanskrit labels from the packs shown as chips (never joined into a phrase). */
  head: string[];
  /** Short English title, e.g. “Animals”. */
  title: string;
  /** The instruction, e.g. “Name one.” */
  ask: string;
  /** Small print under the instruction. */
  note?: string;
  /** Answers sorted from most to least familiar. */
  answers: Answer[];
  /** Keys of answers a hint should not point at (the topic's own name: "animal" for Animals). */
  generic: string[];
  /** Number of answers in each tier (index = TierId). */
  tierCounts: number[];
}

interface Raw {
  sa: string;
  stem?: string;
  sense: Sense;
  emoji?: string;
  rarity: number;
  order: number;
}

interface Def {
  id: string;
  family: Family;
  /** Floor for the level; the real minimum may be higher (see `minLevelOf`). */
  floor: Level;
  head: string[];
  title: string;
  ask: string;
  note?: string;
  generic?: () => string[];
  raws: () => Raw[];
}

/** Every prompt needs at least this many answers… */
export const MIN_BANK = 8;
/** …and at least this many whose content level is within the player's level. */
export const MIN_REACHABLE = 6;

/** `spellingKey`, memoised: the same few thousand pack spellings are keyed again for every prompt they appear in. */
const KEYS = new Map<string, string>();
function spellingKey(sa: string): string {
  let k = KEYS.get(sa);
  if (k === undefined) {
    k = rawSpellingKey(sa);
    KEYS.set(sa, k);
  }
  return k;
}

const clampLevel = (n: number): Level => Math.max(0, Math.min(5, Math.round(n))) as Level;

// ── Rarity ──────────────────────────────────────────────────────────────────────────────────

const WORD_POS: ReadonlySet<VocabEntry['pos']> = new Set<VocabEntry['pos']>(['noun', 'adjective', 'verb', 'avyaya']);
const oneWord = (v: VocabEntry): boolean => !/[\s-]/.test(v.sa);
/** Single nouns, adjectives, verbs and indeclinables: what the topic prompts are made of. */
const WORDS: readonly VocabEntry[] = VOCAB.filter((v) => WORD_POS.has(v.pos) && oneWord(v));
/** Every single-word vocabulary entry, pronoun forms and one-word greetings included: for the prompts about a word's shape. */
const ALL_WORDS: readonly VocabEntry[] = VOCAB.filter(oneWord);

const VOCAB_INDEX: ReadonlyMap<string, number> = new Map(VOCAB.map((v, i) => [v.id, i]));
/** Position of a word in its category's teaching order, as a fraction 0–1. */
const PLACE_IN_CATEGORY: ReadonlyMap<string, number> = (() => {
  const size = new Map<string, number>();
  for (const v of VOCAB) size.set(v.category, (size.get(v.category) ?? 0) + 1);
  const seen = new Map<string, number>();
  const out = new Map<string, number>();
  for (const v of VOCAB) {
    const i = seen.get(v.category) ?? 0;
    out.set(v.id, i / Math.max(1, (size.get(v.category) ?? 1) - 1));
    seen.set(v.category, i + 1);
  }
  return out;
})();
/**
 * Where the first word of a category is the category's own name (पशुः "animal" for Animals), that word.
 * Where it is an ordinary member (पिता for Family), the topic has no such word.
 */
const CATEGORY_HEAD: ReadonlyMap<string, string> = (() => {
  const out = new Map<string, string>();
  const seen = new Set<string>();
  const titles = new Map(VOCAB_CATEGORIES.map((c) => [c.id, c.en.toLowerCase()]));
  for (const v of VOCAB) {
    if (seen.has(v.category)) continue;
    seen.add(v.category);
    const gloss = (v.en.split(/[,;(]/)[0] ?? '').trim().toLowerCase();
    if (gloss !== '' && (titles.get(v.category) ?? '').includes(gloss)) out.set(v.category, v.sa);
  }
  return out;
})();

/**
 * Editorial nudges to the pack's teaching level, by vocab id (see PRD → Rarity). `-1` = one level more
 * familiar than the pack says (everyday tatsama words for Indian learners); `1` = treat as level 1
 * whatever the pack says (the grammar terms the game prints on its own chips; a word that is rare only
 * because it is unpleasant).
 */
const FAMILIAR: Readonly<Record<string, -1 | 1>> = {
  mrtyu: -1, lobha: -1, garva: -1, nisa: -1, yuga: -1, isvara: -1, rsi: -1, muni: -1, itihasa: -1, adhunika: -1, dharmasala: -1, jagat: -1,
  kriyapada: 1, sarvanaman: 1, avyaya: 1, 'mala-n': 1,
};

function wordLevel(v: VocabEntry): number {
  const nudge = FAMILIAR[v.id];
  return nudge === 1 ? 1 : nudge === -1 ? Math.max(1, v.level - 1) : v.level;
}

/** Occurrences in the Rāmāyaṇa / Mahābhārata sample that the pack records (`corpus:dcs(n)`), 0 when none. */
function corpusCount(v: VocabEntry): number {
  for (const tag of v.provenance.verifiedBy) {
    const m = /^corpus:dcs\((\d+)\)/.exec(tag);
    if (m) return Number(m[1]);
  }
  return 0;
}

function wordRarity(v: VocabEntry): number {
  const long = Math.max(0, splitAksharas(v.sa).length - 3);
  // a word that is frequent in the epics is one a learner has met in verses and stories (बुद्धिः, धर्मः)
  const attested = Math.min(3, Math.log10(corpusCount(v) + 1)) * 5;
  return (wordLevel(v) - 1) * 100 + (v.emoji ? 0 : 14) + (PLACE_IN_CATEGORY.get(v.id) ?? 0) * 24 + long * 5 - attested;
}

const VACANA_W: Record<Vacana, number> = { 1: 0, 2: 45, 3: 20 };
const VIBHAKTI_W: Record<Vibhakti, number> = { 1: 0, 2: 4, 6: 8, 7: 10, 3: 12, 8: 14, 4: 16, 5: 18 };
/** Premium for a vikalpa alternate of a nominal form. Small: the second form of a cell is often as common as the first. */
const ALT_W = 8;
/** Verb and kṛdanta alternates are mostly optional spellings or iṭ-variants: a small premium only. */
const VERB_ALT_W = 5;

function caseRarity(p: ShabdaParadigm, v: Vibhakti, n: Vacana, alt: boolean): number {
  return p.level * 25 + VACANA_W[n] + VIBHAKTI_W[v] + (alt ? ALT_W : 0) - (p.kind === 'pronoun' ? 8 : 0);
}

const LAKARA_W: Record<Lakara, number> = { lat: 0, lot: 10, lan: 12, lrt: 16, vidhilin: 24 };
const PURUSHA_W: Record<Purusha, number> = { 1: 0, 3: 10, 2: 14 };
const VERB_VACANA_W: Record<Vacana, number> = { 1: 0, 3: 10, 2: 30 };
const ATMANEPADA_W = 15;
const VERB_LEVEL_W = 30;

function verbRarity(d: DhatuEntry, lakara: Lakara, pada: Pada, p: Purusha, n: Vacana, alt: boolean): number {
  return d.level * VERB_LEVEL_W + LAKARA_W[lakara] + PURUSHA_W[p] + VERB_VACANA_W[n] + (pada === 'A' ? ATMANEPADA_W : 0) + (alt ? VERB_ALT_W : 0);
}

// ── Raw answers per source ──────────────────────────────────────────────────────────────────

function genderTag(g: Gender | undefined): string {
  return g === undefined ? '' : ` (${g}.)`;
}

const WORD_RAWS = new Map<string, Raw>();
function wordRaw(v: VocabEntry): Raw {
  const have = WORD_RAWS.get(v.id);
  if (have) return have;
  const sense: Sense = { itemId: `vocab:${v.id}`, skill: v.pos === 'verb' ? 'kriyapada' : v.pos === 'avyaya' ? 'avyaya' : 'shabdakosha', gloss: `${v.en}${genderTag(v.gender)}`, level: v.level };
  if (v.gender !== undefined) sense.gender = v.gender;
  const raw: Raw = { sa: v.sa, sense, rarity: wordRarity(v), order: VOCAB_INDEX.get(v.id) ?? 0 };
  if (v.stem !== undefined && v.stem !== v.sa) raw.stem = v.stem;
  if (v.emoji !== undefined) raw.emoji = v.emoji;
  WORD_RAWS.set(v.id, raw);
  return raw;
}

const VIBHAKTIS: readonly Vibhakti[] = [1, 2, 3, 4, 5, 6, 7, 8];
const VACANAS: readonly Vacana[] = [1, 2, 3];
const PURUSHAS: readonly Purusha[] = [1, 2, 3];
const PADAS: readonly Pada[] = ['P', 'A'];

function paradigmLabel(p: ShabdaParadigm): string {
  return p.genderless ? p.stem : `${p.stem} (${p.gender}.)`;
}

const SHABDA_INDEX: ReadonlyMap<string, number> = new Map(SHABDA.map((p, i) => [p.id, i]));
const DHATU_INDEX: ReadonlyMap<string, number> = new Map(DHATUS.map((d, i) => [d.id, i]));
/** एक "one" is singular; its plural means "some", and a dual of "one" is not taught: the dual cells are left out. */
const isEka = (p: ShabdaParadigm): boolean => p.id.startsWith('eka-');

function caseRaws(p: ShabdaParadigm, keep: (v: Vibhakti, n: Vacana) => boolean): Raw[] {
  const out: Raw[] = [];
  const base = (SHABDA_INDEX.get(p.id) ?? 0) * 100;
  for (const v of VIBHAKTIS) {
    for (const n of VACANAS) {
      if (!keep(v, n)) continue;
      if (isEka(p) && n === 2) continue;
      const forms = p.forms[v - 1]?.[n - 1] ?? [];
      const en = isEka(p) && n === 3 ? 'some (plural of “one”)' : p.en;
      forms.forEach((sa, i) => {
        out.push({
          sa,
          sense: { itemId: `shabda:${p.id}:${v}.${n}`, skill: 'vibhakti', gloss: `${VIBHAKTI_NAMES[v].sa} ${VACANA_NAMES[n].sa} of ${paradigmLabel(p)} “${en}”`, level: p.level },
          rarity: caseRarity(p, v, n, i > 0),
          order: base + v * 4 + n,
        });
      });
    }
  }
  return out;
}

function verbRaws(d: DhatuEntry, keep: (lakara: Lakara, p: Purusha, n: Vacana) => boolean): Raw[] {
  const out: Raw[] = [];
  for (const lakara of LAKARAS) {
    for (const pada of PADAS) {
      const table = d.forms[lakara]?.[pada];
      if (!table) continue;
      for (const p of PURUSHAS) {
        for (const n of VACANAS) {
          if (!keep(lakara, p, n)) continue;
          const forms = table[p - 1]?.[n - 1] ?? [];
          forms.forEach((sa, i) => {
            out.push({
              sa,
              sense: { itemId: `dhatu:${d.id}:${lakara}.${pada}.${p}.${n}`, skill: 'kriyapada', gloss: `${LAKARA_NAMES[lakara].sa} ${PURUSHA_NAMES[p].sa} ${VACANA_NAMES[n].sa} of ${d.dhatu} “${d.en}”`, level: d.level },
              rarity: verbRarity(d, lakara, pada, p, n, i > 0),
              order: DHATU_INDEX.get(d.id) ?? 0,
            });
          });
        }
      }
    }
  }
  return out;
}

/** The dictionary form of a word that has a table in the śabda pack (दाता, मतिः, गौः), as an answer to a word prompt. */
function tableWordRaw(p: ShabdaParadigm): Raw | null {
  const n = VACANAS.find((x) => (p.forms[0]?.[x - 1] ?? []).includes(p.citation));
  if (n === undefined || /\s/.test(p.citation)) return null;
  const sense: Sense = { itemId: `shabda:${p.id}:1.${n}`, skill: 'shabdakosha', gloss: `${p.en}${p.genderless ? '' : genderTag(p.gender)}`, level: p.level };
  if (!p.genderless) sense.gender = p.gender;
  const raw: Raw = { sa: p.citation, sense, rarity: (p.level - 1) * 60 + 30, order: 200000 + (SHABDA_INDEX.get(p.id) ?? 0) };
  if (p.stem !== p.citation) raw.stem = p.stem;
  return raw;
}

/** The present "he / she" form of a root that has a table in the dhātu pack. */
function rootWordRaw(d: DhatuEntry): Raw | null {
  for (const pada of PADAS) {
    const sa = d.forms.lat?.[pada]?.[0]?.[0]?.[0];
    if (sa !== undefined) return { sa, sense: { itemId: `dhatu:${d.id}:lat.${pada}.1.1`, skill: 'kriyapada', gloss: d.en, level: d.level }, rarity: (d.level - 1) * 60 + 30, order: 300000 + (DHATU_INDEX.get(d.id) ?? 0) };
  }
  return null;
}

const notNull = <T,>(x: T | null): x is T => x !== null;

/** Onset consonants and vowel of the first akṣara: उदित्वा and द्रष्टुम् do not start the way their roots वद्, दृश् do. */
function opening(sa: string): { sound: string; akshara: string } {
  const a = splitAksharas(sa)[0];
  if (a === undefined) return { sound: '', akshara: '' };
  try {
    const parts = aksharaParts(a);
    return { sound: parts.consonants[0] ?? parts.vowel, akshara: `${parts.consonants.join('+')}|${parts.vowel}` };
  } catch {
    return { sound: '', akshara: '' };
  }
}

function krtRaws(k: KrtSuffix): Raw[] {
  const out: Raw[] = [];
  for (const d of DHATUS) {
    const root = opening(d.dhatu);
    (d.krdanta[k] ?? []).forEach((sa, i) => {
      const form = opening(sa);
      // a form that no longer looks like its root (samprasāraṇa, substitutes) is harder to recall
      const opaque = form.sound !== root.sound ? 30 : form.akshara !== root.akshara ? 10 : 0;
      out.push({
        sa,
        sense: { itemId: `dhatu:${d.id}:krt.${k}`, skill: 'krdanta', gloss: `${KRT[k].sa} of ${d.dhatu} “${d.en}”`, level: d.level },
        rarity: d.level * 25 + Math.max(0, splitAksharas(sa).length - 3) * 4 + opaque + (i > 0 ? VERB_ALT_W : 0),
        order: DHATU_INDEX.get(d.id) ?? 0,
      });
    });
  }
  return out;
}

/** How well known a round number is (not its size: शतम् is not rare). */
const TENS_RARITY: Readonly<Record<number, number>> = { 10: 0, 100: 5, 20: 10, 50: 20, 30: 25, 40: 30, 60: 35, 70: 45, 80: 50, 90: 55 };

function numberRaws(lo: number, hi: number, keep: (n: number) => boolean, level: Level, tens = false): Raw[] {
  const out: Raw[] = [];
  for (let n = lo; n <= hi; n++) {
    if (!keep(n)) continue;
    const sense: Sense = { itemId: `sankhya:${n}`, skill: 'sankhya', gloss: String(n), level };
    const base = tens ? (TENS_RARITY[n] ?? 60) : hi <= 10 ? n : ((n - lo) / Math.max(1, hi - lo)) * 60 + (n % 10 === 9 ? 8 : 0);
    out.push({ sa: cardinal(n), sense, rarity: base, order: n });
    for (const alt of cardinalVariants(n)) out.push({ sa: alt, sense, rarity: base + 70, order: n });
  }
  return out;
}

/** The nominatives of 1–4 in the three genders, from the śabda pack (एकः एका एकम् · द्वौ द्वे · त्रयः तिस्रः त्रीणि · चत्वारः चतस्रः चत्वारि). */
function genderedNumberRaws(): Raw[] {
  const out: Raw[] = [];
  const which: readonly [string, number, Vacana][] = [['eka', 1, 1], ['dvi', 2, 2], ['tri', 3, 3], ['chatur', 4, 3]];
  for (const [stem, value, vacana] of which) {
    for (const g of ['n', 'm', 'f'] as const) {
      const p = SHABDA.find((x) => x.id === `${stem}-${g}`);
      if (!p) continue;
      (p.forms[0]?.[vacana - 1] ?? []).forEach((sa) => {
        out.push({ sa, sense: { itemId: `shabda:${p.id}:1.${vacana}`, skill: 'sankhya', gloss: `${value} (${GENDER_NAMES[g].sa})`, level: 1, gender: g }, rarity: value + (g === 'n' ? 0 : g === 'm' ? 20 : 40), order: value });
      });
    }
  }
  return out;
}

// ── Prompt definitions ──────────────────────────────────────────────────────────────────────

/** "A" or "An" before an English phrase. */
const a = (phrase: string): string => `${/^[aeiou]/i.test(phrase) ? 'An' : 'A'} ${phrase}`;

function firstSound(sa: string): string {
  return opening(sa).sound;
}

function hasConjunct(sa: string): boolean {
  return splitAksharas(sa).some((ak) => {
    try {
      return aksharaParts(ak).consonants.length >= 2;
    } catch {
      return false;
    }
  });
}

const packWord = (id: string): string => VOCAB.find((w) => w.id === id)?.sa ?? '';
/** Four-akṣara pack words shown split, so the count is unambiguous (one ends in a consonant). */
const LEN4_EXAMPLE: string = ['vidyalaya', 'karayana']
  .map(packWord)
  .filter((w) => w !== '')
  .map((w) => splitAksharas(w).join(' · '))
  .join('  and  ');
/** A few words that have a full table in the śabda pack, to say what "our tables" means. */
const TABLE_WORDS: string = SHABDA.filter((p) => p.kind === 'noun' && p.level <= 2)
  .slice(0, 9)
  .map((p) => p.stem)
  .join(', ');
const FORM_NOTE = `Only words that have a full table here count: ${TABLE_WORDS} … (about 170 words) and the pronouns.`;
const VERB_NOTE = 'Only the 199 roots that have tables here count, without prefixes.';
const YOU_FORMS: string = (SHABDA.find((p) => p.id === 'yushmad')?.forms[0] ?? []).map((f) => f[0] ?? '').filter((f) => f !== '').join(', ');

const VOWEL_ENDING: ReadonlyMap<string, string> = new Map(SHABDA.filter((p) => p.kind === 'noun').map((p) => [devaToSlp1(p.stem).slice(-1), p.anta]));

/** Topics that also take the words of narrower topics (birds are animals; weekdays are time). */
const ALSO: Readonly<Record<string, readonly string[]>> = { time: ['days', 'months'], people: ['family', 'professions'], food: ['fruits', 'vegetables'], animals: ['birds'], house: ['kitchen'] };
const NOUN_NOTE = 'One word — its dictionary form or its bare stem.';

/**
 * Words the vocab pack files under one topic that plainly belong to another as well (अद्य is an indeclinable
 * and a time word; शिक्षकः is a school word and a profession). Vocab ids only — nothing Sanskrit is typed here.
 */
const CROSS: Readonly<Record<string, readonly string[]>> = {
  questions: ['kah', 'ka', 'kim', 'kasya', 'kati-pronoun'],
  time: ['adya', 'svah', 'hyah', 'parasvah', 'parahyah', 'idanim', 'adhuna', 'tada', 'sada', 'sarvada', 'ekada', 'kadacit', 'pratah', 'sayam', 'diva', 'naktam', 'pura', 'purvam', 'anantaram', 'kada'],
  directions: ['atra', 'tatra', 'sarvatra', 'anyatra', 'ekatra', 'itah', 'tatah', 'kutra'],
  people: ['chatra-m', 'chatra-f', 'siksaka', 'siksika', 'adhyapaka', 'adhyapika', 'acarya', 'guru-m', 'sisya', 'pradhanacarya', 'pacaka', 'yatrika'],
  professions: ['siksaka', 'siksika', 'adhyapaka', 'adhyapika', 'acarya', 'pradhanacarya', 'pacaka', 'guru-m'],
  places: ['vidyalaya', 'pathasala', 'granthalaya', 'kridangana', 'udyana', 'grha', 'sthanaka', 'pakasala'],
  modern: ['ghati', 'vyajana', 'upanetra', 'chatra-n', 'karayana', 'lokayana', 'relayana', 'dvicakrika', 'tricakrika', 'vimana', 'sitaka', 'agnipetika', 'dantakurca'],
  nature: ['jala', 'hima', 'vasanta', 'grisma', 'sarad', 'hemanta', 'sisira', 'pravrs'],
  school: ['syuta'],
  transport: ['relasthanaka', 'vimanapattana', 'marga', 'rajamarga'],
  feelings: ['ksudha', 'pipasa'],
  food: ['paka', 'matsya'],
  kitchen: ['agni', 'jala'],
};
/** Paradigm words (śabda ids) whose dictionary form belongs to a topic although the vocab pack has no such entry. */
const CROSS_TABLES: Readonly<Record<string, readonly string[]>> = {
  body: ['chakshus-n'],
  food: ['payas-n', 'vari-n'],
  nature: ['vari-n', 'sarit-f', 'marut-m', 'bhanu-m', 'chandramas-m', 'bhu-f'],
  professions: ['bhishaj-m'],
  people: ['suhrid-m', 'yuvan-m', 'samraj-m'],
};
/** A question word is a question word in every case: the topic takes all forms of these paradigms. */
const CROSS_FORMS: Readonly<Record<string, readonly string[]>> = { questions: ['kim-m', 'kim-f', 'kim-n', 'kati'] };
export const CROSS_LISTS = { CROSS, CROSS_TABLES, CROSS_FORMS };
const VOCAB_BY_ID: ReadonlyMap<string, VocabEntry> = new Map(VOCAB.map((v) => [v.id, v]));
const SHABDA_BY_ID: ReadonlyMap<string, ShabdaParadigm> = new Map(SHABDA.map((p) => [p.id, p]));
function crossRaws(topic: string): Raw[] {
  const out: Raw[] = [];
  for (const id of CROSS[topic] ?? []) {
    const v = VOCAB_BY_ID.get(id);
    if (v !== undefined && oneWord(v)) out.push(wordRaw(v));
  }
  for (const id of CROSS_TABLES[topic] ?? []) {
    const p = SHABDA_BY_ID.get(id);
    const raw = p === undefined ? null : tableWordRaw(p);
    if (raw !== null) out.push(raw);
  }
  for (const id of CROSS_FORMS[topic] ?? []) {
    const p = SHABDA_BY_ID.get(id);
    if (p !== undefined) out.push(...caseRaws(p, () => true));
  }
  return out;
}

const prefixedRaw = (p: (typeof PREFIXED)[number], i: number): Raw => ({ sa: p.lat3s, sense: { itemId: `dhatu:prefixed:${p.id}`, skill: 'kriyapada', gloss: p.en, level: p.level }, rarity: p.level * 25 + Math.max(0, splitAksharas(p.lat3s).length - 4) * 6 + (p.upasarga.includes('+') ? 20 : 0) + i * 0.0137, order: 400000 + i });

/** Below every score a pack word can have (the corpus term takes common words below zero). */
const CHIP_RARITY = -1e6;

/** A compound as a dictionary word, for the prompts about a word's shape. */
const compoundRaw = (x: (typeof SAMASAS)[number], i: number): Raw => ({ sa: x.compound, sense: { itemId: `samasa:${x.id}`, skill: 'samasa', gloss: x.en, level: x.level }, rarity: (x.level - 1) * 60 + 45 + Math.max(0, splitAksharas(x.compound).length - 4) * 3 + i * 0.0137, order: 500000 + i });

/** An answer that is printed on the prompt's own chip costs no recall: it is always the most familiar one. */
function floatChip(raws: Raw[], ...chips: string[]): Raw[] {
  const keys = new Set(chips.map((c) => spellingKey(c)));
  return raws.map((r) => (keys.has(spellingKey(r.sa)) ? { ...r, rarity: CHIP_RARITY } : r));
}

/** Every dictionary-form word the packs have, for the prompts about a word's shape (first sound, length, conjunct). */
let SHAPES: Raw[] | null = null;
function shapeWords(): Raw[] {
  if (SHAPES === null) SHAPES = [...ALL_WORDS.map(wordRaw), ...SHABDA.map(tableWordRaw).filter(notNull), ...DHATUS.map(rootWordRaw).filter(notNull), ...PREFIXED.map(prefixedRaw), ...SAMASAS.filter((x) => !/\s/.test(x.compound)).map(compoundRaw)];
  return SHAPES;
}

function defs(): Def[] {
  const out: Def[] = [];

  // cat — one vocabulary topic (or, for the three topics that are parts of speech, every such word)
  for (const c of VOCAB_CATEGORIES) {
    const topics = new Set<string>([c.id, ...(ALSO[c.id] ?? [])]);
    const words = c.id === 'avyaya' ? WORDS.filter((v) => v.pos === 'avyaya') : c.id === 'qualities' ? WORDS.filter((v) => v.pos === 'adjective') : c.id === 'verbs' ? WORDS.filter((v) => v.pos === 'verb') : WORDS.filter((v) => topics.has(v.category));
    if (words.length === 0) continue;
    // the two part-of-speech topics also take the words that have tables: every verb, every adjective
    const extra = (): Raw[] => (c.id === 'verbs' ? [...DHATUS.map(rootWordRaw).filter(notNull), ...PREFIXED.map(prefixedRaw)] : c.id === 'qualities' ? SHABDA.filter((p) => p.kind === 'adjective').map(tableWordRaw).filter(notNull) : []);
    const kind = c.id === 'avyaya' ? 'avyaya' : c.id === 'qualities' ? 'adjective' : c.id === 'verbs' ? 'verb' : 'topic';
    const note = kind === 'verb' ? 'One word: the present-tense “he / she” form (the one in -ti or -te).' : kind === 'avyaya' ? 'One word. Indeclinables have one form only.' : kind === 'adjective' ? 'One word — its masculine dictionary form or its bare stem.' : NOUN_NOTE;
    const head = CATEGORY_HEAD.get(c.id);
    out.push({
      id: `cat:${c.id}`,
      family: 'cat',
      floor: 1,
      head: [c.sa],
      title: c.en,
      ask: kind === 'topic' ? 'Name any one word on this topic.' : 'Name any one.',
      note,
      // neither the topic's own name nor the word on the chip is worth a hint
      generic: () => [...(kind === 'topic' && head !== undefined ? [spellingKey(head)] : []), ...c.sa.split(/\s+/).map((w) => spellingKey(w))],
      raws: () => floatChip([...words.map(wordRaw), ...extra(), ...(kind === 'topic' ? crossRaws(c.id) : [])], c.sa),
    });
  }

  // adi — first sound (of any dictionary-form word the packs have)
  const bySound = new Map<string, Raw[]>();
  for (const r of shapeWords()) {
    const sound = firstSound(r.sa);
    if (sound === '') continue;
    bySound.set(sound, [...(bySound.get(sound) ?? []), r]);
  }
  for (const [sound, words] of bySound) {
    const slp = devaToSlp1(sound);
    const consonant = slp.length === 2;
    out.push({
      id: consonant ? `adi:${slp.charAt(0)}` : `adi:svara-${slp}`,
      family: 'adi',
      floor: 1,
      head: [sound],
      title: 'First sound',
      ask: consonant ? 'A word that begins with this consonant.' : 'A word that begins with exactly this vowel.',
      note: consonant ? 'A dictionary form. Any vowel may follow, and a conjunct that starts with it counts too (kṣ counts for k, jñ for j).' : 'A dictionary form.',
      raws: () => floatChip(words, sound),
    });
  }

  // linga — gender, and gender + stem ending
  const nouns = WORDS.filter((v) => v.pos === 'noun' && v.gender !== undefined);
  const tableNouns = SHABDA.filter((p) => p.kind === 'noun' && !p.genderless);
  for (const g of ['m', 'f', 'n'] as const) {
    const ofGender = nouns.filter((v) => v.gender === g);
    const tables = tableNouns.filter((p) => p.gender === g);
    out.push({ id: `linga:${g}`, family: 'linga', floor: 1, head: [GENDER_NAMES[g].sa], title: `${a(GENDER_NAMES[g].en)} noun`, ask: 'Name any noun of this gender.', note: 'The ending is part of the answer: type the dictionary form exactly.', raws: () => [...ofGender.map(wordRaw), ...tables.map(tableWordRaw).filter(notNull)] });
    const byEnding = new Map<string, Raw[]>();
    const file = (stem: string, raw: Raw | null): void => {
      const end = devaToSlp1(stem).slice(-1);
      if (raw === null || !VOWEL_ENDING.has(end) || !'aAiIuUf'.includes(end)) return;
      byEnding.set(end, [...(byEnding.get(end) ?? []), raw]);
    };
    for (const v of ofGender) file(v.stem ?? '', wordRaw(v));
    for (const p of tables) file(p.stem, tableWordRaw(p));
    for (const [end, words] of byEnding) {
      if (words.length < MIN_ENDING_BANK) continue;
      const anta = VOWEL_ENDING.get(end) as string;
      out.push({ id: `linga:${g}:${end}`, family: 'linga', floor: 2, head: [anta, GENDER_NAMES[g].sa], title: `${a(GENDER_NAMES[g].en)} noun with this stem ending`, ask: 'Name a noun of this gender whose stem ends in this vowel.', note: 'Type the dictionary form exactly, or the bare stem.', raws: () => words });
    }
  }

  // aksharas — length and conjuncts
  const lengthOf = (r: Raw): number => splitAksharas(r.sa).length;
  out.push({ id: 'len:1', family: 'aksharas', floor: 2, head: [], title: 'One akṣara', ask: 'A word of a single akṣara.', note: 'A dictionary form.', raws: () => shapeWords().filter((r) => lengthOf(r) === 1) });
  out.push({ id: 'len:4', family: 'aksharas', floor: 2, head: [], title: 'Four akṣaras', ask: 'A word of exactly four akṣaras.', ...(LEN4_EXAMPLE ? { note: `A dictionary form. Count syllable blocks, not letters: ${LEN4_EXAMPLE}.` } : {}), raws: () => shapeWords().filter((r) => lengthOf(r) === 4) });
  out.push({ id: 'len:5plus', family: 'aksharas', floor: 2, head: [], title: 'A long word', ask: 'A word of five or more akṣaras.', note: 'A dictionary form.', raws: () => shapeWords().filter((r) => lengthOf(r) >= 5) });
  out.push({ id: 'samyukta', family: 'aksharas', floor: 2, head: [], title: 'A conjunct', ask: 'A word that contains a conjunct consonant.', note: 'A dictionary form with two or more consonants and no vowel between them. Anusvāra, visarga and a final consonant do not make one.', raws: () => shapeWords().filter((r) => hasConjunct(r.sa)) });

  // sankhya — numbers in words
  out.push({ id: 'num:1-10', family: 'sankhya', floor: 1, head: [], title: 'A number, 1–10', ask: 'Write any number from 1 to 10 in words.', note: `1 to 4 change with gender, and any gender counts: ${cardinal(1)}, ${cardinal(2)} …`, raws: () => [...numberRaws(1, 10, () => true, 1), ...genderedNumberRaws()] });
  out.push({ id: 'num:11-19', family: 'sankhya', floor: 2, head: [], title: 'A number, 11–19', ask: 'Write any number from 11 to 19 in words.', raws: () => numberRaws(11, 19, () => true, 2) });
  out.push({ id: 'num:tens', family: 'sankhya', floor: 2, head: [], title: 'A multiple of ten', ask: 'Write any multiple of ten from 10 to 100 in words.', raws: () => numberRaws(10, 100, (n) => n % 10 === 0, 2, true) });
  out.push({ id: 'num:21-99', family: 'sankhya', floor: 3, head: [], title: 'A number, 21–99', ask: 'Write any number from 21 to 99 in words (not a multiple of ten).', raws: () => numberRaws(21, 99, (n) => n % 10 !== 0, 3) });

  // vibhakti — any form in a case / the dual / a pronoun
  const neuterNouns = nouns.filter((v) => v.gender === 'n');
  for (const v of [2, 3, 4, 5, 6, 7] as const) {
    out.push({
      id: `vibhakti:${v}`,
      family: 'vibhakti',
      floor: v === 4 || v === 5 ? 3 : 2,
      head: [VIBHAKTI_NAMES[v].sa],
      title: `Any ${VIBHAKTI_NAMES[v].en} form`,
      ask: 'Type any declined word in this case — any number.',
      note: v === 2 ? `${FORM_NOTE} A neuter noun's dictionary form is also its ${VIBHAKTI_NAMES[2].sa}.` : FORM_NOTE,
      raws: () => [
        ...SHABDA.flatMap((p) => caseRaws(p, (vv) => vv === v)),
        // a neuter noun's citation form is its accusative singular too: nothing is derived
        ...(v === 2 ? neuterNouns.map((w): Raw => ({ sa: w.sa, sense: { itemId: `vocab:${w.id}`, skill: 'vibhakti', gloss: `${VIBHAKTI_NAMES[2].sa} ${VACANA_NAMES[1].sa} of ${w.stem ?? w.sa} (n.) “${w.en}”`, level: w.level, gender: 'n' }, rarity: wordLevel(w) * 25 + VIBHAKTI_W[2] + 3, order: 100000 + (VOCAB_INDEX.get(w.id) ?? 0) })) : []),
      ],
    });
  }
  out.push({ id: 'vacana:2', family: 'vibhakti', floor: 3, head: [VACANA_NAMES[2].sa], title: 'Any dual form', ask: 'Type any declined word in the dual — any case.', note: FORM_NOTE, raws: () => SHABDA.flatMap((p) => caseRaws(p, (_v, n) => n === 2)) });
  const isPronoun = (p: ShabdaParadigm): boolean => p.kind === 'pronoun' || (p.kind === 'numeral' && isEka(p));
  const pronounAnta = SHABDA.find((p) => p.kind === 'pronoun')?.anta;
  out.push({ id: 'sarvanama', family: 'vibhakti', floor: 2, head: pronounAnta ? [pronounAnta] : [], title: 'Any pronoun form', ask: 'Type any form of any pronoun — he, she, that, this, who, I, you, all, other, one …', raws: () => SHABDA.filter(isPronoun).flatMap((p) => caseRaws(p, () => true)) });

  // shabda — any form of one word
  for (const p of SHABDA) {
    if (new Set(p.forms.flat(2).map((f) => spellingKey(f))).size < MIN_BANK) continue;
    out.push({ id: `shabda:${p.id}`, family: 'shabda', floor: clampLevel(Math.max(2, p.level + 1)), head: p.genderless ? [p.stem] : [p.stem, GENDER_NAMES[p.gender].sa], title: `“${p.en}”`, ask: 'Type any form of this word — any case, any number.', generic: () => [spellingKey(p.stem)], raws: () => floatChip(caseRaws(p, () => true), p.stem) });
  }

  // lakara — any form in a tense or mood / a person
  const LAKARA_FLOOR: Record<Lakara, Level> = { lat: 2, lot: 2, lan: 3, lrt: 3, vidhilin: 3 };
  const vocabVerbs = WORDS.filter((v) => v.pos === 'verb');
  for (const lakara of LAKARAS) {
    out.push({
      id: `lakara:${lakara}`,
      family: 'lakara',
      floor: LAKARA_FLOOR[lakara],
      head: [LAKARA_NAMES[lakara].sa],
      title: `Any ${LAKARA_NAMES[lakara].en} form`,
      ask: 'Type any verb form in this lakāra — any person, any number.',
      note: lakara === 'lat' ? 'The 199 roots that have tables here count in every person; prefixed verbs in the “he / she” form.' : VERB_NOTE,
      raws: () => [
        ...DHATUS.flatMap((d) => verbRaws(d, (l) => l === lakara)),
        // the packs' prefixed verbs and everyday verbs are present-tense forms too
        ...(lakara === 'lat' ? [...PREFIXED.map(prefixedRaw), ...vocabVerbs.map(wordRaw).map((r) => ({ ...r, rarity: r.rarity / 4 }))] : []),
      ],
    });
  }
  for (const pu of [3, 2] as const) {
    out.push({
      id: `purusha:${pu}`,
      family: 'lakara',
      floor: 3,
      head: [PURUSHA_NAMES[pu].sa],
      title: `Any ${PURUSHA_NAMES[pu].en} verb`,
      ask: pu === 3 ? 'Type any verb form that says “I …” or “we …” — any tense.' : 'Type any verb form that says “you …” — any tense.',
      note: pu === 2 && YOU_FORMS ? `The forms that go with ${YOU_FORMS}. ${VERB_NOTE}` : VERB_NOTE,
      raws: () => DHATUS.flatMap((d) => verbRaws(d, (_l, p) => p === pu)),
    });
  }

  // dhatu — any finite form of one root
  const FIVE = LAKARAS.map((l) => LAKARA_NAMES[l].sa).join(' · ');
  for (const d of DHATUS) {
    if (d.level > 2) continue;
    out.push({ id: `dhatu:${d.id}`, family: 'dhatu', floor: 3, head: [d.dhatu], title: `“${d.en}”`, ask: 'Type any finite form of this root — any person or number.', note: `Five lakāras count: ${FIVE}. No prefixes.`, raws: () => verbRaws(d, () => true) });
  }

  // krt — three kṛdantas
  for (const k of ['ktva', 'tumun', 'kta'] as const) {
    out.push({ id: `krt:${k}`, family: 'krt', floor: 3, head: [KRT[k].sa], title: a(KRT[k].en), ask: `${KRT[k].ask} — of any root.`, note: KRT[k].note, raws: () => krtRaws(k) });
  }

  // upasarga — prefixed verbs, filed under their first prefix
  const byUpasarga = new Map<string, { p: (typeof PREFIXED)[number]; i: number }[]>();
  PREFIXED.forEach((p, i) => {
    const first = p.upasarga.split('+')[0] ?? p.upasarga;
    byUpasarga.set(first, [...(byUpasarga.get(first) ?? []), { p, i }]);
  });
  for (const [upasarga, verbs] of byUpasarga) {
    out.push({ id: `upa:${devaToSlp1(upasarga)}`, family: 'upasarga', floor: 3, head: [upasarga], title: 'A verb with this prefix', ask: 'Type a verb that begins with this upasarga (present tense, “he / she” form).', note: 'The prefix may change by sandhi where it meets the verb.', raws: () => verbs.map(({ p, i }) => prefixedRaw(p, i)) });
  }
  out.push({ id: 'upa:any', family: 'upasarga', floor: 3, head: [], title: 'Any prefixed verb', ask: 'Type any verb with a prefix (present tense, “he / she” form).', note: 'An upasarga such as ā-, pra-, vi-, or a gati word such as namas-, alam-, svī-.', raws: () => PREFIXED.map(prefixedRaw) });

  // samasa — compounds by type
  for (const [type, info] of Object.entries(SAMASA_TYPES)) {
    const items = SAMASAS.filter((x) => x.type === type && !/\s/.test(x.compound));
    out.push({
      id: `samasa:${type}`,
      family: 'samasa',
      floor: 4,
      head: [info.sa],
      title: a(info.en),
      ask: 'Type a compound of this type.',
      ...(type === 'tatpurusha' ? { note: 'Here: the case-relation kind only. Karmadhāraya, dvigu, nañ- and upapada-compounds have prompts of their own.' } : {}),
      generic: () => [spellingKey(info.sa)],
      // the pack lists each type in teaching order: a later compound is a little rarer, so no two share a score
      raws: () => floatChip(items.map((x, i): Raw => ({ sa: x.compound, sense: { itemId: `samasa:${x.id}`, skill: 'samasa', gloss: `${x.en} (${x.vigraha})`, level: x.level }, rarity: x.level * 25 + Math.max(0, splitAksharas(x.compound).length - 4) * 5 + i * 0.37, order: i })), info.sa),
    });
  }
  return out;
}

// ── Building a prompt: merge, rank, tier ────────────────────────────────────────────────────

/** Fractions of the non-jewel answers that end each of the first five tiers. */
const TIER_CUTS: readonly number[] = [0.14, 0.24, 0.52, 0.8, 1];

/**
 * About 1.2 % of a bank is रत्नम् (one answer up to ~120, then more). `rankAndTier` then moves the cut to the
 * edge of a score class, so the real number can differ: all of the rarest class when it is small.
 */
export function jewelCount(bankSize: number): number {
  return Math.max(1, Math.min(30, Math.round(bankSize * 0.012)));
}

function merge(raws: readonly Raw[]): Answer[] {
  const byKey = new Map<string, Answer>();
  for (const r of raws) {
    const key = spellingKey(r.sa);
    const stem = r.stem !== undefined ? spellingKey(r.stem) : undefined;
    const have = byKey.get(key);
    if (have === undefined) {
      const fresh: Answer = { key, sa: r.sa, stems: stem !== undefined && stem !== key ? [stem] : [], senses: [r.sense], level: r.sense.level, rarity: r.rarity, order: r.order, tier: 0 };
      if (r.emoji !== undefined) fresh.emoji = r.emoji;
      byKey.set(key, fresh);
      continue;
    }
    if (!have.senses.some((s) => s.itemId === r.sense.itemId)) have.senses.push(r.sense);
    if (stem !== undefined && stem !== key && !have.stems.includes(stem)) have.stems.push(stem);
    if (r.rarity < have.rarity || (r.rarity === have.rarity && r.order < have.order)) {
      have.rarity = r.rarity;
      have.order = r.order;
      // the display spelling and the emoji follow the most familiar reading
      have.sa = r.sa;
      if (r.emoji !== undefined) have.emoji = r.emoji;
    }
    if (r.sense.level < have.level) have.level = r.sense.level;
  }
  const answers = [...byKey.values()];
  // a stem that is another answer's own spelling belongs to that answer
  for (const ans of answers) ans.stems = ans.stems.filter((st) => !byKey.has(st));
  // a stem shared by two answers goes to the more familiar one
  const owner = new Map<string, Answer>();
  for (const ans of [...answers].sort(byFamiliarity)) {
    ans.stems = ans.stems.filter((st) => {
      if (owner.has(st)) return false;
      owner.set(st, ans);
      return true;
    });
  }
  for (const ans of answers) ans.senses.sort((x, y) => x.level - y.level || (x.itemId < y.itemId ? -1 : x.itemId > y.itemId ? 1 : 0));
  return answers;
}

/** Most familiar first: by score, then by the packs' teaching order, then by spelling (never by chance). */
function byFamiliarity(x: Answer, y: Answer): number {
  return x.rarity - y.rarity || x.order - y.order || (x.key < y.key ? -1 : x.key > y.key ? 1 : 0);
}

/** A gender-and-ending prompt is free recall from a small set: below this many answers too many good words are refused. */
export const MIN_ENDING_BANK = 30;

/** Largest jewel set a whole top score class may form. */
const MAX_JEWELS = 40;

function rankAndTier(answers: Answer[]): number[] {
  answers.sort(byFamiliarity);
  const n = answers.length;
  const score = (i: number): number => (answers[i] as Answer).rarity;
  /** True when a cut before index `i` does not separate two answers of the same score. */
  const clean = (i: number): boolean => i <= 0 || i >= n || score(i - 1) !== score(i);

  // jewels: about 1.2 % from the top, widened or narrowed to a whole score class when one is near
  let jewels = Math.min(jewelCount(n), n - 5);
  let start = n - jewels;
  if (!clean(start)) {
    let down = start; // widen: take the whole class
    while (down > 0 && score(down - 1) === score(start)) down--;
    let up = start; // narrow: leave the class out
    while (up < n && score(up) === score(start - 1)) up++;
    if (n - down <= Math.min(MAX_JEWELS, Math.max(3, Math.floor(n * 0.15))) && down >= 5) start = down;
    else if (up < n) start = up;
  }
  jewels = n - start;
  const rest = start;

  // the other five tiers by rank; a cut moves to a change of score when one is close
  const reach = Math.max(1, Math.round(rest * 0.08));
  const ends: number[] = [];
  let prev = 0;
  TIER_CUTS.forEach((f, i) => {
    const left = TIER_CUTS.length - 1 - i; // tiers still to fill after this one
    const lo = prev + 1;
    const hi = rest - left;
    let end = i === TIER_CUTS.length - 1 ? rest : Math.max(lo, Math.min(hi, Math.round(rest * f)));
    if (i < TIER_CUTS.length - 1 && !clean(end)) {
      for (let step = 1; step <= reach; step++) {
        if (end + step <= hi && clean(end + step)) {
          end += step;
          break;
        }
        if (end - step >= lo && clean(end - step)) {
          end -= step;
          break;
        }
      }
    }
    ends.push(end);
    prev = end;
  });
  const counts = [0, 0, 0, 0, 0, 0];
  answers.forEach((ans, i) => {
    let tier = 5;
    if (i < rest) tier = ends.findIndex((e) => i < e);
    ans.tier = tier as TierId;
    counts[tier] = (counts[tier] ?? 0) + 1;
  });
  return counts;
}

function minLevelOf(floor: Level, answers: readonly Answer[]): Level | null {
  for (let l = floor; l <= 5; l++) {
    if (answers.filter((a) => a.level <= l).length >= MIN_REACHABLE) return l as Level;
  }
  return null;
}

/** Light description of a prompt, available without building its bank. */
export interface PromptInfo {
  id: string;
  family: Family;
  minLevel: Level;
}

/** Families whose banks are large and always usable at their floor level: built only when played. */
const LAZY_FAMILIES: ReadonlySet<Family> = new Set<Family>(['vibhakti', 'shabda', 'lakara', 'dhatu', 'krt']);

let DEFS: Map<string, Def> | null = null;
let INFOS: PromptInfo[] | null = null;
const BUILT = new Map<string, Prompt | null>();

function defMap(): Map<string, Def> {
  if (DEFS === null) DEFS = new Map(defs().map((d) => [d.id, d]));
  return DEFS;
}

function build(def: Def): Prompt | null {
  const answers = merge(def.raws());
  if (answers.length < MIN_BANK) return null;
  const minLevel = minLevelOf(def.floor, answers);
  if (minLevel === null) return null;
  const tierCounts = rankAndTier(answers);
  const keys = new Set(answers.map((ans) => ans.key));
  const prompt: Prompt = { id: def.id, family: def.family, minLevel, head: def.head, title: def.title, ask: def.ask, answers, generic: (def.generic?.() ?? []).filter((k) => keys.has(k)), tierCounts };
  if (def.note !== undefined) prompt.note = def.note;
  return prompt;
}

/** The prompt with its bank (built on first use and cached); undefined for an unknown or unusable id. */
export function getPrompt(id: string): Prompt | undefined {
  if (!BUILT.has(id)) {
    const def = defMap().get(id);
    BUILT.set(id, def ? build(def) : null);
  }
  return BUILT.get(id) ?? undefined;
}

/**
 * Every usable prompt with its level, in a stable order. The banks of the big form families are
 * not built here: their level follows from pack levels alone, which `content.test.ts` re-checks
 * against the built banks.
 */
export function promptInfos(): readonly PromptInfo[] {
  if (INFOS !== null) return INFOS;
  const out: PromptInfo[] = [];
  for (const def of defMap().values()) {
    if (LAZY_FAMILIES.has(def.family)) {
      out.push({ id: def.id, family: def.family, minLevel: def.floor });
    } else {
      const p = getPrompt(def.id);
      if (p) out.push({ id: p.id, family: p.family, minLevel: p.minLevel });
    }
  }
  INFOS = out;
  return out;
}

export function tierOf(id: TierId): Tier {
  return TIERS[id] as Tier;
}

export function zoneFor(depth: number): Zone {
  let zone = ZONES[0] as Zone;
  for (const z of ZONES) if (depth >= z.from) zone = z;
  return zone;
}

// ── Lexicon: everything the packs know, for "a real word, but not an answer here" ────────────

let LEXICON: Map<string, string> | null = null;

/**
 * `spellingKey` → short English description, for every spelling any prompt could accept and the game's
 * own names. A spelling with several readings shows the most familiar one and how many more there are.
 */
export function lexicon(): ReadonlyMap<string, string> {
  if (LEXICON !== null) return LEXICON;
  const readings = new Map<string, { gloss: string; rank: number }[]>();
  const add = (sa: string, gloss: string, rank: number): void => {
    const k = spellingKey(sa);
    const list = readings.get(k);
    if (list === undefined) readings.set(k, [{ gloss, rank }]);
    else if (!list.some((r) => r.gloss === gloss)) list.push({ gloss, rank });
  };
  // words under their own spelling first; a stem only for nominals (a pronoun's "stem" is another word: किम्, इदम्)
  for (const v of VOCAB) if (!/\s/.test(v.sa)) add(v.sa, v.en, wordRarity(v) / 8);
  for (const v of VOCAB) if (!/\s/.test(v.sa) && v.stem !== undefined && v.pos !== 'pronoun') add(v.stem, v.en, wordRarity(v) / 8 + 1);
  for (let n = 1; n <= 100; n++) {
    add(cardinal(n), String(n), 2);
    for (const alt of cardinalVariants(n)) add(alt, String(n), 20);
  }
  for (const p of PREFIXED) add(p.lat3s, p.en, p.level * 25);
  for (const x of SAMASAS) add(x.compound, x.en, x.level * 25);
  for (const p of SHABDA) for (const r of caseRaws(p, () => true)) add(r.sa, r.sense.gloss, r.rarity + 30);
  for (const d of DHATUS) {
    for (const r of verbRaws(d, () => true)) add(r.sa, r.sense.gloss, r.rarity + 30);
    for (const [k, forms] of Object.entries(d.krdanta)) for (const sa of forms ?? []) add(sa, `${k in KRT ? `${KRT[k as KrtSuffix].en} of` : 'from'} ${d.dhatu} “${d.en}”`, d.level * 25 + 40);
    for (const l of d.lyap ?? []) add(l.form, l.en, d.level * 25 + 40);
  }
  // everything else the packs print or contain: a typed word that is any of these is a word, not a slip
  for (const p of SHABDA) add(p.stem, `the stem of ${p.citation} “${p.en}”`, 60);
  for (const d of DHATUS) add(d.dhatu, `the root “${d.en}”`, 60);
  for (const c of VOCAB_CATEGORIES) for (const w of c.sa.split(/\s+/)) add(w, `in the topic name “${c.en}”`, 90);
  for (const x of SAMASAS) {
    // known words, but the pack glosses the compound, not its parts: no meaning is claimed for them
    for (const m of x.members) add(m, '', 150);
    for (const w of x.vigraha.split(/\s+/)) add(w, '', 150);
  }
  for (const sentence of SENTENCES) for (const w of sentence.words) add(w.sa, `${w.en} (in our sentences)`, 50);
  for (const v of VERSES) for (const w of v.words ?? []) for (const part of w.sa.split(/\s+/)) if (part !== '') add(part, `${w.en} (in our verses)`, 58);
  // the two parts are independent words; a joined result is one too, but the halves of a spaced result (गजा गच्छन्ति) are sandhi forms, not words
  for (const e of SANDHI_EXAMPLES) for (const w of [e.first, e.second, ...(/\s/.test(e.result.trim()) ? [] : [e.result])]) if (w.trim() !== '' && !/\s/.test(w.trim())) add(w.trim(), '', 160);
  // "one" has no dual, but the tables print the cells: a known form, refused as such
  for (const p of SHABDA) if (isEka(p)) for (const row of p.forms) for (const f of row[1] ?? []) add(f, 'a dual of “one”, which is not in use', 180);
  for (let n = 1; n <= 20; n++) for (const g of ['m', 'f', 'n'] as const) add(ordinal(n, g), `ordinal number ${n} (${g}.)`, 100);
  // the game's own names are words too: never "correct" them into something else
  add(TITLE_SA, 'the name of this game', 0);
  for (const t of TIERS) add(t.sa, `${t.en} (a tier of this game)`, 200);
  for (const z of ZONES) add(z.sa, `${z.en} (a depth of this game)`, 200);
  const lex = new Map<string, string>();
  for (const [k, list] of readings) {
    // the most familiar reading that has a meaning; a word known only as a part of something has none ('')
    const glossed = list.filter((r) => r.gloss !== '').sort((x, y) => x.rank - y.rank);
    const first = glossed[0];
    lex.set(k, first === undefined ? '' : glossed.length > 1 ? `${first.gloss} (and ${glossed.length - 1} other reading${glossed.length === 2 ? '' : 's'})` : first.gloss);
  }
  LEXICON = lex;
  return lex;
}

let TOPICS: Map<string, string> | null = null;
/** The topic the vocab pack files a word under (its English title), for "that word is filed under … here". */
export function topicOf(typed: string): string | undefined {
  if (TOPICS === null) {
    TOPICS = new Map();
    const titles = new Map(VOCAB_CATEGORIES.map((c) => [c.id, c.en]));
    for (const v of VOCAB) {
      const title = titles.get(v.category);
      if (title === undefined || /\s/.test(v.sa)) continue;
      for (const sa of v.stem !== undefined && v.pos !== 'pronoun' ? [v.sa, v.stem] : [v.sa]) if (!TOPICS.has(spellingKey(sa))) TOPICS.set(spellingKey(sa), title);
    }
  }
  return TOPICS.get(spellingKey(typed));
}

/** Pack names for the themed-pack picker (Sanskrit from `@sdk`'s skill table). */
export type PackId = 'all' | 'words' | 'nouns' | 'verbs';
export const PACK_FAMILIES: Readonly<Record<PackId, readonly Family[]>> = {
  all: FAMILIES,
  words: ['cat', 'adi', 'linga', 'aksharas', 'sankhya'],
  nouns: ['vibhakti', 'shabda'],
  verbs: ['lakara', 'dhatu', 'krt', 'upasarga'],
};
export const PACK_SKILL: Readonly<Record<Exclude<PackId, 'all'>, Skill>> = { words: 'shabdakosha', nouns: 'vibhakti', verbs: 'kriyapada' };
export const PACK_MIN_LEVEL: Readonly<Record<PackId, Level>> = { all: 1, words: 1, nouns: 2, verbs: 2 };
