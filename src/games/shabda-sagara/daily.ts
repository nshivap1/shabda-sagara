/**
 * Śabdasāgaraḥ — the daily deal (PRD.md → One daily for everyone; v3 spec part B). Pure: no clock, no Math.random.
 *
 * A daily is one puzzle card (a filter card; on about one day in 7½ a shape card instead), one lore card (epics and
 * tradition, never the opening card), the other meaning cards with no first-year word ("hard": no member under rarity
 * 100) up to `maxHard` in all (the puzzle and the lore card count), and meaning cards with a first-year word for the rest.
 * Each of these classes is dealt from a stream of its own:
 *
 *  - A stream is a run of blocks; every block holds each card of the pool once. Block 0 is a seeded order. In block b + 1
 *    a card may not come before position R − (n − p), where p was its position in block b and R = ⌊spacing · n⌋: two
 *    showings of a card are always at least R positions apart, and about n apart on average. Among the cards allowed at
 *    a position the one with the smallest key comes first; the keys spread each stratum (a family, or a filter card's
 *    base) evenly over the block, so a day gets a mix and two filters of one base are far apart.
 *  - Day d takes the next cards of each stream: how many of each depends only on the puzzle cards of the days before it,
 *    so a day costs one pass over the earlier days' puzzle cards (cheap arithmetic) and one group of days. The cards
 *    with a first-year word come from two streams, kind cards and the others, in proportion to their numbers (a running
 *    floor): with kind cards a quarter of that pool or more, every day has one to open with.
 *  - Related cards (one near-duplicate `group` of the catalogue, a filter card counting in its base's; without groups, two
 *    banks that share more than `maxOverlap`) are kept at least `NEAR_DAYS` days apart where the released cards allow:
 *    the streams are worked out in the order lore, filter, hard, kind, other, and each avoids a card related to one of its
 *    own recent cards or to a card of an earlier stream within the window (the Pāṇḍavas and "a Pāṇḍava or a Kaurava" are
 *    not dealt within a week).
 *  - Days are dealt in groups of `GROUP_DAYS`. Inside a group a card may change day with a card of the same class (local
 *    swaps) to keep the other rules: never a filter card with its base, no two banks sharing more than `maxOverlap`,
 *    every card a jewel no other card of the day has, at most `maxSmall` small meaning banks, a kind card to open with.
 *
 * Nothing here knows dates: `day` counts from the game's first day (day 0).
 */
import { createRng, hashString } from '@sdk';

/** What the deal needs to know of a card (a `PromptInfo` has all of it). */
export interface DealCard {
  id: string;
  family: string;
  /** Members a first-year learner knows (rarity under 100); 0 = a hard card. */
  easy: number;
  size: number;
  /** Filter cards: the meaning card they filter. */
  base?: string;
  /** Near-duplicate group (catalogue `group`; a filter card has its base's). Absent: bank overlap decides. */
  group?: string;
  /** The chip's and the three most familiar answers' keys: two cards of one day share none (UX review v3 P1-7). */
  keys?: readonly string[];
  jewels: readonly string[];
}

/** How a stream keeps related cards apart: in days, against its own recent cards and the cards of earlier streams. */
export interface Spacer {
  /** Two cards that should not come within `window` days of each other (nor on one day). */
  related: (a: DealCard, b: DealCard) => boolean;
  /** Two cards that should not come on one day (related cards, and cards whose banks overlap: the day's own rule). */
  clash: (a: DealCard, b: DealCard) => boolean;
  /** The day of a stream position. */
  dayOf: (pos: number) => number;
  /** Cards of earlier streams dealt within `window` days of day d, with their days. */
  around: (d: number) => readonly (readonly [DealCard, number])[];
  window: number;
  /** A free card that has related cards goes before a free card that has none (it is the hard one to place). */
  crowdedFirst: boolean;
  /** The cards of the earlier streams (those `around` can return). */
  others: readonly DealCard[];
}

export interface DealRules {
  /** Cards in a daily. */
  rounds: number;
  /** Cards with no first-year word, at most (the puzzle card counts). */
  maxHard: number;
  /** A bank under this is small… */
  smallBank: number;
  /** …and a day holds at most this many small meaning banks (a rule the swaps keep where the pool allows). */
  maxSmall: number;
  /** The opening card is a kind card with at least this many first-year words where the day has one. */
  warmEasy: number;
  maxOverlap: number;
  /** Share of the smaller bank that is in the other (content.ts `bankOverlap`). */
  overlap: (a: string, b: string) => number;
  /**
   * Optional: the words of a card's bank (distinct word numbers; a card's `size` of them), or null. With it the deal
   * counts every pair's shared words at once, in steps (`prepareSteps`), instead of calling `overlap` pair by pair: the
   * same shares, when the banks hold distinct words.
   */
  words?: (id: string) => readonly number[] | null;
}

