/**
 * Śabdasāgaraḥ — the rules of a dive: choosing the seven prompts, the state machine, hints,
 * scoring, the session result and the daily save (PRD.md → Acceptance tests, the four
 * `logic.test.ts` lines).
 *
 * Tests marked `todo: 'BUG: …'` fail on purpose and are written up in notes/test-findings.md.
 * Do not weaken them.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DHATUS, PREFIXED } from '@content/dhatu';
import { SAMASAS } from '@content/samasa';
import { SHABDA } from '@content/shabda';
import { VOCAB } from '@content/vocab';
import { devaToIast, devaToSlp1, slp1ToDeva, spellingKey, splitAksharas, validateDeva } from '@sanskrit';
import { type GameMode, type Level, type Rng, createRng, dailySeed, testMatrix } from '@sdk';
import { type Answer, type Family, MISS_EMOJI, PACK_FAMILIES, type PackId, type Prompt, TIERS, type TierId, ZONES, getPrompt, lexicon, promptInfos } from './content';
import {
  type LoggedEvent,
  MAX_POINTS,
  MAX_TYPED_AKSHARAS,
  ONE_STAR_ANSWERS,
  ONE_STAR_POINTS,
  PREVIEW_MS,
  ROUNDS,
  type Round,
  STAR_POINTS,
  type State,
  TIME_WARN_MS,
  acceptSuggestion,
  accepted,
  answerOf,
  applyLogged,
  begin,
  choosePack,
  correctedTier,
  currentPrompt,
  currentRound,
  depth,
  depthOf,
  formatDepth,
  hint,
  hintView,
  hintsFor,
  init,
  isOver,
  logEntry,
  logRows,
  next,
  packsFor,
  pass,
  pickPrompts,
  points,
  probe,
  restoreDaily,
  roundMs,
  saveDaily,
  shareLine,
  starsFor,
  submit,
  suggestion,
  summaryLine,
  tierLine,
  timeUp,
  toResult,
  zone,
  zoneRoman,
} from './logic';
import { manifest } from './manifest';
import { check } from './match';

const LEVELS = manifest.levels;
const MATRIX = testMatrix(LEVELS, 25);
const PACKS: readonly PackId[] = ['all', 'words', 'nouns', 'verbs'];
const INFO = new Map(promptInfos().map((i) => [i.id, i]));
const familyOf = (id: string): Family => {
  const i = INFO.get(id);
  assert.ok(i, `unknown prompt ${id}`);
  return i.family;
};
const promptOf = (id: string): Prompt => {
  const p = getPrompt(id);
  assert.ok(p, `cannot build ${id}`);
  return p;
};
const TIER_POINTS = TIERS.map((t) => t.points);
const DEVA = /[ऀ-ॿ]/;
const graphemes = (s: string): string[] => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value as object)) deepFreeze(v);
  }
  return value;
}

/** The current round and prompt of a state that is in a round. */
function here(s: State): { round: Round; prompt: Prompt } {
  const round = currentRound(s);
  const prompt = currentPrompt(s);
  assert.ok(round && prompt, `no current round in phase ${s.phase}`);
  return { round, prompt };
}
const unused = (s: State, p: Prompt): Answer[] => p.answers.filter((a) => !s.used.includes(a.key));

/** A daily dive whose prompts are replaced by the given ones: lets a test meet any prompt at any level. */
function diveWith(ids: readonly string[], level: Level, mode: GameMode = 'daily'): State {
  const s = init(1, level, mode, 'all');
  assert.equal(s.rounds.length, ROUNDS);
  return { ...s, rounds: s.rounds.map((r, i) => ({ ...r, promptId: ids[i] ?? r.promptId })) };
}

/** A typed slip of an unused answer that earns a suggestion of it (a named slip inside the word), rarest answers first if asked. */
function misspell(s: State, p: Prompt, rarestFirst = false): { typed: string; answer: Answer } | null {
  const pairs = ['aA', 'iI', 'uU', 'tT', 'dD', 'kK', 'pP', 'Sz', 'nR'];
  const pool = unused(s, p);
  for (const a of rarestFirst ? [...pool].reverse() : pool) {
    const x = devaToSlp1(a.key);
    if (x.length < 5) continue;
    for (let i = 1; i < x.length - 2; i++) {
      const pair = pairs.find((q) => q.includes(x.charAt(i)));
      if (pair === undefined) continue;
      const typed = slp1ToDeva(x.slice(0, i) + (pair.charAt(0) === x.charAt(i) ? pair.charAt(1) : pair.charAt(0)) + x.slice(i + 1));
      if (!validateDeva(typed).ok) continue;
      const v = check(p, typed, s.level);
      if (v.kind === 'suggest' && v.answer === a) return { typed, answer: a };
    }
  }
  return null;
}

/** A well-formed word that no pack knows and that is far from every answer: always refused as unknown. */
const GARBAGE = 'गजगजगज';

/** The invariants of PRD → simulation, checked after every step of every bot. */
function assertInvariants(s: State, where: string): void {
  assert.equal(s.rounds.length, ROUNDS, `${where}: seven rounds`);
  assert.ok(Number.isInteger(s.index) && s.index >= 0 && s.index < ROUNDS, `${where}: index ${s.index}`);
  assert.ok(['preview', 'answer', 'reveal', 'log'].includes(s.phase), `${where}: phase ${s.phase}`);
  let sum = 0;
  const keys: string[] = [];
  s.rounds.forEach((r, i) => {
    if (r.outcome === 'accepted') {
      assert.ok(r.key !== null && r.tier !== null && r.wordTier !== null, `${where}: accepted round ${i} without key or tier`);
      const a = answerOf(r);
      assert.ok(a, `${where}: round ${i} key ${r.key} is not in ${r.promptId}`);
      assert.equal(a.tier, r.wordTier, `${where}: the word's own tier of ${a.sa}`);
      assert.equal(r.tier, r.corrected ? correctedTier(r.wordTier) : r.wordTier, `${where}: the tier scored for ${a.sa}`);
      assert.equal(r.points, TIER_POINTS[r.tier], `${where}: points of round ${i}`);
      assert.equal(r.corrected, r.typed !== null, `${where}: typed is kept exactly when a suggestion was taken`);
      if (r.typed !== null) assert.notEqual(spellingKey(r.typed), r.key, `${where}: a suggestion for the exact spelling`);
      keys.push(r.key);
      sum += r.points;
    } else {
      assert.equal(r.key, null, `${where}: round ${i} (${r.outcome}) has a key`);
      assert.equal(r.tier, null);
      assert.equal(r.wordTier, null);
      assert.equal(r.points, 0, `${where}: round ${i} (${r.outcome}) has points`);
      assert.equal(r.corrected, false);
      assert.equal(answerOf(r), null);
    }
    const closed = i < s.index || (i === s.index && (s.phase === 'reveal' || s.phase === 'log'));
    assert.equal(r.outcome !== 'open', closed, `${where}: round ${i} is ${r.outcome} at index ${s.index} in ${s.phase}`);
    // a suggestion waits only on the round being answered, for an unused answer of that prompt
    if (r.suggest !== null) {
      assert.ok(i === s.index && s.phase === 'answer', `${where}: a suggestion is pending on round ${i} in ${s.phase}`);
      const offered = getPrompt(r.promptId)?.answers.find((a) => a.key === r.suggest?.key);
      assert.ok(offered && !s.used.includes(offered.key), `${where}: suggestion ${r.suggest.key}`);
      assert.equal(suggestion(s), offered);
    }
    assert.ok([0, 1, 2].includes(r.hintStage) && (r.hintStage === 0) === (r.hintKey === null), `${where}: hint of round ${i}`);
    assert.ok(getPrompt(r.promptId), `${where}: prompt ${r.promptId}`);
  });
  if (currentRound(s)?.suggest === null || currentRound(s) === null) assert.equal(suggestion(s), null, `${where}: suggestion() without a pending one`);
  assert.equal(points(s), sum, `${where}: points are the sum of the tiers scored`);
  assert.ok(sum <= MAX_POINTS);
  assert.equal(depth(s), sum * 100, `${where}: depth`);
  assert.equal(depthOf(points(s)), depth(s));
  assert.deepEqual(s.used, keys, `${where}: used = the accepted keys, in order`);
  assert.equal(new Set(s.used).size, s.used.length, `${where}: a word scored twice`);
  assert.equal(accepted(s), keys.length);
  assert.ok(s.hintsLeft >= 0 && s.hintsLeft <= hintsFor(s.level), `${where}: hintsLeft ${s.hintsLeft}`);
  assert.equal(s.hintsLeft, hintsFor(s.level) - s.rounds.filter((r) => r.hintStage > 0).length, `${where}: one hint spent per hinted round`);
  assert.equal(isOver(s), s.phase === 'log');
  assert.equal(new Set(s.rounds.map((r) => r.promptId)).size, ROUNDS, `${where}: prompts are distinct`);
}

/** Plays a dive to the log; `answer` returns the text to submit for the current prompt, or null to pass. */
function play(start: State, answer: (s: State, p: Prompt) => string | null): State {
  let s = start;
  let guard = 0;
  while (!isOver(s)) {
    assert.ok(++guard < 60, 'a scripted dive must end');
    if (s.phase === 'preview') s = begin(s);
    else if (s.phase === 'answer') {
      const text = answer(s, here(s).prompt);
      const after = text === null ? pass(s) : submit(s, text);
      assert.equal(after.phase, 'reveal', `${here(s).prompt.id}: ${text} was not accepted (${after.last.kind})`);
      s = after;
    } else s = next(s);
  }
  return s;
}
/** The rarest unused answer (a jewel while one is free) and the most familiar one. */
const jewelOf = (s: State, p: Prompt): string | null => unused(s, p).at(-1)?.sa ?? null;
const foamOf = (s: State, p: Prompt): string | null => unused(s, p)[0]?.sa ?? null;
const jewelBot = (s: State): State => play(s, jewelOf);
const foamBot = (s: State): State => play(s, foamOf);

// ── Constants ───────────────────────────────────────────────────────────────────────────────

test('constants of PRD → Modes, levels, scoring: seven rounds, the clocks, the hints, the star thresholds', () => {
  assert.equal(ROUNDS, 7);
  assert.equal(PREVIEW_MS, 3000);
  assert.equal(TIME_WARN_MS, 10000);
  assert.equal(MAX_POINTS, 700);
  assert.equal(ONE_STAR_ANSWERS, 4);
  assert.equal(ONE_STAR_POINTS, 60);
  assert.deepEqual(
    LEVELS.map((l) => roundMs(l, 'daily')),
    [60000, 45000, 35000, 30000, 25000],
  );
  assert.deepEqual(
    LEVELS.map((l) => roundMs(l, 'endless')),
    [60000, 45000, 35000, 30000, 25000],
  );
  assert.deepEqual(
    LEVELS.map((l) => roundMs(l, 'practice')),
    [0, 0, 0, 0, 0],
    'practice has no clock',
  );
  assert.deepEqual(LEVELS.map(hintsFor), [3, 2, 1, 1, 0]);
  assert.deepEqual(
    LEVELS.map((l) => STAR_POINTS[l]),
    [
      [140, 220],
      [240, 380],
      [280, 440],
      [300, 460],
      [310, 480],
    ],
  );
  assert.deepEqual(manifest.modes, ['daily', 'endless', 'practice']);
  // a suggestion scores one tier lower, never below फेनः
  assert.deepEqual(([0, 1, 2, 3, 4, 5] as const).map(correctedTier), [0, 0, 1, 2, 3, 4]);
});

