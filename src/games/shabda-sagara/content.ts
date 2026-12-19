/**
 * Śabdasāgaraḥ — prompts and answer banks.
 *
 * Two layers of answers (PRD.md → Sanskrit rules):
 *  - HEAD: display or accepted forms of the verified platform packs (`@content/vocab`, `shabda`, `dhatu`,
 *    `samasa`). Only these give hints and mastery.
 *  - TAIL: words of the game-local kośa pack (`kosha/`, read through `kosha.ts`): attested in the sources,
 *    accepted on exact spelling, shown with the reason they counted.
 *
 * The open prompts (`syn`, `kind`, `lore`, `shape`, `verb`) are read from the kośa catalogue, and the filter cards
 * (`filter`: a meaning card crossed with a starts-with or ends-with condition) from `kosha/filters.json`: a prompt
 * added there needs no change here. The grammar pack (`linga` … `samasa`) is built from the platform
 * packs as in version 1. Nothing here declines, conjugates or joins anything. The only hand-typed
 * Sanskrit is the short list at the top (title, tier names, the lower worlds, three kṛt suffix names),
 * which is mirrored in PRD.md and REVIEW.md and pinned by content.test.ts.
 *
 * Nothing heavy runs when this module loads. Banks and the word list are built on first use, in small
 * steps (`promptSteps`, `lexiconSteps`) that the UI runs while the title screen is idle; a caller that
 * cannot wait (`getPrompt`, `lexicon`) finishes the same steps at once.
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
import { FILTER_KIND, KOSHA_KINDS, type KoshaKind, type KoshaPrompt, MAX_RARITY, TAIL_RARITY, kosha, koshaReady } from './kosha';

// ── Game-local Sanskrit (see PRD.md → Content, and REVIEW.md) ───────────────────────────────

export {
  MAX_TIER_POINTS,
  MISS_EMOJI,
  TIERS,
  TITLE_SA,
  FLOOR_DEPTH,
  YOJANAS_PER_POINT,
  ZONES,
  tierOf,
  zoneFor,
  type Tier,
  type TierId,
  type Zone,
} from './light';
import { TIERS, TITLE_SA, type TierId, WORDS, WORKS, ZONES, type Zone } from './light';

export type KrtSuffix = 'ktva' | 'tumun' | 'kta';
export const KRT: Readonly<Record<KrtSuffix, { sa: string; en: string; ask: string; note: string }>> = {
  ktva: { sa: 'क्त्वा', en: 'gerund', ask: '“Having done …”', note: 'Without a prefix. It ends in -tvā (by sandhi also -ṭvā, -dhvā, -ḍhvā); the -ya forms of prefixed verbs do not count here.' },
  tumun: { sa: 'तुमुन्', en: 'infinitive', ask: '“To do …”', note: 'Without a prefix. It ends in -tum (by sandhi also -ṭum, -dhum, -ḍhum).' },
  kta: { sa: 'क्त', en: 'past participle', ask: '“Done …”, in the masculine singular', note: 'Without a prefix. It ends in -taḥ or -naḥ (by sandhi also -ṭaḥ, -dhaḥ, -ḍhaḥ, -ṇaḥ), and a few roots have their own.' },
};

/**
 * The title, the six tiers and the eight worlds, typed here once (reviewed in REVIEW.md). `light.ts` spells the same
 * strings as escapes, because the title screen's chunk must not import this module; the check below stops the
 * game at load if the two ever differ.
 */
const HOME_SA: readonly string[] = ['शब्दसागरः', 'फेनः', 'शुक्तिः', 'मत्स्यः', 'प्रवालः', 'मुक्ता', 'रत्नम्', 'समुद्रः', 'अतलम्', 'वितलम्', 'सुतलम्', 'तलातलम्', 'महातलम्', 'रसातलम्', 'पातालम्'];
{
  const mirrored = [TITLE_SA, ...TIERS.map((t) => t.sa), ...ZONES.map((z) => z.sa)];
  if (mirrored.length !== HOME_SA.length || mirrored.some((s, i) => s !== HOME_SA[i])) throw new Error('shabda-sagara: light.ts and content.ts disagree on the game-local Sanskrit');
}

/**
 * The words on the game's own buttons and marks, and the source works the reveal names (owner, 17 Dec: no transliterated
 * copy; Sanskrit review in notes/review-sa-epic-names.md), typed here once; `light.ts` spells them as escapes.
 */
const UI_SA: readonly string[] = ['योजनानि', 'कोशात्', 'निमज्ज', 'आरभस्व', 'अग्रिमम्', 'फलम्', 'समापय', 'प्रतिगच्छ', 'सं', 'अमरकोशः', 'रामायणम्', 'महाभारतम्', 'ब्रह्माण्डपुराणम्'];
{
  const mirrored = [...Object.values(WORDS).map((w) => w.sa), ...WORKS.map(([, sa]) => sa)];
  if (mirrored.length !== UI_SA.length || mirrored.some((s, i) => s !== UI_SA[i])) throw new Error('shabda-sagara: light.ts and content.ts disagree on the button words');
}

/** Every hand-typed Devanagari string of the game, for the tests and REVIEW.md. */
export const LOCAL_SANSKRIT: readonly string[] = [...HOME_SA, ...Object.values(KRT).map((k) => k.sa), ...UI_SA];

// ── Types ───────────────────────────────────────────────────────────────────────────────────

/** The five kinds of open prompt read from the kośa catalogue, and the filter cards. */
export type KoshaFamily = KoshaKind;
/** The grammar pack: one grammatical slot, many forms (the version 1 families). */
export type GrammarFamily = 'linga' | 'vibhakti' | 'shabda' | 'lakara' | 'dhatu' | 'krt' | 'upasarga' | 'samasa';
export type Family = KoshaFamily | GrammarFamily;
export const KOSHA_FAMILIES: readonly KoshaFamily[] = [...KOSHA_KINDS, FILTER_KIND];
/** Word-puzzle cards: a daily or a mixed dive holds at most one of them (PRD → Filter cards). */
export const PUZZLE_FAMILIES: readonly KoshaFamily[] = ['shape', FILTER_KIND];
export const isPuzzle = (family: Family): boolean => family === 'shape' || family === FILTER_KIND;
export const GRAMMAR_FAMILIES: readonly GrammarFamily[] = ['linga', 'vibhakti', 'shabda', 'lakara', 'dhatu', 'krt', 'upasarga', 'samasa'];
export const FAMILIES: readonly Family[] = [...KOSHA_FAMILIES, ...GRAMMAR_FAMILIES];
const GRAMMAR_SET: ReadonlySet<string> = new Set(GRAMMAR_FAMILIES);
export const isGrammar = (family: Family): family is GrammarFamily => GRAMMAR_SET.has(family);

/** One reading of an answer: the platform pack fact behind it. */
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
  /** Display spelling (Devanagari): the nominative, or the form itself. */
  sa: string;
  /** Other accepted spellings (bare stems), as `spellingKey`s. Never contains `key`. */
  stems: string[];
  /** Platform facts behind the answer, for mastery. Empty for a kośa word that no platform item stands behind. */
  senses: Sense[];
  /** Lowest content level at which a learner is expected to know it (5 for tail words). */
  level: Level;
  emoji?: string;
  /** Familiarity score: lower = better known. Kośa prompts: 0–999 from the catalogue. */
  rarity: number;
  /** Position in the source's own order: decides between answers of the same score. */
  order: number;
  tier: TierId;
  /** What the word means as an answer here (may contain Devanagari: render with SaMixed). */
  gloss: string;
  /** Where the fact comes from: "AK 1.10.3", "MW", "pack:vocab" … With `gloss`, the reason it counts. */
  ref: string;
  /** A kośa-only word (rarity 300 and up): never hinted, no mastery, and the reveal names its source. */
  tail: boolean;
}