/** Fraction of a pool that lies between two showings of a card at least (in stream positions). */
export const SPACING = 0.8;
/** Days dealt together: a card may move to another day of its group to keep the rules. */
export const GROUP_DAYS = 4;
/** Share of the days whose puzzle card is a shape card (when there are both shape and filter cards). */
export const SHAPE_SHARE = 2 / 15;
/** The streams in the order they are worked out: each keeps related cards away from the earlier ones'. */
type StreamName = 'lore' | 'filter' | 'hard' | 'softKind' | 'softOther';
const STREAMS: readonly StreamName[] = ['lore', 'filter', 'hard', 'softKind', 'softOther'];
/** Weight, in the swaps of a group, of one related card within NEAR_DAYS of a moved card (between a shared jewel, 10, and a small bank, 2). */
const CLOSE_WEIGHT = 5;
/** Positions of a block worked out between two steps (the deal runs between frames). */
const STEP_POSITIONS = 24;
/** Rounds of swaps that move a card away from a related one within its block (each round stops early when nothing helps). */
const REPAIR_ROUNDS = 3;
/** Two cards that share their chip or one of their three most familiar answers (they may not come on one day). */
export function shareKeys(a: DealCard, b: DealCard): boolean {
  const ka = a.keys;
  const kb = b.keys;
  return ka !== undefined && kb !== undefined && ka.some((k) => kb.includes(k));
}
/** Smallest pools the deal works with (else the caller draws each day on its own). */
export const MIN_SOFT = 28;
export const MIN_HARD = 12;
/** A lore stream needs this many daily lore cards (else lore cards are dealt with the other meaning cards). */
export const MIN_LORE = 12;
/** Two lore cards whose banks overlap more than `maxOverlap` are kept at least this many days apart where the stream can. */
export const NEAR_DAYS = 7;

const MEANING: ReadonlySet<string> = new Set(['syn', 'kind', 'lore', 'verb']);
export const isHard = (c: DealCard): boolean => c.easy === 0;

/** A min-heap of card indices by key. */
class Heap {
  private readonly a: number[] = [];
  constructor(private readonly key: Float64Array) {}
  get size(): number {
    return this.a.length;
  }
  push(i: number): void {
    const a = this.a;
    a.push(i);
    let k = a.length - 1;
    while (k > 0) {
      const p = (k - 1) >> 1;
      if ((this.key[a[p] as number] as number) <= (this.key[i] as number)) break;
      a[k] = a[p] as number;
      k = p;
    }
    a[k] = i;
  }
  pop(): number {
    const a = this.a;
    const top = a[0] as number;
    const last = a.pop() as number;
    if (a.length > 0) {
      let k = 0;
      for (;;) {
        const l = 2 * k + 1;
        if (l >= a.length) break;
        const r = l + 1;
        const c = r < a.length && (this.key[a[r] as number] as number) < (this.key[a[l] as number] as number) ? r : l;
        if ((this.key[a[c] as number] as number) >= (this.key[last] as number)) break;
        a[k] = a[c] as number;
        k = c;
      }
      a[k] = last;
    }
    return top;
  }
}

