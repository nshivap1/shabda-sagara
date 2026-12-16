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
 *  3. Pruning: only words whose first key is next to where the path starts and whose last key is
 *     next to where it ends, and whose ideal path is about as long as the drawn one, are scored.
 *  4. Scoring: the drawn path and the word's ideal path (the polyline through its key centres)
 *     are resampled to {@link GLIDE}.samples equidistant points. The *location* channel is the
 *     mean distance between matching points in key widths (ends count more); the *shape* channel
 *     is the same after moving both to their centroid and scaling them to unit size, so it does
 *     not care where on the keyboard, or how large, the word was drawn. The *prior* is the word's
 *     familiarity (lower weight = better known). cost = (loc/sigmaLoc)^2 + (shape/sigmaShape)^2
 *     + priorWeight * weight/100; the score reported is -cost.
 *  5. Decision: `insert` when the best candidate fits well, `choose` when it fits only loosely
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
import { aksharaParts, normalizeDeva, splitAksharas } from '@sanskrit';
import { AVAGRAHA, BACKSPACE, CONSONANT_ROWS, ENTER, MARK_KEYS, RARE_VOWEL_KEYS, VIRAMA, VOWEL_KEYS, applyKey } from '@ui';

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

/**
 * The collapsed key path of a word that can be swiped, or the reason it cannot.
 * A word passes only if its full key sequence, typed through `applyKey`, reproduces it.
 */
export function glideKeys(word: string): { keys: string[] } | { excluded: GlideExclusion } {
  if (/\s/.test(word.trim())) return { excluded: 'space' };
  const keys = keySequence(word);
  if (keys === null || keys.length === 0) return { excluded: 'malformed' };
  for (const k of keys) if (!KEY_ID.has(k)) return { excluded: 'no-key' };
  let typed = '';
  for (const k of keys) typed = applyKey(typed, k);
  if (typed !== normalizeDeva(word)) return { excluded: 'round-trip' };
  const path = collapseKeys(keys);
  if (path.length < 2) return { excluded: 'one-key' };
  return { keys: path };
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
  /** … and above which the gesture matches nothing at all. */
  rejectLoc: 1.15,
  /** The result is flagged ambiguous when the runner-up's cost is within this of the best. */
  ambiguousMargin: 1,
} as const;

