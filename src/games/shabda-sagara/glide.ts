/**
 * Glide (swipe) typing for the on-screen aksara keyboard: the decoder. Pure and deterministic:
 * no DOM, no React, no clock, no randomness. `GlideKeyboard.tsx` measures the keys, records the
 * pointer path and calls in here.
 *
 * The method is shape writing in the spirit of SHARK2 (Kristensson & Zhai, UIST 2004):
 *
 *  1. Every dictionary word has a *key path*: the keys a finger must visit to type it on this
 *     keyboard ({@link keySequence}; an inherent "a" needs no key, a vowel sign is its vowel key,
 *     a conjunct or a final consonant needs the virama key), with consecutive identical keys
 *     collapsed, because a finger cannot visit the key it is already on. A word is a candidate
 *     only if typing its sequence through the keyboard's own `applyKey` reproduces it.
 *  2. A gesture is first classified ({@link classifyGesture}): a press that never leaves its key,
 *     travels less than {@link GLIDE}.tapTravel key widths, or is a short flick is a *tap* and is
 *     left to the browser's click. Anything else is a swipe.
 *  3. A swipe *continues* the entry ({@link GlideDecodeOptions}.context, '' for a new word): its
 *     candidates are key runs that, typed after the entry, give a dictionary word or the
 *     beginning of one. The words live in a prefix tree over their key sequences; the entry is
 *     looked up in it (under the game's spelling convention, with the two places where the
 *     keyboard edits inside an aksara handled: a vowel after consonant + virama, a stop after a
 *     final anusvara) and the search walks down from there.
 *  4. Pruning, while walking: the first key must be next to where the path starts; a branch is
 *     left as soon as its ideal path is longer than the drawn one allows, or reaches a key the
 *     finger never came near ({@link GLIDE}.corridor); a node is scored only if its last key is
 *     next to where the path ends and its path is long enough.
 *  5. Scoring: the drawn path and the candidate's ideal path (the polyline through its key centres)
 *     are resampled to {@link GLIDE}.samples equidistant points. The *location* channel is the
 *     mean distance between matching points in key widths (ends count more); the *shape* channel
 *     is the same after moving both to their centroid and scaling them to unit size, so it does
 *     not care where on the keyboard, or how large, the word was drawn. The *prior* is the word's
 *     familiarity (lower weight = better known; for a beginning, the best-known word it begins).
 *     cost = (loc/sigmaLoc)^2 + (shape/sigmaShape)^2 + priorWeight * weight/100, plus
 *     {@link GLIDE}.fragmentCost when the candidate only begins a word (more for a long one), so a
 *     whole word wins whenever the path fits it about as well; the score reported is -cost.
 *  6. Decision: `insert` when the best candidate fits well, `choose` when it fits only loosely
 *     (offer the candidates, change nothing), `none` when nothing fits.
 *
 * The dictionary is injected ({@link createGlideIndex}); the index is built incrementally with
 * {@link GlideIndex.step} so the caller can slice the work to its frame budget, and it can be
 * used while it is still being built. The key geometry is injected too ({@link KeyLayout}), so
 * one index serves any layout (with or without the rare vowel keys, any screen width).
 *
 * Suggestions come from the whole dictionary. Nothing here knows the current prompt or its
 * answers, and nothing may: a strip that offered only fitting words would give the answers away.
 */
import { aksharaParts, normalizeDeva, spellingKey, splitAksharas } from '@sanskrit';
import { ANUSVARA, AVAGRAHA, BACKSPACE, CONSONANT_ROWS, ENTER, MARK_KEYS, RARE_VOWEL_KEYS, VIRAMA, VOWEL_KEYS, applyKey } from '@ui';

// ── Keys ─────────────────────────────────────────────────────────────────────────────────────

/** Every key that types a sign, in a fixed order; a key's index is its id inside the index. */
export const GLIDE_KEYS: readonly string[] = [...VOWEL_KEYS, ...RARE_VOWEL_KEYS, ...CONSONANT_ROWS.flat(), ...MARK_KEYS];
const KEY_ID: ReadonlyMap<string, number> = new Map(GLIDE_KEYS.map((k, i) => [k, i]));
const KEY_COUNT = GLIDE_KEYS.length;
/** The key of the inherent vowel: after a consonant it types nothing. */
const INHERENT = VOWEL_KEYS[0];

/**
 * The key presses that type `word` on the aksara keyboard, or null when the word cannot be
 * split into aksaras. Built from the platform's own analysis: onset consonants joined by the
 * virama key, the vowel key unless it is the inherent vowel after a consonant, anusvara /
 * visarga, final consonants each followed by the virama key, then an avagraha.
 * The result is not checked here; {@link glideKeys} types it back through `applyKey`.
 */
export function keySequence(word: string): string[] | null {
  const text = normalizeDeva(word);
  if (text === '' || /\s/.test(text)) return null;
  const keys: string[] = [];
  try {
    for (const akshara of splitAksharas(text, { keepSeparators: true })) {
      const parts = aksharaParts(akshara);
      parts.consonants.forEach((c, i) => {
        if (i > 0) keys.push(VIRAMA);
        keys.push(c);
      });
      if (parts.vowel !== '' && (parts.consonants.length === 0 || parts.vowel !== INHERENT)) keys.push(parts.vowel);
      for (const m of parts.modifiers) if (m !== AVAGRAHA) keys.push(m);
      for (const f of parts.finals) keys.push(f, VIRAMA);
      for (const m of parts.modifiers) if (m === AVAGRAHA) keys.push(m);
    }
  } catch {
    return null;
  }
  return keys;
}

/** Drops a key that repeats the one before it: the finger is already there. */
export function collapseKeys(keys: readonly string[]): string[] {
  const out: string[] = [];
  for (const k of keys) if (out[out.length - 1] !== k) out.push(k);
  return out;
}

/** Why a dictionary word is not a glide candidate. */
export type GlideExclusion =
  /** more than one word */
  | 'space'
  /** not well-formed aksaras */
  | 'malformed'
  /** contains a sign the keyboard has no key for (candrabindu, the sacred syllable, a digit …) */
  | 'no-key'
  /** typing the key sequence does not give the word back (a vowel in hiatus after a consonant) */
  | 'round-trip'
  /** the collapsed path is a single key: that is a tap, not a swipe */
  | 'one-key';

export const GLIDE_EXCLUSIONS: readonly GlideExclusion[] = ['space', 'malformed', 'no-key', 'round-trip', 'one-key'];

/** The full key sequence of a word, its collapsed path and what typing the sequence gives; or why it cannot be swiped. */
function analyse(word: string): { keys: string[]; path: string[]; typed: string } | { excluded: GlideExclusion } {
  if (/\s/.test(word.trim())) return { excluded: 'space' };
  const keys = keySequence(word);
  if (keys === null || keys.length === 0) return { excluded: 'malformed' };
  for (const k of keys) if (!KEY_ID.has(k)) return { excluded: 'no-key' };
  let typed = '';
  for (const k of keys) typed = applyKey(typed, k);
  if (typed !== normalizeDeva(word)) return { excluded: 'round-trip' };
  const path = collapseKeys(keys);
  if (path.length < 2) return { excluded: 'one-key' };
  return { keys, path, typed };
}