/** One class of cards dealt block by block (see the file comment). Blocks are worked out in order and kept. */
export class Stream {
  readonly cards: readonly DealCard[];
  private readonly orders: Int32Array[] = [];
  private readonly strata: number[];
  private readonly strataSize: number[];
  /**
   * Per card: the cards of this stream (indices) and of the earlier streams it clashes with, each with true when they are
   * related (kept a window apart) and false when they only may not share a day; and how many in all (worked out once).
   */
  private rel: { own: [number, boolean][][]; other: Map<DealCard, boolean>[]; rev: Map<DealCard, [number, boolean][]>; degree: number[] } | null = null;
  constructor(
    readonly label: string,
    cards: readonly DealCard[],
    stratum: (c: DealCard) => string,
    readonly spacing: number = SPACING,
    private readonly spacer: Spacer | null = null,
  ) {
    this.cards = [...cards].sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
    const names = [...new Set(this.cards.map(stratum))].sort();
    this.strata = this.cards.map((c) => names.indexOf(stratum(c)));
    this.strataSize = names.map((_, s) => this.strata.filter((x) => x === s).length);
  }
  get n(): number {
    return this.cards.length;
  }
  /** Least distance in positions between two showings of a card. */
  get gap(): number {
    return Math.max(1, Math.min(this.n, Math.floor(this.spacing * this.n)));
  }
  /** The order of block `b`: card indices by position. */
  block(b: number): Int32Array {
    while (this.orders.length <= b) {
      const work = this.workOn(this.orders.length);
      while (!work.next().done) {
        /* the rest of the block's steps at once */
      }
    }
    return this.orders[b] as Int32Array;
  }
  /** Blocks worked out so far. */
  get built(): number {
    return this.orders.length;
  }
  /** Works out the blocks up to block b in small steps (a direct `block` call meanwhile finishes the same work). */
  *blockSteps(b: number): Generator<void, void, void> {
    while (this.orders.length <= b) {
      const k = this.orders.length;
      const work = this.workOn(k);
      while (this.orders.length <= k && !work.next().done) yield;
    }
  }
  /** The work on block k (begun or new): it stores the block's order when done. */
  private readonly working = new Map<number, Generator<void, void, void>>();
  private workOn(k: number): Generator<void, void, void> {
    let work = this.working.get(k);
    if (work === undefined) {
      const self = this;
      work = (function* (): Generator<void, void, void> {
        const order = yield* self.build(k);
        self.orders[k] = order;
        self.working.delete(k);
      })();
      this.working.set(k, work);
    }
    return work;
  }
  /** The card at stream position `pos`. */
  at(pos: number): DealCard {
    const b = Math.floor(pos / this.n);
    return this.cards[this.block(b)[pos - b * this.n] as number] as DealCard;
  }
  private relations(sp: Spacer): { own: [number, boolean][][]; other: Map<DealCard, boolean>[]; rev: Map<DealCard, [number, boolean][]>; degree: number[] } {
    for (const _ of this.relationSteps(1 << 30)) void _;
    return this.rel as { own: [number, boolean][][]; other: Map<DealCard, boolean>[]; rev: Map<DealCard, [number, boolean][]>; degree: number[] };
  }
  /** Works out the cards each card clashes with, `rows` cards per step (the deal runs it before the first block). */
  *relationSteps(rows = 8): Generator<void, void, void> {
    const sp = this.spacer;
    if (sp === null) return;
    this.rel ??= { own: [], other: [], rev: new Map(), degree: [] };
    const r = this.rel;
    while (r.own.length < this.n) {
      const i = r.own.length;
      const c = this.cards[i] as DealCard;
      const own = this.cards.flatMap((o, j): [number, boolean][] => (j !== i && sp.clash(c, o) ? [[j, sp.related(c, o)]] : []));
      const other = new Map(sp.others.flatMap((o): [DealCard, boolean][] => (sp.clash(c, o) ? [[o, sp.related(c, o)]] : [])));
      r.own.push(own);
      r.other.push(other);
      for (const [o, far] of other) {
        let by = r.rev.get(o);
        if (by === undefined) {
          by = [];
          r.rev.set(o, by);
        }
        by.push([i, far]);
      }
      r.degree.push(own.length + other.size);
      if (r.own.length % rows === 0 && r.own.length < this.n) yield;
    }
  }
  private *build(b: number): Generator<void, Int32Array, void> {
    const n = this.n;
    const rng = createRng(hashString(`shabda-sagara|deal|${this.label}|${b}`));
    // keys: each stratum's cards in a random order, spread evenly over the block from a random phase
    const key = new Float64Array(n);
    this.strataSize.forEach((size, s) => {
      const members: number[] = [];
      for (let i = 0; i < n; i++) if (this.strata[i] === s) members.push(i);
      const phase = rng.next();
      rng.shuffle(members).forEach((i, j) => {
        key[i] = (j + phase) / size + rng.next() * 1e-6;
      });
    });
    // release: a card shown at position p of the last block waits until R − (n − p)
    const release = new Int32Array(n);
    if (b > 0) {
      const prev = this.orders[b - 1] as Int32Array;
      const R = this.gap;
      for (let p = 0; p < n; p++) release[prev[p] as number] = Math.max(0, R - (n - p));
    }
    const byRelease = Array.from({ length: n }, (_, i) => i).sort((x, y) => (release[x] as number) - (release[y] as number) || x - y);
    const order = new Int32Array(n);
    let next = 0;
    if (this.spacer === null) {
      const heap = new Heap(key);
      for (let pos = 0; pos < n; pos++) {
        while (next < n && (release[byRelease[next] as number] as number) <= pos) heap.push(byRelease[next++] as number);
        // at position pos at least pos + 1 cards are released (R ≤ n), so the heap is never empty
        order[pos] = heap.pop();
      }
      return order;
    }
    // with a spacer, two passes. First, position by position: the released card with the smallest key that is free (no
    // related card of this stream or of an earlier one within `window` days); with `crowdedFirst`, a free card that has
    // related cards goes before one that has none. When no released card is free, the one with the least closeness (see
    // `closeness`). Then, while it helps, a card that is still close to a related one swaps places with another card of
    // the block that may stand there (both released by then): the cards left for the end of a block are the hard ones.
    const sp = this.spacer;
    const W = sp.window;
    const rel = this.relations(sp);
    const prevDay = new Float64Array(n).fill(-Infinity);
    if (b > 0) {
      const prev = this.orders[b - 1] as Int32Array;
      for (let q = 0; q < n; q++) prevDay[prev[q] as number] = sp.dayOf((b - 1) * n + q);
    }
    const day = new Float64Array(n);
    for (let pos = 0; pos < n; pos++) day[pos] = sp.dayOf(b * n + pos);
    const placed = new Int32Array(n).fill(-1);
    /** Closeness of two cards `x` days apart: W − x within the window (doubled on one day) when related; 2W on one day when they only clash. */
    const near = (x: number, far: boolean): number => (x === 0 ? 2 * W : far && x < W ? W - x : 0);
    // closeness of each card on each day of the block to the earlier streams' cards: Σ (W − days apart) over the related
    // ones within W days (doubled on one day), worked out day by day from the cards around it
    const day0 = day[0] as number;
    const span = (day[n - 1] as number) - day0 + 1;
    const otherTab = new Float64Array(span * n);
    if (rel.rev.size > 0) {
      for (let D = day0; D < day0 + span; D++) {
        for (const [o, d] of sp.around(D)) {
          const by = rel.rev.get(o);
          if (by === undefined) continue;
          const x = Math.abs(D - d);
          for (const [i, far] of by) {
            const k = (D - day0) * n + i;
            otherTab[k] = (otherTab[k] as number) + near(x, far);
          }
        }
      }
    }
    const otherCost = (i: number, D: number): number => otherTab[(D - day0) * n + i] as number;
    /** The same against this stream's related cards (this block's placed ones but `x` and `y`, and the last block's). */
    const ownCost = (i: number, D: number, x: number, y: number): number => {
      let v = 0;
      for (const [j, far] of rel.own[i] as readonly [number, boolean][]) {
        if (j === x || j === y) continue;
        const q = placed[j] as number;
        if (q >= 0) v += near(Math.abs(D - (day[q] as number)), far);
        v += near(D - (prevDay[j] as number), far);
      }
      return v;
    };
    const closeness = (i: number, pos: number, x: number, y: number): number => otherCost(i, day[pos] as number) + ownCost(i, day[pos] as number, x, y);
    const degree = sp.crowdedFirst ? rel.degree : null;
    const ready: number[] = [];
    const insert = (i: number): void => {
      let lo = 0;
      let hi = ready.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((key[ready[mid] as number] as number) < (key[i] as number)) lo = mid + 1;
        else hi = mid;
      }
      ready.splice(lo, 0, i);
    };
    for (let pos = 0; pos < n; pos++) {
      while (next < n && (release[byRelease[next] as number] as number) <= pos) insert(byRelease[next++] as number);
      let pick = -1;
      let firstFree = -1;
      for (const i of ready) {
        const crowded = degree !== null && (degree[i] as number) > 0;
        if (!crowded && firstFree >= 0) continue; // a later card without related cards cannot beat the first free one
        if (closeness(i, pos, -1, -1) > 0) continue;
        if (crowded || degree === null) {
          pick = i;
          break;
        }
        firstFree = i;
      }
      if (pick < 0) pick = firstFree;
      if (pick < 0) {
        let least = Infinity;
        for (const i of ready) {
          const c = closeness(i, pos, -1, -1);
          if (c < least) {
            least = c;
            pick = i;
          }
        }
      }
      order[pos] = pick;
      placed[pick] = pos;
      ready.splice(ready.indexOf(pick), 1);
      if (pos % STEP_POSITIONS === STEP_POSITIONS - 1) yield;
    }
    let spent = 0;
    for (let round = 0; round < REPAIR_ROUNDS; round++) {
      let swapped = false;
      for (let p = 0; p < n; p++) {
        const i = order[p] as number;
        if (closeness(i, p, i, -1) === 0) continue;
        let best = 0;
        let bq = -1;
        for (let q = 0; q < n; q++) {
          const k = order[q] as number;
          if (q === p || (release[k] as number) > p || (release[i] as number) > q) continue;
          const delta = closeness(k, p, i, k) + closeness(i, q, i, k) - closeness(i, p, i, k) - closeness(k, q, i, k);
          if (delta < best) {
            best = delta;
            bq = q;
          }
        }
        if (bq >= 0) {
          const k = order[bq] as number;
          order[p] = k;
          order[bq] = i;
          placed[k] = p;
          placed[i] = bq;
          swapped = true;
        }
        spent += n;
        if (spent >= STEP_POSITIONS * n) {
          spent = 0;
          yield;
        }
      }
      if (!swapped) break;
    }
    return order;
  }
}

