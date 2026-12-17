/**
 * Śabdasāgaraḥ — pure rules of a dive: seven open prompts, one typed answer each, and the rarer
 * the accepted answer the deeper it sinks the diver (after Krillion). No React, DOM, clock or
 * Math.random: time is kept by the UI and reported through `timeUp`.
 */
import { devaToIast, devaToSlp1, slp1ToDeva, splitAksharas } from '@sanskrit';
import { type GameMode, type Level, type MasteryEvent, type ReviewItem, type SessionResult, createRng } from '@sdk';
import {
  type Answer,
  type Family,
  type GrammarFamily,
  GRAMMAR_FAMILIES,
  MISS_EMOJI,
  PACKS,
  PACK_FAMILIES,
  PACK_MIN_LEVEL,
  type PackId,
  type Prompt,
  type PromptInfo,
  TIERS,
  type Tier,
  type TierId,
  YOJANAS_PER_POINT,
  type Zone,
  bankOverlap,
  bankWords,
  getPrompt,
  grammarInfos,
  isPuzzle,
  koshaInfos,
  lexicon,
  tierOf,
  zoneFor,
} from './content';
import { Deal, type DealCard, GROUP_DAYS, dealPools, shareKeys } from './daily';
import { type RefusalReason, answerByKey, check, cleanTyped } from './match';
import { MAX_POINTS, ROUNDS, accepted, clampLevel, currentRound, depth, depthOf, formatDepth, hintsFor, idle, points, roundMs, tierLine } from './light';

export {
  MAX_POINTS,
  MAX_TYPED_AKSHARAS,
  PREVIEW_MS,
  ROUNDS,
  TIME_WARN_MS,
  accepted,
  currentRound,
  depth,
  depthOf,
  formatDepth,
  hintsFor,
  idle,
  points,
  roundMs,
  tierLine,
} from './light';

/**
 * Points for two and three stars, by level. Set with bots on the daily dive (PRD → Scoring): a learner who gives a
 * random word they know lands about two stars, one who thinks of three and gives the rarest gets three in about
 * half the dives. The daily is the same seven prompts at every level, so a low level has fewer words to give:
 * its thresholds are lower. Re-set for the v3 daily plan (16 Dec: every daily has its two cards without a first-year
 * word and one filter or shape card; again when every daily got its lore card) with the bots of logic.test.ts on the plan's
 * first 200 days. Re-set again on 16 Dec (catalogue with groups; UX review v3 P1-6): two stars need more than copying
 * the examples printed on the cards (each scores as foam, 10; at most 60 at level 1), so level 1 is 65 / 70.
 */
export const STAR_POINTS: Readonly<Record<Level, readonly [number, number]>> = { 0: [65, 70], 1: [65, 70], 2: [125, 200], 3: [145, 245], 4: [150, 245], 5: [150, 245] };
/** One star needs this many accepted answers, or `ONE_STAR_POINTS`. (Level 1: about three of the seven daily prompts have no first-year word.) */
export const ONE_STAR_ANSWERS: Readonly<Record<Level, number>> = { 0: 2, 1: 2, 2: 4, 3: 4, 4: 4, 5: 4 };
export const ONE_STAR_POINTS: Readonly<Record<Level, number>> = { 0: 20, 1: 20, 2: 60, 3: 60, 4: 60, 5: 60 };


// ── Choosing the seven prompts ──────────────────────────────────────────────────────────────

/** A bank under this many answers is a small set: a drawn dive has at most one (a filter or shape card is not counted). */
export const SMALL_BANK = 60;
/** Two prompts whose banks share more than this part of the smaller one never meet in a dive (sun-words and names of the Sun). */
export const MAX_OVERLAP = 0.5;
/** The opening prompt of a mixed dive has at least this many answers a first-year learner knows (when a `kind` prompt has that many). */
export const WARM_EASY = 8;
/** A daily holds at most this many prompts with no answer a first-year learner knows (no member under rarity 100). */
export const MAX_HARD_DAILY = 2;
/** A pack of one kind is offered when the catalogue has at least this many prompts of it; a dive tops it up to seven from the mixed pool. */
export const MIN_PACK = 5;
/** The daily plan lists the prompts of this many previous days with today's (and the shell passes that many extra seeds). */
export const RECENT_DAYS = 6;
/** A daily holds at most this many meaning banks under `SMALL_BANK` (the puzzle card is not counted), where the pool allows. */
export const MAX_SMALL_DAILY = 2;
/**
 * The mixed dive after its opening `kind` prompt; the seventh is a verb, a synonym or another kind. `puzzle` is one word-puzzle
 * card: a filter card or a shape card (PRD → Filter cards). A mixed dive never holds two.
 */
const MIX: readonly (Family | 'puzzle')[] = ['syn', 'syn', 'kind', 'lore', 'puzzle'];
const WILD: readonly Family[] = ['verb', 'syn', 'kind'];
/** In the puzzle slot of a mixed dive a filter card comes twice as often as a shape card (when both fit). */
const PUZZLE_WEIGHTS: Readonly<Record<'shape' | 'filter', number>> = { shape: 1, filter: 2 };

/** Weights of the grammar families by level (the grammar pack starts at level 2). */
const GRAMMAR_WEIGHTS: Readonly<Record<Level, Partial<Record<GrammarFamily, number>>>> = {
  0: { linga: 1 },
  1: { linga: 1 },
  2: { linga: 2, vibhakti: 3, shabda: 2, lakara: 2 },
  3: { linga: 1.5, vibhakti: 3, shabda: 2.5, lakara: 3, dhatu: 2.5, krt: 2, upasarga: 2 },
  4: { linga: 1.5, vibhakti: 3, shabda: 3, lakara: 3, dhatu: 2.5, krt: 2, upasarga: 2, samasa: 2.5 },
  5: { linga: 1, vibhakti: 3, shabda: 3, lakara: 3, dhatu: 2.5, krt: 2.5, upasarga: 2, samasa: 3 },
};
/** At most this many prompts of one grammar family in a dive. */
const GRAMMAR_CAP = 2;