/**
 * The collapsed key path of a word that can be swiped, or the reason it cannot.
 * A word passes only if its full key sequence, typed through `applyKey`, reproduces it.
 */
export function glideKeys(word: string): { keys: string[] } | { excluded: GlideExclusion } {
  const res = analyse(word);
  return 'excluded' in res ? res : { keys: res.path };
}

// ── Geometry ─────────────────────────────────────────────────────────────────────────────────

/** One sample of the pointer: position in the keyboard's own pixels, time in ms. */
export interface GlidePoint {
  x: number;
  y: number;
  t: number;
}

/** A key as measured on screen: centre and size, in the same pixels as the path. */
export interface KeyRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Key label → geometry. Letter and mark keys are listed under their label ({@link GLIDE_KEYS});
 * backspace and enter may be listed under `BACKSPACE` / `ENTER` so a press that starts there is
 * never read as a swipe. Keys that are not on screen are simply absent.
 */
export type KeyLayout = Readonly<Record<string, KeyRect>>;

/**
 * Thresholds and weights. Lengths are in *key units* (the median width of a letter key), so the
 * same numbers hold at any screen width. The values were chosen from the measurements in
 * `glide.test.ts` (see the report for the tables behind each of them).
 */
export const GLIDE = {
  /** Points each path is resampled to. */
  samples: 32,
  /** A press that travels less than this from where it began is a tap. */
  tapTravel: 0.4,
  /** A press shorter than this many ms … */
  quickMs: 60,
  /** … that travels less than this is a tap as well (a nervous tap, a mouse click that slips). */
  quickTravel: 0.8,
  /** A key is a possible first / last key when the path starts / ends within this of its edge. */
  endSlop: 0.75,
  /** A word is scored when its ideal length L satisfies lenLo*D - lenPad <= L <= lenHi*D + lenPad, D = drawn length. */
  lenLo: 0.5,
  lenHi: 1.6,
  lenPad: 1.5,
  /** Extra weight of the first and the last sample in the location channel (1 = like the others). */
  endWeight: 6,
  /** Scale of the location channel (key units). */
  sigmaLoc: 0.3,
  /** Scale of the shape channel (fractions of the path's larger side). */
  sigmaShape: 0.1,
  /** Cost of 100 points of word weight. */
  priorWeight: 0.6,
  /** Word weights are clamped to this range before use. */
  weightMin: 0,
  weightMax: 250,
  /** Best candidate's location distance above which nothing is inserted and the candidates are only offered. */
  chooseLoc: 0.7,
  /**
   * The same for a best candidate that only begins a word: stricter, because a random path is often the
   * beginning of some word (1,000 scribbles: 15 % inserted at 0.7, 10 % at 0.6; right beginnings swiped at
   * moderate noise are still inserted 99.8 % of the time, at high noise 89 %).
   */
  chooseLocFragment: 0.6,
  /** … and above which the gesture matches nothing at all. */
  rejectLoc: 1.15,
  /** The result is flagged ambiguous when the runner-up's cost is within this of the best. */
  ambiguousMargin: 1,
  /** Cost of a candidate that only begins a word (a swipe that will be continued), of at most `fragmentShort` aksaras … */
  fragmentCost: 1,
  /** … and of a longer one: a long swipe is more likely a whole word. A whole word costs nothing extra. */
  fragmentCostLong: 3,
  /** Aksaras up to which a beginning counts as short. */
  fragmentShort: 3,
  /**
   * A key whose centre is farther than this from every point of the drawn path is never on a candidate's path
   * (the search leaves that branch of the tree). Key units; the simulated swipes at high noise come within 1.71.
   */
  corridor: 2,
  /**
   * After an entry, a whole new word must fit the path by this much more (cost) than the best continuation
   * before it is taken for a new word rather than the next piece ({@link readSwipe}).
   */
  replaceMargin: 4,
  /** A slide shorter than this (key units) over at most two neighbouring keys is a tap on the key at release ({@link slideKey}) … */
  slideLength: 2.5,
  /** … where neighbours are keys whose centres are at most this far apart (one row: ~1.1, the row below: ~1.7, diagonal: ~2.0) … */
  slideNeighbour: 2.1,
  /** … unless the swipe reads as a whole word this close to the path (धन, सह, सम + यः): then it is that word. */
  slideWordLoc: 0.5,
} as const;

export type GlideTuning = { -readonly [K in keyof typeof GLIDE]: number };

/** Length of (dx, dy). `Math.hypot` guards against overflow and is several times slower; key distances never overflow. */
const len = (dx: number, dy: number): number => Math.sqrt(dx * dx + dy * dy);

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[sorted.length >> 1] as number;
}

/** The key unit of a layout: the median width of its letter keys (0 for an empty layout). */
export function keyUnit(layout: KeyLayout): number {
  const widths: number[] = [];
  for (const k of GLIDE_KEYS) {
    const r = layout[k];
    if (r !== undefined) widths.push(r.w);
  }
  return median(widths);
}

const inside = (r: KeyRect, x: number, y: number): boolean => Math.abs(x - r.x) <= r.w / 2 && Math.abs(y - r.y) <= r.h / 2;

/** The key (any key, enter and backspace included) under a point, or null in a gap. */
export function keyAt(layout: KeyLayout, x: number, y: number): string | null {
  for (const k of Object.keys(layout)) if (inside(layout[k] as KeyRect, x, y)) return k;
  return null;
}

/** What a pointer path is. */
export interface Gesture {
  kind: 'tap' | 'swipe';
  /** Farthest distance from the first point, in key units. */
  travel: number;
  durationMs: number;
  /** The key under the first point (null in a gap between keys). */
  startKey: string | null;
  /** True once the path has been outside the key it started on. */
  leftStartKey: boolean;
}

/**
 * Tap or swipe? A swipe must (1) start on a letter or mark key or in a gap, never on enter or
 * backspace, (2) leave the key it started on, (3) travel at least `tapTravel` key units, and
 * (4) not be a flick shorter than `quickMs` that stays within `quickTravel`.
 * Everything else is a tap and belongs to the browser: the key's own click types it.
 */
export function classifyGesture(path: readonly GlidePoint[], layout: KeyLayout, tuning: Partial<GlideTuning> = {}): Gesture {
  const tapTravel = tuning.tapTravel ?? GLIDE.tapTravel;
  const quickMs = tuning.quickMs ?? GLIDE.quickMs;
  const quickTravel = tuning.quickTravel ?? GLIDE.quickTravel;
  const first = path[0];
  const last = path[path.length - 1];
  const unit = keyUnit(layout);
  if (first === undefined || last === undefined || unit <= 0) return { kind: 'tap', travel: 0, durationMs: 0, startKey: null, leftStartKey: false };
  const startKey = keyAt(layout, first.x, first.y);
  const startRect = startKey === null ? undefined : layout[startKey];
  let far = 0;
  let left = startRect === undefined;
  for (const p of path) {
    const d = len(p.x - first.x, p.y - first.y);
    if (d > far) far = d;
    if (!left && startRect !== undefined && !inside(startRect, p.x, p.y)) left = true;
  }
  const travel = far / unit;
  const durationMs = last.t - first.t;
  const control = startKey === BACKSPACE || startKey === ENTER;
  const swipe = !control && left && travel >= tapTravel && !(durationMs < quickMs && travel < quickTravel);
  return { kind: swipe ? 'swipe' : 'tap', travel, durationMs, startKey, leftStartKey: left };
}