/** The cards of one day, by class (before the order of the dive is fixed). */
export interface DealDay {
  day: number;
  puzzle: DealCard | null;
  /** The day's lore card (null when the catalogue has too few for a lore stream). */
  lore: DealCard | null;
  hard: DealCard[];
  soft: DealCard[];
}

export interface DealPools {
  /** Daily lore cards, dealt one a day (empty when there are fewer than `MIN_LORE`: they are then meaning cards like the others). */
  lore: readonly DealCard[];
  /** Daily meaning cards with no first-year word. */
  hard: readonly DealCard[];
  /** Daily meaning cards with a first-year word. */
  soft: readonly DealCard[];
  filter: readonly DealCard[];
  shape: readonly DealCard[];
}

/** Splits daily-worthy cards into the deal's pools. */
export function dealPools(cards: readonly DealCard[]): DealPools {
  const lore = cards.filter((c) => c.family === 'lore');
  const ownStream = lore.length >= MIN_LORE;
  const meaning = cards.filter((c) => MEANING.has(c.family) && !(ownStream && c.family === 'lore'));
  return {
    lore: ownStream ? lore : [],
    hard: meaning.filter(isHard),
    soft: meaning.filter((c) => !isHard(c)),
    filter: cards.filter((c) => c.family === 'filter'),
    shape: cards.filter((c) => c.family === 'shape'),
  };
}

export class Deal {
  readonly lore: Stream;
  readonly hard: Stream;
  /** Cards with a first-year word: kind cards, and the others. */
  readonly softKind: Stream;
  readonly softOther: Stream;
  readonly filter: Stream;
  readonly shape: Stream;
  /** Share of the kind cards among the cards with a first-year word. */
  private readonly kindShare: number;
  /** hardBefore[d], softBefore[d]: cards of each stream dealt to the days before day d. */
  private readonly hardBefore: number[] = [0];
  private readonly softBefore: number[] = [0];
  private readonly groups = new Map<number, DealDay[]>();