test('the entry line is long enough for every answer in every bank (MAX_TYPED_AKSHARAS)', () => {
  let longest = 0;
  for (const i of promptInfos()) for (const a of promptOf(i.id).answers) longest = Math.max(longest, splitAksharas(a.sa).length);
  assert.ok(longest >= 6, 'the banks hold long words');
  assert.ok(longest <= MAX_TYPED_AKSHARAS, `an answer of ${longest} akṣaras cannot be typed into an entry of ${MAX_TYPED_AKSHARAS}`);
});

// ── Choosing the prompts ────────────────────────────────────────────────────────────────────

test('packs per level: words from L1, noun forms from L2, verbs from L3 (a pack needs seven prompts)', () => {
  assert.deepEqual(LEVELS.map(packsFor), [
    ['all', 'words'],
    ['all', 'words', 'nouns'],
    ['all', 'words', 'nouns', 'verbs'],
    ['all', 'words', 'nouns', 'verbs'],
    ['all', 'words', 'nouns', 'verbs'],
  ]);
});

test('pickPrompts: 7 distinct prompts, all offered at the level and of the pack, the first a topic, the family cap kept — every level × 25 seeds × every pack', () => {
  const cap: Record<PackId, number> = { all: 2, words: 3, nouns: 5, verbs: 3 };
  let dives = 0;
  for (const { level, seed } of MATRIX) {
    for (const pack of PACKS) {
      const ids = pickPrompts(seed, level, pack);
      const used: PackId = packsFor(level).includes(pack) ? pack : 'all';
      const where = `seed ${seed} L${level} ${pack}`;
      dives++;
      assert.equal(ids.length, ROUNDS, where);
      assert.equal(new Set(ids).size, ROUNDS, `${where}: a prompt twice`);
      const count = new Map<Family, number>();
      for (const id of ids) {
        const info = INFO.get(id);
        assert.ok(info, `${where}: ${id}`);
        assert.ok(info.minLevel <= level, `${where}: ${id} is for L${info.minLevel}`);
        assert.ok(PACK_FAMILIES[used].includes(info.family), `${where}: ${id} is not in pack ${used}`);
        count.set(info.family, (count.get(info.family) ?? 0) + 1);
      }
      // PRD: "at most two prompts of a family (packs lift that cap)". Level 1 has only four families, so the code
      // lets one of them take up to four there (LEVEL1_CAP) — otherwise every L1 dive has the same shape.
      const limit = level === 1 ? Math.max(4, cap[used]) : cap[used];
      for (const [f, n] of count) assert.ok(n <= limit, `${where}: ${n} ${f} prompts`);
      if (used === 'all' || used === 'words') assert.equal(familyOf(ids[0] ?? ''), 'cat', `${where}: the warm-up is not a topic`);
      assert.deepEqual(pickPrompts(seed, level, pack), ids, `${where}: not deterministic`);
      if (used !== pack) assert.deepEqual(ids, pickPrompts(seed, level, 'all'), `${where}: a pack that is not open at the level falls back to the mixed pack`);
    }
  }
  assert.equal(dives, 500);
  // different seeds, levels and packs give different dives
  assert.ok(new Set(MATRIX.filter((m) => m.level === 3).map((m) => pickPrompts(m.seed, 3, 'all').join())).size >= 24);
  assert.notDeepEqual(pickPrompts(7, 3, 'all'), pickPrompts(7, 4, 'all'));
  assert.notDeepEqual(pickPrompts(7, 3, 'all'), pickPrompts(7, 3, 'verbs'));
});

test('the mixed pack at L2–L5 draws on every family the level has', () => {
  const families: Record<number, Family[]> = {
    2: ['cat', 'adi', 'linga', 'aksharas', 'sankhya', 'vibhakti', 'shabda', 'lakara'],
    3: ['cat', 'adi', 'linga', 'aksharas', 'sankhya', 'vibhakti', 'shabda', 'lakara', 'dhatu', 'krt', 'upasarga'],
    4: ['cat', 'adi', 'linga', 'aksharas', 'sankhya', 'vibhakti', 'shabda', 'lakara', 'dhatu', 'krt', 'upasarga', 'samasa'],
    5: ['cat', 'adi', 'linga', 'aksharas', 'sankhya', 'vibhakti', 'shabda', 'lakara', 'dhatu', 'krt', 'upasarga', 'samasa'],
  };
  for (const level of [2, 3, 4, 5] as const) {
    const seen = new Set<Family>();
    for (let seed = 1; seed <= 120; seed++) for (const id of pickPrompts(seed, level, 'all')) seen.add(familyOf(id));
    assert.deepEqual([...seen].sort(), [...(families[level] ?? [])].sort(), `L${level}`);
  }
});

test('daily variety: 30 consecutive days use ≥ 60 distinct prompts at L2 and ≥ 35 at L1', () => {
  const days = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
  const distinct = (level: Level): number => new Set(days.flatMap((d) => init(dailySeed(d, manifest.id), level, 'daily').rounds.map((r) => r.promptId))).size;
  assert.ok(distinct(1) >= 35, `L1: ${distinct(1)} distinct prompts in 30 days`);
  assert.ok(distinct(2) >= 60, `L2: ${distinct(2)} distinct prompts in 30 days`);
  for (const level of [3, 4, 5] as const) assert.ok(distinct(level) >= 60, `L${level}: ${distinct(level)}`);
  // the daily seed is the shell's: pinned so that the puzzle of a date cannot move
  assert.equal(dailySeed('2026-11-01', manifest.id), dailySeed('2026-11-01', 'shabda-sagara'));
  assert.deepEqual(init(dailySeed('2026-11-01', manifest.id), 2, 'daily'), init(dailySeed('2026-11-01', manifest.id), 2, 'daily'));
});

test('no prompt is in every dive of a level, and no L1 dive has a fixed shape (found: with a cap of 2 every L1 dive was 2 + 2 + 2 + the one number prompt)', () => {
  for (const level of LEVELS) {
    const count = new Map<string, number>();
    const seeds = 200;
    for (let seed = 1; seed <= seeds; seed++) for (const id of pickPrompts(seed, level, 'all')) count.set(id, (count.get(id) ?? 0) + 1);
    const always = [...count].filter(([, n]) => n === seeds).map(([id]) => id);
    assert.deepEqual(always, [], `L${level}: in all ${seeds} dives`);
    const most = Math.max(...count.values());
    assert.ok(most <= seeds * 0.75, `L${level}: one prompt is in ${most} of ${seeds} dives`);
  }
  const shapes = new Set<string>();
  for (let seed = 1; seed <= 200; seed++) {
    const fams = pickPrompts(seed, 1, 'all').map(familyOf);
    shapes.add(['cat', 'adi', 'linga', 'sankhya'].map((f) => fams.filter((x) => x === f).length).join('-'));
  }
  assert.ok(shapes.size >= 6, `L1 dives come in only ${shapes.size} shapes: ${[...shapes].join(' ')}`);
});

// ── init ────────────────────────────────────────────────────────────────────────────────────

test('init: deterministic in (seed, level, mode, pack); daily starts at the first preview, the other modes at the pack picker', () => {
  for (const { level, seed } of MATRIX) {
    const d = init(seed, level, 'daily');
    assert.deepEqual(init(seed, level, 'daily'), d);
    assert.equal(d.phase, 'preview');
    assert.equal(d.pack, 'all');
    assert.equal(d.index, 0);
    assert.equal(d.seed, seed);
    assert.equal(d.level, level);
    assert.deepEqual(d.used, []);
    assert.equal(d.hintsLeft, hintsFor(level));
    assert.deepEqual(d.last, { kind: 'start' });
    assert.deepEqual(
      d.rounds.map((r) => r.promptId),
      pickPrompts(seed, level, 'all'),
    );
    for (const r of d.rounds) assert.deepEqual(r, { promptId: r.promptId, outcome: 'open', key: null, typed: null, corrected: false, tier: null, wordTier: null, points: 0, suggest: null, hintStage: 0, hintKey: null });
    assertInvariants(d, `init ${seed} L${level}`);
    assert.deepEqual(JSON.parse(JSON.stringify(d)), d, 'the state is plain JSON');
  }
  assert.deepEqual(init(5, 3), init(5, 3, 'daily'), 'daily is the default mode');
  assert.deepEqual(init(5, 3, 'daily', 'verbs').pack, 'all', 'the daily is always the mixed pack');
  for (const mode of ['practice', 'endless'] as const) {
    const s = init(5, 3, mode);
    assert.equal(s.phase, 'pick');
    assert.deepEqual(s.rounds, []);
    assert.equal(currentRound(s), null);
    assert.equal(currentPrompt(s), null);
    const chosen = choosePack(s, 'verbs');
    assert.equal(chosen.phase, 'preview');
    assert.equal(chosen.pack, 'verbs');
    assert.deepEqual(chosen, init(5, 3, mode, 'verbs'));
    assert.deepEqual(
      chosen.rounds.map((r) => r.promptId),
      pickPrompts(5, 3, 'verbs'),
    );
    assert.equal(choosePack(chosen, 'words'), chosen, 'the pack cannot be changed once the dive has begun');
    assert.equal(choosePack(init(5, 1, mode), 'verbs').pack, 'all', 'a pack that is not open at L1 becomes the mixed pack');
  }
  // levels outside 1–5 are clamped; seeds are taken as unsigned 32-bit
  assert.equal(init(5, 0).level, 1);
  assert.equal(init(5, 9).level, 5);
  assert.equal(init(5, 2.6).level, 3);
  assert.equal(init(5, Number.NaN).level, 1);
  assert.equal(init(5, Number.POSITIVE_INFINITY).level, 1);
  assert.equal(init(5, Number.NaN).hintsLeft, 3);
  assert.equal(init(-1, 2).seed, 4294967295);
  assert.deepEqual(init(-1, 2), init(4294967295, 2));
});

// ── The state machine ───────────────────────────────────────────────────────────────────────

test('transitions: preview → answering → reveal → next … → log, with the right event after each', () => {
  for (const { level, seed } of MATRIX.filter((_, i) => i % 5 === 0)) {
    let s = init(seed, level, 'daily');
    for (let i = 0; i < ROUNDS; i++) {
      assert.equal(s.phase, 'preview');
      assert.equal(s.index, i);
      s = begin(s);
      assert.equal(s.phase, 'answer');
      assert.deepEqual(s.last, { kind: 'begin' });
      const foam = foamOf(s, here(s).prompt);
      assert.ok(foam);
      const before = points(s);
      s = submit(s, foam);
      assert.equal(s.phase, 'reveal');
      assert.equal(s.index, i);
      const r = here(s).round;
      assert.deepEqual(s.last, { kind: 'accepted', key: spellingKey(foam), tier: r.tier, points: r.points, corrected: false, typed: foam, atBell: false });
      assert.equal(points(s), before + r.points);
      assert.equal(r.tier, r.wordTier, 'an exact answer scores its own tier');
      assertInvariants(s, `seed ${seed} L${level} round ${i}`);
      s = next(s);
      assert.deepEqual(s.last, { kind: 'next' });
    }
    assert.equal(s.phase, 'log');
    assert.equal(s.index, ROUNDS - 1);
    assert.equal(isOver(s), true);
    assert.equal(currentRound(s), null);
    assert.equal(currentPrompt(s), null);
    assert.equal(accepted(s), ROUNDS);
  }
});