/**
 * The open prompts a pack draws from. The daily takes only those the catalogue marks for it (all of them when too few are
 * marked). Free play draws only the filter cards marked for the daily: the others may have one answer a learner knows, or
 * none (review v3 P1-51).
 */
function openPool(pack: PackId, dailyOnly: boolean): readonly PromptInfo[] {
  const fams = new Set<Family>(PACK_FAMILIES[pack]);
  const all = koshaInfos().filter((p) => fams.has(p.family) && (p.family !== 'filter' || p.daily));
  if (!dailyOnly) return all;
  const marked = all.filter((p) => p.daily);
  return marked.length >= ROUNDS ? marked : all;
}

/**
 * Packs the player may choose at a level: the mixed pack, each kind of open prompt that has seven prompts, and
 * (from level 2) the grammar pack. Needs the kośa pack in memory.
 */
export function packsFor(level: Level): PackId[] {
  return PACKS.filter((p) => level >= PACK_MIN_LEVEL[p] && (p === 'grammar' || openPool(p, false).length >= (p === 'all' ? ROUNDS : MIN_PACK)));
}

function pickGrammar(seed: number, level: Level): string[] {
  const pool = grammarInfos().filter((p) => p.minLevel <= level);
  const rng = createRng(seed).fork(`shabda-sagara|grammar|${level}`);
  const weights = GRAMMAR_WEIGHTS[level];
  const chosen: PromptInfo[] = [];
  const count = (f: Family): number => chosen.filter((c) => c.family === f).length;
  const free = (f: Family): PromptInfo[] => pool.filter((p) => p.family === f && !chosen.includes(p));
  while (chosen.length < ROUNDS) {
    let fams = GRAMMAR_FAMILIES.filter((f) => (weights[f] ?? 0) > 0 && count(f) < GRAMMAR_CAP && free(f).length > 0);
    if (fams.length === 0) fams = GRAMMAR_FAMILIES.filter((f) => free(f).length > 0);
    if (fams.length === 0) break;
    const family = rng.weighted(
      fams,
      fams.map((f) => weights[f] ?? 1),
    );
    chosen.push(rng.pick(free(family)));
  }
  return chosen.map((c) => c.id);
}

function pickOpen(seed: number, pack: PackId, dailyOnly: boolean, avoid?: ReadonlySet<string>): string[] {
  const pool = openPool(pack, dailyOnly);
  // no level here: the daily is one dive for everyone
  const rng = createRng(seed).fork(`shabda-sagara|v2|${pack}|${dailyOnly ? 'daily' : 'free'}`);
  const chosen: PromptInfo[] = [];
  /** A prompt brings a jewel that no prompt before it has: a word scores once per dive, and seven jewels must stay possible. */
  const ownJewel = (p: PromptInfo): boolean => p.jewels.length === 0 || p.jewels.some((j) => !chosen.some((c) => c.jewels.includes(j)));
  /** A daily keeps at most `MAX_HARD_DAILY` prompts that a first-year learner cannot answer (no member under rarity 100). */
  const hardOk = (p: PromptInfo): boolean => !dailyOnly || p.easy > 0 || chosen.filter((c) => c.easy === 0).length < MAX_HARD_DAILY;
  /** At most one word-puzzle card (filter or shape) in a dive, except in the pack of shape cards itself. Never relaxed. */
  const puzzleOk = (p: PromptInfo): boolean => pack === 'shape' || !isPuzzle(p.family) || !chosen.some((c) => isPuzzle(c.family));
  /** Never a filter card and its base, nor two filter cards of one base. Never relaxed. */
  const baseOk = (p: PromptInfo): boolean => !chosen.some((c) => (p.base !== undefined && (c.id === p.base || c.base === p.base)) || (c.base !== undefined && c.base === p.id));
  /**
   * `relax` 0: every rule · 1: a prompt of the last days' dailies is allowed · 2: a second small bank too · 3: a
   * shared jewel too · 4: overlapping banks (or a shared chip or easiest answer) too · 5: a third hard prompt in a daily too.
   */
  const fits = (p: PromptInfo, relax: number): boolean =>
    !chosen.includes(p) &&
    puzzleOk(p) &&
    baseOk(p) &&
    (relax >= 5 || hardOk(p)) &&
    (relax >= 1 || avoid === undefined || !avoid.has(p.id)) &&
    // a puzzle card's bank is narrow by nature: the small-bank rule counts meaning cards only
    (relax >= 2 || isPuzzle(p.family) || p.size >= SMALL_BANK || !chosen.some((c) => c.size < SMALL_BANK && !isPuzzle(c.family))) &&
    (relax >= 3 || ownJewel(p)) &&
    (relax >= 4 || chosen.every((c) => bankOverlap(c.id, p.id) <= MAX_OVERLAP && !shareKeys(c, p)));
  const take = (from: readonly PromptInfo[]): boolean => {
    for (let relax = 0; relax <= 5; relax++) {
      const free = from.filter((p) => fits(p, relax));
      if (free.length > 0) {
        chosen.push(rng.pick(free));
        return true;
      }
    }
    return false;
  };
  const ofKind = (kind: Family): PromptInfo[] => pool.filter((p) => p.family === kind);
  const puzzles = (): PromptInfo[] => pool.filter((p) => isPuzzle(p.family));

  // the opening: a `kind` prompt with a large bank and an easy head, which everyone can answer
  const kinds = ofKind('kind');
  if (kinds.length > 0) {
    const large = kinds.filter((p) => p.size >= SMALL_BANK);
    const from = large.length > 0 ? large : kinds;
    const easy = from.filter((p) => p.easy >= WARM_EASY);
    const top = Math.max(...from.map((p) => p.easy));
    take(easy.length > 0 ? easy : from.filter((p) => p.easy === top));
  }
  if (pack === 'all') {
    for (const kind of rng.shuffle([...MIX.filter((k) => k !== 'puzzle'), rng.pick(WILD)]) as Family[]) if (!take(ofKind(kind))) take(pool);
    // the puzzle card comes last, so that it fits the others (a filter card is often one without a first-year word): a
    // filter or a shape card, then any puzzle card that fits, then any card
    if (MIX.includes('puzzle')) {
      const fam = rng.weighted(['shape', 'filter'] as const, [PUZZLE_WEIGHTS.shape, PUZZLE_WEIGHTS.filter]);
      if (!take(ofKind(fam)) && !take(puzzles())) take(pool);
    }
  }
  while (chosen.length < ROUNDS && take(pool)) {
    /* single-kind packs, and a mixed pool that lacks a kind */
  }
  // a pack of one kind with fewer than seven prompts (Verbs) is topped up from the whole open catalogue
  if (chosen.length < ROUNDS && pack !== 'all') {
    const rest = openPool('all', dailyOnly);
    while (chosen.length < ROUNDS && take(rest)) {
      /* fill */
    }
  }
  return chosen.map((c) => c.id);
}