  constructor(
    pools: DealPools,
    readonly rules: DealRules,
  ) {
    this.everyCard = [...new Set([...pools.lore, ...pools.filter, ...pools.shape, ...pools.hard, ...pools.soft])];
    this.everyCard.forEach((c, i) => this.cardNo.set(c, i));
    // related cards kept NEAR_DAYS apart: each stream against its own recent cards and the earlier streams' (lore, filter,
    // hard, kind, other); a day's hard budget is full, so a same-day clash of hard cards could not be swapped away later
    const related = (a: DealCard, b: DealCard): boolean => this.related(a, b);
    const before = (upto: StreamName): DealCard[] => {
      const at = STREAMS.indexOf(upto);
      return [...(at >= 1 ? pools.lore : []), ...(at >= 2 ? [...pools.filter, ...pools.shape] : []), ...(at >= 3 ? pools.hard : []), ...(at >= 4 ? pools.soft.filter((c) => c.family === 'kind') : [])];
    };
    const clash = (a: DealCard, b: DealCard): boolean => this.related(a, b) || (a.id !== b.id && (this.overlaps(a, b) || shareKeys(a, b)));
    const spacer = (dayOf: (pos: number) => number, upto: StreamName): Spacer => ({ related, clash, dayOf, around: (d) => this.around(d, upto), window: NEAR_DAYS, crowdedFirst: true, others: before(upto) });
    this.lore = new Stream('lore', pools.lore, () => '', SPACING, spacer((p) => p, 'lore'));
    this.filter = new Stream('filter', pools.filter, (c) => c.base ?? c.id, SPACING, spacer((p) => this.filterDay(p), 'filter'));
    this.hard = new Stream('hard', pools.hard, (c) => c.family, SPACING, spacer((p) => this.dayAt((d) => this.hardBefore[d] as number, p), 'hard'));
    this.softKind = new Stream('soft-kind', pools.soft.filter((c) => c.family === 'kind'), () => '', SPACING, spacer((p) => this.dayAt((d) => this.kindsBefore(this.softBefore[d] as number), p), 'softKind'));
    this.softOther = new Stream('soft-other', pools.soft.filter((c) => c.family !== 'kind'), (c) => c.family, SPACING, spacer((p) => this.dayAt((d) => (this.softBefore[d] as number) - this.kindsBefore(this.softBefore[d] as number), p), 'softOther'));
    this.kindShare = pools.soft.length === 0 ? 0 : this.softKind.n / pools.soft.length;
    this.shape = new Stream('shape', pools.shape, () => '');
  }

  /** Every card of the pools, numbered for the table of shared words. */
  private readonly everyCard: readonly DealCard[];
  private readonly cardNo = new Map<DealCard, number>();
  /** shared[i · N + j]: words the banks of cards i and j share (with `rules.words`, once `prepareSteps` has run). */
  private shared: Uint16Array | null = null;

  /**
   * What the first block needs, in small steps: the table of shared words (one step per 24 cards, when `rules.words` is
   * given) and each stream's clashes (8 cards a step). Without it, the same work is done when first needed.
   */
  *prepareSteps(): Generator<void, void, void> {
    if (this.prepared) return;
    const words = this.rules.words;
    if (this.shared === null && words !== undefined) {
      const N = this.everyCard.length;
      const shared = new Uint16Array(N * N);
      const holders = new Map<number, number[]>();
      for (let i = 0; i < N; i++) {
        for (const w of words((this.everyCard[i] as DealCard).id) ?? []) {
          let hs = holders.get(w);
          if (hs === undefined) {
            hs = [];
            holders.set(w, hs);
          }
          for (const j of hs) {
            shared[i * N + j] = (shared[i * N + j] as number) + 1;
            shared[j * N + i] = (shared[j * N + i] as number) + 1;
          }
          hs.push(i);
        }
        if (i % 24 === 23) yield;
      }
      this.shared = shared;
      yield;
    }
    for (const st of [this.lore, this.filter, this.hard, this.softKind, this.softOther]) {
      yield* st.relationSteps();
      yield;
    }
    this.prepared = true;
  }
  private prepared = false;

  /** Pairs already looked up: two cards whose banks share more than `maxOverlap` (memoised per card pair). */
  private readonly overlapMemo = new Map<DealCard, Map<DealCard, boolean>>();
  overlaps(a: DealCard, b: DealCard): boolean {
    const shared = this.shared;
    if (shared !== null) {
      const i = this.cardNo.get(a);
      const j = this.cardNo.get(b);
      if (i !== undefined && j !== undefined) {
        if (i === j) return 1 > this.rules.maxOverlap;
        const small = Math.min(a.size, b.size);
        return small > 0 && (shared[i * this.everyCard.length + j] as number) / small > this.rules.maxOverlap;
      }
    }
    let row = this.overlapMemo.get(a);
    if (row === undefined) {
      row = new Map();
      this.overlapMemo.set(a, row);
    }
    let v = row.get(b);
    if (v === undefined) {
      v = this.rules.overlap(a.id, b.id) > this.rules.maxOverlap;
      row.set(b, v);
    }
    return v;
  }

  /** Two cards to keep apart: one group (when both have one), else banks that share more than `maxOverlap`. */
  related(a: DealCard, b: DealCard): boolean {
    if (a.id === b.id) return false;
    return a.group !== undefined && b.group !== undefined ? a.group === b.group : this.overlaps(a, b);
  }

  /** The cards of the streams before `upto` dealt within NEAR_DAYS of day d (as the streams deal them), with their days. */
  private around(d: number, upto: StreamName): (readonly [DealCard, number])[] {
    const at = STREAMS.indexOf(upto);
    const out: (readonly [DealCard, number])[] = [];
    if (at === 0) return out;
    const last = d + NEAR_DAYS - 1;
    if (at >= 2) this.ensureCounts(last + 2);
    for (let k = Math.max(0, d - NEAR_DAYS + 1); k <= last; k++) {
      const l = this.loreOf(k);
      if (l !== null) out.push([l, k]);
      if (at >= 2) {
        const p = this.puzzle(k);
        if (p !== null) out.push([p, k]);
        for (let i = this.hardBefore[k] as number; at >= 3 && i < (this.hardBefore[k + 1] as number); i++) out.push([this.hard.at(i), k]);
        if (at >= 4) {
          const k0 = this.kindsBefore(this.softBefore[k] as number);
          const k1 = this.kindsBefore(this.softBefore[k + 1] as number);
          for (let i = k0; i < k1; i++) out.push([this.softKind.at(i), k]);
        }
      }
    }
    return out;
  }

