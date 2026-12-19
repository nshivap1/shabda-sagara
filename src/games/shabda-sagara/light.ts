/**
 * What the title screen and the frame of the play screen need, with no word pack and no platform pack behind it:
 * tiers, worlds, the dive's constants and pure helpers over a dive's state. `content.ts` and `logic.ts`
 * re-export all of it. Game.tsx imports this module statically and the rules (`engine.ts`) only with the word
 * lists, so the title screen's chunk stays small.
 */
import type { GameMode, Level } from '@sdk';
import type { Round, State } from './logic';

// ── Game-local Sanskrit, spelt as escapes: the reviewed strings are typed once, in `content.ts → LOCAL_SANSKRIT`,
//    which checks at load that these match (PRD.md → Content, REVIEW.md) ──

export const TITLE_SA = '\u0936\u092C\u094D\u0926\u0938\u093E\u0917\u0930\u0903' /* शब्दसागरः */;

export type TierId = 0 | 1 | 2 | 3 | 4 | 5;

export interface Tier {
  id: TierId;
  /** Devanagari name. */
  sa: string;
  en: string;
  emoji: string;
  points: number;
  /** Krillion's name for the same tier (for the PRD). */
  after: string;
}

export const TIERS: readonly Tier[] = [
  { id: 0, sa: '\u092B\u0947\u0928\u0903' /* फेनः */, en: 'foam', emoji: '🫧', points: 10, after: 'Plankton' },
  { id: 1, sa: '\u0936\u0941\u0915\u094D\u0924\u093F\u0903' /* शुक्तिः */, en: 'shell', emoji: '🐚', points: 15, after: 'Too Clever' },
  { id: 2, sa: '\u092E\u0924\u094D\u0938\u094D\u092F\u0903' /* मत्स्यः */, en: 'fish', emoji: '🐟', points: 30, after: 'Schooler' },
  { id: 3, sa: '\u092A\u094D\u0930\u0935\u093E\u0932\u0903' /* प्रवालः */, en: 'coral', emoji: '🪸', points: 60, after: 'Rare' },
  { id: 4, sa: '\u092E\u0941\u0915\u094D\u0924\u093E' /* मुक्ता */, en: 'pearl', emoji: '🦪', points: 85, after: 'Deep Cut' },
  { id: 5, sa: '\u0930\u0924\u094D\u0928\u092E\u094D' /* रत्नम् */, en: 'jewel', emoji: '💎', points: 100, after: 'One in a Krillion' },
];
/** A prompt with no accepted answer, as Krillion's ⬛. */
export const MISS_EMOJI = '⬛';
export const MAX_TIER_POINTS = 100;

/**
 * The game's own words on screen, in Sanskrit (owner, 17 Dec: no transliterated copy; the big buttons in Sanskrit). Each has
 * the English a screen reader says. Rendered through <SaText>, so the IAST setting still shows them in Roman letters.
 */
export const WORDS = {
  /** the unit of depth: "3,000 योजनानि" */
  unit: { sa: '\u092F\u094B\u091C\u0928\u093E\u0928\u093F' /* योजनानि */, en: 'yojanas' },
  /** a kośa-only answer's mark on the reveal: "from the kośa" */
  kosha: { sa: '\u0915\u094B\u0936\u093E\u0924\u094D' /* कोशात् */, en: 'from the kośa' },
  /** the title screen's big button: "plunge!" (ni-√majj) */
  dive: { sa: '\u0928\u093F\u092E\u091C\u094D\u091C' /* निमज्ज */, en: 'Dive' },
  /** start the prompt: "begin!" (ā-√rabh) */
  start: { sa: '\u0906\u0930\u092D\u0938\u094D\u0935' /* आरभस्व */, en: 'Start' },
  /** on to the next prompt: "the next one" */
  next: { sa: '\u0905\u0917\u094D\u0930\u093F\u092E\u092E\u094D' /* अग्रिमम् */, en: 'Next' },
  /** from the last reveal to the dive log: "the result" */
  log: { sa: '\u092B\u0932\u092E\u094D' /* फलम् */, en: 'Dive log' },
  /** record the dive and leave: "bring it to an end" (sam-ā-√āp, causative) */
  finish: { sa: '\u0938\u092E\u093E\u092A\u092F' /* समापय */, en: 'Finish' },
  /** after the dive was recorded: "go back" (prati-√gam) */
  back: { sa: '\u092A\u094D\u0930\u0924\u093F\u0917\u091A\u094D\u091B' /* प्रतिगच्छ */, en: 'Back' },
  /** the keyboard switch's Devanagari half (the other half reads "En"): short for संस्कृतम्, as on the platform's icon */
  kbd: { sa: '\u0938\u0902' /* सं */, en: 'Sanskrit keyboard' },
} as const;