test('illegal transitions are no-ops that return the very same state object, in every phase', () => {
  const moves: Record<string, (s: State) => State> = {
    begin,
    submitAnswer: (s) => submit(s, 'गजः'),
    submitGarbage: (s) => submit(s, GARBAGE),
    submitEmpty: (s) => submit(s, ''),
    pass,
    timeUp: (s) => timeUp(s, 'गजः'),
    timeUpEmpty: (s) => timeUp(s, ''),
    hint,
    next,
    acceptSuggestion,
    choosePack: (s) => choosePack(s, 'words'),
  };
  const legal: Record<State['phase'], string[]> = {
    pick: ['choosePack'],
    preview: ['begin'],
    answer: ['submitAnswer', 'submitGarbage', 'pass', 'timeUp', 'timeUpEmpty', 'hint'],
    reveal: ['next'],
    log: [],
  };
  const preview = diveWith(['cat:animals'], 1);
  const answer = begin(preview);
  const reveal = pass(answer);
  const states: Record<State['phase'], State[]> = {
    pick: [init(3, 2, 'practice'), init(3, 4, 'endless')],
    preview: [preview, next(reveal)],
    answer: [answer, begin(next(reveal))],
    reveal: [reveal, submit(answer, 'गजः'), timeUp(answer, '')],
    log: [jewelBot(init(3, 2, 'daily')), play(init(4, 5, 'daily'), () => null)],
  };
  let noops = 0;
  for (const phase of Object.keys(states) as State['phase'][]) {
    for (const s of states[phase]) {
      assert.equal(s.phase, phase);
      deepFreeze(s);
      for (const [name, move] of Object.entries(moves)) {
        const after = move(s);
        if (legal[phase].includes(name)) {
          assert.notEqual(after, s, `${name} in ${phase} should do something`);
        } else {
          noops++;
          assert.equal(after, s, `${name} in ${phase} must return the same object`);
        }
      }
    }
  }
  assert.ok(noops >= 60);
  // an empty submission is a no-op inside a round, and so is "yes" when nothing was suggested
  assert.equal(submit(answer, '  । '), answer);
  assert.equal(acceptSuggestion(answer), answer);
  // with a suggestion pending, "yes" is the one more legal move
  const pending = submit(answer, 'गाजः');
  assert.equal(pending.phase, 'answer');
  assert.notEqual(acceptSuggestion(deepFreeze(pending)), pending);
  for (const name of ['begin', 'next', 'choosePack', 'submitEmpty']) assert.equal((moves[name] as (s: State) => State)(pending), pending, `${name} with a suggestion pending`);
  // after the log nothing moves, whatever is thrown at it
  const done = states.log[0] as State;
  const result = toResult(done);
  for (const move of Object.values(moves)) assert.equal(move(done), done);
  assert.deepEqual(toResult(done), result);
});

test('refusals keep the round open and cost nothing: unknown, known elsewhere, another ending, not a word, ambiguous', () => {
  const s0 = begin(diveWith(['cat:verbs'], 2));
  const cases: [string, Record<string, string>][] = [
    [GARBAGE, { reason: 'unknown' }],
    ['करः', { reason: 'elsewhere', gloss: lexicon().get('करः') ?? '' }],
    ['पठतिः', { reason: 'ending', near: 'पठति' }],
    ['gajah', { reason: 'malformed' }],
    ['पथति', { reason: 'near' }],
  ];
  let s = s0;
  for (const [text, extra] of cases) {
    const before = deepFreeze(s);
    const after = submit(before, text);
    assert.notEqual(after, before);
    assert.equal(after.phase, 'answer', `${text}: the round stays open`);
    assert.equal(after.index, 0);
    assert.equal(points(after), 0);
    assert.deepEqual(after.used, []);
    assert.equal(after.hintsLeft, before.hintsLeft);
    assert.deepEqual(after.last, { kind: 'refused', typed: text, ...extra });
    assert.deepEqual(after.rounds, before.rounds, 'nothing about the round changes');
    assertInvariants(after, text);
    s = after;
  }
  assert.match(lexicon().get('करः') ?? '', /^hand/);
  // …and the player can still answer
  const ok = submit(s, 'पठति');
  assert.equal(ok.phase, 'reveal');
  assert.equal(here(ok).round.outcome, 'accepted');
});

test('a suggestion keeps the round open and costs nothing; it is taken only by acceptSuggestion and scores one tier lower', () => {
  const s0 = begin(diveWith(['cat:animals'], 2));
  const jewelSlip = misspell(s0, here(s0).prompt, true);
  assert.ok(jewelSlip && jewelSlip.answer.tier >= 3, 'a rare animal with a slip that earns a suggestion');
  const asked = submit(deepFreeze(s0), jewelSlip.typed);
  assert.equal(asked.phase, 'answer');
  assert.deepEqual(asked.last, { kind: 'suggest', key: jewelSlip.answer.key, typed: jewelSlip.typed });
  assert.deepEqual(here(asked).round, { ...here(s0).round, suggest: { key: jewelSlip.answer.key, typed: jewelSlip.typed } });
  assert.equal(suggestion(asked), jewelSlip.answer);
  assert.equal(points(asked), 0);
  assert.deepEqual(asked.used, []);
  assertInvariants(asked, 'a pending suggestion');
  // yes: the answer counts, one tier lower, and the round says what was typed
  const taken = acceptSuggestion(deepFreeze(asked));
  const scored = correctedTier(jewelSlip.answer.tier);
  assert.equal(scored, jewelSlip.answer.tier - 1);
  assert.equal(taken.phase, 'reveal');
  assert.deepEqual(taken.last, { kind: 'accepted', key: jewelSlip.answer.key, tier: scored, points: TIER_POINTS[scored], corrected: true, typed: jewelSlip.typed, atBell: false });
  assert.deepEqual(here(taken).round, { ...here(s0).round, outcome: 'accepted', key: jewelSlip.answer.key, typed: jewelSlip.typed, corrected: true, tier: scored, wordTier: jewelSlip.answer.tier, points: TIER_POINTS[scored], suggest: null });
  assert.deepEqual(taken.used, [jewelSlip.answer.key]);
  assert.ok(points(taken) < (TIER_POINTS[jewelSlip.answer.tier] ?? 0));
  assert.equal(suggestion(taken), null);
  assert.equal(acceptSuggestion(taken), taken, 'only once');
  assertInvariants(taken, 'a suggestion taken');
  // never below फेनः: a foam word spelt with help is still foam
  const foam = acceptSuggestion(submit(s0, 'गाजः'));
  assert.deepEqual([here(foam).round.wordTier, here(foam).round.tier, here(foam).round.points], [0, 0, 10]);
  // no: any other submission replaces or clears the question; pass and the empty bell clear it too
  assert.equal(here(submit(asked, GARBAGE)).round.suggest, null);
  assert.equal(acceptSuggestion(submit(asked, GARBAGE)).phase, 'answer', 'a cleared suggestion cannot be taken');
  assert.deepEqual(here(submit(asked, 'गाजः')).round.suggest, { key: 'गजः', typed: 'गाजः' });
  assert.equal(submit(asked, '   '), asked, 'an empty submission leaves the question standing');
  assert.equal(here(pass(asked)).round.suggest, null);
  assert.equal(points(pass(asked)), 0);
  assert.deepEqual(here(timeUp(asked, '')).round, { ...here(s0).round, outcome: 'timeout' });
  const exact = submit(asked, 'गजः');
  assert.equal(exact.phase, 'reveal');
  assert.equal(here(exact).round.corrected, false);
  // a hint leaves the question standing
  assert.deepEqual(here(hint(asked)).round.suggest, here(asked).round.suggest);
});

test('a word scores once per dive: reuse is refused — spelled exactly, by its stem, or through a slip that would earn a suggestion', () => {
  // गजः is an animal, begins with ग and is masculine
  let s = begin(diveWith(['cat:animals', 'adi:g', 'linga:m'], 1));
  s = next(submit(s, 'गजः'));
  assert.deepEqual(s.used, ['गजः']);
  s = begin(s);
  assert.equal(here(s).prompt.id, 'adi:g');
  assert.equal(check(here(s).prompt, 'गजः', 1).kind, 'accepted', 'गजः is an answer of this prompt too');
  const pts = points(s);
  for (const text of ['गजः', 'गज', 'गाजः', 'गज:', 'गजह्']) {
    const after = submit(deepFreeze(s), text);
    assert.deepEqual(after.last, { kind: 'refused', reason: 'used', typed: text === 'गज:' || text === 'गजह्' ? 'गजः' : text }, text);
    assert.equal(after.phase, 'answer');
    assert.equal(points(after), pts);
    assert.deepEqual(after.used, ['गजः']);
    assert.equal(here(after).round.suggest, null, 'a used word is not offered');
    s = after;
  }
  assert.equal(acceptSuggestion(s), s);
  // the hint does not point at a used word, and the bot helpers do not offer it
  const hinted = hint(s);
  assert.notEqual(here(hinted).round.hintKey, 'गजः');
  assert.ok(!probe(s)?.unused.includes('गजः') && probe(s)?.foam !== 'गजः');
  // at the bell a used word ends the round with nothing
  const bell = timeUp(s, 'गजः');
  assert.equal(bell.phase, 'reveal');
  assert.deepEqual(bell.last, { kind: 'timeout', typed: 'गजः' });
  assert.deepEqual(here(bell).round, { ...here(s).round, outcome: 'timeout', typed: 'गजः' });
  assert.equal(points(bell), pts);
  // another word of the prompt is fine, and a third prompt refuses both
  s = next(submit(s, 'गृहम्'));
  assert.deepEqual(s.used, ['गजः', 'गृहम्']);
  s = begin(s);
  assert.equal(submit(s, 'गजः').last.kind, 'refused');
  assert.equal(submit(s, 'वृक्षः').phase, 'reveal');
});

test('pass ends the round with nothing', () => {
  const s = begin(diveWith(['cat:animals'], 3));
  const p = pass(deepFreeze(s));
  assert.equal(p.phase, 'reveal');
  assert.deepEqual(p.last, { kind: 'passed' });
  assert.deepEqual(here(p).round, { ...here(s).round, outcome: 'passed' });
  assert.equal(points(p), 0);
  assert.deepEqual(p.used, []);
  assert.equal(pass(p), p);
  assert.equal(next(p).phase, 'preview');
  assert.equal(next(p).index, 1);
});

test('time up: accepted text scores; a suggestable text is taken one tier lower; refused or empty text ends the round with nothing', () => {
  const s = begin(diveWith(['cat:animals'], 2));
  deepFreeze(s);
  // accepted at the bell
  const hit = timeUp(s, 'गजः');
  assert.equal(hit.phase, 'reveal');
  assert.deepEqual(hit.last, { kind: 'accepted', key: 'गजः', tier: 0, points: 10, corrected: false, typed: 'गजः', atBell: true });
  assert.deepEqual(here(hit).round, { ...here(s).round, outcome: 'accepted', key: 'गजः', tier: 0, wordTier: 0, points: 10 });
  assert.deepEqual(hit.used, ['गजः']);
  assert.equal(timeUp(s, 'गज').last.kind, 'accepted', 'the stem at the bell');
  // a text that would earn a suggestion: taken at the bell, one tier lower
  const slip = misspell(s, here(s).prompt, true);
  assert.ok(slip && slip.answer.tier >= 3);
  const fixed = timeUp(s, slip.typed);
  const scored = correctedTier(slip.answer.tier);
  assert.deepEqual(fixed.last, { kind: 'accepted', key: slip.answer.key, tier: scored, points: TIER_POINTS[scored], corrected: true, typed: slip.typed, atBell: true });
  assert.deepEqual(here(fixed).round, { ...here(s).round, outcome: 'accepted', key: slip.answer.key, typed: slip.typed, corrected: true, tier: scored, wordTier: slip.answer.tier, points: TIER_POINTS[scored] });
  assertInvariants(fixed, 'a suggestion at the bell');
  // a pending suggestion counts only if its text is still in the box
  const pending = submit(s, slip.typed);
  assert.deepEqual(timeUp(pending, slip.typed).last, fixed.last);
  assert.equal(timeUp(pending, GARBAGE).last.kind, 'timeout');
  assert.equal(points(timeUp(pending, '')), 0);
  // refused text
  for (const [text, typed] of [
    [GARBAGE, GARBAGE],
    ['करः', 'करः'],
    ['गजाः', 'गजाः'],
    ['gajah', 'gajah'],
  ] as const) {
    const miss = timeUp(s, text);
    assert.equal(miss.phase, 'reveal');
    assert.deepEqual(miss.last, { kind: 'timeout', typed });
    assert.deepEqual(here(miss).round, { ...here(s).round, outcome: 'timeout', typed });
    assert.equal(points(miss), 0);
    assert.deepEqual(miss.used, []);
    assertInvariants(miss, `time up with ${text}`);
  }
  // empty text
  for (const text of ['', '   ']) {
    const empty = timeUp(s, text);
    assert.equal(empty.phase, 'reveal');
    assert.deepEqual(empty.last, { kind: 'timeout', typed: '' });
    assert.deepEqual(here(empty).round, { ...here(s).round, outcome: 'timeout', typed: null });
  }
  // after the bell the round is closed
  assert.equal(submit(hit, 'अश्वः'), hit);
  assert.equal(timeUp(hit, 'अश्वः'), hit);
  assert.equal(acceptSuggestion(hit), hit);
});