/**
 * The seven prompt ids of a dive: deterministic in (seed, pack, daily), and for the grammar pack in the level too.
 * A dive of open prompts does not depend on the level: the daily is the same seven prompts for everyone, and the
 * level only sets the clock and the hints.
 */
export function pickPrompts(seed: number, level: Level, pack: PackId, daily = false, avoid?: ReadonlySet<string>): string[] {
  const usePack: PackId = packsFor(level).includes(pack) ? pack : 'all';
  if (daily && usePack === 'all' && avoid instanceof DailyPlan && avoid.ids.length === ROUNDS) return orderDaily(avoid.ids, seed);
  return usePack === 'grammar' ? pickGrammar(seed, level) : pickOpen(seed, usePack, daily, avoid);
}

// ── The daily plan (PRD → One daily for everyone; v3): every prompt as far from its last showing as the pool allows ──

/**
 * Today's daily, worked out from the day number alone (`daily.ts`): the seven prompts, the opening one first. It is a set
 * of the prompts of the `RECENT_DAYS` days before as well, so that it can stand where the shell passes "what the daily
 * avoids"; `init` and `pickPrompts` deal `ids` when they are given a plan.
 */
export class DailyPlan extends Set<string> {
  /** Days since the game's first day (day 0). */
  readonly day: number;
  /** The seven prompts of the day: the opening card first, the rest in the deal's order (`orderDaily` shuffles them with the day's seed). */
  readonly ids: readonly string[];
  constructor(day: number, ids: readonly string[], recent: Iterable<string>) {
    super(recent);
    this.day = day;
    this.ids = ids;
  }
}

/** The deal for the catalogue in memory, or null when its pools are too small for one (then every daily is drawn on its own). */
let DEAL: { infos: readonly PromptInfo[]; deal: Deal | null } | null = null;
function theDeal(): Deal | null {
  const infos = koshaInfos();
  if (DEAL === null || DEAL.infos !== infos) {
    const cards: DealCard[] = infos.filter((i) => i.daily);
    const pools = dealPools(cards);
    const rules = { rounds: ROUNDS, maxHard: MAX_HARD_DAILY, smallBank: SMALL_BANK, maxSmall: MAX_SMALL_DAILY, warmEasy: WARM_EASY, maxOverlap: MAX_OVERLAP, overlap: bankOverlap, words: bankWords };
    DEAL = { infos, deal: Deal.workable(pools, ROUNDS) ? new Deal(pools, rules) : null };
  }
  return DEAL.deal;
}

/** The seven prompts of a planned day in the order of the dive: the opening card stays first, the others are shuffled by the day's seed. */
export function orderDaily(ids: readonly string[], seed: number): string[] {
  const [first, ...rest] = ids;
  if (first === undefined) return [];
  return [first, ...createRng(seed).fork('shabda-sagara|v3|order').shuffle(rest)];
}

/** The plan of day `day` (days since the first day), worked out in steps; null when the catalogue is too small for the deal. */
export function* dailyPlanSteps(day: number): Generator<void, DailyPlan | null, void> {
  const deal = theDeal();
  if (deal === null) return null;
  const d = Math.max(0, Math.floor(day));
  yield* deal.warmSteps(d);
  const recent: string[] = [];
  for (let k = Math.max(0, d - RECENT_DAYS); k < d; k++) {
    yield* deal.groupSteps(Math.floor(k / GROUP_DAYS));
    recent.push(...deal.ids(k));
    yield;
  }
  yield* deal.groupSteps(Math.floor(d / GROUP_DAYS));
  const ids = deal.ids(d);
  return ids.length === ROUNDS ? new DailyPlan(d, ids, recent) : null;
}