export interface Prompt {
  id: string;
  family: Family;
  /** Part of the grammar pack (never in the daily). */
  grammar: boolean;
  /** May be drawn for the daily dive. */
  daily: boolean;
  /** Lowest player level at which the prompt is offered. */
  minLevel: Level;
  /** Sanskrit labels shown as chips (never joined into a phrase). */
  head: string[];
  /** The whole visible prompt, one sentence. May contain Devanagari: render with SaMixed. */
  title: string;
  /** A short name of the prompt ("Trees", "Names of Viṣṇu"): for "Filed under …" and the review list. May contain Devanagari. */
  label: string;
  /** Open prompts: the catalogue's gloss of the prompt itself, which a member without its own gloss carries (the reveal leaves it out). */
  gloss?: string;
  /** Small print behind the card's "?" (grammar prompts only). */
  note?: string;
  /** Answers from most to least familiar; the jewels last. `tier` never falls along the list. */
  answers: Answer[];
  /** Keys of answers a hint should not point at (the word printed on the card's own chip). */
  generic: string[];
  /** Number of answers in each tier (index = TierId). */
  tierCounts: number[];
  /** Filter cards: the condition (a letter in Devanagari, or an ending without its hyphen), for the card to show in the player's script. */
  filter?: { type: 'starts' | 'ends'; value: string };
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
  family: GrammarFamily;
  /** Floor for the level; the real minimum may be higher (see `minLevelOf`). */
  floor: Level;
  head: string[];
  title: string;
  note?: string;
  generic?: () => string[];
  raws: () => Raw[];
}

/** Every grammar prompt needs at least this many answers… */
export const MIN_BANK = 8;
/** …and at least this many whose content level is within the player's level. */
export const MIN_REACHABLE = 6;

/** `spellingKey`, memoised: the same spellings are keyed again for every prompt they appear in. */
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

// ── Rarity of platform words and forms (grammar pack) ───────────────────────────────────────

const WORD_POS: ReadonlySet<VocabEntry['pos']> = new Set<VocabEntry['pos']>(['noun', 'adjective', 'verb', 'avyaya']);
const oneWord = (v: VocabEntry): boolean => !/[\s-]/.test(v.sa);

let WORD_LIST: VocabEntry[] | null = null;
/** Single nouns, adjectives, verbs and indeclinables of the vocab pack. */
function words(): readonly VocabEntry[] {
  if (WORD_LIST === null) WORD_LIST = VOCAB.filter((v) => WORD_POS.has(v.pos) && oneWord(v));
  return WORD_LIST;
}

interface Places {
  index: Map<string, number>;
  place: Map<string, number>;
  byId: Map<string, VocabEntry>;
}
let PLACES: Places | null = null;
/** Where a word stands in the vocab pack and (as a fraction 0–1) in its category's teaching order. */
function places(): Places {
  if (PLACES !== null) return PLACES;
  const size = new Map<string, number>();
  for (const v of VOCAB) size.set(v.category, (size.get(v.category) ?? 0) + 1);
  const seen = new Map<string, number>();
  const place = new Map<string, number>();
  const index = new Map<string, number>();
  const byId = new Map<string, VocabEntry>();
  VOCAB.forEach((v, i) => {
    const at = seen.get(v.category) ?? 0;
    place.set(v.id, at / Math.max(1, (size.get(v.category) ?? 1) - 1));
    seen.set(v.category, at + 1);
    index.set(v.id, i);
    byId.set(v.id, v);
  });
  PLACES = { index, place, byId };
  return PLACES;
}

/**
 * Editorial nudges to the pack's teaching level, by vocab id (see PRD → Rarity). `-1` = one level more
 * familiar than the pack says (everyday tatsama words for Indian learners); `1` = treat as level 1
 * whatever the pack says (grammar terms; a word that is rare only because it is unpleasant).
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
  // a word that is frequent in the epics is one a learner has met in verses and stories
  const attested = Math.min(3, Math.log10(corpusCount(v) + 1)) * 5;
  return (wordLevel(v) - 1) * 100 + (v.emoji ? 0 : 14) + (places().place.get(v.id) ?? 0) * 24 + long * 5 - attested;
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

// ── Raw answers per platform source ─────────────────────────────────────────────────────────

function genderTag(g: Gender | undefined): string {
  return g === undefined ? '' : ` (${g}.)`;
}

const WORD_RAWS = new Map<string, Raw>();
function wordRaw(v: VocabEntry): Raw {
  const have = WORD_RAWS.get(v.id);
  if (have) return have;
  const sense: Sense = { itemId: `vocab:${v.id}`, skill: v.pos === 'verb' ? 'kriyapada' : v.pos === 'avyaya' ? 'avyaya' : 'shabdakosha', gloss: `${v.en}${genderTag(v.gender)}`, level: v.level };
  if (v.gender !== undefined) sense.gender = v.gender;
  const raw: Raw = { sa: v.sa, sense, rarity: wordRarity(v), order: places().index.get(v.id) ?? 0 };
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

let SHABDA_AT: Map<string, number> | null = null;
function shabdaIndex(id: string): number {
  if (SHABDA_AT === null) SHABDA_AT = new Map(SHABDA.map((p, i) => [p.id, i]));
  return SHABDA_AT.get(id) ?? 0;
}
let DHATU_AT: Map<string, number> | null = null;
function dhatuIndex(id: string): number {
  if (DHATU_AT === null) DHATU_AT = new Map(DHATUS.map((d, i) => [d.id, i]));
  return DHATU_AT.get(id) ?? 0;
}
/** एक "one" is singular; its plural means "some", and a dual of "one" is not taught: the dual cells are left out. */
const isEka = (p: ShabdaParadigm): boolean => p.id.startsWith('eka-');

function caseRaws(p: ShabdaParadigm, keep: (v: Vibhakti, n: Vacana) => boolean): Raw[] {
  const out: Raw[] = [];
  const base = shabdaIndex(p.id) * 100;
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
              order: dhatuIndex(d.id),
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
  const raw: Raw = { sa: p.citation, sense, rarity: (p.level - 1) * 60 + 30, order: 200000 + shabdaIndex(p.id) };
  if (p.stem !== p.citation) raw.stem = p.stem;
  return raw;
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
        order: dhatuIndex(d.id),
      });
    });
  }
  return out;
}

const prefixedRaw = (p: (typeof PREFIXED)[number], i: number): Raw => ({ sa: p.lat3s, sense: { itemId: `dhatu:prefixed:${p.id}`, skill: 'kriyapada', gloss: p.en, level: p.level }, rarity: p.level * 25 + Math.max(0, splitAksharas(p.lat3s).length - 4) * 6 + (p.upasarga.includes('+') ? 20 : 0) + i * 0.0137, order: 400000 + i });

/** Below every score a pack word can have (the corpus term takes common words below zero). */
const CHIP_RARITY = -1e6;

/** An answer that is printed on the prompt's own chip costs no recall: it is always the most familiar one. */
function floatChip(raws: Raw[], ...chips: string[]): Raw[] {
  const keys = new Set(chips.map((c) => spellingKey(c)));
  return raws.map((r) => (keys.has(spellingKey(r.sa)) ? { ...r, rarity: CHIP_RARITY } : r));
}

// ── The grammar pack: prompt definitions ────────────────────────────────────────────────────

/** "a" or "an" before an English phrase. */
const an = (phrase: string): string => `${/^[aeiou]/i.test(phrase) ? 'an' : 'a'} ${phrase}`;

/** A gender-and-ending prompt is free recall from a small set: below this many answers too many good words are refused. */
export const MIN_ENDING_BANK = 30;