// ── Hints ───────────────────────────────────────────────────────────────────────────────────

test('hints: L1 3 · L2 2 · L3–L4 1 · L5 0 per dive; two stages, the second free; then nothing more', () => {
  for (const level of LEVELS) {
    let s = init(11, level, 'daily');
    let given = 0;
    for (let i = 0; i < ROUNDS; i++) {
      s = begin(s);
      const before = deepFreeze(s);
      const one = hint(before);
      if (given < hintsFor(level)) {
        given++;
        assert.equal(one.hintsLeft, before.hintsLeft - 1, 'the first tap costs a hint');
        assert.deepEqual(one.last, { kind: 'hint', stage: 1 });
        assert.equal(here(one).round.hintStage, 1);
        const two = hint(deepFreeze(one));
        assert.equal(two.hintsLeft, one.hintsLeft, 'the second tap is free');
        assert.deepEqual(two.last, { kind: 'hint', stage: 2 });
        assert.equal(here(two).round.hintStage, 2);
        assert.equal(here(two).round.hintKey, here(one).round.hintKey, 'the same answer');
        assert.equal(hint(deepFreeze(two)), two, 'a third tap does nothing');
        assert.equal(points(two), points(before));
        assert.equal(two.phase, 'answer');
        s = two;
      } else {
        assert.equal(one, before, `L${level}: no hint is left in round ${i}`);
        assert.equal(hintView(one), null);
      }
      s = next(pass(s));
    }
    assert.equal(given, hintsFor(level));
    assert.equal(s.hintsLeft, 0);
    assertInvariants(s, `hints L${level}`);
  }
  assert.equal(hint(begin(init(1, 5, 'daily'))).last.kind, 'begin', 'no hint at L5');
});

/** PRD → Core loop 6 and the acceptance list: an easy unused answer — not the topic's own name, not a one-akṣara word when there is another. */
function expectedHint(p: Prompt, used: readonly string[], level: Level): Answer | undefined {
  const free = p.answers.filter((a) => !used.includes(a.key));
  const good = free.filter((a) => !p.generic.includes(a.key) && splitAksharas(a.sa).length > 1);
  return good.find((a) => a.level <= level) ?? good[0] ?? free.find((a) => a.level <= level) ?? free[0];
}

test('hints: the target is the most familiar unused answer of the player\'s level — not the topic\'s own name, not a one-akṣara word — for every prompt at every level', () => {
  let checked = 0;
  let generic = 0;
  for (const info of promptInfos()) {
    const p = promptOf(info.id);
    for (const k of p.generic) assert.ok(p.answers.some((a) => a.key === k), `${p.id}: generic ${k} is not an answer`);
    for (const level of LEVELS) {
      if (level < info.minLevel || hintsFor(level) === 0) continue;
      checked++;
      let s = begin(diveWith([p.id], level));
      // some of its familiar answers are gone already
      const gone = p.answers.slice(0, 3).map((a) => a.key);
      s = { ...s, used: gone };
      const h = hint(s);
      const { round } = here(h);
      const target = p.answers.find((a) => a.key === round.hintKey);
      assert.ok(target, `${p.id} L${level}: hint key ${round.hintKey}`);
      assert.ok(!gone.includes(target.key), `${p.id} L${level}: the hint points at a used word`);
      assert.equal(target, expectedHint(p, gone, level), `${p.id} L${level}: the hint points at ${target.sa}`);
      assert.ok(target.level <= level, `${p.id} L${level}: ${target.sa} is a level-${target.level} word`);
      if (p.id !== 'len:1') assert.ok(splitAksharas(target.sa).length > 1, `${p.id} L${level}: the hint points at the one-akṣara ${target.sa}`);
      if (p.generic.length > 0) {
        generic++;
        assert.ok(!p.generic.includes(target.key), `${p.id}: the hint names the topic itself`);
      }
      const v1 = hintView(h);
      assert.ok(v1 && v1.stage === 1 && v1.gloss.length > 0);
      assert.equal(v1.first, undefined);
      assert.equal(v1.size, undefined);
      assert.equal(v1.emoji, target.emoji);
      assert.ok(!/\((m|f|n)\.\)$/.test(v1.gloss), 'the gender tag is not part of the hint');
      const v2 = hintView(hint(h));
      assert.ok(v2 && v2.stage === 2);
      assert.equal(v2.gloss, v1.gloss);
      const aks = splitAksharas(target.sa);
      assert.equal(v2.first, aks.length > 1 ? aks[0] : undefined, 'the first akṣara of a one-akṣara word would be the word');
      assert.equal(v2.size, aks.length);
      // the hinted word is accepted
      assert.equal(submit(h, target.sa).phase, 'reveal', `${p.id}: the hinted ${target.sa} is refused`);
    }
  }
  assert.ok(checked > 700, `only ${checked} prompt × level pairs`);
  assert.ok(generic > 40, `only ${generic} hints on prompts that have a generic answer`);
  assert.equal(hintView(begin(diveWith(['cat:animals'], 1))), null, 'no hint view before a hint');
  // the topic's own name is an answer, and the most familiar one but for the chip rule — the hint steps over it
  const animals = promptOf('cat:animals');
  assert.deepEqual(animals.generic, ['पशुः']);
  assert.notEqual(here(hint(begin(diveWith(['cat:animals'], 1)))).round.hintKey, 'पशुः');
});

test('hints: fallbacks — nothing of the player\'s level left, only the topic\'s name left, only one-akṣara words, nothing at all', () => {
  const p = promptOf('cat:vegetables');
  const s0 = begin(diveWith([p.id], 2));
  const easy = p.answers.filter((a) => a.level <= 2).map((a) => a.key);
  assert.ok(easy.length >= 6 && easy.length < p.answers.length);
  assert.equal(here(hint({ ...s0, used: easy })).round.hintKey, expectedHint(p, easy, 2)?.key);
  assert.ok((expectedHint(p, easy, 2)?.level ?? 0) > 2, 'a word above the player\'s level, for want of another');
  // only the topic's own name is left: then that is the hint
  const animals = promptOf('cat:animals');
  const allButName = animals.answers.filter((a) => !animals.generic.includes(a.key)).map((a) => a.key);
  assert.equal(here(hint({ ...begin(diveWith([animals.id], 2)), used: allButName })).round.hintKey, 'पशुः');
  // a prompt of one-akṣara words: the hint gives the meaning and the length, never the akṣara
  const one = begin(diveWith(['len:1'], 2));
  const h2 = hint(hint(one));
  const view = hintView(h2);
  assert.ok(view && view.stage === 2 && view.size === 1 && view.first === undefined);
  // with every answer used there is no hint and no charge
  const none = { ...s0, used: p.answers.map((a) => a.key) };
  assert.equal(hint(none), none);
});

test('a hint is worth its price: it does not point at the word that is printed on the prompt\'s own card', () => {
  const wasted: string[] = [];
  let hints = 0;
  for (const info of promptInfos()) {
    const p = promptOf(info.id);
    const level = Math.max(info.minLevel, 1) as Level;
    if (hintsFor(level) === 0) continue;
    const h = hint(begin(diveWith([p.id], level)));
    const view = hintView(h);
    const key = here(h).round.hintKey;
    assert.ok(view && key);
    hints++;
    if (p.head.some((chip) => spellingKey(chip) === key)) wasted.push(`${p.id}: "${view.gloss}"`);
  }
  assert.ok(hints > 300);
  assert.deepEqual(wasted, []);
});

test('the first stage of a hint never spells its answer, except where the card already shows it', () => {
  let hints = 0;
  for (const info of promptInfos()) {
    const p = promptOf(info.id);
    const level = Math.max(info.minLevel, 1) as Level;
    if (hintsFor(level) === 0) continue;
    const h = hint(begin(diveWith([p.id], level)));
    const view = hintView(h);
    const key = here(h).round.hintKey;
    assert.ok(view && key);
    hints++;
    const words = view.gloss.match(/[ऀ-ॿ]+/g) ?? [];
    if (words.some((w) => spellingKey(w) === key)) assert.ok(p.head.some((chip) => spellingKey(chip) === key), `${p.id}: the hint "${view.gloss}" spells its answer ${key}`);
  }
  assert.ok(hints > 300);
});

// ── Simulation ──────────────────────────────────────────────────────────────────────────────

test('jewel bot: ≥ 650 and 3 ★ on every level × 25 seeds; 700 and पातालम् unless a prompt\'s jewels were all used already', () => {
  let perfect = 0;
  for (const { level, seed } of MATRIX) {
    const s = jewelBot(init(seed, level, 'daily'));
    const where = `seed ${seed} L${level}`;
    assertInvariants(s, where);
    assert.equal(accepted(s), ROUNDS, where);
    assert.ok(points(s) >= 650, `${where}: ${points(s)} points`);
    const r = toResult(s);
    assert.equal(r.stars, 3, where);
    assert.equal(r.outcome, 'won', where);
    assert.equal(r.score, points(s));
    const used: string[] = [];
    for (const round of s.rounds) {
      const jewels = promptOf(round.promptId).answers.filter((a) => a.tier === 5);
      if (round.tier !== 5) assert.ok(jewels.every((j) => used.includes(j.key)), `${where}: ${round.promptId} scored tier ${round.tier} although a jewel was free`);
      used.push(round.key ?? '');
    }
    if (points(s) === MAX_POINTS) {
      perfect++;
      assert.equal(zone(s).sa, 'पातालम्', where);
      assert.equal(depth(s), 70000);
      assert.equal(tierLine(s), '💎'.repeat(7));
      assert.equal(shareLine(s), `${'💎'.repeat(7)} · L${level}`);
      assert.equal(r.summary, '70,000 yojanas · Pātālam');
    } else {
      assert.notEqual(zone(s).sa, 'पातालम्', where);
    }
  }
  assert.ok(perfect >= 110, `only ${perfect} of 125 perfect dives`);
});

test('jewel bot wins every themed pack in endless and practice', () => {
  let dives = 0;
  for (const { level, seed } of MATRIX.filter((_, i) => i % 5 === 0)) {
    for (const pack of packsFor(level)) {
      for (const mode of ['endless', 'practice'] as const) {
        dives++;
        const s = jewelBot(init(seed, level, mode, pack));
        assertInvariants(s, `seed ${seed} L${level} ${mode} ${pack}`);
        assert.equal(s.pack, pack);
        assert.equal(s.mode, mode);
        assert.ok(points(s) >= 650, `seed ${seed} L${level} ${pack}: ${points(s)}`);
        assert.equal(toResult(s).stars, 3);
      }
    }
  }
  assert.ok(dives >= 150);
});