/** `dailyPlanSteps` run to its end. */
export function dailyPlan(day: number): DailyPlan | null {
  const steps = dailyPlanSteps(day);
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/**
 * No anchor: the shell (Game.tsx → historyOf) passes the daily seeds of every day since the first day, plus `RECENT_DAYS`
 * before it, so that their number minus `before` is today's day number. (Version 2 restarted a chain of draws every 14
 * days; the plan needs no chain.)
 */
export const ANCHOR_DAYS = 1 << 20;

/**
 * Today's plan, from the shell's history call: `seeds` are the daily seeds from `RECENT_DAYS` days before the first day up
 * to yesterday and `before` is `RECENT_DAYS`, so today is day `seeds.length − before`. The seeds themselves are not read:
 * the plan depends on the day number and the catalogue only, and is the same for everyone. Run it between frames. When the
 * catalogue is too small for the deal, the result is an empty set (each daily is then drawn on its own).
 */
export function* dailyHistorySteps(seeds: readonly number[], before: number): Generator<void, Set<string>, void> {
  const plan = yield* dailyPlanSteps(Math.max(0, seeds.length - before));
  return plan ?? new Set<string>();
}

/** `dailyHistorySteps` run to its end. */
export function dailyHistory(seeds: readonly number[], before: number): Set<string> {
  const steps = dailyHistorySteps(seeds, before);
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/**
 * The prompts of the previous days' dailies, for the variety rule: `seeds` are those days' daily seeds (the shell's
 * `dailySeed`, worked out by the caller from the date). Each earlier daily is drawn without an exclusion of its
 * own, so the set is cheap and the same for everyone.
 */
export function recentDailyIds(seeds: readonly number[]): Set<string> {
  const out = new Set<string>();
  for (const s of seeds) for (const id of pickOpen(s, 'all', true)) out.add(id);
  return out;
}

// ── State ───────────────────────────────────────────────────────────────────────────────────

export type Phase = 'pick' | 'preview' | 'answer' | 'reveal' | 'log';

export interface Round {
  promptId: string;
  outcome: 'open' | 'accepted' | 'passed' | 'timeout';
  /** Accepted answer: its key in the prompt's bank. */
  key: string | null;
  /** What the player typed (cleaned), when a suggestion was taken for it or it was refused at the bell. */
  typed: string | null;
  /** The answer was reached through a spelling suggestion: it scores one tier lower. */
  corrected: boolean;
  /** The tier scored. */
  tier: TierId | null;
  /** The answer's own tier (differs from `tier` only when `corrected`). */
  wordTier: TierId | null;
  points: number;
  /** A suggestion waiting for the player's yes: the answer's key and the text it was made for. */
  suggest: { key: string; typed: string } | null;
  /** 0 none · 1 meaning shown · 2 first akṣara and length shown too. */
  hintStage: 0 | 1 | 2;
  /** Key of the answer the hint points at. */
  hintKey: string | null;
}

export type GameEvent =
  | { kind: 'start' }
  | { kind: 'begin' }
  | { kind: 'accepted'; key: string; tier: TierId; points: number; corrected: boolean; typed: string; atBell: boolean }
  | { kind: 'refused'; reason: RefusalReason | 'used'; typed: string; gloss?: string; near?: string }
  | { kind: 'suggest'; key: string; typed: string }
  | { kind: 'passed' }
  | { kind: 'timeout'; typed: string }
  | { kind: 'hint'; stage: 1 | 2 }
  | { kind: 'next' };

export interface State {
  seed: number;
  level: Level;
  mode: GameMode;
  pack: PackId;
  phase: Phase;
  /** Index of the current round, 0–6. */
  index: number;
  rounds: Round[];
  /** Keys of the answers accepted so far: a word scores once per dive. */
  used: string[];
  hintsLeft: number;
  last: GameEvent;
}


function openRound(promptId: string): Round {
  return { promptId, outcome: 'open', key: null, typed: null, corrected: false, tier: null, wordTier: null, points: 0, suggest: null, hintStage: 0, hintKey: null };
}


/**
 * A new dive. Daily dives use the mixed pack and start at the first prompt's preview; the other
 * modes start at the pack picker unless a pack is given.
 */
export function init(seed: number, level: number, mode: GameMode = 'daily', pack?: PackId, avoid?: ReadonlySet<string>): State {
  const base = idle(seed, level, mode);
  if (mode === 'daily') return choosePack(base, 'all', avoid);
  return pack === undefined ? base : choosePack(base, pack);
}

/** Leaves the pack picker: fixes the pack and draws the seven prompts. */
export function choosePack(state: State, pack: PackId, avoid?: ReadonlySet<string>): State {
  if (state.phase !== 'pick') return state;
  const usePack: PackId = packsFor(state.level).includes(pack) ? pack : 'all';
  const ids = pickPrompts(state.seed, state.level, usePack, state.mode === 'daily', state.mode === 'daily' ? avoid : undefined);
  return dealt(state, usePack, ids);
}

/** The pack picker's state with these seven prompts dealt. */
function dealt(state: State, pack: PackId, ids: readonly string[]): State {
  return { ...state, pack, phase: 'preview', index: 0, rounds: ids.map(openRound), last: { kind: 'start' } };
}


export function currentPrompt(state: State): Prompt | null {
  const r = currentRound(state);
  return r ? (getPrompt(r.promptId) ?? null) : null;
}

export function answerOf(round: Round): Answer | null {
  if (round.key === null) return null;
  const prompt = getPrompt(round.promptId);
  return prompt ? answerByKey(prompt, round.key) : null;
}

/** Preview → answering (the clock starts). */
export function begin(state: State): State {
  if (state.phase !== 'preview') return state;
  return { ...state, phase: 'answer', last: { kind: 'begin' } };
}

function withRound(state: State, patch: Partial<Round>): Round[] {
  return state.rounds.map((r, i) => (i === state.index ? { ...r, ...patch } : r));
}

type Refusal = { reason: RefusalReason | 'used'; typed: string; gloss?: string; near?: string };

/** A spelling suggestion scores one tier below the word's own: the word was found, its spelling was not. */
export function correctedTier(tier: TierId): TierId {
  return Math.max(0, tier - 1) as TierId;
}

function accept(state: State, a: Answer, typed: string, corrected: boolean, atBell: boolean): State {
  const scored = corrected ? correctedTier(a.tier) : a.tier;
  const tier = tierOf(scored);
  return {
    ...state,
    phase: 'reveal',
    rounds: withRound(state, { outcome: 'accepted', key: a.key, typed: corrected ? typed : null, corrected, tier: scored, wordTier: a.tier, points: tier.points, suggest: null }),
    used: [...state.used, a.key],
    last: { kind: 'accepted', key: a.key, tier: scored, points: tier.points, corrected, typed, atBell },
  };
}

/** Checks the typed word: a new state when it is accepted (at the bell a suggestion is taken too), a suggestion, or a refusal. */
function tryAccept(state: State, text: string, atBell: boolean): State | { suggest: Answer; typed: string } | Refusal {
  const prompt = currentPrompt(state);
  if (!prompt) return { reason: 'unknown', typed: cleanTyped(text) };
  const verdict = check(prompt, text, state.level);
  if (verdict.kind === 'refused') {
    const refusal: Refusal = { reason: verdict.reason, typed: verdict.typed };
    if (verdict.gloss !== undefined) refusal.gloss = verdict.gloss;
    if (verdict.near !== undefined) refusal.near = verdict.near.sa;
    return refusal;
  }
  const a = verdict.answer;
  if (state.used.includes(a.key)) return { reason: 'used', typed: verdict.typed };
  if (verdict.kind === 'suggest') return atBell ? accept(state, a, verdict.typed, true, true) : { suggest: a, typed: verdict.typed };
  return accept(state, a, verdict.typed, false, atBell);
}

function refused(r: Refusal): GameEvent {
  const ev: GameEvent = { kind: 'refused', reason: r.reason, typed: r.typed };
  if (r.gloss !== undefined) ev.gloss = r.gloss;
  if (r.near !== undefined) ev.near = r.near;
  return ev;
}

/**
 * Submits the typed word. Accepted → reveal. One slip from an answer → a suggestion that waits for
 * `acceptSuggestion`. Refused → the round stays open and only time is lost.
 */
export function submit(state: State, text: string): State {
  if (state.phase !== 'answer') return state;
  const res = tryAccept(state, text, false);
  if ('phase' in res) return res;
  if ('suggest' in res) return { ...state, rounds: withRound(state, { suggest: { key: res.suggest.key, typed: res.typed } }), last: { kind: 'suggest', key: res.suggest.key, typed: res.typed } };
  if (res.reason === 'empty') return state;
  return { ...state, rounds: withRound(state, { suggest: null }), last: refused(res) };
}

/** The player says yes to the pending suggestion: the answer counts, one tier lower. */
export function acceptSuggestion(state: State): State {
  if (state.phase !== 'answer') return state;
  const round = state.rounds[state.index] as Round;
  const prompt = currentPrompt(state);
  const a = round.suggest && prompt ? answerByKey(prompt, round.suggest.key) : null;
  if (!a || !round.suggest || state.used.includes(a.key)) return state;
  return accept(state, a, round.suggest.typed, true, false);
}

/** The answer a pending suggestion points at. */
export function suggestion(state: State): Answer | null {
  const round = currentRound(state);
  if (!round?.suggest || state.phase !== 'answer') return null;
  const prompt = getPrompt(round.promptId);
  return prompt ? answerByKey(prompt, round.suggest.key) : null;
}

/** Gives the prompt up: nothing scored. */
export function pass(state: State): State {
  if (state.phase !== 'answer') return state;
  return { ...state, phase: 'reveal', rounds: withRound(state, { outcome: 'passed', suggest: null }), last: { kind: 'passed' } };
}

/** The clock ran out: whatever is in the entry is submitted (a suggestion for it is taken); if it is refused the round ends empty. */
export function timeUp(state: State, text: string): State {
  if (state.phase !== 'answer') return state;
  const res = tryAccept(state, text, true);
  if ('phase' in res) return res;
  const typed = res.typed;
  return { ...state, phase: 'reveal', rounds: withRound(state, { outcome: 'timeout', typed: typed === '' ? null : typed, suggest: null }), last: { kind: 'timeout', typed } };
}

/**
 * The answer a hint points at: the most familiar unused word a learner is taught (rarity under 300), of the player's
 * level when there is one. Never a kośa-only (tail) word. Null when the card has no such word left.
 */
function hintTarget(state: State, prompt: Prompt): Answer | null {
  // on a filter card the hint should say something the card does not: a member with a meaning of its own (not the base's
  // gloss), long enough that its first two akṣaras (stage 2 of a "starting with" card) do not spell it (UX review v3 P2-6)
  const own = (a: Answer): boolean => prompt.filter === undefined || (a.gloss !== '' && a.gloss !== prompt.gloss);
  const least = prompt.filter?.type === 'starts' ? 3 : 2;
  // fine: not the word on the card's own chip, and not a one-akṣara word (the hint would spell it); the level decides first
  let fineKnown: Answer | null = null;
  let best: Answer | null = null;
  let fine: Answer | null = null;
  let known: Answer | null = null;
  let any: Answer | null = null;
  for (const a of prompt.answers) {
    if (a.tail || state.used.includes(a.key)) continue;
    const size = splitAksharas(a.sa).length;
    const ok = !prompt.generic.includes(a.key) && size > 1;
    const good = ok && own(a) && size >= least;
    const mine = a.level <= state.level;
    if (good && mine) return a;
    if (ok && mine) fineKnown ??= a;
    if (good) best ??= a;
    if (ok) fine ??= a;
    if (mine) known ??= a;
    any ??= a;
  }
  return fineKnown ?? best ?? fine ?? known ?? any;
}

/** True when the hint button would do something now. */
export function canHint(state: State): boolean {
  if (state.phase !== 'answer') return false;
  const round = state.rounds[state.index] as Round;
  if (round.hintStage === 2) return false;
  if (round.hintStage === 1) return true;
  if (state.hintsLeft <= 0) return false;
  const prompt = currentPrompt(state);
  return prompt !== null && hintTarget(state, prompt) !== null;
}

/** First tap: the meaning of a possible answer (costs one hint). Second tap: its first akṣara and length (free). */
export function hint(state: State): State {
  if (state.phase !== 'answer') return state;
  const round = state.rounds[state.index] as Round;
  if (round.hintStage === 2) return state;
  if (round.hintStage === 1) return { ...state, rounds: withRound(state, { hintStage: 2 }), last: { kind: 'hint', stage: 2 } };
  if (state.hintsLeft <= 0) return state;
  const prompt = currentPrompt(state);
  const target = prompt ? hintTarget(state, prompt) : null;
  if (!target) return state;
  return { ...state, hintsLeft: state.hintsLeft - 1, rounds: withRound(state, { hintStage: 1, hintKey: target.key }), last: { kind: 'hint', stage: 1 } };
}

export interface HintView {
  stage: 1 | 2;
  gloss: string;
  emoji?: string;
  /** First akṣara of the answer (stage 2; not given for a one-akṣara answer, which it would spell). */
  first?: string;
  /** Number of akṣaras (stage 2). */
  size?: number;
}

export function hintView(state: State): HintView | null {
  const round = currentRound(state);
  if (!round || round.hintStage === 0 || round.hintKey === null) return null;
  const prompt = getPrompt(round.promptId);
  const a = prompt ? answerByKey(prompt, round.hintKey) : null;
  if (!a) return null;
  // the answer's own meaning; a member without one falls back to the platform sense behind it
  const meaning = a.gloss !== '' ? a.gloss : (a.senses[0]?.gloss ?? '');
  const view: HintView = { stage: round.hintStage, gloss: meaning.replace(/\s*\((m|f|n)\.\)$/, '') };
  if (a.emoji !== undefined) view.emoji = a.emoji;
  if (round.hintStage === 2) {
    // a "starting with" card prints the first akṣara already: its hint gives the first two
    const aks = splitAksharas(a.sa);
    const shown = prompt?.filter?.type === 'starts' && aks.length > 2 ? 2 : 1;
    if (aks.length > shown) view.first = aks.slice(0, shown).join('');
    view.size = aks.length;
  }
  return view;
}

/** Reveal → the next prompt's preview, or the dive log after the seventh. */
export function next(state: State): State {
  if (state.phase !== 'reveal') return state;
  if (state.index >= state.rounds.length - 1) return { ...state, phase: 'log', last: { kind: 'next' } };
  return { ...state, phase: 'preview', index: state.index + 1, last: { kind: 'next' } };
}

export function isOver(state: State): boolean {
  return state.phase === 'log';
}

// ── Scoring ─────────────────────────────────────────────────────────────────────────────────


export function zone(state: State): Zone {
  return zoneFor(depth(state));
}


export function starsFor(pointsTotal: number, acceptedCount: number, level: Level): 0 | 1 | 2 | 3 {
  const [two, three] = STAR_POINTS[level];
  if (pointsTotal >= three) return 3;
  if (pointsTotal >= two) return 2;
  return acceptedCount >= ONE_STAR_ANSWERS[level] || pointsTotal >= ONE_STAR_POINTS[level] ? 1 : 0;
}


/** The zone's name in Roman letters with a capital, for plain-text lines (summary, share). */
export function zoneRoman(z: Zone): string {
  const iast = devaToIast(z.sa);
  return iast.charAt(0).toUpperCase() + iast.slice(1);
}


/** The share card: the seven emoji. (The daily is the same seven prompts at every level, so no level is named.) */
export function shareLine(state: State): string {
  return tierLine(state);
}

export function summaryLine(state: State): string {
  return `${formatDepth(depth(state))} yojanas · ${zoneRoman(zone(state))}`;
}

/** What the dive log shows for one prompt. */
export interface LogRow {
  prompt: Prompt;
  round: Round;
  answer: Answer | null;
  tier: Tier | null;
  /** The jewel answers of the prompt (the log shows the first). */
  jewels: Answer[];
  /**
   * Up to two sample answers per tier, most familiar first, for study: only words a learner is taught (rarity under
   * 300) and, in the jewel tier, the prompt's jewel. Never a kośa-only (tail) word: tails carry rare senses that
   * look wrong out of context, so the game shows one only when the player typed it.
   */
  samples: { tier: Tier; answers: Answer[] }[];
}

/** Answers the game may show unasked (samples, the missed prompt's example): taught words only, never a tail word. */
const shownAnswers = (answers: readonly Answer[]): Answer[] => answers.filter((a) => !a.tail);
/** An answer's meaning for the result list: none when it only repeats the prompt's own gloss. */
const ownGloss = (a: Answer, prompt: Prompt): string => (a.gloss === prompt.gloss ? '' : plainGloss(a));

export function logRows(state: State): LogRow[] {
  const rows: LogRow[] = [];
  for (const round of state.rounds) {
    const prompt = getPrompt(round.promptId);
    if (!prompt) continue;
    // the answers run tier by tier, so each tier is a slice
    let from = 0;
    const slices = TIERS.map((tier) => {
      const start = from;
      from += prompt.tierCounts[tier.id] ?? 0;
      return { tier, start, end: from };
    });
    const jewels = slices[5] as { start: number; end: number };
    rows.push({
      prompt,
      round,
      answer: answerOf(round),
      tier: round.tier === null ? null : tierOf(round.tier),
      jewels: prompt.answers.slice(jewels.start, jewels.end),
      samples: slices.map(({ tier, start, end }) => ({ tier, answers: tier.id === 5 ? prompt.answers.slice(start, Math.min(end, start + 1)) : shownAnswers(prompt.answers.slice(start, end)).slice(0, 2) })),
    });
  }
  return rows;
}

/** English text that may hold Devanagari, as plain Roman text (the shell prints review lines outside <SaText>). */
const plain = (text: string): string => text.replace(/[\u0900-\u097F]+/g, (run) => devaToIast(run));
const plainGloss = (a: Answer): string => plain(a.gloss.replace(/\s*\((m|f|n)\.\)$/, ''));

/** The session result. Call once, when the dive log is left. */
export function toResult(state: State): SessionResult {
  const pts = points(state);
  const ok = accepted(state);
  const stars = starsFor(pts, ok, state.level);
  const review: ReviewItem[] = [];
  const mastery: MasteryEvent[] = [];
  for (const round of state.rounds) {
    const prompt = getPrompt(round.promptId);
    if (!prompt) continue;
    const a = answerOf(round);
    if (a && round.tier !== null) {
      const tier = tierOf(round.tier);
      review.push({ sa: a.sa, en: ownGloss(a, prompt), note: `${plain(prompt.label)} · ${tier.en} +${tier.points}${round.corrected ? ' · spelling corrected' : ''}`, correct: true });
      // mastery only where a platform item stands behind the word (the catalogue's headId); never for a kośa-only word
      if (!a.tail) for (const s of a.senses.slice(0, 3)) mastery.push({ skill: s.skill, itemId: s.itemId, correct: !round.corrected });
    } else {
      // the example is a taught word not used elsewhere in the dive, else the prompt's jewel; never a tail word
      const taught = shownAnswers(prompt.answers);
      const jewel = prompt.answers.find((x) => x.tier === 5);
      const easy = taught.find((x) => !state.used.includes(x.key)) ?? taught[0] ?? jewel;
      if (easy) review.push({ sa: easy.sa, en: ownGloss(easy, prompt), note: `${plain(prompt.label)} · missed`, correct: false });
    }
  }
  return {
    outcome: ok === 0 ? 'lost' : stars >= 2 ? 'won' : 'completed',
    score: pts,
    correct: ok,
    total: state.rounds.length,
    stars,
    best: { label: 'Deepest dive (yojanas)', value: depthOf(pts) },
    summary: summaryLine(state),
    share: shareLine(state),
    review,
    mastery,
  };
}

// ── Daily persistence: an event log that is replayed through the rules ──────────────────────

/** Longest typed text a saved event may carry (the entry line holds far less). */
const MAX_LOGGED_TEXT = 200;

/** b begin · a accepted text · c confirmed suggestion for text · p pass · t time up with text · h hint · n next */
export type LoggedEvent = ['b'] | ['a', string] | ['c', string] | ['p'] | ['t', string] | ['h'] | ['n'];

/** Version of the stored record. 2: the prompts of version 1 are gone, so a version 1 record is ignored, never replayed. */
export const SAVE_VERSION = 2;

export interface SavedDaily {
  v: typeof SAVE_VERSION;
  dateKey: string;
  seed: number;
  level: Level;
  log: LoggedEvent[];
  /** Time left on the current prompt's clock when last saved (ms). */
  leftMs: number;
  /** The result has been handed to the shell. */
  recorded: boolean;
  /** The seven prompt ids of the dive as it was dealt: a restore replays on these, so a catalogue update during the day cannot change a dive that has begun. */
  ids?: string[];
}

/** The log entry for a transition `before → after`, or null when nothing worth replaying happened. */
export function logEntry(before: State, after: State, text: string): LoggedEvent | null {
  if (after === before) return null;
  switch (after.last.kind) {
    case 'begin':
      return ['b'];
    case 'accepted':
      return after.last.atBell ? ['t', text] : after.last.corrected ? ['c', after.last.typed] : ['a', text];
    case 'passed':
      return ['p'];
    case 'timeout':
      return ['t', text];
    case 'hint':
      return ['h'];
    case 'next':
      return ['n'];
    default:
      return null; // refusals change nothing that matters after a reload
  }
}

export function applyLogged(state: State, e: LoggedEvent): State {
  switch (e[0]) {
    case 'b':
      return begin(state);
    case 'a':
      return submit(state, e[1]);
    case 'c':
      return acceptSuggestion(submit(state, e[1]));
    case 'p':
      return pass(state);
    case 't':
      return timeUp(state, e[1]);
    case 'h':
      return hint(state);
    case 'n':
      return next(state);
  }
}

/** The record of today's dive. `ids` (the dive's seven prompt ids, optional) pins the dive to the prompts it was dealt. */
export function saveDaily(dateKey: string, seed: number, level: Level, log: readonly LoggedEvent[], leftMs: number, recorded: boolean, ids?: readonly string[]): SavedDaily {
  const out: SavedDaily = { v: SAVE_VERSION, dateKey, seed: seed >>> 0, level: clampLevel(level), log: log.map((e) => [...e] as LoggedEvent), leftMs: Math.max(0, Math.round(leftMs)), recorded };
  if (ids !== undefined && ids.length > 0) out.ids = [...ids];
  return out;
}

/** The saved prompt ids when they are seven distinct open prompts the catalogue still has; else null. */
function savedIds(raw: unknown): string[] | null {
  const ids = typeof raw === 'object' && raw !== null ? (raw as Partial<SavedDaily>).ids : undefined;
  if (!Array.isArray(ids) || ids.length !== ROUNDS || new Set(ids).size !== ROUNDS) return null;
  const known = new Set(koshaInfos().map((i) => i.id));
  return ids.every((id) => typeof id === 'string' && known.has(id)) ? [...ids] : null;
}

/**
 * Rebuilds today's dive from storage; null if the record is missing, of another version, day, seed or level, or does not
 * replay. A record with its prompt ids replays on them; one without is replayed on today's plan (`avoid`), and a dive begun
 * before the plan existed on the draw without it.
 */
export function restoreDaily(raw: unknown, dateKey: string, seed: number, level: number, avoid?: ReadonlySet<string>): { state: State; log: LoggedEvent[]; leftMs: number; recorded: boolean } | null {
  const ids = savedIds(raw);
  return (
    (ids !== null ? replayDaily(raw, dateKey, seed, level, avoid, ids) : null) ??
    replayDaily(raw, dateKey, seed, level, avoid) ??
    (avoid !== undefined && avoid.size > 0 ? replayDaily(raw, dateKey, seed, level, undefined) : null)
  );
}

function replayDaily(raw: unknown, dateKey: string, seed: number, level: number, avoid: ReadonlySet<string> | undefined, ids?: readonly string[]): { state: State; log: LoggedEvent[]; leftMs: number; recorded: boolean } | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const s = raw as Partial<SavedDaily>;
  if (s.v !== SAVE_VERSION || s.dateKey !== dateKey || s.seed !== seed >>> 0 || s.level !== clampLevel(level)) return null;
  if (!Array.isArray(s.log) || s.log.length > 400 || typeof s.leftMs !== 'number' || !Number.isFinite(s.leftMs)) return null;
  let state = ids !== undefined ? dealt(idle(seed, level, 'daily'), 'all', ids) : init(seed, level, 'daily', undefined, avoid);
  const log: LoggedEvent[] = [];
  for (const e of s.log) {
    if (!Array.isArray(e) || typeof e[0] !== 'string' || !'bacpthn'.includes(e[0]) || e[0].length !== 1) return null;
    const withText = e[0] === 'a' || e[0] === 'c' || e[0] === 't';
    if (withText && (typeof e[1] !== 'string' || e[1].length > MAX_LOGGED_TEXT)) return null;
    const entry = (withText ? [e[0], e[1]] : [e[0]]) as LoggedEvent;
    const after = applyLogged(state, entry);
    if (after === state) return null; // an event that does nothing here: the record is not ours
    if ((entry[0] === 'a' || entry[0] === 'c') && after.last.kind !== 'accepted') return null;
    state = after;
    log.push(entry);
  }
  const full = roundMs(state.level, 'daily');
  return { state, log, leftMs: Math.max(0, Math.min(full, s.leftMs)), recorded: s.recorded === true && state.phase === 'log' };
}

// ── For tests and the browser bot ───────────────────────────────────────────────────────────

export interface Probe {
  jewel: string;
  foam: string;
  /** A rare kośa-only answer that is not a jewel, or null when the card has none. */
  tailWord: string | null;
  elsewhere: string | null;
  typo: { typed: string; answer: string } | null;
  unused: string[];
}

/**
 * Useful words for the current prompt: what a bot needs to play right and wrong. `typable` says whether the bot
 * can type a word (the browser bot taps the on-screen keys); words it cannot type are passed over.
 */
export function probe(state: State, typable: (sa: string) => boolean = () => true): Probe | null {
  const prompt = currentPrompt(state);
  if (!prompt) return null;
  const unused = prompt.answers.filter((a) => !state.used.includes(a.key) && typable(a.sa));
  const rarestFirst = [...unused].reverse();
  const jewel = rarestFirst.find((a) => a.tier === 5) ?? rarestFirst[0];
  const foam = unused[0];
  if (!jewel || !foam) return null;
  const tail = rarestFirst.find((a) => a.tail && a.tier < 5 && a !== jewel);
  const keys = new Set(prompt.answers.flatMap((a) => [a.key, ...a.stems]));
  let elsewhere: string | null = null;
  for (const k of lexicon().keys()) {
    if (!keys.has(k) && splitAksharas(k).length <= 3 && typable(k)) {
      elsewhere = k;
      break;
    }
  }
  // a misspelling of an unused answer that earns a suggestion (first short a made long)
  let typo: { typed: string; answer: string } | null = null;
  for (const a of unused.slice(0, 40)) {
    const slp = devaToSlp1(a.sa);
    const at = slp.indexOf('a');
    if (at < 0) continue;
    const typed = slp1ToDeva(`${slp.slice(0, at)}A${slp.slice(at + 1)}`);
    if (!typable(typed)) continue;
    const v = check(prompt, typed, state.level);
    if (v.kind === 'suggest' && v.answer.key === a.key) {
      typo = { typed, answer: a.sa };
      break;
    }
  }
  return { jewel: jewel.sa, foam: foam.sa, tailWord: tail?.sa ?? null, elsewhere, typo, unused: unused.slice(0, 5).map((a) => a.sa) };
}