/** The source works the reveal names, in Devanagari: the pack keeps the Roman names (the gates read them). */
export const WORKS: readonly (readonly [string, string])[] = [
  ['Amarakośa', '\u0905\u092E\u0930\u0915\u094B\u0936\u0903' /* अमरकोशः */],
  ['Rāmāyaṇa', '\u0930\u093E\u092E\u093E\u092F\u0923\u092E\u094D' /* रामायणम् */],
  ['Mahābhārata', '\u092E\u0939\u093E\u092D\u093E\u0930\u0924\u092E\u094D' /* महाभारतम् */],
  // round 14: the Lalitāsahasranāma's locus (MW brahmāṇḍa-purāṇa n. "N. of one of the 18 Purāṇas")
  ['Brahmāṇḍapurāṇa', '\u092C\u094D\u0930\u0939\u094D\u092E\u093E\u0923\u094D\u0921\u092A\u0941\u0930\u093E\u0923\u092E\u094D' /* ब्रह्माण्डपुराणम् */],
];

/**
 * One point is this many yojanas of depth (Krillion: 10 m). 100 until 2.7.2; the owner doubled it (19 Dec) so that the lower
 * worlds are reached: a learner's dive used to end in the second world and never below the third, and पातालम् took seven
 * jewels. Points, stars and the shared score are unchanged.
 */
export const YOJANAS_PER_POINT = 200;
/** The depth unit before 2.7.2, for converting a best depth saved then. */
export const OLD_YOJANAS_PER_POINT = 100;

export interface Zone {
  sa: string;
  en: string;
  /** Depth (yojanas) at which the zone begins. */
  from: number;
}

/** The sea, then the seven lower worlds, ten thousand yojanas apart (Bhāgavata Purāṇa 5.24.7). */
export const ZONES: readonly Zone[] = [
  { sa: '\u0938\u092E\u0941\u0926\u094D\u0930\u0903' /* समुद्रः */, en: 'the sea', from: 0 },
  { sa: '\u0905\u0924\u0932\u092E\u094D' /* अतलम् */, en: 'the first lower world', from: 10000 },
  { sa: '\u0935\u093F\u0924\u0932\u092E\u094D' /* वितलम् */, en: 'the second lower world', from: 20000 },
  { sa: '\u0938\u0941\u0924\u0932\u092E\u094D' /* सुतलम् */, en: 'the third lower world', from: 30000 },
  { sa: '\u0924\u0932\u093E\u0924\u0932\u092E\u094D' /* तलातलम् */, en: 'the fourth lower world', from: 40000 },
  { sa: '\u092E\u0939\u093E\u0924\u0932\u092E\u094D' /* महातलम् */, en: 'the fifth lower world', from: 50000 },
  { sa: '\u0930\u0938\u093E\u0924\u0932\u092E\u094D' /* रसातलम् */, en: 'the sixth lower world', from: 60000 },
  { sa: '\u092A\u093E\u0924\u093E\u0932\u092E\u094D' /* पातालम् */, en: 'the seventh and lowest world', from: 70000 },
];

export function tierOf(id: TierId): Tier {
  return TIERS[id] as Tier;
}