test('foam bot: ≥ 70 points and exactly 1 ★ on every level × 25 seeds', () => {
  for (const { level, seed } of MATRIX) {
    const s = foamBot(init(seed, level, 'daily'));
    const where = `seed ${seed} L${level}`;
    assertInvariants(s, where);
    assert.equal(accepted(s), ROUNDS, where);
    assert.ok(points(s) >= 70 && points(s) < STAR_POINTS[level][0], `${where}: ${points(s)} points`);
    const r = toResult(s);
    assert.equal(r.stars, 1, where);
    assert.equal(r.outcome, 'completed', where);
    assert.equal(zone(s).sa, 'समुद्रः', where);
  }
});

test('learner bot (answers only words of its level, taken at random) finishes every dive with 1–3 ★', () => {
  const stars = new Set<number>();
  for (const { level, seed } of MATRIX) {
    const rng = createRng(seed).fork('learner');
    const s = play(init(seed, level, 'daily'), (st, p) => {
      const known = unused(st, p).filter((a) => a.level <= st.level);
      assert.ok(known.length > 0, `seed ${seed} L${level}: ${p.id} has nothing left for a level-${level} player`);
      return rng.pick(known).sa;
    });
    const where = `seed ${seed} L${level}`;
    assertInvariants(s, where);
    assert.equal(accepted(s), ROUNDS, where);
    for (const r of s.rounds) assert.ok((answerOf(r)?.level ?? 9) <= level, where);
    const r = toResult(s);
    assert.ok(r.stars !== undefined && r.stars >= 1 && r.stars <= 3, `${where}: ${r.stars} stars`);
    stars.add(r.stars);
    assert.notEqual(r.outcome, 'lost');
  }
  assert.ok(stars.size >= 2, 'a random learner does not always land on the same star');
});

/** One random step: garbage, real answers, stems, slips (suggestions taken and ignored), passes, timeouts, hints and illegal moves. */
function randomStep(s: State, rng: Rng): State {
  if (s.phase === 'preview') return rng.chance(0.15) ? submit(s, GARBAGE) : begin(s);
  if (s.phase === 'reveal') return rng.chance(0.15) ? acceptSuggestion(s) : next(s);
  if (s.phase !== 'answer') return s;
  const { prompt, round } = here(s);
  // a question is pending: say yes more often than not
  if (round.suggest !== null && rng.chance(0.6)) return acceptSuggestion(s);
  const any = rng.pick(prompt.answers);
  const roll = rng.next();
  if (roll < 0.2) return submit(s, rng.pick([GARBAGE, 'करः', 'gaja', '', 'ाग', '१२३', '🌊', `${any.sa}${any.sa}`, `${any.sa}ः`, 'क्']));
  const again = prompt.answers.find((a) => s.used.includes(a.key));
  if (again !== undefined && rng.chance(0.5)) return rng.chance(0.5) ? submit(s, again.sa) : timeUp(s, again.stems[0] ?? again.sa);
  if (roll < 0.3) return hint(s);
  if (roll < 0.38) return pass(s);
  if (roll < 0.5) return timeUp(s, rng.pick(['', GARBAGE, any.sa, any.stems[0] ?? any.sa, misspell(s, prompt)?.typed ?? '']));
  if (roll < 0.58) return rng.pick([begin, next, acceptSuggestion, (x: State) => choosePack(x, 'words')])(s);
  if (roll < 0.78) return submit(s, misspell(s, prompt, rng.chance(0.5))?.typed ?? any.sa);
  if (roll < 0.84) return submit(s, any.stems[0] ?? any.sa);
  return submit(s, any.sa);
}

test('random bot (garbage, passes, timeouts, hints, suggestions taken and ignored, illegal moves) always terminates in ≤ 200 steps with the invariants intact', () => {
  const outcomes = new Set<string>();
  const lasts = new Set<string>();
  let longest = 0;
  let taken = 0;
  let ignored = 0;
  let atBell = 0;
  for (const { level, seed } of MATRIX) {
    const rng = createRng(seed).fork('random');
    let s = init(seed, level, 'daily');
    let steps = 0;
    let score = 0;
    while (!isOver(s)) {
      assert.ok(++steps <= 200, `seed ${seed} L${level}: no end after 200 steps`);
      const before = deepFreeze(s);
      s = randomStep(before, rng);
      assertInvariants(s, `seed ${seed} L${level} step ${steps}`);
      assert.ok(points(s) >= score, 'the score never falls');
      assert.ok(s.index === before.index || s.index === before.index + 1);
      score = points(s);
      lasts.add(s.last.kind === 'refused' ? `refused:${s.last.reason}` : s.last.kind);
      const pendingBefore = currentRound(before)?.suggest ?? null;
      if (s.last.kind === 'accepted' && s.last.corrected && s !== before) s.last.atBell ? atBell++ : taken++;
      else if (pendingBefore !== null && s !== before && currentRound(s)?.suggest?.typed !== pendingBefore.typed) ignored++;
    }
    longest = Math.max(longest, steps);
    for (const r of s.rounds) outcomes.add(r.outcome);
    const r = toResult(s);
    assert.equal(r.score, score);
    assert.equal(r.correct, accepted(s));
    assert.equal(graphemes(tierLine(s)).length, ROUNDS);
    assert.equal(next(s), s);
    assert.equal(acceptSuggestion(s), s);
  }
  assert.deepEqual([...outcomes].sort(), ['accepted', 'passed', 'timeout']);
  for (const kind of ['accepted', 'suggest', 'passed', 'timeout', 'hint', 'begin', 'next', 'refused:unknown', 'refused:elsewhere', 'refused:ending', 'refused:malformed', 'refused:used']) {
    assert.ok(lasts.has(kind), `the random bot never produced "${kind}"`);
  }
  assert.ok(taken > 50 && ignored > 20 && atBell > 5, `${taken} suggestions taken, ${ignored} ignored, ${atBell} taken at the bell`);
  assert.ok(longest > 25, 'the bot did wander');
});

// ── Result ──────────────────────────────────────────────────────────────────────────────────

test('starsFor: 3 ★ and 2 ★ at the level\'s points, 1 ★ from four accepted answers or 60 points — every boundary', () => {
  for (const level of LEVELS) {
    const [two, three] = STAR_POINTS[level];
    assert.ok(ONE_STAR_POINTS < two && two < three && three <= MAX_POINTS);
    assert.equal(starsFor(0, 0, level), 0);
    assert.equal(starsFor(30, 3, level), 0);
    assert.equal(starsFor(ONE_STAR_POINTS - 5, 3, level), 0);
    assert.equal(starsFor(40, ONE_STAR_ANSWERS, level), 1, 'four answers, however plain');
    assert.equal(starsFor(40, ONE_STAR_ANSWERS - 1, level), 0);
    assert.equal(starsFor(ONE_STAR_POINTS, 1, level), 1, 'one coral answer');
    assert.equal(starsFor(two - 5, 7, level), 1);
    assert.equal(starsFor(two, 7, level), 2);
    assert.equal(starsFor(three - 5, 7, level), 2);
    assert.equal(starsFor(three, 7, level), 3);
    assert.equal(starsFor(MAX_POINTS, 7, level), 3);
    // points alone decide two and three stars: three jewels are three jewels
    assert.equal(starsFor(300, 3, level), 300 >= three ? 3 : 300 >= two ? 2 : 1);
  }
});

/** Seven topics that are open at every level and share no word. */
const TOPICS = ['cat:animals', 'cat:fruits', 'cat:family', 'cat:body', 'cat:house', 'cat:school', 'cat:clothing'] as const;

/** Plays a dive over TOPICS in which round i scores the given tier (null = pass). */
function playTiers(level: Level, tiers: readonly (TierId | null)[]): State {
  let i = 0;
  return play(diveWith(TOPICS, level), (s, p) => {
    const tier = tiers[i++] ?? null;
    if (tier === null) return null;
    const a = unused(s, p).find((x) => x.tier === tier);
    assert.ok(a, `${p.id}: no unused answer of tier ${tier}`);
    return a.sa;
  });
}

test('result: outcome and stars per the table; score, depth, zone, best and summary agree', () => {
  const cases: { level: Level; tiers: (TierId | null)[]; score: number; stars: 0 | 1 | 2 | 3; outcome: 'won' | 'lost' | 'completed'; zoneSa: string; summary: string }[] = [
    { level: 1, tiers: [null, null, null, null, null, null, null], score: 0, stars: 0, outcome: 'lost', zoneSa: 'समुद्रः', summary: '0 yojanas · Samudraḥ' },
    { level: 1, tiers: [0, null, null, null, null, null, null], score: 10, stars: 0, outcome: 'completed', zoneSa: 'समुद्रः', summary: '1,000 yojanas · Samudraḥ' },
    { level: 1, tiers: [2, 1, null, null, null, null, null], score: 45, stars: 0, outcome: 'completed', zoneSa: 'समुद्रः', summary: '4,500 yojanas · Samudraḥ' },
    { level: 1, tiers: [0, 0, 0, 0, null, null, null], score: 40, stars: 1, outcome: 'completed', zoneSa: 'समुद्रः', summary: '4,000 yojanas · Samudraḥ' },
    { level: 1, tiers: [3, null, null, null, null, null, null], score: 60, stars: 1, outcome: 'completed', zoneSa: 'समुद्रः', summary: '6,000 yojanas · Samudraḥ' },
    { level: 1, tiers: [null, null, null, 5, 2, null, null], score: 130, stars: 1, outcome: 'completed', zoneSa: 'अतलम्', summary: '13,000 yojanas · Atalam' },
    { level: 1, tiers: [5, 2, 0, null, null, null, null], score: 140, stars: 2, outcome: 'won', zoneSa: 'अतलम्', summary: '14,000 yojanas · Atalam' },
    { level: 1, tiers: [5, 5, 0, 0, null, null, null], score: 220, stars: 3, outcome: 'won', zoneSa: 'वितलम्', summary: '22,000 yojanas · Vitalam' },
    { level: 2, tiers: [5, 3, 0, 0, null, null, null], score: 180, stars: 1, outcome: 'completed', zoneSa: 'अतलम्', summary: '18,000 yojanas · Atalam' },
    { level: 2, tiers: [5, 5, 2, 0, null, null, null], score: 240, stars: 2, outcome: 'won', zoneSa: 'वितलम्', summary: '24,000 yojanas · Vitalam' },
    { level: 2, tiers: [5, 5, 5, 3, 0, 0, null], score: 380, stars: 3, outcome: 'won', zoneSa: 'सुतलम्', summary: '38,000 yojanas · Sutalam' },
    { level: 3, tiers: [4, 4, 4, 4, 0, 0, 0], score: 370, stars: 2, outcome: 'won', zoneSa: 'सुतलम्', summary: '37,000 yojanas · Sutalam' },
    { level: 3, tiers: [4, 4, 1, 1, 0, 0, 0], score: 230, stars: 1, outcome: 'completed', zoneSa: 'वितलम्', summary: '23,000 yojanas · Vitalam' },
    { level: 3, tiers: [null, null, null, null, null, null, 5], score: 100, stars: 1, outcome: 'completed', zoneSa: 'अतलम्', summary: '10,000 yojanas · Atalam' },
    { level: 4, tiers: [5, 5, 5, null, null, null, null], score: 300, stars: 2, outcome: 'won', zoneSa: 'सुतलम्', summary: '30,000 yojanas · Sutalam' },
    { level: 4, tiers: [5, 5, 5, 4, 1, null, null], score: 400, stars: 2, outcome: 'won', zoneSa: 'तलातलम्', summary: '40,000 yojanas · Talātalam' },
    { level: 4, tiers: [5, 5, 5, 4, 4, null, null], score: 470, stars: 3, outcome: 'won', zoneSa: 'तलातलम्', summary: '47,000 yojanas · Talātalam' },
    { level: 5, tiers: [5, 5, 3, 1, 1, 1, 0], score: 315, stars: 2, outcome: 'won', zoneSa: 'सुतलम्', summary: '31,500 yojanas · Sutalam' },
    { level: 5, tiers: [3, 3, 3, 3, 0, 0, 0], score: 270, stars: 1, outcome: 'completed', zoneSa: 'वितलम्', summary: '27,000 yojanas · Vitalam' },
    { level: 5, tiers: [5, 5, 5, 5, 5, 4, 4], score: 670, stars: 3, outcome: 'won', zoneSa: 'रसातलम्', summary: '67,000 yojanas · Rasātalam' },
  ];
  for (const c of cases) {
    const s = playTiers(c.level, c.tiers);
    const r = toResult(s);
    const where = `L${c.level} ${c.tiers.join(' ')}`;
    assert.equal(points(s), c.score, where);
    assert.equal(r.score, c.score, where);
    assert.equal(r.stars, c.stars, where);
    assert.equal(r.stars, starsFor(c.score, c.tiers.filter((t) => t !== null).length, c.level));
    assert.equal(r.outcome, c.outcome, where);
    assert.equal(r.correct, c.tiers.filter((t) => t !== null).length, where);
    assert.equal(r.total, ROUNDS);
    assert.equal(zone(s).sa, c.zoneSa, where);
    assert.equal(r.summary, c.summary, where);
    assert.equal(summaryLine(s), c.summary);
    assert.deepEqual(r.best, { label: 'Deepest dive (yojanas)', value: c.score * 100 }, where);
    assert.equal(r.share, `${c.tiers.map((t) => (t === null ? MISS_EMOJI : TIERS[t]?.emoji)).join('')} · L${c.level}`, where);
    assert.deepEqual(toResult(s), r, 'toResult is a pure function of the state');
  }
});

