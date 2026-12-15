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
  MISS_EMOJI,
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
  getPrompt,
  lexicon,
  promptInfos,
  tierOf,
  zoneFor,
} from './content';
import { type RefusalReason, check, cleanTyped } from './match';

export const ROUNDS = 7;
/** The prompt is shown this long before the clock starts (Krillion: 3 s). */
export const PREVIEW_MS = 3000;
/** The clock turns red and ticks below this. */
export const TIME_WARN_MS = 10000;
export const MAX_POINTS = ROUNDS * 100;
/** Longest text the entry line takes, in akṣaras (the longest answer in the packs is shorter). */
export const MAX_TYPED_AKSHARAS = 14;

const ROUND_MS: Readonly<Record<Level, number>> = { 0: 60000, 1: 60000, 2: 45000, 3: 35000, 4: 30000, 5: 25000 };
const HINTS: Readonly<Record<Level, number>> = { 0: 3, 1: 3, 2: 2, 3: 1, 4: 1, 5: 0 };
/** Points for two and three stars, by level. One star needs four accepted answers or ONE_STAR_POINTS. */
export const STAR_POINTS: Readonly<Record<Level, readonly [number, number]>> = { 0: [140, 220], 1: [140, 220], 2: [240, 380], 3: [280, 440], 4: [300, 460], 5: [310, 480] };
export const ONE_STAR_ANSWERS = 4;
export const ONE_STAR_POINTS = 60;

/** Clock per prompt in ms; 0 = no clock (practice). */
export function roundMs(level: Level, mode: GameMode): number {
  return mode === 'practice' ? 0 : ROUND_MS[level];
}

export function hintsFor(level: Level): number {
  return HINTS[level];
}

// ── Choosing the seven prompts ──────────────────────────────────────────────────────────────

const FAMILY_WEIGHTS: Readonly<Record<Level, Partial<Record<Family, number>>>> = {
  0: { cat: 6, adi: 3, linga: 1.5, sankhya: 0.6 },
  1: { cat: 6, adi: 3, linga: 1.5, sankhya: 0.6 },
  2: { cat: 5, adi: 2, linga: 2, aksharas: 1.5, sankhya: 1.5, vibhakti: 3, shabda: 2, lakara: 2 },
  3: { cat: 4, adi: 1.5, linga: 1.5, aksharas: 1, sankhya: 1, vibhakti: 3, shabda: 2.5, lakara: 3, dhatu: 2.5, krt: 2, upasarga: 2 },
  4: { cat: 3.5, adi: 1, linga: 1.5, aksharas: 1, sankhya: 1, vibhakti: 3, shabda: 3, lakara: 3, dhatu: 2.5, krt: 2, upasarga: 2, samasa: 2.5 },
  5: { cat: 3, adi: 1, linga: 1, aksharas: 1, sankhya: 1, vibhakti: 3, shabda: 3, lakara: 3, dhatu: 2.5, krt: 2.5, upasarga: 2, samasa: 3 },
};
/** At most this many prompts of one family in a dive. */
const FAMILY_CAP: Readonly<Record<PackId, number>> = { all: 2, words: 3, nouns: 5, verbs: 3 };
/** Level 1 has only four families, so its mixed dive may take more from one of them (else every dive has the same shape). */
const LEVEL1_CAP = 4;

/** Packs the player may choose at a level (those with enough prompts). */
export function packsFor(level: Level): PackId[] {
  return (Object.keys(PACK_FAMILIES) as PackId[]).filter((p) => level >= PACK_MIN_LEVEL[p] && poolFor(level, p).length >= ROUNDS);
}

function poolFor(level: Level, pack: PackId): PromptInfo[] {
  const fams = new Set<Family>(PACK_FAMILIES[pack]);
  return promptInfos().filter((p) => p.minLevel <= level && fams.has(p.family));
}