  /** Grows the running counts to `len` days (bounded). */
  private ensureCounts(len: number): void {
    if (this.hardBefore.length < len) for (const _ of this.countSteps(len - 1, 1 << 30)) void _;
  }

  /** The day of position `pos` of a stream whose cards dealt before day d number cum(d) (a binary search; counts grown as needed). */
  private dayAt(cum: (d: number) => number, pos: number): number {
    const limit = 100 * (pos + 1) + 1000; // if almost no day had room for such a card, stop looking
    while (cum(this.hardBefore.length - 1) <= pos && this.hardBefore.length < limit) this.ensureCounts(this.hardBefore.length + 64);
    let lo = 0;
    let hi = this.hardBefore.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum(mid) <= pos) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  /** True when the pools are large enough for the deal's spacing (else every day is drawn on its own). */
  static workable(pools: DealPools, rounds: number): boolean {
    return pools.soft.length >= Math.max(MIN_SOFT, 4 * rounds) && (pools.hard.length === 0 || pools.hard.length >= MIN_HARD);
  }

  /** Shape days before day d (when both puzzle pools have cards): ⌊d · SHAPE_SHARE + ½⌋, so they come every 7 or 8 days. */
  private shapeDaysBefore(d: number): number {
    if (this.shape.n === 0) return 0;
    if (this.filter.n === 0) return d;
    return Math.floor(d * SHAPE_SHARE + 0.5);
  }

  /** The day on which the filter stream's card at position `pos` is dealt. */
  private filterDay(pos: number): number {
    let d = this.shape.n === 0 ? pos : Math.max(0, Math.floor(pos / (1 - SHAPE_SHARE)) - 3);
    while (d - this.shapeDaysBefore(d) < pos || this.shapeDaysBefore(d + 1) > this.shapeDaysBefore(d)) d++;
    return d;
  }

  /** The puzzle card of day d (null when there is none at all). */
  puzzle(d: number): DealCard | null {
    const before = this.shapeDaysBefore(d);
    if (this.shapeDaysBefore(d + 1) > before) return this.shape.at(before);
    return this.filter.n > 0 ? this.filter.at(d - before) : null;
  }

  /** The lore card of day d (null without a lore stream): one a day, in stream order. */
  loreOf(d: number): DealCard | null {
    return this.lore.n > 0 ? this.lore.at(d) : null;
  }

  /** Meaning slots of day d besides the lore card: the seven less the puzzle and the lore card. */
  private slots(d: number): number {
    return this.rules.rounds - (this.puzzle(d) === null ? 0 : 1) - (this.loreOf(d) === null ? 0 : 1);
  }

  /** Hard meaning cards on day d: what is left of `maxHard` after the puzzle and the lore card. */
  hardCount(d: number): number {
    if (this.hard.n === 0) return 0;
    const p = this.puzzle(d);
    const l = this.loreOf(d);
    const taken = (p !== null && isHard(p) ? 1 : 0) + (l !== null && isHard(l) ? 1 : 0);
    return Math.max(0, Math.min(this.slots(d), this.rules.maxHard - taken));
  }

  /** Grows the running counts up to day d; one step per `chunk` days (run between frames). */
  *countSteps(d: number, chunk = 256): Generator<void, void, void> {
    while (this.hardBefore.length <= d) {
      const k = this.hardBefore.length - 1;
      const h = this.hardCount(k);
      this.hardBefore.push((this.hardBefore[k] as number) + h);
      this.softBefore.push((this.softBefore[k] as number) + this.slots(k) - h);
      if (k % chunk === chunk - 1) yield;
    }
  }

  /** Kind cards among the first `soft` cards with a first-year word ever dealt (a running floor of their share). */
  private kindsBefore(soft: number): number {
    if (this.softKind.n === 0) return 0;
    if (this.softOther.n === 0) return soft;
    return Math.floor(soft * this.kindShare + 1e-9);
  }

  /**
   * Works out, in small steps, everything day d's group needs (the table of shared words, the streams' blocks, the
   * running counts), so that the caller can run it between frames; `groupSteps` then does the group's swaps.
   */
  *warmSteps(d: number): Generator<void, void, void> {
    yield* this.prepareSteps();
    // the swaps of a group look NEAR_DAYS past its last day
    yield* this.throughDay((Math.floor(d / GROUP_DAYS) + 1) * GROUP_DAYS + NEAR_DAYS, STREAMS.length);
  }