test('formatDepth and zoneRoman: plain ASCII digits with commas; the zone in Roman letters with a capital', () => {
  assert.deepEqual([0, 900, 1000, 34500, 70000, 1234567].map(formatDepth), ['0', '900', '1,000', '34,500', '70,000', '1,234,567']);
  assert.deepEqual(ZONES.map(zoneRoman), ['Samudraḥ', 'Atalam', 'Vitalam', 'Sutalam', 'Talātalam', 'Mahātalam', 'Rasātalam', 'Pātālam']);
  for (const z of ZONES) assert.equal(zoneRoman(z).toLowerCase(), devaToIast(z.sa).toLowerCase());
  // PRD shows the summary as "34,500 yojanas · सुतलम्"; the shell prints the summary as plain text, so the code
  // romanises the zone — pinned here as built
  assert.equal(`${formatDepth(34500)} yojanas · ${zoneRoman(ZONES[3] ?? { sa: '', en: '', from: 0 })}`, '34,500 yojanas · Sutalam');
});

test('share line: exactly seven tier / miss emoji, one per prompt in order, then the level — no words, no spoilers', () => {
  const allowed = new Set([...TIERS.map((t) => t.emoji), MISS_EMOJI]);
  assert.equal(allowed.size, 7);
  for (const e of allowed) assert.equal(graphemes(e).length, 1, `${e} is one grapheme`);
  assert.equal([...MISS_EMOJI].length, 2, '✖️ is two code points: count graphemes, not code points');
  const mixed = playTiers(3, [0, null, 5, 1, null, 4, 2]);
  assert.equal(tierLine(mixed), '🫧✖️💎🐚✖️🦪🐟');
  assert.equal(shareLine(mixed), '🫧✖️💎🐚✖️🦪🐟 · L3');
  let dives = 0;
  for (const { level, seed } of MATRIX) {
    const rng = createRng(seed).fork('share');
    let s = init(seed, level, 'daily');
    while (!isOver(s)) s = randomStep(s, rng);
    dives++;
    const line = toResult(s).share ?? '';
    assert.equal(line, shareLine(s));
    const [emoji, tail, ...rest] = line.split(' · ');
    assert.deepEqual([tail, rest], [`L${level}`, []], line);
    const parts = graphemes(emoji ?? '');
    assert.equal(parts.length, ROUNDS, `seed ${seed} L${level}: ${line}`);
    parts.forEach((g, i) => {
      assert.ok(allowed.has(g), `${JSON.stringify(g)} in ${line}`);
      const r = s.rounds[i] as Round;
      assert.equal(g, r.tier === null ? MISS_EMOJI : TIERS[r.tier]?.emoji, 'the tier scored, not the word\'s own');
    });
    assert.ok(!DEVA.test(line) && !/[A-KM-Za-z]/.test(line), 'no words in the share line');
    assert.equal(tierLine(s), emoji);
  }
  assert.equal(dives, 125);
  // before the dive is over the line still has seven places
  assert.equal(graphemes(tierLine(init(1, 1, 'daily'))).length, 7);
  assert.equal(shareLine(init(1, 1, 'daily')), `${MISS_EMOJI.repeat(7)} · L1`);
});

const MASTERY_ID = [
  /^vocab:([a-z0-9]+(?:-[a-z0-9]+)*)$/,
  /^shabda:([a-z0-9]+(?:-[a-z0-9]+)*):[1-8]\.[123]$/,
  /^dhatu:(prefixed):([a-z0-9]+(?:-[a-z0-9]+)*)$/,
  /^dhatu:([a-z0-9]+(?:-[a-z0-9]+)*):(?:lat|lan|lrt|lot|vidhilin)\.[PA]\.[123]\.[123]$/,
  /^dhatu:([a-z0-9]+(?:-[a-z0-9]+)*):krt\.(?:ktva|tumun|kta)$/,
  /^sankhya:([1-9][0-9]?|100)$/,
  /^samasa:([a-z0-9]+(?:-[a-z0-9]+)*)$/,
] as const;
const PACK_IDS: Record<string, Set<string>> = {
  vocab: new Set(VOCAB.map((v) => v.id)),
  shabda: new Set(SHABDA.map((p) => p.id)),
  dhatu: new Set(DHATUS.map((d) => d.id)),
  prefixed: new Set(PREFIXED.map((p) => p.id)),
  samasa: new Set(SAMASAS.map((s) => s.id)),
};
/** True when a mastery id has a documented shape and names a real pack item. */
function masteryIdResolves(id: string): boolean {
  for (const re of MASTERY_ID) {
    const m = re.exec(id);
    if (!m) continue;
    const kind = id.split(':')[0] ?? '';
    if (kind === 'sankhya') return true;
    if (m[1] === 'prefixed') return PACK_IDS.prefixed?.has(m[2] ?? '') ?? false;
    return PACK_IDS[kind]?.has(m[1] ?? '') ?? false;
  }
  return false;
}

test('result: review has seven rows, mastery ids match the documented patterns and resolve to pack items', () => {
  assert.equal(masteryIdResolves('vocab:gaja'), true);
  assert.equal(masteryIdResolves('shabda:rama-m:3.1'), true);
  assert.equal(masteryIdResolves('vocab:no-such-word'), false);
  assert.equal(masteryIdResolves('shabda:rama-m:9.1'), false);
  assert.equal(masteryIdResolves('gaja'), false);
  const kinds = new Set<string>();
  let corrected = 0;
  for (const { level, seed } of MATRIX) {
    const rng = createRng(seed).fork('result');
    let s = init(seed, level, 'daily');
    while (!isOver(s)) s = randomStep(s, rng);
    const r = toResult(s);
    const where = `seed ${seed} L${level}`;
    assert.equal(r.review?.length, ROUNDS, `${where}: review rows`);
    const mastery = r.mastery ?? [];
    let m = 0;
    s.rounds.forEach((round, i) => {
      const row = r.review?.[i];
      const p = promptOf(round.promptId);
      assert.ok(row, where);
      assert.equal(validateDeva(row.sa).ok, true, `${where}: review ${row.sa}`);
      assert.ok(row.note?.startsWith(`${p.title} · `), `${where}: ${row.note}`);
      const a = answerOf(round);
      if (a) {
        assert.equal(row.sa, a.sa, where);
        assert.equal(row.correct, true);
        assert.equal(row.note?.includes('spelling corrected'), round.corrected, where);
        if (round.corrected) corrected++;
        assert.ok(row.note?.includes(`+${round.points}`));
        const senses = a.senses.slice(0, 3);
        for (const sense of senses) {
          const ev = mastery[m++];
          assert.deepEqual(ev, { skill: sense.skill, itemId: sense.itemId, correct: !round.corrected }, where);
          assert.ok(masteryIdResolves(sense.itemId), `${where}: ${sense.itemId}`);
          kinds.add(sense.itemId.split(':').slice(0, sense.itemId.startsWith('dhatu:') ? 3 : 1).join(':').replace(/:[a-z0-9-]+:(krt|lat|lan|lrt|lot|vidhilin).*/, ':$1'));
        }
      } else {
        assert.equal(row.correct, false);
        // the word shown for a missed prompt is a real, unused answer of that prompt
        const shown = p.answers.find((x) => x.sa === row.sa);
        assert.ok(shown && !s.used.includes(shown.key), `${where}: ${row.sa} for ${p.id}`);
      }
    });
    assert.equal(mastery.length, m, `${where}: a mastery event without an accepted answer`);
  }
  assert.ok(corrected > 30, `only ${corrected} answers reached through a suggestion`);
  for (const k of ['vocab', 'shabda', 'sankhya', 'samasa']) assert.ok(kinds.has(k), `no ${k} mastery id was produced (${[...kinds].join(' ')})`);
  assert.ok([...kinds].some((k) => k.startsWith('dhatu:prefixed')) && [...kinds].some((k) => k.endsWith(':krt')) && [...kinds].some((k) => k.endsWith(':lat')), [...kinds].join(' '));
});

test('result: an answer reached through a suggestion scores one tier lower, is reviewed as such, and its mastery is "not yet correct"', () => {
  let s = begin(diveWith(['cat:animals', 'cat:fruits', 'cat:school'], 2));
  s = submit(s, 'गाजः');
  assert.equal(s.phase, 'answer', 'a slip is a question, not an answer');
  s = acceptSuggestion(s);
  assert.deepEqual(s.last, { kind: 'accepted', key: 'गजः', tier: 0, points: 10, corrected: true, typed: 'गाजः', atBell: false });
  assert.deepEqual(here(s).round, { promptId: 'cat:animals', outcome: 'accepted', key: 'गजः', typed: 'गाजः', corrected: true, tier: 0, wordTier: 0, points: 10, suggest: null, hintStage: 0, hintKey: null });
  s = submit(begin(next(s)), 'फलम्');
  s = begin(next(s));
  const rare = misspell(s, here(s).prompt, true);
  assert.ok(rare && rare.answer.tier === 5, 'a jewel of cat:school with a slip that earns a suggestion');
  s = acceptSuggestion(submit(s, rare.typed));
  assert.deepEqual([here(s).round.wordTier, here(s).round.tier, here(s).round.points], [5, 4, 85], 'a रत्नम् word spelt with help is a मुक्ता');
  while (!isOver(s)) s = s.phase === 'preview' ? begin(s) : s.phase === 'answer' ? pass(s) : next(s);
  const r = toResult(s);
  assert.equal(r.score, 10 + (TIER_POINTS[answerOf(s.rounds[1] as Round)?.tier ?? 0] ?? 0) + 85);
  assert.equal(r.correct, 3, 'an answer reached through a suggestion is an accepted answer');
  assert.equal(r.share?.slice(0, '🫧'.length), '🫧');
  assert.equal(graphemes(tierLine(s))[2], '🦪', 'the share shows the tier scored');
  assert.deepEqual(r.mastery?.[0], { skill: 'shabdakosha', itemId: 'vocab:gaja', correct: false });
  assert.deepEqual(r.mastery?.[1], { skill: 'shabdakosha', itemId: 'vocab:phala', correct: true });
  assert.equal(r.mastery?.[2]?.correct, false);
  assert.deepEqual(r.review?.[0], { sa: 'गजः', en: 'elephant', note: 'Animals · foam +10 · spelling corrected', correct: true });
  assert.equal(r.review?.[1]?.note?.includes('spelling corrected'), false);
  assert.equal(r.review?.[2]?.note, `${promptOf('cat:school').title} · pearl +85 · spelling corrected`);
  assert.equal(r.review?.[3]?.correct, false);
  // a homograph records every reading (up to three): रामाभ्याम् is tṛtīyā, caturthī and pañcamī dual
  let h = begin(diveWith(['shabda:rama-m'], 3));
  h = submit(h, 'रामाभ्याम्');
  assert.deepEqual(
    toResult(h).mastery,
    ['3.2', '4.2', '5.2'].map((cell) => ({ skill: 'vibhakti', itemId: `shabda:rama-m:${cell}`, correct: true })),
  );
});