/** The game's own store key of the best depth, one per level (`best:2`). */
export const BEST_KEY = 'best';
/** The depth unit the saved bests are in (absent: the old 100). */
export const UNIT_KEY = 'depth-unit';

/** Once per player: bests saved before depth doubled (2.7.2) are converted, so an old dive keeps its place. Idempotent. */
export function convertBests(store: { get<T>(key: string, fallback: T): T; set<T>(key: string, value: T): void }, levels: readonly number[]): void {
  const unit = store.get<number>(UNIT_KEY, OLD_YOJANAS_PER_POINT);
  if (unit === YOJANAS_PER_POINT) return;
  for (const level of levels) {
    const key = `${BEST_KEY}:${level}`;
    const v = store.get<number>(key, 0);
    if (v > 0 && unit > 0) store.set(key, Math.round((v / unit) * YOJANAS_PER_POINT));
  }
  store.set(UNIT_KEY, YOJANAS_PER_POINT);
}

/** The top of the seventh world: the bottom of the gauge and the sea floor of the scene (a dive can go deeper; it stays there). */
export const FLOOR_DEPTH = (ZONES[ZONES.length - 1] as Zone).from;

export function zoneFor(depth: number): Zone {
  let zone = ZONES[0] as Zone;
  for (const z of ZONES) if (depth >= z.from) zone = z;
  return zone;
}

// ── The dive's constants ────────────────────────────────────────────────────────────────────

export const ROUNDS = 7;
/** The prompt is shown this long before the clock starts (Krillion: 3 s). */
export const PREVIEW_MS = 3000;
/** The clock turns red and ticks below this. */
export const TIME_WARN_MS = 10000;
export const MAX_POINTS = ROUNDS * 100;
/** Longest text the entry line takes, in akṣaras (the longest answer in the packs is shorter). */
export const MAX_TYPED_AKSHARAS = 14;

export const ROUND_MS: Readonly<Record<Level, number>> = { 0: 60000, 1: 60000, 2: 45000, 3: 35000, 4: 30000, 5: 25000 };
export const HINTS: Readonly<Record<Level, number>> = { 0: 3, 1: 3, 2: 2, 3: 1, 4: 1, 5: 0 };

/** Clock per prompt in ms; 0 = no clock (practice). */
export function roundMs(level: Level, mode: GameMode): number {
  return mode === 'practice' ? 0 : ROUND_MS[level];
}

export function hintsFor(level: Level): number {
  return HINTS[level];
}

export function clampLevel(level: number): Level {
  return Number.isFinite(level) ? (Math.max(1, Math.min(5, Math.round(level))) as Level) : 1;
}

function openState(seed: number, lv: Level, mode: GameMode): State {
  return { seed: seed >>> 0, level: lv, mode, pack: 'all', phase: 'pick', index: 0, rounds: [], used: [], hintsLeft: hintsFor(lv), last: { kind: 'start' } };
}

/** A dive before its prompts are drawn (the pack picker). Needs nothing of the kośa pack. */
export function idle(seed: number, level: number, mode: GameMode = 'daily'): State {
  return openState(seed, clampLevel(level), mode);
}

export function currentRound(state: State): Round | null {
  return state.phase === 'pick' || state.phase === 'log' ? null : (state.rounds[state.index] ?? null);
}

// ── Scoring that reads only the state ───────────────────────────────────────────────────────

export function points(state: State): number {
  return state.rounds.reduce((sum, r) => sum + r.points, 0);
}

export function depthOf(pointsTotal: number): number {
  return pointsTotal * YOJANAS_PER_POINT;
}

export function depth(state: State): number {
  return depthOf(points(state));
}

export function accepted(state: State): number {
  return state.rounds.filter((r) => r.outcome === 'accepted').length;
}

/** 34500 → "34,500" (plain ASCII digits and commas; locale-independent so share cards match). */
export function formatDepth(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** One emoji per prompt: its tier, or ⬛ for nothing. */
export function tierLine(state: State): string {
  return state.rounds.map((r) => (r.tier === null ? MISS_EMOJI : tierOf(r.tier).emoji)).join('');
}