  /**
   * Steps that deal the first `upto` streams (in STREAMS order; the shape cards and the running counts come with the filter
   * stream) through day D. Each block is worked out only after what it looks at (the earlier streams within NEAR_DAYS of
   * its days) is dealt, so that no step has to work out another block at once.
   */
  private *throughDay(D: number, upto: number): Generator<void, void, void> {
    if (upto >= 1) yield* this.streamSteps(this.lore, 0, D);
    if (upto >= 2) {
      yield* this.streamSteps(this.filter, 1, D);
      if (this.shape.n > 0) yield* this.shape.blockSteps(Math.floor(this.shapeDaysBefore(D + 1) / this.shape.n));
      yield* this.countSteps(D + 1, 64);
    }
    if (upto >= 3) yield* this.streamSteps(this.hard, 2, (this.hardBefore[D + 1] as number) - 1);
    if (upto >= 4) yield* this.streamSteps(this.softKind, 3, this.kindsBefore(this.softBefore[D + 1] as number) - 1);
    if (upto >= 5) {
      const soft = this.softBefore[D + 1] as number;
      yield* this.streamSteps(this.softOther, 4, soft - this.kindsBefore(soft) - 1);
    }
  }

  /** Steps that work out a stream's blocks through position `pos`, each after the context it looks at (see throughDay). */
  private *streamSteps(st: Stream, at: number, pos: number): Generator<void, void, void> {
    if (st.n === 0 || pos < 0) return;
    for (let b = st.built; b <= Math.floor(pos / st.n); b++) {
      // the last day of the block: grow the running counts (with what they need) until it is known
      const end = (b + 1) * st.n - 1;
      let last: number;
      if (at === 0) last = end;
      else if (at === 1) last = this.filterDay(end);
      else {
        const cum = (k: number): number => {
          const soft = this.softBefore[k] as number;
          return at === 2 ? (this.hardBefore[k] as number) : at === 3 ? this.kindsBefore(soft) : soft - this.kindsBefore(soft);
        };
        const limit = 100 * (end + 1) + 1000;
        while (cum(this.hardBefore.length - 1) <= end && this.hardBefore.length < limit) yield* this.throughDay(this.hardBefore.length + 32, 2);
        last = this.dayAt(cum, end);
      }
      if (at > 0) yield* this.throughDay(last + NEAR_DAYS, at);
      yield* st.blockSteps(b);
      yield;
    }
  }

  /** Day d as the streams deal it, before the swaps of its group. */
  raw(d: number): DealDay {
    for (const _ of this.countSteps(d + 1)) void _;
    const h0 = this.hardBefore[d] as number;
    const s0 = this.softBefore[d] as number;
    const h = (this.hardBefore[d + 1] as number) - h0;
    const s1 = this.softBefore[d + 1] as number;
    const k0 = this.kindsBefore(s0);
    const k = this.kindsBefore(s1) - k0;
    const o0 = s0 - k0;
    return {
      day: d,
      puzzle: this.puzzle(d),
      lore: this.loreOf(d),
      hard: Array.from({ length: h }, (_, i) => this.hard.at(h0 + i)),
      soft: [...Array.from({ length: k }, (_, i) => this.softKind.at(k0 + i)), ...Array.from({ length: s1 - s0 - k }, (_, i) => this.softOther.at(o0 + i))],
    };
  }

  /** What is wrong with a day, weighted: 0 = every rule kept. */
  score(day: DealDay): number {
    const r = this.rules;
    const meaning = [...(day.lore ? [day.lore] : []), ...day.hard, ...day.soft];
    const all = day.puzzle === null ? meaning : [day.puzzle, ...meaning];
    let s = 0;
    s += 1000 * Math.max(0, all.filter(isHard).length - r.maxHard);
    const ids = new Set(all.map((c) => c.id));
    if (ids.size < all.length) s += 1000;
    const p = day.puzzle;
    if (p?.base !== undefined && ids.has(p.base)) s += 1000;
    for (let a = 0; a < all.length; a++) {
      for (let b = a + 1; b < all.length; b++) {
        const x = all[a] as DealCard;
        const y = all[b] as DealCard;
        if (this.overlaps(x, y) || this.related(x, y) || shareKeys(x, y)) s += 100;
      }
    }
    for (const c of all) {
      if (c.jewels.length > 0 && c.jewels.every((j) => all.some((o) => o !== c && o.jewels.includes(j)))) s += 10;
    }
    const small = meaning.filter((c) => c.size < r.smallBank).length;
    if (small > r.maxSmall) s += 2 * (small - r.maxSmall);
    if (![...day.hard, ...day.soft].some((c) => c.family === 'kind' && !isHard(c))) s += 50; // the opening card is a kind card with a first-year word
    return s;
  }