test('result: every plain-text line is free of Devanagari — the Sanskrit is in `sa`, the shell prints `en`, `note` and the summary outside <SaText>', () => {
  const bad: string[] = [];
  let rows = 0;
  for (const { level, seed } of MATRIX.filter((m) => m.level >= 2)) {
    const r = toResult(seed % 2 === 0 ? foamBot(init(seed, level, 'daily')) : play(init(seed, level, 'daily'), () => null));
    for (const row of r.review ?? []) {
      rows++;
      assert.ok(DEVA.test(row.sa), 'the Sanskrit is in `sa`');
      if (DEVA.test(`${row.en ?? ''}${row.note ?? ''}`)) bad.push(`${row.sa} — ${row.en} — ${row.note}`);
    }
    assert.ok(!DEVA.test(`${r.summary ?? ''}${r.best?.label ?? ''}${r.share ?? ''}`));
  }
  assert.ok(rows >= 700);
  assert.deepEqual(bad.slice(0, 5), []);
  // a form answer is described in Roman letters: the pack's label, transliterated
  const rama = submit(begin(diveWith(['shabda:rama-m'], 3)), 'रामेण');
  assert.equal(toResult(rama).review?.[0]?.en, 'tṛtīyā ekavacanam of rāma (m.) “Rāma”');
});

test('the dive log: seven rows with the answer, its tier, the jewels and up to two samples of every tier', () => {
  for (const { level, seed } of MATRIX.filter((_, i) => i % 5 === 2)) {
    const rng = createRng(seed).fork('log');
    let s = init(seed, level, 'daily');
    while (!isOver(s)) s = randomStep(s, rng);
    const rows = logRows(s);
    assert.equal(rows.length, ROUNDS);
    rows.forEach((row, i) => {
      const round = s.rounds[i] as Round;
      assert.equal(row.round, round);
      assert.equal(row.prompt, promptOf(round.promptId));
      assert.equal(row.answer, answerOf(round));
      assert.equal(row.tier, round.tier === null ? null : TIERS[round.tier]);
      assert.equal(row.jewels.length, row.prompt.tierCounts[5]);
      assert.ok(row.jewels.length >= 1 && row.jewels.every((a) => a.tier === 5));
      assert.deepEqual(
        row.samples.map((x) => x.tier),
        [...TIERS],
      );
      for (const sample of row.samples) {
        assert.ok(sample.answers.length >= 1 && sample.answers.length <= 2);
        assert.ok(sample.answers.every((a) => a.tier === sample.tier.id));
        assert.equal(sample.answers[0], row.prompt.answers.find((a) => a.tier === sample.tier.id), 'most familiar first');
      }
    });
  }
  assert.deepEqual(logRows(init(1, 2, 'practice')), []);
});

test('probe gives a bot what it needs: an unused jewel, the most familiar unused answer, and a known word that is no answer here', () => {
  assert.equal(probe(init(1, 2, 'practice')), null);
  let typos = 0;
  for (const { level, seed } of MATRIX.filter((_, i) => i % 5 === 1)) {
    let s = init(seed, level, 'daily');
    while (!isOver(s)) {
      if (s.phase !== 'answer') {
        s = s.phase === 'preview' ? begin(s) : next(s);
        continue;
      }
      const pr = probe(s);
      const { prompt } = here(s);
      assert.ok(pr);
      const free = unused(s, prompt);
      assert.equal(pr.foam, free[0]?.sa);
      assert.deepEqual(pr.unused, free.slice(0, 5).map((a) => a.sa));
      const jewel = free.find((a) => a.sa === pr.jewel);
      assert.ok(jewel);
      assert.ok(jewel.tier === 5 || free.every((a) => a.tier < 5));
      assert.ok(pr.elsewhere !== null && lexicon().has(pr.elsewhere));
      if (pr.typo !== null) {
        const asked = submit(s, pr.typo.typed);
        assert.deepEqual(asked.last, { kind: 'suggest', key: spellingKey(pr.typo.answer), typed: pr.typo.typed }, `${prompt.id}: ${pr.typo.typed}`);
        assert.equal(acceptSuggestion(asked).last.kind, 'accepted');
        typos++;
      }
      const refusedAs = submit(s, pr.elsewhere).last;
      assert.ok(refusedAs.kind === 'refused' && refusedAs.reason === 'elsewhere', `${prompt.id}: ${pr.elsewhere}`);
      s = submit(s, pr.jewel);
    }
  }
  assert.ok(typos > 100, `only ${typos} typos offered`);
});

// ── Daily persistence ───────────────────────────────────────────────────────────────────────

const DATE = '2026-12-15';
type Move = { kind: 'begin' | 'pass' | 'hint' | 'next' | 'confirm' } | { kind: 'submit' | 'timeUp'; text: string };

/** What Game.tsx does on every transition: apply, log, save. */
class Recorder {
  state: State;
  log: LoggedEvent[] = [];
  readonly snapshots: { state: State; log: LoggedEvent[] }[] = [];
  constructor(
    readonly seed: number,
    readonly level: Level,
  ) {
    this.state = init(seed, level, 'daily');
    this.snapshots.push({ state: this.state, log: [] });
  }
  apply(m: Move): State {
    const before = this.state;
    const text = m.kind === 'submit' || m.kind === 'timeUp' ? m.text : '';
    const after =
      m.kind === 'begin' ? begin(before) : m.kind === 'pass' ? pass(before) : m.kind === 'hint' ? hint(before) : m.kind === 'next' ? next(before) : m.kind === 'confirm' ? acceptSuggestion(before) : m.kind === 'submit' ? submit(before, text) : timeUp(before, text);
    const entry = logEntry(before, after, text);
    if (entry) this.log = [...this.log, entry];
    this.state = after;
    this.snapshots.push({ state: after, log: this.log });
    return after;
  }
  save(leftMs = 1234, recorded = false): unknown {
    // through JSON, as ctx.store does
    return JSON.parse(JSON.stringify(saveDaily(DATE, this.seed, this.level, this.log, leftMs, recorded)));
  }
}

/** What survives a reload: everything except the transient last event and a question that was not answered yet. */
const durable = (s: State): unknown => ({ ...s, last: null, rounds: s.rounds.map((r) => ({ ...r, suggest: null })) });
/** True when the state holds nothing transient: then a reload restores it exactly. */
const settled = (s: State): boolean => s.last.kind !== 'refused' && s.last.kind !== 'suggest' && s.rounds.every((r) => r.suggest === null);

/** A scripted dive that meets every kind of event: refusals, hints, pass, suggestions taken, ignored and taken at the bell, the bell with accepted, refused and empty text. */
function scripted(seed: number, level: Level): Recorder {
  const rec = new Recorder(seed, level);
  const rng = createRng(seed).fork('script');
  const kinds = rng.shuffle(['foam', 'refuse-then-jewel', 'pass', 'bell-accepted', 'bell-garbage', 'bell-suggest', 'suggest-taken']);
  for (const kind of kinds) {
    rec.apply({ kind: 'begin' });
    const s = rec.state;
    const { prompt } = here(s);
    const foam = foamOf(s, prompt) ?? '';
    const jewel = jewelOf(s, prompt) ?? '';
    const slip = misspell(s, prompt, true);
    if (rng.chance(0.6)) {
      rec.apply({ kind: 'hint' });
      if (rng.chance(0.5)) rec.apply({ kind: 'hint' });
      if (rng.chance(0.3)) rec.apply({ kind: 'hint' });
    }
    if (kind === 'foam') rec.apply({ kind: 'submit', text: ` ${foam} ` });
    else if (kind === 'refuse-then-jewel') {
      rec.apply({ kind: 'submit', text: GARBAGE });
      rec.apply({ kind: 'submit', text: '' });
      rec.apply({ kind: 'confirm' });
      rec.apply({ kind: 'submit', text: 'करः' });
      if (s.used[0] !== undefined) rec.apply({ kind: 'submit', text: s.used[0] });
      // a suggestion that is ignored: the player types the jewel instead
      if (slip !== null) rec.apply({ kind: 'submit', text: slip.typed });
      rec.apply({ kind: 'submit', text: jewel });
    } else if (kind === 'pass') {
      if (slip !== null) rec.apply({ kind: 'submit', text: slip.typed });
      rec.apply({ kind: 'pass' });
    } else if (kind === 'bell-accepted') rec.apply({ kind: 'timeUp', text: unused(s, prompt)[1]?.sa ?? foam });
    else if (kind === 'bell-garbage') {
      rec.apply({ kind: 'submit', text: 'gaja' });
      rec.apply({ kind: 'timeUp', text: rng.pick([GARBAGE, '']) });
    } else if (kind === 'bell-suggest') rec.apply({ kind: 'timeUp', text: slip?.typed ?? foam });
    else if (slip !== null) {
      rec.apply({ kind: 'submit', text: slip.typed });
      rec.apply({ kind: 'confirm' });
    } else rec.apply({ kind: 'submit', text: foam });
    assert.equal(rec.state.phase, 'reveal', `${kind} did not end the round`);
    rec.apply({ kind: 'next' });
  }
  assert.equal(rec.state.phase, 'log');
  return rec;
}

test('logEntry: one entry per event worth replaying; refusals, pending suggestions, empty submissions and no-ops are not logged', () => {
  const rec = new Recorder(5, 1);
  const s0 = rec.state;
  assert.equal(logEntry(s0, s0, 'x'), null);
  assert.deepEqual(logEntry(s0, rec.apply({ kind: 'begin' }), ''), ['b']);
  const s1 = rec.state;
  const { prompt } = here(s1);
  assert.equal(logEntry(s1, submit(s1, GARBAGE), GARBAGE), null, 'a refusal');
  assert.equal(logEntry(s1, submit(s1, ''), ''), null, 'an empty submission');
  assert.equal(logEntry(s1, begin(s1), ''), null, 'a no-op');
  assert.deepEqual(logEntry(s1, hint(s1), ''), ['h']);
  assert.deepEqual(logEntry(hint(s1), hint(hint(s1)), ''), ['h']);
  assert.deepEqual(logEntry(s1, pass(s1), ''), ['p']);
  const foam = foamOf(s1, prompt) ?? '';
  assert.deepEqual(logEntry(s1, submit(s1, foam), foam), ['a', foam]);
  assert.deepEqual(logEntry(s1, timeUp(s1, foam), foam), ['t', foam], 'accepted at the bell is replayed as a time-up');
  assert.deepEqual(logEntry(s1, timeUp(s1, GARBAGE), GARBAGE), ['t', GARBAGE]);
  assert.deepEqual(logEntry(s1, timeUp(s1, ''), ''), ['t', '']);
  assert.deepEqual(logEntry(pass(s1), next(pass(s1)), ''), ['n']);
  // a suggestion: nothing while it waits, one ['c', what was typed] when it is taken, a time-up when the bell takes it
  const slip = misspell(s1, prompt);
  assert.ok(slip);
  const asked = submit(s1, slip.typed);
  assert.equal(logEntry(s1, asked, slip.typed), null, 'a pending suggestion');
  assert.deepEqual(logEntry(asked, acceptSuggestion(asked), 'whatever is in the box now'), ['c', slip.typed]);
  assert.deepEqual(logEntry(s1, timeUp(s1, slip.typed), slip.typed), ['t', slip.typed]);
  // applyLogged is the inverse
  assert.deepEqual(applyLogged(s0, ['b']), s1);
  assert.deepEqual(applyLogged(s1, ['a', foam]), submit(s1, foam));
  assert.deepEqual(applyLogged(s1, ['c', slip.typed]), acceptSuggestion(asked));
  assert.deepEqual(applyLogged(s1, ['t', foam]), timeUp(s1, foam));
  assert.deepEqual(applyLogged(s1, ['p']), pass(s1));
  assert.deepEqual(applyLogged(s1, ['h']), hint(s1));
  assert.deepEqual(applyLogged(pass(s1), ['n']), next(pass(s1)));
});