export type GlideTuning = { -readonly [K in keyof typeof GLIDE]: number };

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
    const d = Math.hypot(p.x - first.x, p.y - first.y);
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
  let segLen = Math.hypot(bx - ax, by - ay);
  for (let i = 0; i < n; i++) {
    const target = i === n - 1 ? total : i * step;
    while (seg < m - 2 && before + segLen < target) {
      before += segLen;
      seg++;
      ax = bx;
      ay = by;
      bx = px[seg + 1] as number;
      by = py[seg + 1] as number;
      segLen = Math.hypot(bx - ax, by - ay);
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
  text: string;
  /** -cost: higher is better. Comparable only within one decode. */
  score: number;
  /** Location distance: mean gap between drawn and ideal path, in key units. */
  loc: number;
  /** Shape distance after normalising position and size. */
  shape: number;
  weight: number;
}

export interface GlideResult {
  kind: 'tap' | 'swipe';
  /**
   * `insert`: put `candidates[0]` in the entry and offer the rest.
   * `choose`: the best fit is loose: offer the candidates, insert nothing.
   * `none`: a tap, or a swipe that matches no word.
   */
  decision: 'none' | 'choose' | 'insert';
  /** The runner-up is almost as good as the best: worth drawing the eye to the alternatives. */
  ambiguous: boolean;
  /** Best first; at most `limit`. */
  candidates: GlideCandidate[];
  /** Words in the first-key / last-key neighbourhood. */
  considered: number;
  /** Of those, words that passed the length gate and were scored. */
  scored: number;
}

export interface GlideStats {
  /** Entries taken from the source so far. */
  consumed: number;
  /** Words that can be swiped. */
  candidates: number;
  /** Entries whose text was already present (the lower weight is kept). */
  duplicates: number;
  excluded: Record<GlideExclusion, number>;
  done: boolean;
}

export interface GlideDecodeOptions {
  /** How many candidates to return (default 3). */
  limit?: number;
  /** Overrides of {@link GLIDE}, for experiments and tests only. */
  tuning?: Partial<GlideTuning>;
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
  /** Decodes a pointer path against the words indexed so far. */
  decode(path: readonly GlidePoint[], options?: GlideDecodeOptions): GlideResult;
  /** The words indexed so far (those that can be swiped), in index order. */
  words(): readonly string[];
  /** The collapsed key path of an indexed word. */
  keyPath(text: string): string[] | undefined;
}

const NO_RESULT: GlideResult = { kind: 'tap', decision: 'none', ambiguous: false, candidates: [], considered: 0, scored: 0 };

/** Order of two candidates: cost, then familiarity, then code-point order of the text. Total, so the output is deterministic. */
function before(costA: number, weightA: number, textA: string, costB: number, weightB: number, textB: string): boolean {
  if (costA !== costB) return costA < costB;
  if (weightA !== weightB) return weightA < weightB;
  return textA < textB;
}

/**
 * A glide index over `words`. Nothing is read from `words` until {@link GlideIndex.step} is
 * called, so creating an index is free; pass an array, or a generator that produces the list
 * piece by piece. An entry whose text was seen before only lowers that word's weight.
 */
export function createGlideIndex(words: Iterable<GlideWord>, layout?: KeyLayout): GlideIndex {
  const source = words[Symbol.iterator]();
  const texts: string[] = [];
  const weights: number[] = [];
  /** All key paths end to end (key ids); word i owns seq[seqStart[i] .. seqStart[i + 1]). */
  const seq: number[] = [];
  const seqStart: number[] = [0];
  /** first key id * KEY_COUNT + last key id → word indices. */
  const buckets = new Map<number, number[]>();
  /** text → word index, or -1 for an excluded text. */
  const seen = new Map<string, number>();
  const excluded: Record<GlideExclusion, number> = { space: 0, malformed: 0, 'no-key': 0, 'round-trip': 0, 'one-key': 0 };
  let consumed = 0;
  let duplicates = 0;
  let done = false;

  // layout-dependent state
  const cx = new Float64Array(KEY_COUNT).fill(NaN);
  const cy = new Float64Array(KEY_COUNT).fill(NaN);
  const hw = new Float64Array(KEY_COUNT);
  const hh = new Float64Array(KEY_COUNT);
  let current: KeyLayout = {};
  let unit = 0;

  // scratch
  let tx = new Float64Array(64);
  let ty = new Float64Array(64);
  let ux = new Float64Array(256);
  let uy = new Float64Array(256);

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

  function add(word: GlideWord): void {
    const known = seen.get(word.text);
    if (known !== undefined) {
      duplicates++;
      if (known >= 0 && word.weight < (weights[known] as number)) weights[known] = word.weight;
      return;
    }
    const res = glideKeys(word.text);
    if ('excluded' in res) {
      excluded[res.excluded]++;
      seen.set(word.text, -1);
      return;
    }
    const index = texts.length;
    seen.set(word.text, index);
    texts.push(word.text);
    weights.push(word.weight);
    for (const k of res.keys) seq.push(KEY_ID.get(k) as number);
    seqStart.push(seq.length);
    const bucket = (KEY_ID.get(res.keys[0] as string) as number) * KEY_COUNT + (KEY_ID.get(res.keys[res.keys.length - 1] as string) as number);
    const list = buckets.get(bucket);
    if (list === undefined) buckets.set(bucket, [index]);
    else list.push(index);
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

  /** Key ids whose rectangle is within `slop` px of the point; the nearest key if none is. */
  function keysNear(x: number, y: number, slop: number): number[] {
    const out: number[] = [];
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < KEY_COUNT; i++) {
      const kx = cx[i] as number;
      if (Number.isNaN(kx)) continue;
      const dx = Math.max(0, Math.abs(x - kx) - (hw[i] as number));
      const dy = Math.max(0, Math.abs(y - (cy[i] as number)) - (hh[i] as number));
      const d = Math.hypot(dx, dy);
      if (d <= slop) out.push(i);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    if (out.length === 0 && best >= 0) out.push(best);
    return out;
  }

  function decode(path: readonly GlidePoint[], options: GlideDecodeOptions = {}): GlideResult {
    const tune = options.tuning ?? {};
    const limit = Math.max(1, options.limit ?? 3);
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
      if (i > 0) drawn += Math.hypot(p.x - (ux[i - 1] as number), p.y - (uy[i - 1] as number));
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

    const starts = keysNear(ux[0] as number, uy[0] as number, slop);
    const ends = keysNear(ux[m - 1] as number, uy[m - 1] as number, slop);

    // the best `keep` candidates, sorted best first
    const keep = Math.max(limit, 2);
    const top: { index: number; cost: number; loc: number; shape: number }[] = [];
    let worst = Infinity;
    let considered = 0;
    let scored = 0;

    for (const s of starts) {
      for (const e of ends) {
        const bucket = buckets.get(s * KEY_COUNT + e);
        if (bucket === undefined) continue;
        considered += bucket.length;
        for (const index of bucket) {
          const from = seqStart[index] as number;
          const to = seqStart[index + 1] as number;
          const count = to - from;
          if (tx.length < count) {
            tx = new Float64Array(count * 2);
            ty = new Float64Array(count * 2);
          }
          // ideal path and its length; a key that is not on screen rules the word out
          let ideal = 0;
          let px = cx[seq[from] as number] as number;
          let py = cy[seq[from] as number] as number;
          tx[0] = px;
          ty[0] = py;
          for (let k = 1; k < count; k++) {
            const id = seq[from + k] as number;
            const x = cx[id] as number;
            const y = cy[id] as number;
            ideal += Math.hypot(x - px, y - py);
            tx[k] = x;
            ty[k] = y;
            px = x;
            py = y;
          }
          if (!(ideal >= minLen && ideal <= maxLen)) continue; // also false for NaN
          scored++;
          const w = Math.min(weightMax, Math.max(weightMin, weights[index] as number));
          const prior = (priorWeight * w) / 100;
          if (prior > worst) continue;
          // Location channel. The ideal path is resampled on the way, and the word is dropped
          // as soon as its distance alone puts it behind the worst candidate kept so far.
          const maxSum = worst === Infinity ? Infinity : (Math.sqrt(worst - prior) * sigmaLoc) / locScale;
          const stride = ideal / (n - 1);
          let seg = 0;
          let passed = 0;
          let ax = tx[0] as number;
          let ay = ty[0] as number;
          let bx = tx[1] as number;
          let by = ty[1] as number;
          let segLen = Math.hypot(bx - ax, by - ay);
          let sum = 0;
          let i = 0;
          for (; i < n; i++) {
            const target = i === n - 1 ? ideal : i * stride;
            while (seg < count - 2 && passed + segLen < target) {
              passed += segLen;
              seg++;
              ax = bx;
              ay = by;
              bx = tx[seg + 1] as number;
              by = ty[seg + 1] as number;
              segLen = Math.hypot(bx - ax, by - ay);
            }
            const f = segLen > 0 ? Math.min(1, Math.max(0, (target - passed) / segLen)) : 0;
            const x = ax + f * (bx - ax);
            const y = ay + f * (by - ay);
            T[2 * i] = x;
            T[2 * i + 1] = y;
            const d = Math.hypot((U[2 * i] as number) - x, (U[2 * i + 1] as number) - y);
            sum += i === 0 || i === n - 1 ? d * endWeight : d;
            if (sum > maxSum) break;
          }
          if (i < n) continue;
          const loc = sum * locScale;
          const locTerm = loc / sigmaLoc;
          let cost = prior + locTerm * locTerm;
          if (cost > worst) continue;
          normaliseShape(T, n, Ts);
          let shapeSum = 0;
          for (let i = 0; i < n; i++) shapeSum += Math.hypot((Us[2 * i] as number) - (Ts[2 * i] as number), (Us[2 * i + 1] as number) - (Ts[2 * i + 1] as number));
          const shape = shapeSum / n;
          const shapeTerm = shape / sigmaShape;
          cost += shapeTerm * shapeTerm;
          if (cost > worst) continue;
          // insert in order
          const text = texts[index] as string;
          const weight = weights[index] as number;
          let at = top.length;
          while (at > 0) {
            const o = top[at - 1] as { index: number; cost: number };
            if (before(o.cost, weights[o.index] as number, texts[o.index] as string, cost, weight, text)) break;
            at--;
          }
          if (at >= keep) continue;
          top.splice(at, 0, { index, cost, loc, shape });
          if (top.length > keep) top.pop();
          if (top.length === keep) worst = (top[keep - 1] as { cost: number }).cost;
        }
      }
    }

    const candidates: GlideCandidate[] = top.slice(0, limit).map((c) => ({ text: texts[c.index] as string, score: -c.cost, loc: c.loc, shape: c.shape, weight: weights[c.index] as number }));
    const best = top[0];
    if (best === undefined) return { kind: 'swipe', decision: 'none', ambiguous: false, candidates: [], considered, scored };
    const rejectLoc = tune.rejectLoc ?? GLIDE.rejectLoc;
    const chooseLoc = tune.chooseLoc ?? GLIDE.chooseLoc;
    if (best.loc > rejectLoc) return { kind: 'swipe', decision: 'none', ambiguous: false, candidates: [], considered, scored };
    const second = top[1];
    const ambiguous = second !== undefined && second.cost - best.cost < (tune.ambiguousMargin ?? GLIDE.ambiguousMargin);
    return { kind: 'swipe', decision: best.loc > chooseLoc ? 'choose' : 'insert', ambiguous, candidates, considered, scored };
  }

  return {
    step,
    stats: () => ({ consumed, candidates: texts.length, duplicates, excluded: { ...excluded }, done }),
    setLayout,
    decode,
    words: () => texts,
    keyPath: (text) => {
      const index = seen.get(text);
      if (index === undefined || index < 0) return undefined;
      return seq.slice(seqStart[index] as number, seqStart[index + 1] as number).map((id) => GLIDE_KEYS[id] as string);
    },
  };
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