function defs(): Def[] {
  const out: Def[] = [];
  const WORDS = words();
  /** A few words that have a full table in the śabda pack, to say what "our tables" means. */
  const tableWords: string = SHABDA.filter((p) => p.kind === 'noun' && p.level <= 2)
    .slice(0, 9)
    .map((p) => p.stem)
    .join(', ');
  const FORM_NOTE = `Only words that have a full table here count: ${tableWords} … (about 170 words) and the pronouns.`;
  const VERB_NOTE = 'Only the 199 roots that have tables here count, without prefixes.';
  const youForms: string = (SHABDA.find((p) => p.id === 'yushmad')?.forms[0] ?? []).map((f) => f[0] ?? '').filter((f) => f !== '').join(', ');
  const vowelEnding: ReadonlyMap<string, string> = new Map(SHABDA.filter((p) => p.kind === 'noun').map((p) => [devaToSlp1(p.stem).slice(-1), p.anta]));

  // linga — gender, and gender + stem ending
  const nouns = WORDS.filter((v) => v.pos === 'noun' && v.gender !== undefined);
  const tableNouns = SHABDA.filter((p) => p.kind === 'noun' && !p.genderless);
  for (const g of ['m', 'f', 'n'] as const) {
    const ofGender = nouns.filter((v) => v.gender === g);
    const tables = tableNouns.filter((p) => p.gender === g);
    out.push({ id: `linga:${g}`, family: 'linga', floor: 1, head: [GENDER_NAMES[g].sa], title: `Name ${an(GENDER_NAMES[g].en)} noun`, note: 'The ending is part of the answer: type the dictionary form exactly.', raws: () => [...ofGender.map(wordRaw), ...tables.map(tableWordRaw).filter(notNull)] });
    const byEnding = new Map<string, Raw[]>();
    const file = (stem: string, raw: Raw | null): void => {
      const end = devaToSlp1(stem).slice(-1);
      if (raw === null || !vowelEnding.has(end) || !'aAiIuUf'.includes(end)) return;
      byEnding.set(end, [...(byEnding.get(end) ?? []), raw]);
    };
    for (const v of ofGender) file(v.stem ?? '', wordRaw(v));
    for (const p of tables) file(p.stem, tableWordRaw(p));
    for (const [end, list] of byEnding) {
      if (list.length < MIN_ENDING_BANK) continue;
      const anta = vowelEnding.get(end) as string;
      out.push({ id: `linga:${g}:${end}`, family: 'linga', floor: 2, head: [anta, GENDER_NAMES[g].sa], title: `Name ${an(GENDER_NAMES[g].en)} noun with this stem ending`, note: 'Type the dictionary form exactly, or the bare stem.', raws: () => list });
    }
  }

  // vibhakti — any form in a case / the dual / a pronoun
  const neuterNouns = nouns.filter((v) => v.gender === 'n');
  for (const v of [2, 3, 4, 5, 6, 7] as const) {
    out.push({
      id: `vibhakti:${v}`,
      family: 'vibhakti',
      floor: v === 4 || v === 5 ? 3 : 2,
      head: [VIBHAKTI_NAMES[v].sa],
      title: `Name any ${VIBHAKTI_NAMES[v].en} form`,
      note: `Any declined word in this case, any number. ${v === 2 ? `${FORM_NOTE} A neuter noun's dictionary form is also its ${VIBHAKTI_NAMES[2].sa}.` : FORM_NOTE}`,
      raws: () => [
        ...SHABDA.flatMap((p) => caseRaws(p, (vv) => vv === v)),
        // a neuter noun's citation form is its accusative singular too: nothing is derived
        ...(v === 2 ? neuterNouns.map((w): Raw => ({ sa: w.sa, sense: { itemId: `vocab:${w.id}`, skill: 'vibhakti', gloss: `${VIBHAKTI_NAMES[2].sa} ${VACANA_NAMES[1].sa} of ${w.stem ?? w.sa} (n.) “${w.en}”`, level: w.level, gender: 'n' }, rarity: wordLevel(w) * 25 + VIBHAKTI_W[2] + 3, order: 100000 + (places().index.get(w.id) ?? 0) })) : []),
      ],
    });
  }
  out.push({ id: 'vacana:2', family: 'vibhakti', floor: 3, head: [VACANA_NAMES[2].sa], title: 'Name any dual form', note: `Any declined word in the dual, any case. ${FORM_NOTE}`, raws: () => SHABDA.flatMap((p) => caseRaws(p, (_v, n) => n === 2)) });
  const isPronoun = (p: ShabdaParadigm): boolean => p.kind === 'pronoun' || (p.kind === 'numeral' && isEka(p));
  const pronounAnta = SHABDA.find((p) => p.kind === 'pronoun')?.anta;
  out.push({ id: 'sarvanama', family: 'vibhakti', floor: 2, head: pronounAnta ? [pronounAnta] : [], title: 'Name any pronoun form', note: 'Any form of any pronoun: he, she, that, this, who, I, you, all, other, one …', raws: () => SHABDA.filter(isPronoun).flatMap((p) => caseRaws(p, () => true)) });

  // shabda — any form of one word
  for (const p of SHABDA) {
    if (new Set(p.forms.flat(2).map((f) => spellingKey(f))).size < MIN_BANK) continue;
    out.push({ id: `shabda:${p.id}`, family: 'shabda', floor: clampLevel(Math.max(2, p.level + 1)), head: p.genderless ? [p.stem] : [p.stem, GENDER_NAMES[p.gender].sa], title: `Name any form of “${p.en}”`, note: 'Any case, any number.', generic: () => [spellingKey(p.stem)], raws: () => floatChip(caseRaws(p, () => true), p.stem) });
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
      title: `Name any ${LAKARA_NAMES[lakara].en} form`,
      note: `Any person, any number. ${lakara === 'lat' ? 'The 199 roots that have tables here count in every person; prefixed verbs in the “he / she” form.' : VERB_NOTE}`,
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
      title: pu === 3 ? 'Name any verb form that says “I …” or “we …”' : 'Name any verb form that says “you …”',
      note: `Any tense. ${pu === 2 && youForms ? `The forms that go with ${youForms}. ${VERB_NOTE}` : VERB_NOTE}`,
      raws: () => DHATUS.flatMap((d) => verbRaws(d, (_l, p) => p === pu)),
    });
  }

  // dhatu — any finite form of one root
  const FIVE = LAKARAS.map((l) => LAKARA_NAMES[l].sa).join(' · ');
  for (const d of DHATUS) {
    if (d.level > 2) continue;
    out.push({ id: `dhatu:${d.id}`, family: 'dhatu', floor: 3, head: [d.dhatu], title: `Name any form of the root “${d.en}”`, note: `Any person or number. Five lakāras count: ${FIVE}. No prefixes.`, raws: () => verbRaws(d, () => true) });
  }

  // krt — three kṛdantas
  for (const k of ['ktva', 'tumun', 'kta'] as const) {
    out.push({ id: `krt:${k}`, family: 'krt', floor: 3, head: [KRT[k].sa], title: `Name ${an(KRT[k].en)}`, note: `${KRT[k].ask}, of any root. ${KRT[k].note}`, raws: () => krtRaws(k) });
  }

  // upasarga — prefixed verbs, filed under their first prefix
  const byUpasarga = new Map<string, { p: (typeof PREFIXED)[number]; i: number }[]>();
  PREFIXED.forEach((p, i) => {
    const first = p.upasarga.split('+')[0] ?? p.upasarga;
    byUpasarga.set(first, [...(byUpasarga.get(first) ?? []), { p, i }]);
  });
  for (const [upasarga, verbs] of byUpasarga) {
    out.push({ id: `upa:${devaToSlp1(upasarga)}`, family: 'upasarga', floor: 3, head: [upasarga], title: 'Name a verb with this prefix', note: 'Present tense, “he / she” form. The prefix may change by sandhi where it meets the verb.', raws: () => verbs.map(({ p, i }) => prefixedRaw(p, i)) });
  }
  out.push({ id: 'upa:any', family: 'upasarga', floor: 3, head: [], title: 'Name any prefixed verb', note: 'Present tense, “he / she” form. An upasarga such as ā-, pra-, vi-, or a gati word such as namas-, alam-, svī-.', raws: () => PREFIXED.map(prefixedRaw) });

  // samasa — compounds by type
  for (const [type, info] of Object.entries(SAMASA_TYPES)) {
    const items = SAMASAS.filter((x) => x.type === type && !/\s/.test(x.compound));
    out.push({
      id: `samasa:${type}`,
      family: 'samasa',
      floor: 4,
      head: [info.sa],
      title: `Name ${an(info.en)}`,
      ...(type === 'tatpurusha' ? { note: 'Here: the case-relation kind only. Karmadhāraya, dvigu, nañ- and upapada-compounds have prompts of their own.' } : {}),
      generic: () => [spellingKey(info.sa)],
      // the pack lists each type in teaching order: a later compound is a little rarer, so no two share a score
      raws: () => floatChip(items.map((x, i): Raw => ({ sa: x.compound, sense: { itemId: `samasa:${x.id}`, skill: 'samasa', gloss: `${x.en} (${x.vigraha})`, level: x.level }, rarity: x.level * 25 + Math.max(0, splitAksharas(x.compound).length - 4) * 5 + i * 0.37, order: i })), info.sa),
    });
  }
  return out;
}

// ── The grammar pack: merge, rank, tier (as in version 1) ───────────────────────────────────