/**
 * Resamples the polyline (px, py)[0..m) of length `total` to n points at equal steps along it.
 * `out` receives x0, y0, x1, y1, … A degenerate path gives n copies of its first point.
 */
function resample(px: ArrayLike<number>, py: ArrayLike<number>, m: number, total: number, n: number, out: Float64Array): void {
  const x0 = px[0] as number;
  const y0 = py[0] as number;
  if (m < 2 || total <= 0) {
    for (let i = 0; i < n; i++) {
      out[2 * i] = x0;
      out[2 * i + 1] = y0;
    }
    return;
  }
  const step = total / (n - 1);
  let seg = 0;
  let before = 0;
  let ax = x0;
  let ay = y0;
  let bx = px[1] as number;
  let by = py[1] as number;
  let segLen = len(bx - ax, by - ay);
  for (let i = 0; i < n; i++) {
    const target = i === n - 1 ? total : i * step;
    while (seg < m - 2 && before + segLen < target) {
      before += segLen;
      seg++;
      ax = bx;
      ay = by;
      bx = px[seg + 1] as number;
      by = py[seg + 1] as number;
      segLen = len(bx - ax, by - ay);
    }
    const f = segLen > 0 ? Math.min(1, Math.max(0, (target - before) / segLen)) : 0;
    out[2 * i] = ax + f * (bx - ax);
    out[2 * i + 1] = ay + f * (by - ay);
  }
}

/** Moves n points to their centroid and scales them so the larger side of their box is 1. */
function normaliseShape(src: Float64Array, n: number, out: Float64Array): void {
  let sx = 0;
  let sy = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const x = src[2 * i] as number;
    const y = src[2 * i + 1] as number;
    sx += x;
    sy += y;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const side = Math.max(maxX - minX, maxY - minY);
  const k = side > 0 ? 1 / side : 1;
  const cx = sx / n;
  const cy = sy / n;
  for (let i = 0; i < n; i++) {
    out[2 * i] = ((src[2 * i] as number) - cx) * k;
    out[2 * i + 1] = ((src[2 * i + 1] as number) - cy) * k;
  }
}

/** The ideal path of a key sequence on a layout: its key centres (null if a key is not on screen). */
export function idealPath(keys: readonly string[], layout: KeyLayout): { x: number; y: number }[] | null {
  const out: { x: number; y: number }[] = [];
  for (const k of keys) {
    const r = layout[k];
    if (r === undefined) return null;
    out.push({ x: r.x, y: r.y });
  }
  return out;
}

// ── Index and decoder ────────────────────────────────────────────────────────────────────────

/** A dictionary entry: the word as it should be inserted, and its familiarity (lower = better known). */
export interface GlideWord {
  text: string;
  weight: number;
}

export interface GlideCandidate {
  /** The whole entry after the swipe: the context it continued, with what the swipe added. */
  text: string;
  /** True when `text` is a whole dictionary word; false when it only begins one (more is to come). */
  complete: boolean;
  /** -cost: higher is better. Comparable only within one decode. */
  score: number;
  /** Location distance: mean gap between drawn and ideal path, in key units. */
  loc: number;
  /** Shape distance after normalising position and size. */
  shape: number;
  /** The familiarity behind the prior: the word's own weight, or for a beginning that of the best-known word it begins. */
  weight: number;
}

export interface GlideResult {
  kind: 'tap' | 'swipe';
  /**
   * `insert`: put `candidates[0]` in the entry and offer the rest.
   * `choose`: the best fit is loose: offer the candidates, insert nothing.
   * `none`: a tap, or a swipe that matches nothing.
   */
  decision: 'none' | 'choose' | 'insert';
  /** The runner-up is almost as good as the best: worth drawing the eye to the alternatives. */
  ambiguous: boolean;
  /** Best first; at most `limit`. */
  candidates: GlideCandidate[];
  /** Trie nodes visited (beginnings and words within reach of the path). */
  considered: number;
  /** Of those, candidates whose ends and length fit the path and that were scored. */
  scored: number;
  /**
   * True when no dictionary word continues the context (it is not the beginning of a word, or it is a whole
   * word that nothing extends): the swipe was read as a new beginning and typed after the context.
   */
  free: boolean;
}

export interface GlideStats {
  /** Entries taken from the source so far. */
  consumed: number;
  /** Words that can be swiped. */
  candidates: number;
  /** Entries whose text was already present (the lower weight is kept). */
  duplicates: number;
  excluded: Record<GlideExclusion, number>;
  /** Nodes of the prefix tree (the root included): every beginning of a candidate word. */
  nodes: number;
  done: boolean;
}

export interface GlideDecodeOptions {
  /** How many candidates to return (default 3). */
  limit?: number;
  /** Overrides of {@link GLIDE}, for experiments and tests only. */
  tuning?: Partial<GlideTuning>;
  /**
   * The text already in the entry (default '', a new word). Every candidate continues it: the swipe's keys,
   * typed after it, give a dictionary word or the beginning of one.
   */
  context?: string;
  /** Offer beginnings of words as well as whole words (default true). With false only whole words are offered. */
  fragments?: boolean;
}

export interface GlideIndex {
  /**
   * Takes up to `maxWords` more entries from the source and indexes them. Returns true when the
   * source is exhausted. Deterministic: slicing the build differently gives the same index.
   */
  step(maxWords?: number): boolean;
  stats(): GlideStats;
  /** The key geometry the next decode uses. Cheap; call it whenever the keyboard was measured. */
  setLayout(layout: KeyLayout): void;
  /** Decodes a pointer path against the words indexed so far, as a continuation of `options.context`. */
  decode(path: readonly GlidePoint[], options?: GlideDecodeOptions): GlideResult;
  /** The words indexed so far (those that can be swiped), in index order. */
  words(): readonly string[];
  /** The collapsed key path of an indexed word. */
  keyPath(text: string): string[] | undefined;
  /** True when `text` is a dictionary word (swipeable or not; under the game's spelling convention). */
  knows(text: string): boolean;
}

const NO_RESULT: GlideResult = { kind: 'tap', decision: 'none', ambiguous: false, candidates: [], considered: 0, scored: 0, free: false };

/** Order of two candidates: cost, then familiarity, then code-point order of the text. Total, so the output is deterministic. */
function before(costA: number, weightA: number, textA: string, costB: number, weightB: number, textB: string): boolean {
  if (costA !== costB) return costA < costB;
  if (weightA !== weightB) return weightA < weightB;
  return textA < textB;
}

const VIRAMA_ID = KEY_ID.get(VIRAMA) as number;
const IS_CONSONANT = new Uint8Array(KEY_COUNT);
for (const k of CONSONANT_ROWS.flat()) IS_CONSONANT[KEY_ID.get(k) as number] = 1;
const IS_VOWEL = new Uint8Array(KEY_COUNT);
for (const k of [...VOWEL_KEYS, ...RARE_VOWEL_KEYS]) IS_VOWEL[KEY_ID.get(k) as number] = 1;
/** Vowel keys that, typed after consonant + virama, drop the virama and add their sign (`applyKey`): all but the inherent a. */
const SIGN_KEYS = new Uint8Array(KEY_COUNT);
for (const k of [...VOWEL_KEYS.slice(1), ...RARE_VOWEL_KEYS]) SIGN_KEYS[KEY_ID.get(k) as number] = 1;