test('saveDaily → restoreDaily round-trips after every step of scripted dives (refusals, hints, pass, the bell, suggestions taken and ignored) on every level', () => {
  let steps = 0;
  let exact = 0;
  let withSuggestion = 0;
  const outcomes = new Set<string>();
  const events = new Set<string>();
  for (const level of LEVELS) {
    for (const seed of [3, 17, 2026]) {
      const rec = scripted(seed, level);
      for (const e of rec.log) events.add(e[0]);
      if (rec.state.rounds.some((r) => r.corrected)) withSuggestion++;
      for (const r of rec.state.rounds) outcomes.add(r.outcome);
      for (const snap of rec.snapshots) {
        steps++;
        const where = `seed ${seed} L${level} after ${snap.log.length} events (${snap.state.last.kind})`;
        const saved = JSON.parse(JSON.stringify(saveDaily(DATE, seed, level, snap.log, 9876.4, false))) as unknown;
        const back = restoreDaily(saved, DATE, seed, level);
        assert.ok(back, `${where}: the save does not restore`);
        assert.deepEqual(durable(back.state), durable(snap.state), where);
        assert.deepEqual(back.log, snap.log, where);
        assert.equal(back.leftMs, 9876, where);
        assert.equal(back.recorded, false);
        assert.equal(points(back.state), points(snap.state), where);
        assert.deepEqual(toResult(back.state), toResult(snap.state), `${where}: the result differs after a reload`);
        assert.deepEqual(hintView(back.state), hintView(snap.state), where);
        assertInvariants(back.state, where);
        // with nothing transient on the table the restore is exact
        if (settled(snap.state)) {
          exact++;
          assert.deepEqual(back.state, snap.state, where);
        } else assert.equal(suggestion(back.state), null, `${where}: an unanswered question does not survive a reload`);
        // saving what was restored gives the same record
        assert.deepEqual(saveDaily(DATE, seed, level, back.log, back.leftMs, back.recorded), saved, where);
      }
      // the finished dive: `recorded` survives only with the complete log
      const done = restoreDaily(rec.save(0, true), DATE, seed, level);
      assert.ok(done && done.recorded && done.state.phase === 'log');
      assert.deepEqual(done.state, rec.state);
    }
  }
  assert.ok(steps > 400 && exact > 300, `${steps} steps, ${exact} exact`);
  assert.deepEqual([...events].sort(), ['a', 'b', 'c', 'h', 'n', 'p', 't']);
  assert.deepEqual([...outcomes].sort(), ['accepted', 'passed', 'timeout']);
  assert.ok(withSuggestion >= 12, `only ${withSuggestion} of 15 scripted dives held an answer reached through a suggestion`);
});

test('restoreDaily: a prefix of the log restores the dive as it was at that step; "recorded" needs the whole log', () => {
  const rec = scripted(17, 3);
  const full = rec.log;
  for (let n = 0; n <= full.length; n++) {
    const back = restoreDaily(JSON.parse(JSON.stringify(saveDaily(DATE, 17, 3, full.slice(0, n), 500, true))), DATE, 17, 3);
    assert.ok(back, `prefix of ${n}`);
    const snap = rec.snapshots.filter((x) => x.log.length === n && settled(x.state)).pop();
    assert.ok(snap);
    assert.deepEqual(back.state, snap.state, `prefix of ${n}`);
    assert.equal(back.recorded, n === full.length, 'a dive that is not over cannot be "recorded"');
  }
});

test('restoreDaily rejects another day, seed or level, and anything that is not a save', () => {
  const rec = scripted(2026, 2);
  const good = rec.save(4000, true) as Record<string, unknown>;
  assert.ok(restoreDaily(good, DATE, 2026, 2), 'the accepted case');
  assert.equal(restoreDaily(good, '2026-12-16', 2026, 2), null, 'another day');
  assert.equal(restoreDaily(good, DATE, 2027, 2), null, 'another seed');
  assert.equal(restoreDaily(good, DATE, 2026, 3), null, 'another level');
  assert.equal(restoreDaily(good, DATE, 2026, 1), null, 'another level');
  for (const raw of [null, undefined, 0, 1, '', 'daily', true, [], [good], {}, () => good]) assert.equal(restoreDaily(raw, DATE, 2026, 2), null, `garbage: ${String(raw)}`);
  const broken: [string, Record<string, unknown>][] = [
    ['version 2', { ...good, v: 2 }],
    ['no version', { ...good, v: undefined }],
    ['seed as text', { ...good, seed: '2026' }],
    ['no log', { ...good, log: undefined }],
    ['log as text', { ...good, log: 'bapn' }],
    ['log as object', { ...good, log: { 0: ['b'] } }],
    ['a log of 401 events', { ...good, log: Array.from({ length: 401 }, () => ['b']) }],
    ['leftMs missing', { ...good, leftMs: undefined }],
    ['leftMs as text', { ...good, leftMs: '4000' }],
    ['leftMs NaN', { ...good, leftMs: Number.NaN }],
    ['leftMs infinite', { ...good, leftMs: Number.POSITIVE_INFINITY }],
  ];
  for (const [why, raw] of broken) assert.equal(restoreDaily(raw, DATE, 2026, 2), null, why);
  // the clock is clamped to the level's round, never trusted
  assert.equal(restoreDaily({ ...good, leftMs: -5 }, DATE, 2026, 2)?.leftMs, 0);
  assert.equal(restoreDaily({ ...good, leftMs: 9e9 }, DATE, 2026, 2)?.leftMs, roundMs(2, 'daily'));
  assert.equal(restoreDaily({ ...good, recorded: 'yes' }, DATE, 2026, 2)?.recorded, false);
  // an empty log is a fresh dive
  assert.deepEqual(restoreDaily({ ...good, log: [] }, DATE, 2026, 2)?.state, init(2026, 2, 'daily'));
  // typed text in a record is bounded: 200 characters replay, 201 are not a save of ours
  const long = (n: number): unknown => ({ ...good, log: [['b'], ['t', 'ग'.repeat(n)]] });
  assert.equal(restoreDaily(long(200), DATE, 2026, 2)?.state.phase, 'reveal');
  assert.equal(restoreDaily(long(201), DATE, 2026, 2), null);
});

test('restoreDaily rejects a tampered log: malformed entries, a missing or doubled event, an answer or a suggestion the rules do not grant, events after the end', () => {
  const seed = 17;
  const level: Level = 3;
  const rec = scripted(seed, level);
  const full = rec.log;
  const restore = (log: unknown): ReturnType<typeof restoreDaily> => restoreDaily({ v: 1, dateKey: DATE, seed, level, log, leftMs: 100, recorded: false }, DATE, seed, level);
  assert.ok(restore(full), 'the accepted case');
  // malformed entries anywhere
  const firstAnswer = full.findIndex((e) => e[0] === 'a');
  assert.ok(firstAnswer > 0);
  for (const bad of [null, 'b', 7, {}, [], [''], ['x'], ['ba'], ['B'], [1], ['a'], ['a', 5], ['a', null], ['c'], ['c', 7], ['t'], ['t', 0]]) {
    assert.equal(restore([bad, ...full]), null, `entry ${JSON.stringify(bad)} first`);
    assert.equal(restore([...full.slice(0, firstAnswer), bad, ...full.slice(firstAnswer)]), null, `entry ${JSON.stringify(bad)} inside`);
  }
  // an event that does nothing where it stands: a missing or repeated step
  let removed = 0;
  full.forEach((e, i) => {
    if (i === full.length - 1 || e[0] === 'h') return; // the last one gone is an earlier save; a hint less is still a dive
    removed++;
    assert.equal(restore([...full.slice(0, i), ...full.slice(i + 1)]), null, `event ${i} (${e[0]}) removed`);
  });
  assert.ok(removed > 15);
  full.forEach((e, i) => {
    if (e[0] === 'h') return;
    assert.equal(restore([...full.slice(0, i), e, ...full.slice(i)]), null, `event ${i} (${e[0]}) doubled`);
  });
  // an "accepted" answer that the rules refuse: garbage, nothing, Roman letters, a slip, a word used earlier
  const answers = full.map((e, i) => (e[0] === 'a' ? i : -1)).filter((i) => i >= 0);
  const taken = full.map((e, i) => (e[0] === 'c' ? i : -1)).filter((i) => i >= 0);
  assert.ok(answers.length >= 2 && taken.length >= 1, `${answers.length} answers, ${taken.length} suggestions taken`);
  const firstText = (full[answers[0] ?? 0] as ['a', string])[1];
  const slipText = (full[taken[0] ?? 0] as ['c', string])[1];
  for (const i of [...answers, ...taken]) {
    for (const text of [GARBAGE, '', 'gaja']) assert.equal(restore(full.map((e, j) => (j === i ? [e[0], text] : e))), null, `event ${i} with ${JSON.stringify(text)}`);
  }
  assert.equal(restore(full.map((e, j) => (j === answers[1] ? ['a', firstText] : e))), null, 'the first answer used again for a later prompt');
  // a slip logged as a plain answer would be full credit for a misspelling: it is not accepted
  assert.equal(restore(full.map((e, j) => (j === taken[0] ? ['a', slipText] : e))), null, 'a suggestion logged as an exact answer');
  // events after the dive is over
  for (const extra of [['b'], ['n'], ['p'], ['h'], ['a', firstText], ['c', slipText], ['t', '']]) assert.equal(restore([...full, extra]), null, `extra ${JSON.stringify(extra)}`);
  // a log from another level does not replay here
  const other = scripted(seed, 1).log;
  assert.equal(restoreDaily({ v: 1, dateKey: DATE, seed, level, log: other, leftMs: 100, recorded: false }, DATE, seed, level), null);
});

test('saveDaily: a plain, versioned record that does not alias the live log; the level is stored as the game clamps it', () => {
  const log: LoggedEvent[] = [['b'], ['a', 'गजः'], ['n'], ['b'], ['c', 'गाजः']];
  const saved = saveDaily(DATE, -1, 2, log, 1234.6, false);
  assert.deepEqual(saved, { v: 1, dateKey: DATE, seed: 4294967295, level: 2, log: [['b'], ['a', 'गजः'], ['n'], ['b'], ['c', 'गाजः']], leftMs: 1235, recorded: false });
  assert.notEqual(saved.log, log);
  assert.notEqual(saved.log[1], log[1]);
  assert.equal(saveDaily(DATE, 1, 2, [], -50, true).leftMs, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(saved)), saved);
  // found in the first round and fixed: a level-0 save used to be stored as 0 and never restored
  assert.equal(begin(init(8, 0, 'daily')).level, 1);
  const zero = JSON.parse(JSON.stringify(saveDaily(DATE, 8, 0, [['b']], 100, false))) as unknown;
  assert.equal(saveDaily(DATE, 8, 0, [], 0, false).level, 1);
  assert.equal(restoreDaily(zero, DATE, 8, 0)?.state.phase, 'answer');
});