/** Fractions of the non-jewel answers that end each of the first five tiers (grammar prompts). */
const TIER_CUTS: readonly number[] = [0.14, 0.24, 0.52, 0.8, 1];

/**
 * Grammar prompts: about 1.2 % of a bank is रत्नम् (one answer up to ~120, then more). `rankAndTier` then
 * moves the cut to the edge of a score class, so the real number can differ.
 */
export function jewelCount(bankSize: number): number {
  return Math.max(1, Math.min(30, Math.round(bankSize * 0.012)));
}

/** The platform pack an item id belongs to, as a source label. */
const packRef = (itemId: string): string => `pack:${itemId.slice(0, Math.max(0, itemId.indexOf(':')))}`;

function merge(raws: readonly Raw[]): Answer[] {
  const byKey = new Map<string, Answer>();
  for (const r of raws) {
    const key = spellingKey(r.sa);
    const stem = r.stem !== undefined ? spellingKey(r.stem) : undefined;
    const have = byKey.get(key);
    if (have === undefined) {
      const fresh: Answer = { key, sa: r.sa, stems: stem !== undefined && stem !== key ? [stem] : [], senses: [r.sense], level: r.sense.level, rarity: r.rarity, order: r.order, tier: 0, gloss: '', ref: '', tail: false };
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
  for (const ans of answers) {
    ans.senses.sort((x, y) => x.level - y.level || (x.itemId < y.itemId ? -1 : x.itemId > y.itemId ? 1 : 0));
    const first = ans.senses[0] as Sense;
    ans.gloss = first.gloss;
    ans.ref = packRef(first.itemId);
  }
  return answers;
}

/** Most familiar first: by score, then by the source's own order, then by spelling (never by chance). */
function byFamiliarity(x: Answer, y: Answer): number {
  return x.rarity - y.rarity || x.order - y.order || (x.key < y.key ? -1 : x.key > y.key ? 1 : 0);
}

/** Largest jewel set a whole top score class may form (grammar prompts). */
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

function buildGrammar(def: Def): Prompt | null {
  const answers = merge(def.raws());
  if (answers.length < MIN_BANK) return null;
  const minLevel = minLevelOf(def.floor, answers);
  if (minLevel === null) return null;
  const tierCounts = rankAndTier(answers);
  const keys = new Set(answers.map((ans) => ans.key));
  // a grammar prompt's short name is its sentence without "Name": "Any instrumental form"
  const label = def.title.replace(/^Name\s+/, '');
  const prompt: Prompt = { id: def.id, family: def.family, grammar: true, daily: false, minLevel, head: def.head, title: def.title, label: label.charAt(0).toUpperCase() + label.slice(1), answers, generic: (def.generic?.() ?? []).filter((k) => keys.has(k)), tierCounts };
  if (def.note !== undefined) prompt.note = def.note;
  return prompt;
}

// ── The open prompts: banks from the kośa catalogue ─────────────────────────────────────────

/**
 * Sizes of the first five tiers of a kośa prompt with `n` answers that are not jewels (v2 spec §4): by absolute
 * count, as Krillion does. फेनः = clamp(round(2 + n / 80), 3, 8); शुक्तिः = clamp(round(n / 60), 2, 8);
 * मत्स्यः = clamp(round(n × 0.10), 4, 40); प्रवालः = 35 % of what remains; मुक्ता = the rest. A bank under 30
 * scales the first three down, and every tier that can have an answer has one (the easy tiers first).
 */
export function koshaTierSizes(n: number): [number, number, number, number, number] {
  const count = Math.max(0, Math.floor(n));
  const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
  const small = count / 30;
  const want: readonly number[] =
    count < 30
      ? [Math.max(1, Math.round(3 * small)), Math.max(1, Math.round(2 * small)), Math.max(1, Math.round(4 * small))]
      : [clamp(Math.round(2 + count / 80), 3, 8), clamp(Math.round(count / 60), 2, 8), clamp(Math.round(count * 0.1), 4, 40)];
  const sizes: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  let left = count;
  for (let i = 0; i < 5 && left > 0; i++) {
    const room = Math.max(1, left - (4 - i)); // leave one answer for each later tier when there are enough
    const wish = i < 3 ? (want[i] as number) : Math.max(1, Math.round(left * 0.35));
    const take = i === 4 ? left : Math.min(wish, room);
    sizes[i] = take;
    left -= take;
  }
  return sizes;
}

/** The content level a member of a kośa prompt is known at, from its rarity band (0–99 → 1, 100–199 → 2, 200–299 → 3 or the pack's own, tail → 5). */
function memberLevel(rarity: number, sense: Sense | null): Level {
  if (rarity >= TAIL_RARITY) return 5;
  if (rarity < 100) return 1;
  if (rarity < 200) return 2;
  return sense !== null && sense.level > 3 ? sense.level : 3;
}

interface Head {
  sense: Sense;
  /** Every spelling the platform item itself has (for the check that the catalogue points at the right item). */
  spellings: string[];
  emoji?: string;
}

/** The platform item behind a catalogue `headId`, or null when the id names nothing the packs have. */
function headOf(headId: string): Head | null {
  const [pack, a = '', b = ''] = headId.split(':');
  if (pack === 'vocab') {
    const v = places().byId.get(a);
    if (v === undefined || b !== '') return null;
    const head: Head = { sense: wordRaw(v).sense, spellings: v.stem !== undefined ? [v.sa, v.stem] : [v.sa] };
    if (v.emoji !== undefined) head.emoji = v.emoji;
    return head;
  }
  if (pack === 'dhatu' && a === 'prefixed') {
    const p = PREFIXED.find((x) => x.id === b);
    return p === undefined ? null : { sense: { itemId: headId, skill: 'kriyapada', gloss: p.en, level: p.level }, spellings: [p.lat3s] };
  }
  if (pack === 'dhatu') {
    const d = DHATUS.find((x) => x.id === a);
    const cell = /^([a-z]+)\.([PA])\.([123])\.([123])$/.exec(b);
    if (d === undefined || cell === null) return null;
    const forms = d.forms[cell[1] as Lakara]?.[cell[2] as Pada]?.[Number(cell[3]) - 1]?.[Number(cell[4]) - 1];
    return forms === undefined || forms.length === 0 ? null : { sense: { itemId: headId, skill: 'kriyapada', gloss: d.en, level: d.level }, spellings: [...forms] };
  }
  if (pack === 'shabda') {
    const p = SHABDA.find((x) => x.id === a);
    const cell = /^([1-8])\.([123])$/.exec(b);
    if (p === undefined || cell === null) return null;
    const forms = p.forms[Number(cell[1]) - 1]?.[Number(cell[2]) - 1];
    if (forms === undefined || forms.length === 0) return null;
    const sense: Sense = { itemId: headId, skill: 'shabdakosha', gloss: `${p.en}${p.genderless ? '' : genderTag(p.gender)}`, level: p.level };
    if (!p.genderless) sense.gender = p.gender;
    return { sense, spellings: [...forms, p.stem] };
  }
  if (pack === 'samasa') {
    const x = SAMASAS.find((s) => s.id === a);
    return x === undefined || b !== '' ? null : { sense: { itemId: headId, skill: 'samasa', gloss: x.en, level: x.level }, spellings: [x.compound] };
  }
  return null;
}

/** Outside a production build a catalogue row that points at no platform item stops the build of its prompt. */
const STRICT: boolean = process.env.NODE_ENV !== 'production';

const NO_SUCH_ITEM = 'which no platform pack has';

/** What is wrong with the `headId`s of one catalogue prompt (empty = nothing). */
function headProblemsOf(entry: KoshaPrompt): string[] {
  const { pack } = kosha();
  const out: string[] = [];
  for (const m of entry.members) {
    const headId = m[4];
    if (headId === null) continue;
    const head = headOf(headId);
    const w = pack.words[m[0]] as (typeof pack.words)[number];
    if (head === null) out.push(`${entry.id}: ${w[0]} points at ${headId}, ${NO_SUCH_ITEM}`);
    else if (!head.spellings.some((s) => spellingKey(s) === spellingKey(w[0]) || spellingKey(s) === spellingKey(w[1]))) out.push(`${entry.id}: ${w[0]} points at ${headId}, which is spelt ${head.spellings.join(' / ')}`);
  }
  return out;
}

/** Every catalogue `headId` that does not resolve to the platform item it names (for content.test.ts; empty = all resolve). */
export function headProblems(): string[] {
  return kosha().catalog.flatMap(headProblemsOf);
}

/** Members built between two pauses of `koshaSteps` (a few milliseconds of work). */
const STEP_MEMBERS = 400;

/**
 * Builds the bank of one catalogue prompt, pausing every few hundred members. Homographs: two members with
 * the same nominative are one answer, and the entry that scores better (the rarer one, or the jewel) is kept.
 */
function* koshaSteps(entry: KoshaPrompt): Generator<void, Prompt, void> {
  const { pack } = kosha();
  if (STRICT) {
    // an id that names nothing stops the build; an id whose item is spelt otherwise is only listed by `headProblems`
    const bad = headProblemsOf(entry).filter((line) => line.endsWith(NO_SUCH_ITEM));
    if (bad.length > 0) throw new Error(`kośa pack: ${bad.slice(0, 5).join('; ')}${bad.length > 5 ? ` … (${bad.length} rows)` : ''}`);
    yield;
  }
  const jewelWords = new Set(entry.jewels);
  const jewelKeys = new Set<string>();
  const byKey = new Map<string, Answer>();
  const stemOf = new Map<Answer, string>();
  const fallback = pack.glosses[entry.gloss] ?? '';
  for (let i = 0; i < entry.members.length; i++) {
    if (i > 0 && i % STEP_MEMBERS === 0) yield;
    const [wordAt, rarity, refAt, glossAt, headId] = entry.members[i] as (typeof entry.members)[number];
    const w = pack.words[wordAt] as (typeof pack.words)[number];
    const key = spellingKey(w[0]);
    if (jewelWords.has(wordAt)) jewelKeys.add(key);
    const have = byKey.get(key);
    if (have !== undefined && have.rarity >= rarity) continue;
    const head = headId === null ? null : headOf(headId);
    const answer: Answer = {
      key,
      sa: w[0],
      stems: [],
      senses: head === null ? [] : [head.sense],
      level: memberLevel(rarity, head?.sense ?? null),
      rarity,
      order: i,
      tier: 0,
      gloss: glossAt >= 0 ? (pack.glosses[glossAt] ?? fallback) : fallback,
      ref: pack.refs[refAt] ?? '',
      tail: rarity >= TAIL_RARITY,
    };
    if (head?.emoji !== undefined) answer.emoji = head.emoji;
    byKey.set(key, answer);
    // a verb form (gender x) is its own only spelling: a root is not an answer
    if (w[2] !== 'x') stemOf.set(answer, spellingKey(w[1]));
  }
  yield;

  // rank: by rarity, ties in the catalogue's own order; the jewels last
  const all = [...byKey.values()].sort(byFamiliarity);
  let jewels = all.filter((a) => jewelKeys.has(a.key));
  // the jewel always exists: a catalogue row without a usable one gives its rarest word
  if (jewels.length === 0 && all.length > 0) jewels = [all[all.length - 1] as Answer];
  const jewelSet = new Set(jewels);
  // the word printed on the card's chip scores as foam whatever its rarity: copying the example is worth the least
  // (UX review v3 P1-6); it heads the list, so that the tiers still never fall along it
  const chipAnswer = entry.chip === null ? undefined : byKey.get(spellingKey(entry.chip));
  const rest = [...(chipAnswer !== undefined && !jewelSet.has(chipAnswer) ? [chipAnswer] : []), ...all.filter((a) => !jewelSet.has(a) && a !== chipAnswer)];
  const sizes = koshaTierSizes(rest.length);
  let tier = 0;
  let room = sizes[0];
  for (const a of rest) {
    while (room === 0 && tier < 4) {
      tier += 1;
      room = sizes[tier] as number;
    }
    a.tier = tier as TierId;
    room -= 1;
  }
  for (const a of jewels) a.tier = 5;
  const answers = [...rest, ...jewels];
  yield;

  // stems: one that is an answer's own spelling belongs to that answer; one shared by two answers goes to the
  // better-scoring (the higher tier; within a tier the more familiar). `answers` runs from tier 0 up.
  const owner = new Map<string, Answer>();
  for (const a of answers) {
    const stem = stemOf.get(a);
    if (stem === undefined || stem === a.key || byKey.has(stem)) continue;
    const now = owner.get(stem);
    if (now === undefined || a.tier > now.tier) owner.set(stem, a);
  }
  for (const [stem, a] of owner) a.stems.push(stem);

  const chipKey = entry.chip === null ? null : spellingKey(entry.chip);
  const prompt: Prompt = {
    id: entry.id,
    family: entry.kind,
    grammar: false,
    daily: entry.daily,
    minLevel: 1,
    head: entry.chip === null ? [] : [entry.chip],
    title: entry.title,
    label: koshaLabel(entry),
    gloss: fallback,
    answers,
    generic: chipKey !== null && byKey.has(chipKey) ? [chipKey] : [],
    tierCounts: [...sizes, jewels.length],
  };
  if (entry.filter !== undefined) prompt.filter = { type: entry.filter.type, value: entry.filter.value };
  return prompt;
}

// ── Prompts: light descriptions, and banks built on demand ──────────────────────────────────

/** Light description of a prompt, available without building its bank. */
export interface PromptInfo {
  id: string;
  family: Family;
  minLevel: Level;
  /** May be drawn for the daily dive (kośa prompts the catalogue marks so). */
  daily: boolean;
  /** Members in the catalogue (kośa prompts; 0 for grammar prompts, whose banks are not counted here). */
  size: number;
  /** Members a first-year learner knows (rarity under 100). */
  easy: number;
  /** Members a learner is taught (rarity under 300): what a hint can point at. */
  heads: number;
  /** `spellingKey`s of the jewels (kośa prompts): a dive never holds two prompts that would have to share one. */
  jewels: readonly string[];
  /** Filter cards: the id of the meaning card they filter (a dive never holds both, nor two cards of one base). */
  base?: string;
  /** Kośa prompts: the near-duplicate group of the catalogue (a filter card has its base's); the daily keeps one group a week apart. */
  group?: string;
  /** Kośa prompts: the `spellingKey`s of the chip and of the three most familiar members; no two cards of a daily share one. */
  keys: readonly string[];
}

/**
 * Where a reader can look a kośa word up, from a member's source: a numbered locus ("Amarakośa 2.5.1"; an old
 * "AK 2.5.1" is spelt out; a sahasranāma's chapter, "Mahābhārata 13.135") or the work it is attested in (an epic; the
 * Brahmāṇḍapurāṇa, for the Lalitāsahasranāma's names). Generic sources ("dictionary", "corpus (DCS)", "curated list",
 * "course vocabulary") say nothing to a player: null, and the reveal shows only the kośa mark.
 */
export function locusOf(ref: string): string | null {
  if (/\d+\.\d+/.test(ref)) return ref.replace(/^AK(?= )/, 'Amarakośa');
  const epic = /^(Rāmāyaṇa|Mahābhārata|Brahmāṇḍapurāṇa)(?![\p{L}\p{M}])/u.exec(ref);
  return epic ? (epic[1] ?? null) : null;
}

const KOSHA_ID = /^(syn|kind|lore|shape|verb|flt):/;
/** True for the id of an open (kośa) prompt, false for a grammar prompt's. */
export const isKoshaId = (id: string): boolean => KOSHA_ID.test(id);

/** Grammar families whose banks are large and always usable at their floor level: built only when played. */
const LAZY_FAMILIES: ReadonlySet<Family> = new Set<Family>(['vibhakti', 'shabda', 'lakara', 'dhatu', 'krt']);

let DEFS: Map<string, Def> | null = null;
let KOSHA_INFOS: PromptInfo[] | null = null;
let GRAMMAR_INFOS: PromptInfo[] | null = null;
const BUILT = new Map<string, Prompt | null>();
const BUILDING = new Map<string, Generator<void, Prompt | null, void>>();
/** Built kośa banks kept in memory (a dive uses seven; older ones are rebuilt if asked for again). */
const MAX_KEPT = 28;

function defMap(): Map<string, Def> {
  if (DEFS === null) DEFS = new Map(defs().map((d) => [d.id, d]));
  return DEFS;
}

/** One step: a grammar bank is built in one piece, as in version 1. */
// eslint-disable-next-line require-yield
function* grammarSteps(def: Def): Generator<void, Prompt | null, void> {
  return buildGrammar(def);
}

function remember(id: string, prompt: Prompt | null): void {
  BUILT.set(id, prompt);
  BUILDING.delete(id);
  if (!isKoshaId(id)) return;
  let kept = 0;
  for (const k of BUILT.keys()) if (isKoshaId(k)) kept += 1;
  for (const k of [...BUILT.keys()]) {
    if (kept <= MAX_KEPT) break;
    if (isKoshaId(k) && k !== id) {
      BUILT.delete(k);
      kept -= 1;
    }
  }
}

/** The steps that build one prompt's bank (shared by `getPrompt` and the idle warm-up); null for an unknown id. */
function buildSteps(id: string): Generator<void, Prompt | null, void> | null {
  const running = BUILDING.get(id);
  if (running) return running;
  let steps: Generator<void, Prompt | null, void> | null = null;
  if (isKoshaId(id)) {
    const entry = kosha().byId.get(id);
    if (entry) steps = koshaSteps(entry);
  } else {
    const def = defMap().get(id);
    if (def) steps = grammarSteps(def);
  }
  if (steps) BUILDING.set(id, steps);
  return steps;
}

/** The prompt with its bank (built on first use and cached); undefined for an unknown or unusable id. */
export function getPrompt(id: string): Prompt | undefined {
  if (!BUILT.has(id)) {
    const steps = buildSteps(id);
    if (steps === null) BUILT.set(id, null);
    else {
      let r = steps.next();
      while (!r.done) r = steps.next();
      remember(id, r.value);
    }
  }
  return BUILT.get(id) ?? undefined;
}

/** Builds one prompt's bank a few milliseconds at a time: run it to the end between frames. */
export function* promptSteps(id: string): Generator<void, void, void> {
  for (;;) {
    if (BUILT.has(id)) return; // built already, or `getPrompt` finished the same steps meanwhile
    const steps = buildSteps(id);
    if (steps === null) return;
    const r = steps.next();
    if (r.done) {
      remember(id, r.value);
      return;
    }
    yield;
  }
}

/** The light description of one catalogue prompt or filter card (reads its member rows; builds nothing). */
function koshaInfo(e: KoshaPrompt): PromptInfo {
  const { words } = kosha().pack;
  let easy = 0;
  let heads = 0;
  for (const m of e.members) {
    if (m[1] < 100) easy += 1;
    if (m[1] < TAIL_RARITY) heads += 1;
  }
  const jewels = e.jewels.map((w) => spellingKey((words[w] as (typeof words)[number])[0]));
  const keys = new Set<string>(e.chip === null ? [] : [spellingKey(e.chip)]);
  const head = new Set<string>();
  for (const m of e.members) {
    if (head.size === 3) break;
    head.add(spellingKey((words[m[0]] as (typeof words)[number])[0]));
  }
  for (const k of head) keys.add(k);
  const info: PromptInfo = { id: e.id, family: e.kind, minLevel: 1 as Level, daily: e.daily, size: e.members.length, easy, heads, jewels, keys: [...keys] };
  if (e.base !== undefined) info.base = e.base;
  if (e.group !== undefined) info.group = e.group;
  return info;
}

/** The open prompts: the kośa catalogue in its order, then the filter cards in theirs. Reads the member rows once; builds nothing. */
export function koshaInfos(): readonly PromptInfo[] {
  if (KOSHA_INFOS !== null) return KOSHA_INFOS;
  KOSHA_INFOS = [...kosha().catalog, ...kosha().filters].map(koshaInfo);
  return KOSHA_INFOS;
}

/**
 * The grammar pack's prompts with their levels. The banks of the big form families are not built here: their
 * level follows from pack levels alone, which `content.test.ts` re-checks against the built banks.
 */
export function grammarInfos(): readonly PromptInfo[] {
  if (GRAMMAR_INFOS !== null) return GRAMMAR_INFOS;
  const out: PromptInfo[] = [];
  for (const def of defMap().values()) {
    if (LAZY_FAMILIES.has(def.family)) {
      out.push({ id: def.id, family: def.family, minLevel: def.floor, daily: false, size: 0, easy: 0, heads: 0, jewels: [], keys: [] });
    } else {
      const p = getPrompt(def.id);
      if (p) out.push({ id: p.id, family: p.family, minLevel: p.minLevel, daily: false, size: 0, easy: 0, heads: 0, jewels: [], keys: [] });
    }
  }
  GRAMMAR_INFOS = out;
  return out;
}

/**
 * `koshaInfos()` and `grammarInfos()` built a few prompts at a time, so that setting up the first dive is no long
 * task: run it to its end between frames before the first `init`. Either function finishes what is left at once.
 */
export function* infoSteps(): Generator<void, void, void> {
  if (KOSHA_INFOS === null) {
    const out: PromptInfo[] = [];
    const all = [...kosha().catalog, ...kosha().filters];
    for (let i = 0; i < all.length; i++) {
      if (KOSHA_INFOS !== null) break; // finished meanwhile by a direct call
      out.push(koshaInfo(all[i] as KoshaPrompt));
      if (i % 48 === 47) yield;
    }
    KOSHA_INFOS ??= out;
    yield;
  }
  if (GRAMMAR_INFOS === null) {
    defMap();
    yield; // the grammar definitions alone are one step; the first prompt's build is the next
    for (const def of defMap().values()) {
      if (!LAZY_FAMILIES.has(def.family) && !BUILT.has(def.id)) {
        yield* promptSteps(def.id);
        yield;
      }
    }
    grammarInfos();
  }
}

/** Every usable prompt, in a stable order: the open prompts, then the grammar pack. */
export function promptInfos(): readonly PromptInfo[] {
  return [...koshaInfos(), ...grammarInfos()];
}

/** The word numbers of a kośa prompt's bank (each once: a bank lists a word once), or null for any other prompt. */
export function bankWords(id: string): readonly number[] | null {
  if (!isKoshaId(id)) return null;
  const e = kosha().byId.get(id);
  return e === undefined ? null : e.members.map((m) => m[0]);
}

const OVERLAPS = new Map<string, number>();
/** One mark per word of the pack, cleared after each use: `bankOverlap` costs the two banks' sizes, not the pack's. */
let MARKS: Uint8Array | null = null;
/** The share (0–1) of the smaller of two kośa banks that is also in the other; 0 when either is not a kośa prompt. */
export function bankOverlap(idA: string, idB: string): number {
  if (idA === idB) return 1;
  if (!isKoshaId(idA) || !isKoshaId(idB)) return 0;
  const name = idA < idB ? `${idA}|${idB}` : `${idB}|${idA}`;
  const have = OVERLAPS.get(name);
  if (have !== undefined) return have;
  const { byId, pack } = kosha();
  const a = byId.get(idA);
  const b = byId.get(idB);
  let share = 0;
  if (a && b) {
    const [small, large] = a.members.length <= b.members.length ? [a, b] : [b, a];
    if (MARKS === null || MARKS.length !== pack.words.length) MARKS = new Uint8Array(pack.words.length);
    const marks = MARKS;
    for (const m of large.members) marks[m[0]] = 1;
    let both = 0;
    for (const m of small.members) both += marks[m[0]] as number;
    for (const m of large.members) marks[m[0]] = 0;
    share = both / small.members.length;
  }
  OVERLAPS.set(name, share);
  return share;
}


// ── Lexicon: everything the packs and the kośa know, for "a real word, but not an answer here" ─

let LEXICON: Map<string, string> | null = null;
let LEXICON_STEPS: Generator<void, Map<string, string>, void> | null = null;
/** Familiarity of every platform spelling in the lexicon (lower = better known, roughly 0–250): filled with it. */
const PLATFORM_RANK = new Map<string, number>();
/** Platform spellings known only as a stem or a root (कृष्ण, गम्): words, but never a form a prompt asks for. */
const PLATFORM_STEMS = new Set<string>();
/** Kośa rows read between two pauses of the word-list build (500 since v2.6: at 31,000 rows the lexicon Map grows past 65,536 entries, and a
 * rehash inside a 1,500-row step made a 53–77 ms slice at 4× CPU; performance review r13). */
const STEP_WORDS = 500;

/** Vocabulary entries per step of the lexicon build. */
const LEXICON_SLICE = 250;

function* buildLexicon(): Generator<void, Map<string, string>, void> {
  const readings = new Map<string, { gloss: string; rank: number; stem: boolean }[]>();
  const add = (sa: string, gloss: string, rank: number, stem = false): void => {
    const k = spellingKey(sa);
    const list = readings.get(k);
    if (list === undefined) readings.set(k, [{ gloss, rank, stem }]);
    else if (!list.some((r) => r.gloss === gloss)) list.push({ gloss, rank, stem });
    else if (!stem) for (const r of list) if (r.gloss === gloss) r.stem = false;
  };
  // words under their own spelling first; a stem only for nominals (a pronoun's "stem" is another word: किम्, इदम्)
  // in slices of LEXICON_SLICE entries: one pass over the whole vocabulary is a long task on a slow phone
  for (let i = 0; i < VOCAB.length; i++) {
    const v = VOCAB[i] as VocabEntry;
    if (!/\s/.test(v.sa)) add(v.sa, v.en, wordRarity(v) / 8);
    if (i % LEXICON_SLICE === LEXICON_SLICE - 1) yield;
  }
  yield;
  for (let i = 0; i < VOCAB.length; i++) {
    const v = VOCAB[i] as VocabEntry;
    if (!/\s/.test(v.sa) && v.stem !== undefined && v.pos !== 'pronoun') add(v.stem, v.en, wordRarity(v) / 8 + 1, v.stem !== v.sa);
    if (i % LEXICON_SLICE === LEXICON_SLICE - 1) yield;
  }
  yield;
  // numbers in words are real words although no prompt asks for them any more
  for (let n = 1; n <= 100; n++) {
    add(cardinal(n), String(n), 2);
    for (const alt of cardinalVariants(n)) add(alt, String(n), 20);
  }
  for (const p of PREFIXED) add(p.lat3s, p.en, p.level * 25);
  for (const x of SAMASAS) add(x.compound, x.en, x.level * 25);
  yield;
  for (let i = 0; i < SHABDA.length; i++) {
    const p = SHABDA[i] as ShabdaParadigm;
    for (const r of caseRaws(p, () => true)) add(r.sa, r.sense.gloss, r.rarity + 30);
    if (i % 6 === 5) yield;
  }
  yield;
  for (let i = 0; i < DHATUS.length; i++) {
    const d = DHATUS[i] as DhatuEntry;
    for (const r of verbRaws(d, () => true)) add(r.sa, r.sense.gloss, r.rarity + 30);
    for (const [k, forms] of Object.entries(d.krdanta)) for (const sa of forms ?? []) add(sa, `${k in KRT ? `${KRT[k as KrtSuffix].en} of` : 'from'} ${d.dhatu} “${d.en}”`, d.level * 25 + 40);
    for (const l of d.lyap ?? []) add(l.form, l.en, d.level * 25 + 40);
    if (i % 3 === 2) yield;
  }
  yield;
  // everything else the packs print or contain: a typed word that is any of these is a word, not a slip
  for (const p of SHABDA) add(p.stem, `the stem of ${p.citation} “${p.en}”`, 60, true);
  for (const d of DHATUS) add(d.dhatu, `the root “${d.en}”`, 60, true);
  for (const c of VOCAB_CATEGORIES) for (const w of c.sa.split(/\s+/)) add(w, `in the topic name “${c.en}”`, 90);
  for (const x of SAMASAS) {
    // known words, but the pack glosses the compound, not its parts: no meaning is claimed for them
    for (const m of x.members) add(m, '', 150, true);
    for (const w of x.vigraha.split(/\s+/)) add(w, '', 150);
  }
  yield;
  for (const sentence of SENTENCES) for (const w of sentence.words) add(w.sa, `${w.en} (in our sentences)`, 50);
  yield;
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
  yield;
  const lex = new Map<string, string>();
  let done = 0;
  for (const [k, list] of readings) {
    // the most familiar reading that has a meaning; a word known only as a part of something has none ('')
    const glossed = list.filter((r) => r.gloss !== '').sort((x, y) => x.rank - y.rank);
    const first = glossed[0];
    lex.set(k, first === undefined ? '' : glossed.length > 1 ? `${first.gloss} (and ${glossed.length - 1} other reading${glossed.length === 2 ? '' : 's'})` : first.gloss);
    PLATFORM_RANK.set(k, Math.min(...list.map((r) => r.rank)));
    if (list.every((r) => r.stem)) PLATFORM_STEMS.add(k);
    done += 1;
    if (done % 1500 === 0) yield;
  }
  yield;
  // every kośa word, under its nominative and its stem: a real word on the wrong card is "known elsewhere", never "unknown"
  if (koshaReady()) {
    const { words: rows } = kosha().pack;
    for (let i = 0; i < rows.length; i++) {
      const w = rows[i] as (typeof rows)[number];
      const k = spellingKey(w[0]);
      if (!lex.has(k)) lex.set(k, '');
      if (w[2] !== 'x') {
        const s = spellingKey(w[1]);
        if (!lex.has(s)) lex.set(s, '');
      }
      if (i % STEP_WORDS === STEP_WORDS - 1) yield;
    }
  }
  return lex;
}

/**
 * `spellingKey` → short English description ('' when no meaning is claimed), for every spelling any prompt
 * could accept, every kośa word and the game's own names. A spelling with several platform readings shows the
 * most familiar one and how many more there are.
 */
export function lexicon(): ReadonlyMap<string, string> {
  if (LEXICON !== null) return LEXICON;
  LEXICON_STEPS ??= buildLexicon();
  let r = LEXICON_STEPS.next();
  while (!r.done) r = LEXICON_STEPS.next();
  LEXICON = r.value;
  LEXICON_STEPS = null;
  return LEXICON;
}

/** Builds the word list a few milliseconds at a time: run it to the end between frames. */
export function* lexiconSteps(): Generator<void, void, void> {
  for (;;) {
    if (LEXICON !== null) return; // built already, or `lexicon` finished the same steps meanwhile
    LEXICON_STEPS ??= buildLexicon();
    const r = LEXICON_STEPS.next();
    if (r.done) {
      LEXICON = r.value;
      LEXICON_STEPS = null;
      return;
    }
    yield;
  }
}

// ── Swipe typing: the one dictionary the glide keyboard reads ───────────────────────────────

/** A word that can be swiped, with its familiarity (lower = better known; the decoder reads 0–250). */
export interface SwipeWord {
  text: string;
  weight: number;
}

/** Kośa words handed out between two steps of the word-list build (the keyboard looks at the clock every 24 words). */
const SWIPE_STEP = 48;

/**
 * Every word the game knows, for the glide keyboard: all kośa words (weight = a quarter of the word's lowest
 * rarity in any prompt) and all platform spellings (weight = their rank in the lexicon). Always the whole
 * dictionary, never one prompt's answers. Read lazily: the word list is built along the way, one small step per
 * `SWIPE_STEP` words, so no single pull is long. `platformExtra` is added to every platform spelling's weight;
 * `stems: false` leaves out the platform spellings known only as a stem or a root.
 */
export function* swipeWords(platformExtra = 0, stems = true): Generator<SwipeWord, void, void> {
  const building = lexiconSteps();
  if (koshaReady()) {
    const { pack, catalog } = kosha();
    const best = new Uint16Array(pack.words.length).fill(MAX_RARITY);
    // a pack word that no prompt holds (a row the data build withdrew) is never offered on the strip
    const held = new Uint8Array(pack.words.length);
    for (const entry of catalog)
      for (const m of entry.members) {
        held[m[0]] = 1;
        if (m[1] < (best[m[0]] as number)) best[m[0]] = m[1];
      }
    for (let i = 0; i < pack.words.length; i++) {
      if (i % SWIPE_STEP === SWIPE_STEP - 1) building.next();
      if (held[i] === 1) yield { text: spellingKey((pack.words[i] as (typeof pack.words)[number])[0]), weight: (best[i] as number) / 4 };
    }
  }
  lexicon();
  for (const [text, rank] of PLATFORM_RANK) if (stems || !PLATFORM_STEMS.has(text)) yield { text, weight: Math.max(0, Math.min(250, rank)) + platformExtra };
}

/** How much less likely a platform spelling (a stem, a root, an inflected form) is than a kośa word of the same familiarity, for Roman typing. */
export const ROMAN_PLATFORM_PENALTY = 100;

/**
 * Every word the game knows, for typing in English letters (`@sanskrit`'s Roman index): the swipe dictionary, with
 * the platform's spellings made less likely than the kośa's words and its bare stems and roots left out. Answers are
 * forms (nominatives, verb forms), so "krishna" should offer कृष्णः, never the stem कृष्ण that the platform also knows.
 */
export function romanWords(): Generator<SwipeWord, void, void> {
  return swipeWords(ROMAN_PLATFORM_PENALTY, false);
}

// ── "Filed under …": where a refused word does belong ───────────────────────────────────────

/** Words that end the head of a prompt's phrase ("word | for water", "character | of the Rāmāyaṇa"). */
const AFTER_HEAD: ReadonlySet<string> = new Set(['of', 'for', 'about', 'in', 'on', 'at', 'by', 'to', 'from', 'with', 'without', 'that', 'who', 'whose', 'which', 'ending', 'starting', 'beginning', 'containing', 'made', 'used', 'seen', 'found', 'other', 'like', 'than']);
/** A label longer than this loses the later alternatives of its tail ("Verbs of eating, drinking or cooking" → "Verbs of eating…"). */
const MAX_LABEL = 28;

function plural(word: string): string {
  if (/[^aeiou]y$/i.test(word)) return `${word.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh)$/i.test(word)) return `${word}es`;
  return `${word}s`;
}

/**
 * A short plural label for a prompt, from its title, for a catalogue that gives none: "Name a word for water" → "Words for water"; "Name a month or
 * a season" → "Months or seasons"; "Name a priest, an ascetic or a scholar" → "Priests, ascetics or scholars".
 * Only the head of the phrase (what comes before "of", "for", "ending" …) is made plural. A title that does not
 * begin "Name a / an …" is used as it stands, without "Name".
 */
export function promptLabel(title: string): string {
  const plain = title.replace(/\s*\([^)]*\)/g, '').replace(/[.?!]+$/, '').trim();
  const m = /^Name\s+(?:an?|any|one)\s+(.+)$/i.exec(plain);
  let label = plain.replace(/^Name\s+/i, '');
  if (m) {
    const list = (m[1] as string).split(/\s+/);
    const stop = list.findIndex((w, i) => i > 0 && AFTER_HEAD.has(w.toLowerCase()));
    const head = (stop < 0 ? list : list.slice(0, stop)).join(' ');
    const tail = stop < 0 ? '' : list.slice(stop).join(' ');
    // each alternative of the head ("a priest, an ascetic or a scholar") loses its article and gains a plural
    const many = head.replace(/(^|,\s*|\s+or\s+)(?:an?\s+|the\s+)?([^,]+?)(?=,|\s+or\s+|$)/gi, (_all, lead: string, noun: string) => {
      const parts = noun.split(' ');
      parts[parts.length - 1] = plural(parts[parts.length - 1] as string);
      return `${lead}${parts.join(' ')}`;
    });
    const short = tail.split(/,|\s+or\s+/)[0] as string;
    label = tail === '' ? many : `${many} ${tail}`.length > MAX_LABEL && short !== tail ? `${many} ${short}…` : `${many} ${tail}`;
  }
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** The catalogue's own short name of a prompt; where it has none yet, one made from the title. */
function koshaLabel(entry: KoshaPrompt): string {
  return entry.label !== undefined && entry.label.trim() !== '' ? entry.label.trim() : promptLabel(entry.title);
}

/**
 * Where the kośa files a word: the label of the open prompt (not a word-shape one, and not `notId`) in which it
 * is best known, e.g. "Trees". Undefined for a word no such prompt has.
 */
/** The loci of the sahasranāmas' names (round 14): the Viṣṇu, Śiva and Lalitā hymns. */
export const HYMN_LOCI: ReadonlySet<string> = new Set(['Mahābhārata 13.135', 'Mahābhārata 13.17', 'Brahmāṇḍapurāṇa']);
/** The cards of gods and goddesses (prompts.py DEITY_SYN, and the two lore cards): where a hymn's name may be pointed to. */
export const DEITY_CARDS: ReadonlySet<string> = new Set(['lore:deity', 'lore:goddess', 'syn:vishnu', 'syn:shiva', 'syn:parvati', 'syn:lalita', 'syn:lakshmi', 'syn:sarasvati', 'syn:brahma', 'syn:indra',
  'syn:kartikeya', 'syn:ganesha', 'syn:kama', 'syn:yama', 'syn:kubera-or-varuna', 'syn:krishna', 'syn:balarama', 'syn:rama', 'syn:ganga']);

export function filedUnder(typed: string, notId?: string): string | undefined {
  if (!koshaReady()) return undefined;
  const { pack, catalog } = kosha();
  const key = spellingKey(typed);
  const mine = new Set<number>();
  pack.words.forEach((w, i) => {
    if (spellingKey(w[0]) === key || (w[2] !== 'x' && spellingKey(w[1]) === key)) mine.add(i);
  });
  if (mine.size === 0) return undefined;
  // on a filter card its base is no answer either: the miss is the letter or the ending (see `filterMiss`)
  const notBase = notId === undefined ? undefined : kosha().byId.get(notId)?.base;
  // a hymn's name (जगत् is a name of Śiva in the Mahābhārata's hymn) is that card's home only for a word typed on a card of gods:
  // elsewhere it would read as "जगत् means Śiva" (UX review r14 P1-4)
  const godly = (notId !== undefined && DEITY_CARDS.has(notId)) || (notBase !== undefined && DEITY_CARDS.has(notBase));
  const hymnRef = new Set<number>();
  if (!godly) pack.refs.forEach((r, i) => { if (HYMN_LOCI.has(r)) hymnRef.add(i); });
  let best: KoshaPrompt | undefined;
  let bestRarity = Infinity;
  for (const entry of catalog) {
    if (entry.kind === 'shape' || entry.id === notId || entry.id === notBase) continue;
    for (const m of entry.members) {
      if (mine.has(m[0]) && m[1] < bestRarity && !hymnRef.has(m[2])) {
        best = entry;
        bestRarity = m[1];
      }
    }
  }
  return best === undefined ? undefined : koshaLabel(best);
}

/**
 * On a filter card: the card's condition when the typed word is in its base's bank but not on the card ("Starts with इ,
 * not ध." / "Doesn't end in -करः."); null otherwise (not a filter card, a word of neither bank, or one of the card's own).
 * Matches as `filedUnder` does: a nominative, or a stem of a word that is not a verb form.
 */
export function filterMiss(typed: string, promptId: string): { type: 'starts' | 'ends'; value: string } | null {
  if (!koshaReady()) return null;
  const { pack, byId } = kosha();
  const card = byId.get(promptId);
  if (card?.filter === undefined || card.base === undefined) return null;
  const base = byId.get(card.base);
  if (base === undefined) return null;
  const key = spellingKey(typed);
  const holds = (p: KoshaPrompt): boolean =>
    p.members.some((m) => {
      const w = pack.words[m[0]] as (typeof pack.words)[number];
      return spellingKey(w[0]) === key || (w[2] !== 'x' && spellingKey(w[1]) === key);
    });
  return holds(base) && !holds(card) ? { type: card.filter.type, value: card.filter.value } : null;
}

// ── Packs ───────────────────────────────────────────────────────────────────────────────────

/** `all` is the daily's mix of the five open kinds; `grammar` is the version 1 form prompts. */
export type PackId = 'all' | 'syn' | 'kind' | 'lore' | 'shape' | 'verb' | 'grammar';
export const PACKS: readonly PackId[] = ['all', 'syn', 'kind', 'lore', 'shape', 'verb', 'grammar'];
export const PACK_FAMILIES: Readonly<Record<PackId, readonly Family[]>> = {
  all: KOSHA_FAMILIES,
  syn: ['syn'],
  kind: ['kind'],
  lore: ['lore'],
  shape: ['shape'],
  verb: ['verb'],
  grammar: GRAMMAR_FAMILIES,
};
export const PACK_MIN_LEVEL: Readonly<Record<PackId, Level>> = { all: 1, syn: 1, kind: 1, lore: 1, shape: 1, verb: 1, grammar: 2 };