/** True when key `k`, typed after key `prev` (-1: nothing), begins a new aksara: a consonant not joined by a virama, a vowel not a sign. */
const beginsAkshara = (prev: number, k: number): boolean => (IS_CONSONANT[k] === 1 ? prev !== VIRAMA_ID : IS_VOWEL[k] === 1 ? !(prev >= 0 && IS_CONSONANT[prev] === 1) : false);

/** Where a swipe can continue from: a node of the prefix tree, and the first keys allowed from it (null: any). */
interface Context {
  node: number;
  first: Uint8Array | null;
}

/** Points the tree walk can hold: deeper words are not offered (no dictionary word comes close). */
const MAX_PATH = 256;

/**
 * A glide index over `words`. Nothing is read from `words` until {@link GlideIndex.step} is
 * called, so creating an index is free; pass an array, or a generator that produces the list
 * piece by piece. An entry whose text was seen before only lowers that word's weight.
 *
 * The words are kept in a prefix tree over their full key sequences. One key types exactly one
 * code unit of a candidate word (an inherent a has no key and no code unit; `glideKeys` has typed
 * the word back), so a node's text is the first `depth` code units of any word through it, and
 * the tree can be walked with the text of the entry.
 */
export function createGlideIndex(words: Iterable<GlideWord>, layout?: KeyLayout): GlideIndex {
  const source = words[Symbol.iterator]();
  const texts: string[] = [];
  const weights: number[] = [];
  /** All collapsed key paths end to end (key ids); word i owns seq[seqStart[i] .. seqStart[i + 1]). */
  const seq: number[] = [];
  const seqStart: number[] = [0];
  /** text → word index, or -1 for an excluded text. */
  const seen = new Map<string, number>();
  const excluded: Record<GlideExclusion, number> = { space: 0, malformed: 0, 'no-key': 0, 'round-trip': 0, 'one-key': 0 };
  let consumed = 0;
  let duplicates = 0;
  let done = false;

  // the prefix tree: node 0 is the root; children are a linked list (first child, next sibling)
  let cap = 0;
  let nKey = new Uint8Array(0);
  let nDepth = new Uint16Array(0);
  let nParent = new Int32Array(0);
  let nFirst = new Int32Array(0);
  let nNext = new Int32Array(0);
  /** A word through the node: its text gives the node's text. */
  let nAny = new Int32Array(0);
  /** The word that ends at the node, or -1. */
  let nWord = new Int32Array(0);
  /** The lowest weight of a word through the node. */
  let nMin = new Float64Array(0);
  let nodes = 0;
  /** word index → its node */
  const wordNode: number[] = [];

  function newNode(parent: number, key: number, depth: number, word: number): number {
    if (nodes === cap) {
      cap = Math.max(1024, cap * 2);
      const grow = <T extends Uint8Array | Uint16Array | Int32Array | Float64Array>(old: T, make: (n: number) => T): T => {
        const next = make(cap);
        next.set(old);
        return next;
      };
      nKey = grow(nKey, (n) => new Uint8Array(n));
      nDepth = grow(nDepth, (n) => new Uint16Array(n));
      nParent = grow(nParent, (n) => new Int32Array(n));
      nFirst = grow(nFirst, (n) => new Int32Array(n));
      nNext = grow(nNext, (n) => new Int32Array(n));
      nAny = grow(nAny, (n) => new Int32Array(n));
      nWord = grow(nWord, (n) => new Int32Array(n));
      nMin = grow(nMin, (n) => new Float64Array(n));
    }
    const id = nodes++;
    nKey[id] = key;
    nDepth[id] = depth;
    nParent[id] = parent;
    nFirst[id] = -1;
    nAny[id] = word;
    nWord[id] = -1;
    nMin[id] = Infinity;
    if (parent >= 0) {
      nNext[id] = nFirst[parent] as number;
      nFirst[parent] = id;
    } else nNext[id] = -1;
    return id;
  }
  newNode(-1, 0, 0, -1);

  // layout-dependent state
  const cx = new Float64Array(KEY_COUNT).fill(NaN);
  const cy = new Float64Array(KEY_COUNT).fill(NaN);
  const hw = new Float64Array(KEY_COUNT);
  const hh = new Float64Array(KEY_COUNT);
  let current: KeyLayout = {};
  let unit = 0;

  // scratch: the ideal path being walked (one point per collapsed key) and the drawn path
  const tx = new Float64Array(MAX_PATH);
  const ty = new Float64Array(MAX_PATH);
  const tk = new Int32Array(MAX_PATH);
  let ux = new Float64Array(256);
  let uy = new Float64Array(256);
  const startMask = new Uint8Array(KEY_COUNT);
  const endMask = new Uint8Array(KEY_COUNT);
  const farMask = new Uint8Array(KEY_COUNT);
  /** Distance from the drawn path's first / last point to each key centre. */
  const dStart = new Float64Array(KEY_COUNT);
  const dEnd = new Float64Array(KEY_COUNT);
  /** Distance from each key centre to the nearest possible last key: a path through the key is at least this much longer. */
  const toEnd = new Float64Array(KEY_COUNT);

  function setLayout(next: KeyLayout): void {
    current = next;
    unit = keyUnit(next);
    for (let i = 0; i < KEY_COUNT; i++) {
      const r = next[GLIDE_KEYS[i] as string];
      cx[i] = r === undefined ? NaN : r.x;
      cy[i] = r === undefined ? NaN : r.y;
      hw[i] = r === undefined ? 0 : r.w / 2;
      hh[i] = r === undefined ? 0 : r.h / 2;
    }
  }
  if (layout !== undefined) setLayout(layout);

  /** Lowers the weight of the words' nodes from `node` up to the root. */
  function lower(node: number, weight: number): void {
    for (let n = node; n > 0; n = nParent[n] as number) if (weight < (nMin[n] as number)) nMin[n] = weight;
  }

  function add(word: GlideWord): void {
    const known = seen.get(word.text);
    if (known !== undefined) {
      duplicates++;
      if (known >= 0 && word.weight < (weights[known] as number)) {
        weights[known] = word.weight;
        lower(wordNode[known] as number, word.weight);
      }
      return;
    }
    const res = analyse(word.text);
    if ('excluded' in res) {
      excluded[res.excluded]++;
      seen.set(word.text, -1);
      return;
    }
    if (res.typed !== word.text || res.keys.length !== word.text.length) {
      // not in canonical form (the tree's texts are slices of the words): offered as itself only if it is
      excluded['round-trip']++;
      seen.set(word.text, -1);
      return;
    }
    const index = texts.length;
    seen.set(word.text, index);
    texts.push(word.text);
    weights.push(word.weight);
    for (const k of res.path) seq.push(KEY_ID.get(k) as number);
    seqStart.push(seq.length);
    let node = 0;
    for (let d = 0; d < res.keys.length; d++) {
      const key = KEY_ID.get(res.keys[d] as string) as number;
      let c = nFirst[node] as number;
      while (c >= 0 && nKey[c] !== key) c = nNext[c] as number;
      node = c >= 0 ? c : newNode(node, key, d + 1, index);
    }
    nWord[node] = index;
    wordNode[index] = node;
    lower(node, word.weight);
  }

  function step(maxWords = Infinity): boolean {
    for (let n = 0; n < maxWords && !done; n++) {
      const next = source.next();
      if (next.done === true) done = true;
      else {
        consumed++;
        add(next.value);
      }
    }
    return done;
  }

  /** The node whose text is `text`, or -1. */
  function walk(text: string): number {
    let node = 0;
    for (let d = 0; d < text.length; d++) {
      const ch = text.charCodeAt(d);
      let c = nFirst[node] as number;
      while (c >= 0 && (texts[nAny[c] as number] as string).charCodeAt(d) !== ch) c = nNext[c] as number;
      if (c < 0) return -1;
      node = c;
    }
    return node;
  }

  /**
   * Where a swipe after `context` can go on from. The entry is matched under the game's spelling
   * convention (`spellingKey`: an anusvara before a stop is that stop's nasal + virama). Two
   * boundaries inside an aksara need a second starting point, because the keyboard edits there:
   *  - after consonant + virama, a vowel key drops the virama and adds its sign (`applyKey`), so
   *    the swipe may also continue the bare consonant with a vowel sign;
   *  - after a final anusvara, a stop continues the words spelled with that stop's nasal + virama.
   * The text a candidate yields is always its keys typed after the entry as it stands.
   */
  function contextsOf(context: string): { list: Context[]; free: boolean } {
    const root: Context[] = [{ node: 0, first: null }];
    if (context === '') return { list: root, free: false };
    const anusvara = context.endsWith(ANUSVARA);
    const key = anusvara ? `${spellingKey(context.slice(0, -1))}${ANUSVARA}` : spellingKey(context);
    const list: Context[] = [];
    const main = walk(key);
    if (main >= 0 && (nFirst[main] as number) >= 0) list.push({ node: main, first: null });
    if (key.endsWith(VIRAMA)) {
      const bare = walk(key.slice(0, -1));
      if (bare > 0 && (nFirst[bare] as number) >= 0) list.push({ node: bare, first: SIGN_KEYS });
    }
    if (anusvara) {
      const byNasal = new Map<string, Uint8Array>();
      for (const c of CONSONANT_ROWS.flat()) {
        const alt = spellingKey(`${key}${c}`).slice(0, -1);
        if (alt === key) continue;
        let first = byNasal.get(alt);
        if (first === undefined) byNasal.set(alt, (first = new Uint8Array(KEY_COUNT)));
        first[KEY_ID.get(c) as number] = 1;
      }
      for (const [alt, first] of byNasal) {
        const n = walk(alt);
        if (n > 0 && (nFirst[n] as number) >= 0) list.push({ node: n, first });
      }
    }
    return list.length === 0 ? { list: root, free: true } : { list, free: false };
  }

  /** The entry after typing, after `context`, the keys that lead from node `from` down to node `to`. */
  function typeFrom(context: string, from: number, to: number): string {
    const keys: number[] = [];
    for (let n = to; n !== from && n > 0; n = nParent[n] as number) keys.push(nKey[n] as number);
    let text = context;
    for (let i = keys.length - 1; i >= 0; i--) text = applyKey(text, GLIDE_KEYS[keys[i] as number] as string);
    return text;
  }

  /** Key ids whose rectangle is within `slop` px of the point (the nearest key if none is), as a mask. */
  function keysNear(x: number, y: number, slop: number, mask: Uint8Array): void {
    mask.fill(0);
    let best = -1;
    let bestD = Infinity;
    let any = false;
    for (let i = 0; i < KEY_COUNT; i++) {
      const kx = cx[i] as number;
      if (Number.isNaN(kx)) continue;
      const dx = Math.max(0, Math.abs(x - kx) - (hw[i] as number));
      const dy = Math.max(0, Math.abs(y - (cy[i] as number)) - (hh[i] as number));
      const d = len(dx, dy);
      if (d <= slop) {
        mask[i] = 1;
        any = true;
      }
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    if (!any && best >= 0) mask[best] = 1;
  }

  function decode(path: readonly GlidePoint[], options: GlideDecodeOptions = {}): GlideResult {
    const tune = options.tuning ?? {};
    const limit = Math.max(1, options.limit ?? 3);
    const context = options.context ?? '';
    const fragments = options.fragments ?? true;
    if (unit <= 0 || path.length < 2) return NO_RESULT;
    const gesture = classifyGesture(path, current, tune);
    if (gesture.kind === 'tap') return NO_RESULT;
    const n = tune.samples ?? GLIDE.samples;
    const sigmaLoc = tune.sigmaLoc ?? GLIDE.sigmaLoc;
    const sigmaShape = tune.sigmaShape ?? GLIDE.sigmaShape;
    const priorWeight = tune.priorWeight ?? GLIDE.priorWeight;
    const weightMin = tune.weightMin ?? GLIDE.weightMin;
    const weightMax = tune.weightMax ?? GLIDE.weightMax;
    const endWeight = tune.endWeight ?? GLIDE.endWeight;
    const lenLo = tune.lenLo ?? GLIDE.lenLo;
    const lenHi = tune.lenHi ?? GLIDE.lenHi;
    const lenPad = (tune.lenPad ?? GLIDE.lenPad) * unit;
    const slop = (tune.endSlop ?? GLIDE.endSlop) * unit;
    const fragmentCost = tune.fragmentCost ?? GLIDE.fragmentCost;
    const fragmentCostLong = tune.fragmentCostLong ?? GLIDE.fragmentCostLong;
    const fragmentShort = tune.fragmentShort ?? GLIDE.fragmentShort;

    // the drawn path: length, resampled points, normalised shape
    const m = path.length;
    if (ux.length < m) {
      ux = new Float64Array(m * 2);
      uy = new Float64Array(m * 2);
    }
    let drawn = 0;
    for (let i = 0; i < m; i++) {
      const p = path[i] as GlidePoint;
      ux[i] = p.x;
      uy[i] = p.y;
      if (i > 0) drawn += len(p.x - (ux[i - 1] as number), p.y - (uy[i - 1] as number));
    }
    const U = new Float64Array(2 * n);
    const Us = new Float64Array(2 * n);
    const T = new Float64Array(2 * n);
    const Ts = new Float64Array(2 * n);
    resample(ux, uy, m, drawn, n, U);
    normaliseShape(U, n, Us);
    const minLen = lenLo * drawn - lenPad;
    const maxLen = lenHi * drawn + lenPad;
    const weightSum = n - 2 + 2 * endWeight;
    const locScale = 1 / (weightSum * unit);
    keysNear(ux[0] as number, uy[0] as number, slop, startMask);
    keysNear(ux[m - 1] as number, uy[m - 1] as number, slop, endMask);
    for (let k = 0; k < KEY_COUNT; k++) {
      dStart[k] = len((U[0] as number) - (cx[k] as number), (U[1] as number) - (cy[k] as number));
      dEnd[k] = len((U[2 * n - 2] as number) - (cx[k] as number), (U[2 * n - 1] as number) - (cy[k] as number));
      let reach = Infinity;
      for (let e = 0; e < KEY_COUNT; e++) if (endMask[e] === 1) reach = Math.min(reach, len((cx[e] as number) - (cx[k] as number), (cy[e] as number) - (cy[k] as number)));
      toEnd[k] = reach;
    }
    // keys the finger never came near
    const corridor = (tune.corridor ?? GLIDE.corridor) * unit;
    for (let k = 0; k < KEY_COUNT; k++) {
      const kx = cx[k] as number;
      const ky = cy[k] as number;
      let near = false;
      for (let i = 1; i < m && !near; i++) {
        const ax = ux[i - 1] as number;
        const ay = uy[i - 1] as number;
        const dx = (ux[i] as number) - ax;
        const dy = (uy[i] as number) - ay;
        const len2 = dx * dx + dy * dy;
        const t = len2 > 0 ? Math.min(1, Math.max(0, ((kx - ax) * dx + (ky - ay) * dy) / len2)) : 0;
        near = len(ax + t * dx - kx, ay + t * dy - ky) <= corridor;
      }
      farMask[k] = near ? 0 : 1; // also 1 for a key not on screen (NaN is never near)
    }

    // the best `keep` candidates, sorted best first
    const { list: contexts, free } = contextsOf(context);
    const keep = Math.max(limit, 2) + (contexts.length > 1 ? 2 : 0);
    interface Kept {
      node: number;
      from: number;
      cost: number;
      loc: number;
      shape: number;
      weight: number;
      text: string;
      complete: boolean;
    }
    const top: Kept[] = [];
    let worst = Infinity;
    let considered = 0;
    let scored = 0;
    let from = 0;

    /** Scores node `node`, whose ideal path is tx/ty[0 .. count) of length `ideal`, and keeps it if it is among the best. */
    const consider = (node: number, count: number, ideal: number, word: number, akshara: number): void => {
      const complete = word >= 0;
      const weight = complete ? (weights[word] as number) : (nMin[node] as number);
      const w = Math.min(weightMax, Math.max(weightMin, weight));
      let prior = (priorWeight * w) / 100;
      if (!complete) prior += akshara <= fragmentShort ? fragmentCost : fragmentCostLong;
      if (prior > worst) return;
      scored++;
      // Location channel. The two ends (weighted) come first: they are known without resampling, and
      // alone they often put the candidate behind the worst one kept. Then the ideal path is resampled
      // on the way, and the candidate is dropped as soon as its distance alone puts it behind.
      const maxSum = worst === Infinity ? Infinity : (Math.sqrt(worst - prior) * sigmaLoc) / locScale;
      let sum = endWeight * ((dStart[tk[0] as number] as number) + (dEnd[tk[count - 1] as number] as number));
      if (sum > maxSum) return;
      const stride = ideal / (n - 1);
      let seg = 0;
      let passed = 0;
      let ax = tx[0] as number;
      let ay = ty[0] as number;
      let bx = tx[1] as number;
      let by = ty[1] as number;
      let segLen = len(bx - ax, by - ay);
      for (let i = 0; i < n; i++) {
        const target = i === n - 1 ? ideal : i * stride;
        while (seg < count - 2 && passed + segLen < target) {
          passed += segLen;
          seg++;
          ax = bx;
          ay = by;
          bx = tx[seg + 1] as number;
          by = ty[seg + 1] as number;
          segLen = len(bx - ax, by - ay);
        }
        const f = segLen > 0 ? Math.min(1, Math.max(0, (target - passed) / segLen)) : 0;
        const x = ax + f * (bx - ax);
        const y = ay + f * (by - ay);
        T[2 * i] = x;
        T[2 * i + 1] = y;
        if (i === 0 || i === n - 1) continue; // counted above
        sum += len((U[2 * i] as number) - x, (U[2 * i + 1] as number) - y);
        if (sum > maxSum) return;
      }
      const loc = sum * locScale;
      const locTerm = loc / sigmaLoc;
      let cost = prior + locTerm * locTerm;
      if (cost > worst) return;
      normaliseShape(T, n, Ts);
      let shapeSum = 0;
      for (let i = 0; i < n; i++) shapeSum += len((Us[2 * i] as number) - (Ts[2 * i] as number), (Us[2 * i + 1] as number) - (Ts[2 * i + 1] as number));
      const shape = shapeSum / n;
      const shapeTerm = shape / sigmaShape;
      cost += shapeTerm * shapeTerm;
      if (cost > worst) return;
      // insert in order
      const text = (texts[nAny[node] as number] as string).slice(0, nDepth[node] as number);
      let at = top.length;
      while (at > 0) {
        const o = top[at - 1] as Kept;
        if (before(o.cost, o.weight, o.text, cost, weight, text)) break;
        at--;
      }
      if (at >= keep) return;
      top.splice(at, 0, { node, from, cost, loc, shape, weight, text, complete });
      if (top.length > keep) top.pop();
      if (top.length === keep) worst = (top[keep - 1] as Kept).cost;
    };

    /**
     * Walks the tree below `node`. `count` points of the ideal path are in tx/ty (the last on key
     * tk[count - 1]), `ideal` is its length, `prev` the key typed last (-1: none), `akshara` the
     * aksaras begun so far. A subtree is left as soon as its path is longer than the drawn one allows.
     */
    const visit = (node: number, count: number, ideal: number, prev: number, akshara: number, first: Uint8Array | null): void => {
      for (let c = nFirst[node] as number; c >= 0; c = nNext[c] as number) {
        const k = nKey[c] as number;
        if (count === 0 && (startMask[k] === 0 || (first !== null && first[k] === 0))) continue;
        if (farMask[k] === 1) continue; // off screen, or nowhere near the path: nothing below it fits
        const x = cx[k] as number;
        let nextCount = count;
        let nextIdeal = ideal;
        if (count === 0 || tk[count - 1] !== k) {
          if (count >= MAX_PATH) continue;
          const y = cy[k] as number;
          if (count > 0) {
            nextIdeal += len(x - (tx[count - 1] as number), y - (ty[count - 1] as number));
            // the path must still reach a key next to the end: nothing below can be short enough
            if (nextIdeal + (toEnd[k] as number) > maxLen) continue;
          }
          tx[count] = x;
          ty[count] = y;
          tk[count] = k;
          nextCount = count + 1;
        }
        const nextAkshara = beginsAkshara(prev, k) ? akshara + 1 : akshara;
        considered++;
        if (nextCount >= 2 && endMask[k] === 1 && nextIdeal >= minLen) {
          const word = nWord[c] as number;
          if (word >= 0 || fragments) consider(c, nextCount, nextIdeal, word, nextAkshara);
        }
        if ((nFirst[c] as number) >= 0) visit(c, nextCount, nextIdeal, k, nextAkshara, null);
      }
    };

    for (const ctx of contexts) {
      from = ctx.node;
      visit(ctx.node, 0, 0, ctx.node > 0 ? (nKey[ctx.node] as number) : -1, 0, ctx.first);
    }

    // the texts as the entry will show them; one start point may repeat another's text
    const kept: Kept[] = [];
    const candidates: GlideCandidate[] = [];
    const shown = new Set<string>();
    for (const c of top) {
      if (candidates.length === limit) break;
      const text = typeFrom(context, c.from, c.node);
      if (shown.has(text)) continue;
      shown.add(text);
      kept.push(c);
      candidates.push({ text, complete: c.complete, score: -c.cost, loc: c.loc, shape: c.shape, weight: c.weight });
    }
    const best = kept[0];
    if (best === undefined) return { kind: 'swipe', decision: 'none', ambiguous: false, candidates: [], considered, scored, free };
    const rejectLoc = tune.rejectLoc ?? GLIDE.rejectLoc;
    const chooseLoc = best.complete ? (tune.chooseLoc ?? GLIDE.chooseLoc) : (tune.chooseLocFragment ?? GLIDE.chooseLocFragment);
    if (best.loc > rejectLoc) return { kind: 'swipe', decision: 'none', ambiguous: false, candidates: [], considered, scored, free };
    const second = kept[1];
    const ambiguous = second !== undefined && second.cost - best.cost < (tune.ambiguousMargin ?? GLIDE.ambiguousMargin);
    return { kind: 'swipe', decision: best.loc > chooseLoc ? 'choose' : 'insert', ambiguous, candidates, considered, scored, free };
  }

  return {
    step,
    stats: () => ({ consumed, candidates: texts.length, duplicates, excluded: { ...excluded }, nodes, done }),
    setLayout,
    decode,
    words: () => texts,
    keyPath: (text) => {
      const index = seen.get(text);
      if (index === undefined || index < 0) return undefined;
      return seq.slice(seqStart[index] as number, seqStart[index + 1] as number).map((id) => GLIDE_KEYS[id] as string);
    },
    knows: (text) => text !== '' && (seen.has(text) || seen.has(spellingKey(text))),
  };
}

// ── The suggestion strip ─────────────────────────────────────────────────────────────────────

/** What the strip above the keys holds after a swipe. Pure state: `GlideKeyboard` keeps and renders it. */
export interface GlideStrip {
  /** The text every candidate continues: the entry before the swipe, or '' when the candidates are new words. */
  before: string;
  /** The candidates, each as the whole entry it makes. */
  words: string[];
  /** Per candidate: a whole dictionary word (false: only the beginning of one; the strip marks it). */
  complete: boolean[];
  /** Index of the candidate that is in the entry, or -1 when the swipe inserted nothing. */
  picked: number;
  /** The entry text this strip belongs to; any other text retires it. */
  expect: string;
  /** What ⌫ straight after the swipe (or after a pick) gives back: the entry as it was before the swipe. */
  restore: string;
  /** The candidates are new words that take the entry's place (they do not continue it). */
  replace: boolean;
  ambiguous: boolean;
}

/**
 * The strip, and the new entry (null: unchanged), after a decoded swipe. `before` is the text the swipe
 * continued, `value` the entry as it stands (they differ only when the entry shows a refused word or a
 * question; then `before` is '' and the swipe starts a new word).
 */
export function afterSwipe(before: string, value: string, result: GlideResult): { strip: GlideStrip | null; entry: string | null } {
  const words = result.candidates.map((c) => c.text);
  const complete = result.candidates.map((c) => c.complete);
  const best = words[0];
  if (result.decision === 'none' || best === undefined) return { strip: null, entry: null };
  if (result.decision === 'insert') return { strip: { before, words, complete, picked: 0, expect: best, restore: before, replace: false, ambiguous: result.ambiguous }, entry: best };
  return { strip: { before, words, complete, picked: -1, expect: value, restore: value, replace: false, ambiguous: true }, entry: null };
}

/** How {@link readSwipe} read a swipe. */
export type SwipeReadingKind =
  /** a tap, or nothing matched */
  | 'none'
  /** a short slide to a neighbouring key: type `key`, as a tap would */
  | 'slide'
  /** on an empty entry (or a refused word): a word or the beginning of one */
  | 'new'
  /** a piece that continues the entry */
  | 'continue'
  /** the whole word again, from its first letter, and it begins with the entry (after a hint, or letters typed) */
  | 'retrace'
  /** the entry is a whole word and the path is another whole word that cannot continue it: the new word replaces it */
  | 'replace'
  /** nothing continues the entry, which is not a whole word: new words are offered, the entry is kept */
  | 'offer';

export interface SwipeReading {
  strip: GlideStrip | null;
  /** The new entry, or null when it does not change. */
  entry: string | null;
  /** The swipe matched nothing: the keyboard says so (the trail and a note in the strip). */
  miss: boolean;
  kind: SwipeReadingKind;
  /** For `slide`: the key to type. */
  key?: string;
}

/**
 * The strip of a fresh reading, with the best continuation of the entry (if any) in its last place: the
 * player can still take the piece reading when the swipe was read as a new word (क | कु → कु, offering ककु).
 */
function withContinuation(fresh: GlideResult, c: GlideCandidate | undefined, limit: number): { words: string[]; complete: boolean[] } {
  const list = fresh.candidates.slice(0, limit).map((x) => ({ text: x.text, complete: x.complete }));
  if (c !== undefined && !list.some((x) => x.text === c.text)) {
    if (list.length >= limit) list.pop();
    list.push({ text: c.text, complete: c.complete });
  }
  return { words: list.map((x) => x.text), complete: list.map((x) => x.complete) };
}

/** True when `text` starts with the entry, under the game's spelling convention. */
function beginsWith(text: string, entry: string): boolean {
  return text.startsWith(entry) || spellingKey(text).startsWith(spellingKey(entry));
}

/**
 * What a swipe does to the entry. The policy (PRD "Glide typing"):
 *  1. On an empty entry (or a refused word or an open question, where the game passes an empty `base`): the
 *     best word or beginning goes in, as before.
 *  2. A swipe normally *continues* the entry (`decode` with the entry as context); it never clears it.
 *  3. But the same path is also read as a fresh word. If that word begins with the entry and fits the path
 *     better than any continuation, the player re-traced the whole word (after a hint typed its first letters,
 *     or after tapping them): the word goes in. Nothing is lost: the entry is its beginning.
 *  4. If nothing continues the entry (or a whole new word fits far better than the best continuation, by
 *     `replaceMargin`), the swipe is not glued on and not dropped. When the entry is a whole word and the path
 *     is a whole word, the player is trying again: the new word replaces the entry, and ⌫ brings the old one
 *     back. Otherwise the entry is kept and the new words are offered in the strip as replacements.
 *  5. Nothing at all: `miss`, so the keyboard can say so.
 * ⌫ straight after any of these gives back the entry as it was before the swipe (`restore`).
 * Before all that, with `layout` given: a short slide from the key pressed to a neighbour is a tap on the key
 * under the finger at release ({@link slideKey}), unless it reads as a whole word close to the path.
 */
export function readSwipe(index: GlideIndex, path: readonly GlidePoint[], base: string, value: string, options: { limit?: number; tuning?: Partial<GlideTuning>; layout?: KeyLayout } = {}): SwipeReading {
  const limit = options.limit ?? 3;
  const tuning = options.tuning ?? {};
  const here = index.decode(path, { limit, tuning, context: base });
  if (here.kind === 'tap') return { strip: null, entry: null, miss: false, kind: 'none' };
  const slide = options.layout === undefined ? null : slideKey(path, options.layout, tuning);
  if (slide !== null) {
    const word = here.decision === 'insert' && !here.free ? here.candidates[0] : undefined;
    if (!(word !== undefined && word.complete && word.loc <= (tuning.slideWordLoc ?? GLIDE.slideWordLoc))) return { strip: null, entry: null, miss: false, kind: 'slide', key: slide };
  }
  if (base === '') {
    const r = afterSwipe('', value, here);
    return { ...r, miss: r.strip === null, kind: r.strip === null ? 'none' : 'new' };
  }
  const fresh = index.decode(path, { limit, tuning, context: '' });
  const c = here.decision !== 'none' && !here.free ? here.candidates[0] : undefined;
  const f = fresh.decision !== 'none' ? fresh.candidates[0] : undefined;
  const sure = f !== undefined && fresh.decision === 'insert';
  if (sure && f.text !== base && beginsWith(f.text, base) && (c === undefined || f.score > c.score)) {
    const r = afterSwipe('', value, fresh);
    return { strip: r.strip === null ? null : { ...r.strip, ...withContinuation(fresh, c, limit), restore: base, replace: true }, entry: r.entry, miss: false, kind: 'retrace' };
  }
  const margin = tuning.replaceMargin ?? GLIDE.replaceMargin;
  if (c !== undefined && !(sure && f.complete && f.score > c.score + margin)) return { ...afterSwipe(base, value, here), miss: false, kind: 'continue' };
  if (f === undefined) return { strip: null, entry: null, miss: true, kind: 'none' };
  const { words, complete } = withContinuation(fresh, c, limit);
  if (sure && f.complete && index.knows(base)) return { strip: { before: '', words, complete, picked: 0, expect: f.text, restore: base, replace: true, ambiguous: fresh.ambiguous }, entry: f.text, miss: false, kind: 'replace' };
  return { strip: { before: '', words, complete, picked: -1, expect: value, restore: value, replace: true, ambiguous: true }, entry: null, miss: false, kind: 'offer' };
}

/** A tap on candidate `i`: it takes the place of what the swipe added (or, for a new word, of the entry). Null: nothing changes. */
export function pickFromStrip(strip: GlideStrip, i: number): { strip: GlideStrip; entry: string } | null {
  const text = strip.words[i];
  if (text === undefined || i === strip.picked) return null;
  return { strip: { ...strip, picked: i, expect: text }, entry: text };
}

/**
 * ⌫ straight after a swipe or a pick (the strip still belongs to the entry and something was put in): the
 * entry goes back to what it was before the swipe, as a phone keyboard takes back a swiped word. Null: ⌫ is an
 * ordinary key here (it removes one sign).
 */
export function backspaceAfterSwipe(strip: GlideStrip | null, value: string): string | null {
  return strip !== null && strip.picked >= 0 && strip.expect === value ? strip.restore : null;
}

/**
 * A short slide from the key pressed to a neighbour (or a wobble that stays on one key): the key under the
 * finger at release, as a phone keyboard types it; null for anything else. Learners hunting a key press one,
 * see it is wrong and slide to the right one. Only letter and mark keys count; the path may cross gaps.
 * A real two-key piece (रा, मा, सी, कृ) joins keys rows apart and is not affected; a word whose two keys are
 * neighbours is typed with two taps.
 */
export function slideKey(path: readonly GlidePoint[], layout: KeyLayout, tuning: Partial<GlideTuning> = {}): string | null {
  const unit = keyUnit(layout);
  const last = path[path.length - 1];
  if (unit <= 0 || last === undefined) return null;
  const keys: string[] = [];
  let drawn = 0;
  for (let i = 0; i < path.length; i++) {
    const p = path[i] as GlidePoint;
    if (i > 0) drawn += len(p.x - (path[i - 1] as GlidePoint).x, p.y - (path[i - 1] as GlidePoint).y);
    const k = keyAt(layout, p.x, p.y);
    if (k === BACKSPACE || k === ENTER) return null;
    if (k !== null && keys[keys.length - 1] !== k) keys.push(k);
  }
  if (keys.length === 0 || drawn > (tuning.slideLength ?? GLIDE.slideLength) * unit) return null;
  const a = layout[keys[0] as string] as KeyRect;
  const b = layout[keys[keys.length - 1] as string] as KeyRect;
  if (new Set(keys).size > 2 || len(a.x - b.x, a.y - b.y) > (tuning.slideNeighbour ?? GLIDE.slideNeighbour) * unit) return null;
  const under = keyAt(layout, last.x, last.y);
  if (under !== null) return keys.includes(under) ? under : null;
  // released in a gap: the nearer of the keys the finger was on
  const da = len(last.x - a.x, last.y - a.y);
  const db = len(last.x - b.x, last.y - b.y);
  return (db < da ? keys[keys.length - 1] : keys[0]) as string;
}

/** One strip button's text: `cut` means its beginning is left out (shown as "…"). */
export interface StripLabel {
  cut: boolean;
  text: string;
}

/**
 * Strip labels, shorter at each `level`, for a strip whose buttons do not fit (the keyboard measures and asks
 * for the next level; scripts and screens differ too much to know in advance). Level 0: the whole words.
 * Level 1: the beginning every candidate shares is left out but for its last aksara (pustakam / pustakaḥ /
 * pustakābh → …stakam / …stakaḥ / …stakābh): candidates of one swipe differ at the end, which a clipped
 * button would hide. Level 2 and up: at most 7 − level aksaras from the end (never fewer than 1). Two labels are
 * never the same: a label that would equal another keeps more of its beginning (रामः / कामः stay रामः / कामः).
 */
export function stripLabels(words: readonly string[], level: number): StripLabel[] {
  const whole = words.map((text) => ({ cut: false, text }));
  if (level <= 0) return whole;
  const split: string[][] = [];
  for (const w of words) {
    let aks: string[];
    try {
      aks = splitAksharas(w);
    } catch {
      return whole;
    }
    if (aks.join('') !== w) return whole;
    split.push(aks);
  }
  let shared = 0;
  if (split.length >= 2) {
    const first = split[0] as string[];
    while (shared < first.length && split.every((a) => a.length > shared + 1 && a[shared] === first[shared])) shared++;
  }
  const from = split.map((aks) => {
    let at = shared >= 2 ? shared - 1 : 0;
    if (level >= 2) at = Math.max(at, aks.length - Math.max(1, 7 - level));
    return at;
  });
  const text = (i: number): string => (split[i] as string[]).slice(from[i]).join('');
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < split.length; i++)
      for (let j = 0; j < split.length; j++)
        if (i !== j && (from[i] as number) > 0 && text(i) === text(j)) {
          from[i] = (from[i] as number) - 1;
          changed = true;
        }
  }
  return split.map((aks, i) => ((from[i] as number) > 0 ? { cut: true, text: text(i) } : { cut: false, text: aks.join('') }));
}

/** Default weight of a word that comes without a familiarity score (a bare stem, a word known only from a sentence). */
export const GLIDE_DEFAULT_WEIGHT = 120;

/**
 * The game's word source as a lazy sequence: first every answer of every prompt (they carry a
 * familiarity score), then every other spelling the lexicon knows, at a default weight.
 * `banks` are called one at a time as the index is built, so a large bank costs one build slice,
 * not a frozen screen. The list is the whole dictionary on purpose: see the note on spoilers at
 * the top of this file.
 */
export function* glideWords(banks: Iterable<() => Iterable<{ sa: string; rarity: number }>>, lexiconKeys: () => Iterable<string>, defaultWeight: number = GLIDE_DEFAULT_WEIGHT): Generator<GlideWord, void, undefined> {
  for (const bank of banks) for (const answer of bank()) yield { text: answer.sa, weight: answer.rarity };
  for (const text of lexiconKeys()) yield { text, weight: defaultWeight };
}