  /** The days of group g after the swaps that keep the rules (kept once worked out). */
  group(g: number): DealDay[] {
    const have = this.groups.get(g);
    if (have) return have;
    const work = this.groupWork(g);
    while (!work.next().done) {
      /* the rest of the group's steps at once */
    }
    return this.groups.get(g) as DealDay[];
  }
  /** Works out group g's swaps in small steps (one day's search a step); a direct `group` call meanwhile finishes the same work. */
  *groupSteps(g: number): Generator<void, void, void> {
    if (this.groups.has(g)) return;
    const work = this.groupWork(g);
    while (!this.groups.has(g) && !work.next().done) yield;
  }
  private readonly groupWorking = new Map<number, Generator<void, void, void>>();
  private groupWork(g: number): Generator<void, void, void> {
    let work = this.groupWorking.get(g);
    if (work === undefined) {
      work = this.swaps(g);
      this.groupWorking.set(g, work);
    }
    return work;
  }
  private *swaps(g: number): Generator<void, void, void> {
    const days = Array.from({ length: GROUP_DAYS }, (_, k) => this.raw(g * GROUP_DAYS + k));
    const scores = days.map((d) => this.score(d));
    type Slot = 'hard' | 'soft' | 'puzzle' | 'lore';
    const get = (d: DealDay, slot: Slot, i: number): DealCard => (slot === 'puzzle' ? (d.puzzle as DealCard) : slot === 'lore' ? (d.lore as DealCard) : (d[slot][i] as DealCard));
    const put = (d: DealDay, slot: Slot, i: number, c: DealCard): void => {
      if (slot === 'puzzle') d.puzzle = c;
      else if (slot === 'lore') d.lore = c;
      else d[slot][i] = c;
    };
    const classOf = (slot: Slot): string => (slot === 'hard' || slot === 'soft' ? 'meaning' : slot);
    // a swap also weighs how many related cards each moved card has within NEAR_DAYS (not on its own day): the group's
    // other days as they stand, the days around the group as the streams deal them (so a group never depends on another's swaps)
    const g0 = g * GROUP_DAYS;
    const cardsOf = (d: DealDay): DealCard[] => [...(d.puzzle ? [d.puzzle] : []), ...(d.lore ? [d.lore] : []), ...d.hard, ...d.soft];
    const outside = new Map<number, DealCard[]>();
    const around = (k: number): DealCard[] => {
      if (k >= g0 && k < g0 + GROUP_DAYS) return cardsOf(days[k - g0] as DealDay);
      let cs = outside.get(k);
      if (cs === undefined) {
        cs = cardsOf(this.raw(k));
        outside.set(k, cs);
      }
      return cs;
    };
    const close = (c: DealCard, i: number): number => {
      let v = 0;
      const d = g0 + i;
      for (let k = Math.max(0, d - NEAR_DAYS + 1); k < d + NEAR_DAYS; k++) if (k !== d) for (const o of around(k)) if (this.related(c, o)) v++;
      return v;
    };
    // the lore card is tried last: moving it would undo the lore stream's spacing of near-duplicate cards
    const slotsOf = (d: DealDay): [Slot, number][] => [
      ...(d.puzzle ? [['puzzle', 0] as [Slot, number]] : []),
      ...d.hard.map((_, i): [Slot, number] => ['hard', i]),
      ...d.soft.map((_, i): [Slot, number] => ['soft', i]),
      ...(d.lore ? [['lore', 0] as [Slot, number]] : []),
    ];
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      for (let i = 0; i < days.length; i++) {
        const di = days[i] as DealDay;
        let again = (scores[i] as number) > 0;
        if (again) yield;
        while (again) {
          again = false;
          search: for (const [slot, x] of slotsOf(di)) {
            for (let j = 0; j < days.length; j++) {
              if (j === i) continue;
              const dj = days[j] as DealDay;
              for (const [slot2, y] of slotsOf(dj)) {
                // a card changes day with a card of its class (puzzle, lore, or any other meaning card); the score keeps the hard cap
                if (classOf(slot2) !== classOf(slot)) continue;
                const cx = get(di, slot, x);
                const cy = get(dj, slot2, y);
                const before = (scores[i] as number) + (scores[j] as number);
                put(di, slot, x, cy);
                put(dj, slot2, y, cx);
                const si = this.score(di);
                const sj = this.score(dj);
                let gain = before - si - sj;
                if (gain > 0) {
                  const after = close(cy, i) + close(cx, j);
                  put(di, slot, x, cx);
                  put(dj, slot2, y, cy);
                  gain -= CLOSE_WEIGHT * (after - close(cx, i) - close(cy, j));
                  put(di, slot, x, cy);
                  put(dj, slot2, y, cx);
                }
                if (gain > 0) {
                  scores[i] = si;
                  scores[j] = sj;
                  changed = true;
                  again = si > 0;
                  break search;
                }
                put(di, slot, x, cx);
                put(dj, slot2, y, cy);
              }
            }
          }
        }
      }
      if (!changed) break;
    }
    this.groups.set(g, days);
    this.groupWorking.delete(g);
  }

  /** Day d, rules kept as far as its group allows. */
  day(d: number): DealDay {
    return this.group(Math.floor(d / GROUP_DAYS))[d % GROUP_DAYS] as DealDay;
  }

  /** The opening card of a day: a kind card with a large bank and many first-year words, else the most familiar meaning card. */
  opener(day: DealDay): DealCard | null {
    const r = this.rules;
    const best = (cs: DealCard[]): DealCard | null => cs.reduce<DealCard | null>((a, c) => (a === null || c.easy > a.easy ? c : a), null);
    const meaning = [...day.soft, ...day.hard];
    const kinds = meaning.filter((c) => c.family === 'kind' && !isHard(c));
    return best(kinds.filter((c) => c.easy >= r.warmEasy && c.size >= r.smallBank)) ?? best(kinds) ?? best(meaning.filter((c) => !isHard(c))) ?? best(meaning);
  }

  /** The cards of day d, the opening card first, then the others in a fixed order (the caller shuffles them with the day's seed). */
  ids(d: number): string[] {
    const day = this.day(d);
    const first = this.opener(day);
    const rest = [...(day.lore ? [day.lore] : []), ...day.hard, ...day.soft, ...(day.puzzle ? [day.puzzle] : [])].filter((c) => c !== first);
    return [...(first ? [first.id] : []), ...rest.map((c) => c.id)];
  }
}