/** The seven prompt ids of a dive: deterministic in (seed, level, pack). */
export function pickPrompts(seed: number, level: Level, pack: PackId): string[] {
  const usePack: PackId = packsFor(level).includes(pack) ? pack : 'all';
  const pool = poolFor(level, usePack);
  const rng = createRng(seed).fork(`shabda-sagara|${usePack}|${level}`);
  const weights = FAMILY_WEIGHTS[level];
  const cap = level <= 1 ? Math.max(LEVEL1_CAP, FAMILY_CAP[usePack]) : FAMILY_CAP[usePack];
  const chosen: PromptInfo[] = [];
  const count = (f: Family): number => chosen.filter((c) => c.family === f).length;
  const free = (f: Family): PromptInfo[] => pool.filter((p) => p.family === f && !chosen.includes(p));
  // a vocabulary topic first: the warm-up everyone can answer
  const warm = free('cat');
  if (warm.length > 0) chosen.push(rng.pick(warm));
  while (chosen.length < ROUNDS) {
    let fams = PACK_FAMILIES[usePack].filter((f) => (weights[f] ?? 0) > 0 && count(f) < cap && free(f).length > 0);
    if (fams.length === 0) fams = PACK_FAMILIES[usePack].filter((f) => free(f).length > 0);
    if (fams.length === 0) break;
    const family = rng.weighted(
      fams,
      fams.map((f) => weights[f] ?? 1),
    );
    chosen.push(rng.pick(free(family)));
  }
  return chosen.map((c) => c.id);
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

function clampLevel(level: number): Level {
  return Number.isFinite(level) ? (Math.max(1, Math.min(5, Math.round(level))) as Level) : 1;
}

function openRound(promptId: string): Round {
  return { promptId, outcome: 'open', key: null, typed: null, corrected: false, tier: null, wordTier: null, points: 0, suggest: null, hintStage: 0, hintKey: null };
}

/**
 * A new dive. Daily dives use the mixed pack and start at the first prompt's preview; the other
 * modes start at the pack picker unless a pack is given.
 */
export function init(seed: number, level: number, mode: GameMode = 'daily', pack?: PackId): State {
  const lv = clampLevel(level);
  const base: State = { seed: seed >>> 0, level: lv, mode, pack: 'all', phase: 'pick', index: 0, rounds: [], used: [], hintsLeft: hintsFor(lv), last: { kind: 'start' } };
  if (mode === 'daily') return choosePack(base, 'all');
  return pack === undefined ? base : choosePack(base, pack);
}

/** Leaves the pack picker: fixes the pack and draws the seven prompts. */
export function choosePack(state: State, pack: PackId): State {
  if (state.phase !== 'pick') return state;
  const usePack: PackId = packsFor(state.level).includes(pack) ? pack : 'all';
  const ids = pickPrompts(state.seed, state.level, usePack);
  return { ...state, pack: usePack, phase: 'preview', index: 0, rounds: ids.map(openRound), last: { kind: 'start' } };
}

export function currentRound(state: State): Round | null {
  return state.phase === 'pick' || state.phase === 'log' ? null : (state.rounds[state.index] ?? null);
}

export function currentPrompt(state: State): Prompt | null {
  const r = currentRound(state);
  return r ? (getPrompt(r.promptId) ?? null) : null;
}

export function answerOf(round: Round): Answer | null {
  if (round.key === null) return null;
  return getPrompt(round.promptId)?.answers.find((a) => a.key === round.key) ?? null;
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
  const a = round.suggest && prompt ? prompt.answers.find((x) => x.key === round.suggest?.key) : undefined;
  if (!a || !round.suggest || state.used.includes(a.key)) return state;
  return accept(state, a, round.suggest.typed, true, false);
}

/** The answer a pending suggestion points at. */
export function suggestion(state: State): Answer | null {
  const round = currentRound(state);
  if (!round?.suggest || state.phase !== 'answer') return null;
  return getPrompt(round.promptId)?.answers.find((x) => x.key === round.suggest?.key) ?? null;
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

/** The answer a hint points at: the most familiar unused one, of the player's level when there is one. */
function hintTarget(state: State, prompt: Prompt): Answer | null {
  const unused = prompt.answers.filter((a) => !state.used.includes(a.key));
  // not the topic's own name ("animal" for Animals), and not a one-akṣara word (the hint would spell it)
  const good = unused.filter((a) => !prompt.generic.includes(a.key) && splitAksharas(a.sa).length > 1);
  return good.find((a) => a.level <= state.level) ?? good[0] ?? unused.find((a) => a.level <= state.level) ?? unused[0] ?? null;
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
  const a = getPrompt(round.promptId)?.answers.find((x) => x.key === round.hintKey);
  if (!a) return null;
  const view: HintView = { stage: round.hintStage, gloss: (a.senses[0]?.gloss ?? '').replace(/\s*\((m|f|n)\.\)$/, '') };
  if (a.emoji !== undefined) view.emoji = a.emoji;
  if (round.hintStage === 2) {
    const aks = splitAksharas(a.sa);
    if (aks.length > 1) view.first = aks[0] ?? '';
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

export function points(state: State): number {
  return state.rounds.reduce((sum, r) => sum + r.points, 0);
}

export function depthOf(pointsTotal: number): number {
  return pointsTotal * YOJANAS_PER_POINT;
}

export function depth(state: State): number {
  return depthOf(points(state));
}

export function zone(state: State): Zone {
  return zoneFor(depth(state));
}

export function accepted(state: State): number {
  return state.rounds.filter((r) => r.outcome === 'accepted').length;
}

export function starsFor(pointsTotal: number, acceptedCount: number, level: Level): 0 | 1 | 2 | 3 {
  const [two, three] = STAR_POINTS[level];
  if (pointsTotal >= three) return 3;
  if (pointsTotal >= two) return 2;
  return acceptedCount >= ONE_STAR_ANSWERS || pointsTotal >= ONE_STAR_POINTS ? 1 : 0;
}

/** 34500 → "34,500" (plain ASCII digits and commas; locale-independent so share cards match). */
export function formatDepth(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** The zone's name in Roman letters with a capital, for plain-text lines (summary, share). */
export function zoneRoman(z: Zone): string {
  const iast = devaToIast(z.sa);
  return iast.charAt(0).toUpperCase() + iast.slice(1);
}

/** One emoji per prompt: its tier, or ✖️ for nothing. */
export function tierLine(state: State): string {
  return state.rounds.map((r) => (r.tier === null ? MISS_EMOJI : tierOf(r.tier).emoji)).join('');
}

/** The share card: the seven emoji and the level (the daily differs by level). */
export function shareLine(state: State): string {
  return `${tierLine(state)} · L${state.level}`;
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
  /** The jewel answers of the prompt (1–30; the log shows the first few). */
  jewels: Answer[];
  /** Up to two sample answers per tier, most familiar first, for study. */
  samples: { tier: Tier; answers: Answer[] }[];
}

export function logRows(state: State): LogRow[] {
  const rows: LogRow[] = [];
  for (const round of state.rounds) {
    const prompt = getPrompt(round.promptId);
    if (!prompt) continue;
    const answer = answerOf(round);
    rows.push({
      prompt,
      round,
      answer,
      tier: round.tier === null ? null : tierOf(round.tier),
      jewels: prompt.answers.filter((a) => a.tier === 5),
      samples: TIERS.map((tier) => ({ tier, answers: prompt.answers.filter((a) => a.tier === tier.id).slice(0, 2) })),
    });
  }
  return rows;
}

/** The first reading's gloss as plain Roman text (the shell prints review lines outside <SaText>). */
const plainGloss = (a: Answer): string => (a.senses[0]?.gloss ?? '').replace(/\s*\((m|f|n)\.\)$/, '').replace(/[\u0900-\u097F]+/g, (run) => devaToIast(run));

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
      review.push({ sa: a.sa, en: plainGloss(a), note: `${prompt.title} · ${tier.en} +${tier.points}${round.corrected ? ' · spelling corrected' : ''}`, correct: true });
      for (const s of a.senses.slice(0, 3)) mastery.push({ skill: s.skill, itemId: s.itemId, correct: !round.corrected });
    } else {
      const easy = prompt.answers.find((x) => !state.used.includes(x.key)) ?? prompt.answers[0];
      if (easy) review.push({ sa: easy.sa, en: plainGloss(easy), note: `${prompt.title} · not answered — this one would have counted`, correct: false });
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

export interface SavedDaily {
  v: 1;
  dateKey: string;
  seed: number;
  level: Level;
  log: LoggedEvent[];
  /** Time left on the current prompt's clock when last saved (ms). */
  leftMs: number;
  /** The result has been handed to the shell. */
  recorded: boolean;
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

export function saveDaily(dateKey: string, seed: number, level: Level, log: readonly LoggedEvent[], leftMs: number, recorded: boolean): SavedDaily {
  return { v: 1, dateKey, seed: seed >>> 0, level: clampLevel(level), log: log.map((e) => [...e] as LoggedEvent), leftMs: Math.max(0, Math.round(leftMs)), recorded };
}

/** Rebuilds today's dive from storage; null if the record is missing, from another day, seed or level, or does not replay. */
export function restoreDaily(raw: unknown, dateKey: string, seed: number, level: number): { state: State; log: LoggedEvent[]; leftMs: number; recorded: boolean } | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const s = raw as Partial<SavedDaily>;
  if (s.v !== 1 || s.dateKey !== dateKey || s.seed !== seed >>> 0 || s.level !== clampLevel(level)) return null;
  if (!Array.isArray(s.log) || s.log.length > 400 || typeof s.leftMs !== 'number' || !Number.isFinite(s.leftMs)) return null;
  let state = init(seed, level, 'daily');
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

/** Useful words for the current prompt: what a bot needs to play right and wrong. */
export function probe(state: State): { jewel: string; foam: string; elsewhere: string | null; typo: { typed: string; answer: string } | null; unused: string[] } | null {
  const prompt = currentPrompt(state);
  if (!prompt) return null;
  const unused = prompt.answers.filter((a) => !state.used.includes(a.key));
  const jewel = [...unused].reverse().find((a) => a.tier === 5) ?? unused[unused.length - 1];
  const foam = unused[0];
  if (!jewel || !foam) return null;
  const keys = new Set(prompt.answers.flatMap((a) => [a.key, ...a.stems]));
  let elsewhere: string | null = null;
  for (const k of lexicon().keys()) {
    if (!keys.has(k) && splitAksharas(k).length <= 3) {
      elsewhere = k;
      break;
    }
  }
  // a misspelling of an unused answer that earns a suggestion (first short a made long)
  let typo: { typed: string; answer: string } | null = null;
  for (const a of unused.slice(0, 8)) {
    const slp = devaToSlp1(a.sa);
    const at = slp.indexOf('a');
    if (at < 0) continue;
    const typed = slp1ToDeva(`${slp.slice(0, at)}A${slp.slice(at + 1)}`);
    const v = check(prompt, typed, state.level);
    if (v.kind === 'suggest' && v.answer.key === a.key) {
      typo = { typed, answer: a.sa };
      break;
    }
  }
  return { jewel: jewel.sa, foam: foam.sa, elsewhere, typo, unused: unused.slice(0, 5).map((a) => a.sa) };
}
