/**
 * Śabdasāgaraḥ — loader for the game-local kośa pack (`kosha/pack.json`, `kosha/catalog.json`, `kosha/filters.json`).
 * The game downloads the first two stored by column (`pack.columns.json`, `catalog.columns.json`, written by
 * `kosha/build/05c_columns.py`) and decodes them here into the very same rows (v2.6, performance review r13).
 *
 * The two files are the deep word lists behind the open prompts: attested words with a verified
 * nominative, and the prompts they answer (see `kosha/README.md` and PRD.md → Sanskrit rules).
 * They are large, so they are not part of the game's own chunk: `loadKosha()` imports them as two
 * lazy chunks, one after the other, and only then can `content.ts` answer anything about a kośa
 * prompt. Nothing here indexes anything: the rows are checked for shape and kept as they are. The filter cards
 * (`filters.json`) are expanded here into prompts of kind `filter` whose members are rows of their base card.
 *
 * This file never changes a row. A row that is not what the schema says stops the load with an
 * error that names the row.
 */

import { hashString } from '@sdk';

/** The kinds of prompt in `catalog.json`. */
export type CatalogKind = 'syn' | 'kind' | 'lore' | 'shape' | 'verb';
export const KOSHA_KINDS: readonly CatalogKind[] = ['syn', 'kind', 'lore', 'shape', 'verb'];
/** A filter card (`filters.json`): a meaning card crossed with one condition on the answer's written form. Its id starts `flt:`. */
export const FILTER_KIND = 'filter';
export const FILTER_PREFIX = 'flt:';
export type KoshaKind = CatalogKind | typeof FILTER_KIND;
/** The bases a filter card may have: meaning cards, never a verb or a shape card. */
export const FILTER_BASE_KINDS: readonly CatalogKind[] = ['syn', 'kind', 'lore'];

/** One row per distinct (nominative, stem, gender): nominative, stem, gender, corpus frequency of the lemma. */
export type WordRow = readonly [sa: string, stem: string, gender: string, freq: number];

/** Word index · rarity 0–999 (lower = more familiar; under 300 = a platform word) · ref index · gloss index or -1 · platform item id or null. */
export type MemberRow = readonly [word: number, rarity: number, ref: number, gloss: number, headId: string | null];

export interface KoshaPack {
  version: 1;
  /** Build date of the pack (YYYY-MM-DD). */
  built: string;
  words: readonly WordRow[];
  /** Source labels ("AK 1.10.3", "MW", "pack:vocab" …). */
  refs: readonly string[];
  /** Short English senses. */
  glosses: readonly string[];
}

export interface KoshaPrompt {
  /** `<kind>:<slug>`, stable. */
  id: string;
  kind: KoshaKind;
  /** The whole visible prompt, one sentence. */
  title: string;
  /** A short name of the prompt, three words at most ("Trees", "Names of Viṣṇu"). Optional: older builds of the catalogue have none. */
  label?: string;
  /** A Sanskrit label for the card, or null. */
  chip: string | null;
  /** Index of the sense shown for members that have none of their own, or -1: the prompt has none (such members show no meaning). */
  gloss: number;
  /** May be drawn for the daily dive. */
  daily: boolean;
  /** Most familiar first. */
  members: readonly MemberRow[];
  /** Word indices of the members chosen as jewels. */
  jewels: readonly number[];
  /** Filter cards: the id of the meaning card whose members these are. */
  base?: string;
  /** Filter cards: the condition on the written form. */
  filter?: KoshaFilter;
  /**
   * Near-duplicate group: cards of one group (the Pāṇḍavas and "a Pāṇḍava or a Kaurava") are dealt at least a week apart.
   * A card with no near-duplicate has its own id; a filter card has its base's group. Optional: older builds have none.
   */
  group?: string;
}

/**
 * The condition of a filter card. `starts`: the nominative's first letter is `value` (a vowel, a consonant, or one of
 * the conjunct letters क्ष त्र ज्ञ श्र). `ends`: the nominative ends in one of `tails` (by default `value` itself) and
 * is longer than it. A vowel-initial ending is written after a consonant as its vowel sign, so it lists its tails.
 */
export interface KoshaFilter {
  type: 'starts' | 'ends';
  value: string;
  tails?: readonly string[];
}

/** One record of `filters.json`: the base card's members at `pick` (indices into its member list) are the bank. */
export interface FilterRecord {
  id: string;
  base: string;
  filter: KoshaFilter;
  title: string;
  label: string;
  daily: boolean;
  pick: readonly number[];
  jewels: readonly number[];
}

/** `filters.json` (written by `kosha/build/05b_filters.py`). The header says which build of the two other files it was made from. */
export interface FilterFile {
  version: 1;
  /** `pack.json`'s build date. */
  built: string;
  /** Rows in `pack.json`'s word table. */
  words: number;
  /** Per base card: its member count and the FNV-1a hash (`hashString`) of its members' nominatives joined by newlines. */
  bases: Readonly<Record<string, readonly [number, number]>>;
  filters: readonly FilterRecord[];
}

export interface Kosha {
  pack: KoshaPack;
  /** The prompts of `catalog.json`, as they are. */
  catalog: readonly KoshaPrompt[];
  /** The filter cards, expanded into prompts of kind `filter` (empty when no filter file is installed). */
  filters: readonly KoshaPrompt[];
  /** Catalogue prompts and filter cards. */
  byId: ReadonlyMap<string, KoshaPrompt>;
  /** The filter file as it was installed (undefined: none), so that a test that installs a fixture can put the real files back. */
  filterFile?: unknown;
}

/** Rarity from which a member is a tail word (kośa only: no hint, no mastery, the reveal says why it counted). */
export const TAIL_RARITY = 300;
export const MAX_RARITY = 999;

const GENDERS: ReadonlySet<string> = new Set(['m', 'f', 'n', 'mf', 'mn', 'fn', 'mfn', 'x']);

function fail(what: string): never {
  throw new Error(`kośa pack: ${what}`);
}

const isIndex = (x: unknown, size: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < size;
const isStrings = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string');

function checkPack(raw: unknown): KoshaPack {
  if (typeof raw !== 'object' || raw === null) fail('pack.json is not an object');
  const p = raw as Partial<Record<keyof KoshaPack, unknown>>;
  if (p.version !== 1) fail(`pack.json has version ${String(p.version)}; this game reads version 1`);
  if (typeof p.built !== 'string') fail('pack.json has no "built" date');
  if (!isStrings(p.refs)) fail('pack.json "refs" is not a list of strings');
  if (!isStrings(p.glosses)) fail('pack.json "glosses" is not a list of strings');
  if (!Array.isArray(p.words) || p.words.length === 0) fail('pack.json "words" is empty or missing');
  const words = p.words as unknown[];
  for (let i = 0; i < words.length; i++) {
    const w = words[i] as unknown[];
    if (!Array.isArray(w) || typeof w[0] !== 'string' || w[0] === '' || typeof w[1] !== 'string' || w[1] === '' || typeof w[2] !== 'string' || !GENDERS.has(w[2]) || typeof w[3] !== 'number' || !Number.isInteger(w[3]) || w[3] < 0) {
      fail(`words[${i}] is not [nominative, stem, gender, frequency]: ${JSON.stringify(w)}`);
    }
  }
  return raw as KoshaPack;
}

function checkCatalog(raw: unknown, pack: KoshaPack): KoshaPrompt[] {
  if (!Array.isArray(raw)) fail('catalog.json is not a list');
  const seen = new Set<string>();
  // a filter card comes from filters.json only: the catalogue's kinds are the five
  const kinds: ReadonlySet<string> = new Set<string>(KOSHA_KINDS);
  const nWords = pack.words.length;
  const nRefs = pack.refs.length;
  const nGlosses = pack.glosses.length;
  (raw as unknown[]).forEach((entry, at) => {
    if (typeof entry !== 'object' || entry === null) fail(`catalog[${at}] is not an object`);
    const e = entry as Partial<Record<keyof KoshaPrompt, unknown>>;
    const id = e.id;
    if (typeof id !== 'string' || id === '') fail(`catalog[${at}] has no id`);
    if (seen.has(id)) fail(`catalog id ${id} appears twice`);
    seen.add(id);
    if (typeof e.kind !== 'string' || !kinds.has(e.kind)) fail(`${id}: kind ${String(e.kind)} is not one of ${KOSHA_KINDS.join(', ')}`);
    if (!id.startsWith(`${e.kind}:`)) fail(`${id}: the id does not start with its kind "${e.kind}:"`);
    if (typeof e.title !== 'string' || e.title.trim() === '') fail(`${id}: no title`);
    if (e.label !== undefined && (typeof e.label !== 'string' || e.label.trim() === '')) fail(`${id}: label is not a short name`);
    if (e.chip !== null && (typeof e.chip !== 'string' || e.chip === '')) fail(`${id}: chip is neither a word nor null`);
    // -1: the prompt has no gloss of its own (its members without a gloss then show none)
    if (e.gloss !== -1 && !isIndex(e.gloss, nGlosses)) fail(`${id}: gloss ${String(e.gloss)} is neither -1 nor an index into glosses`);
    if (typeof e.daily !== 'boolean') fail(`${id}: "daily" is not true or false`);
    if (e.group !== undefined && (typeof e.group !== 'string' || e.group === '')) fail(`${id}: group is not a name`);
    if (!Array.isArray(e.members) || e.members.length === 0) fail(`${id}: no members`);
    if (!Array.isArray(e.jewels)) fail(`${id}: "jewels" is not a list`);
    const members = e.members as unknown[];
    for (let i = 0; i < members.length; i++) {
      const m = members[i] as unknown[];
      const ok =
        Array.isArray(m) &&
        isIndex(m[0], nWords) &&
        isIndex(m[1], MAX_RARITY + 1) &&
        isIndex(m[2], nRefs) &&
        (m[3] === -1 || isIndex(m[3], nGlosses)) &&
        (m[4] === null || (typeof m[4] === 'string' && m[4] !== ''));
      if (!ok) fail(`${id}: members[${i}] is not [word, rarity, ref, gloss, headId]: ${JSON.stringify(m)}`);
    }
    for (const j of e.jewels as unknown[]) if (!isIndex(j, nWords)) fail(`${id}: jewel ${String(j)} is not a word index`);
  });
  return raw as KoshaPrompt[];
}

// ── Filter cards ─────────────────────────────────────────────────────────────────────────────

const VOWEL_LETTERS: ReadonlySet<string> = new Set(['\u0905', '\u0906', '\u0907', '\u0908', '\u0909', '\u090a', '\u090b', '\u0960', '\u090c', '\u090f', '\u0910', '\u0913', '\u0914']);
/** क्ष त्र ज्ञ श्र: a learner reads them as letters of their own (क्षमा starts with क्ष, not with क). */
export const CONJUNCT_LETTERS: readonly string[] = ['\u0915\u094d\u0937', '\u0924\u094d\u0930', '\u091c\u094d\u091e', '\u0936\u094d\u0930'];

/** The letter a learner reads first in a word: a vowel letter, a consonant, or one of `CONJUNCT_LETTERS`; null for anything else. */
export function firstLetter(sa: string): string | null {
  for (const c of CONJUNCT_LETTERS) if (sa.startsWith(c)) return c;
  const ch = sa.charAt(0);
  if (ch === '') return null;
  return VOWEL_LETTERS.has(ch) || (ch >= '\u0915' && ch <= '\u0939') ? ch : null;
}

/** The written tails an `ends` condition compares with. */
export const filterTails = (f: KoshaFilter): readonly string[] => f.tails ?? [f.value];

/** True when a nominative meets a filter card's condition (the predicate `05b_filters.py` applies; the tests re-check every pick with it). */
export function matchesFilter(sa: string, f: KoshaFilter): boolean {
  if (f.type === 'starts') return firstLetter(sa) === f.value;
  return filterTails(f).some((t) => sa.length > t.length && sa.endsWith(t));
}

/** The fingerprint of a base card that the filter file records: the nominatives of its members, in order. */
export function baseFingerprint(entry: KoshaPrompt, pack: KoshaPack): readonly [number, number] {
  return [entry.members.length, hashString(entry.members.map((m) => (pack.words[m[0]] as WordRow)[0]).join('\n'))];
}

function failFilters(what: string): never {
  throw new Error(`kośa filters: ${what}`);
}

/**
 * Checks `filters.json` against the pack and catalogue it is installed with and expands every record into a prompt of kind
 * `filter`: the members at `pick` of its base, rows unchanged. A file made from another build (another date, word table or
 * base card) is refused as a whole with an error that says so: its indices would point at the wrong words.
 */
function expandFilters(raw: unknown, pack: KoshaPack, byId: ReadonlyMap<string, KoshaPrompt>): KoshaPrompt[] {
  return expandFilterRecords(raw, pack, byId, checkFilterBases(raw, pack, byId));
}

/** The filter file's header and its bases' fingerprints (the first half of `expandFilters`; the loader runs the halves in two tasks, performance review r14 P2-3). */
function checkFilterBases(raw: unknown, pack: KoshaPack, byId: ReadonlyMap<string, KoshaPrompt>): Record<string, unknown> {
  if (typeof raw !== 'object' || raw === null) failFilters('filters.json is not an object');
  const f = raw as Partial<Record<keyof FilterFile, unknown>>;
  if (f.version !== 1) failFilters(`filters.json has version ${String(f.version)}; this game reads version 1`);
  if (f.built !== pack.built || f.words !== pack.words.length) failFilters(`filters.json is stale: made from the pack of ${String(f.built)} with ${String(f.words)} words, the pack is of ${pack.built} with ${pack.words.length} (re-run kosha/build/05b_filters.py)`);
  if (typeof f.bases !== 'object' || f.bases === null || !Array.isArray(f.filters)) failFilters('filters.json has no "bases" or "filters"');
  const bases = f.bases as Record<string, unknown>;
  for (const [id, want] of Object.entries(bases)) {
    const base = byId.get(id);
    if (base === undefined) failFilters(`filters.json is stale: its base ${id} is not in the catalogue (re-run kosha/build/05b_filters.py)`);
    if (!(FILTER_BASE_KINDS as readonly string[]).includes(base.kind)) failFilters(`${id}: a ${base.kind} card cannot be a base`);
    const have = baseFingerprint(base, pack);
    if (!Array.isArray(want) || want[0] !== have[0] || want[1] !== have[1]) failFilters(`filters.json is stale: the base ${id} has changed since it was made (re-run kosha/build/05b_filters.py)`);
  }
  return bases;
}

/** The filter cards themselves, once `checkFilterBases` has passed (the second half of `expandFilters`). */
function expandFilterRecords(raw: unknown, pack: KoshaPack, byId: ReadonlyMap<string, KoshaPrompt>, bases: Record<string, unknown>): KoshaPrompt[] {
  const f = raw as Partial<Record<keyof FilterFile, unknown>>;
  const seen = new Set<string>();
  return (f.filters as unknown[]).map((entry, at): KoshaPrompt => {
    if (typeof entry !== 'object' || entry === null) failFilters(`filters[${at}] is not an object`);
    const e = entry as Partial<Record<keyof FilterRecord, unknown>>;
    const id = e.id;
    if (typeof id !== 'string' || !id.startsWith(FILTER_PREFIX) || id.length <= FILTER_PREFIX.length) failFilters(`filters[${at}] has no id starting "${FILTER_PREFIX}"`);
    if (seen.has(id) || byId.has(id)) failFilters(`filter id ${id} appears twice`);
    seen.add(id);
    const base = typeof e.base === 'string' && e.base in bases ? byId.get(e.base) : undefined;
    if (base === undefined) failFilters(`${id}: base ${String(e.base)} is not one of the file's bases`);
    const cond = e.filter as Partial<KoshaFilter> | undefined;
    if (typeof cond !== 'object' || cond === null || (cond.type !== 'starts' && cond.type !== 'ends') || typeof cond.value !== 'string' || cond.value === '') failFilters(`${id}: no condition`);
    if (cond.tails !== undefined && (!Array.isArray(cond.tails) || cond.tails.length === 0 || !cond.tails.every((t) => typeof t === 'string' && t !== ''))) failFilters(`${id}: tails are not a list of endings`);
    if (typeof e.title !== 'string' || e.title.trim() === '') failFilters(`${id}: no title`);
    if (typeof e.label !== 'string' || e.label.trim() === '') failFilters(`${id}: no label`);
    if (typeof e.daily !== 'boolean') failFilters(`${id}: "daily" is not true or false`);
    const pick = e.pick;
    if (!Array.isArray(pick) || pick.length === 0) failFilters(`${id}: no members picked`);
    for (let i = 0; i < pick.length; i++) {
      if (!isIndex(pick[i], base.members.length) || (i > 0 && (pick[i] as number) <= (pick[i - 1] as number))) failFilters(`${id}: pick[${i}] = ${String(pick[i])} is not a rising index into ${base.id}'s ${base.members.length} members`);
    }
    const members = (pick as number[]).map((i) => base.members[i] as MemberRow);
    const words = new Set(members.map((m) => m[0]));
    if (!Array.isArray(e.jewels) || e.jewels.length === 0 || !e.jewels.every((j) => typeof j === 'number' && words.has(j))) failFilters(`${id}: a jewel is not one of its members`);
    const out: KoshaPrompt = { id, kind: FILTER_KIND, title: e.title, label: e.label, chip: null, gloss: base.gloss, daily: e.daily, members, jewels: e.jewels as number[], base: base.id, filter: cond as KoshaFilter };
    if (base.group !== undefined) out.group = base.group;
    return out;
  });
}

// ── The column files (v2.6) ──────────────────────────────────────────────────────────────────

/** `pack.columns.json`: `pack.json` by column. `stem[i]` is a number n when the stem is the nominative less its last n code units. */
export interface PackColumns {
  version: 1;
  built: string;
  /** The nominatives, joined by newlines. */
  nom: string;
  stem: readonly (number | string)[];
  /** One letter per row: m f n x, and a = mf, b = mn, c = fn, d = mfn. */
  gender: string;
  freq: readonly number[];
  refs: readonly string[];
  glosses: readonly string[];
}

/** One prompt of `catalog.columns.json`: the prompt without `members`, and its members by column. */
export interface PromptColumns extends Omit<KoshaPrompt, 'members'> {
  w: readonly number[];
  /** Rarity: the first member's, then each member's change from the one before. */
  r: readonly number[];
  ref: readonly number[];
  /** Position → gloss index, for the members whose gloss is not -1. */
  g: Readonly<Record<string, number>>;
  /** Position → headId, for the members that have one. */
  h: Readonly<Record<string, string>>;
}

const GENDER_CODE: Readonly<Record<string, string>> = { m: 'm', f: 'f', n: 'n', x: 'x', a: 'mf', b: 'mn', c: 'fn', d: 'mfn' };

/** Rows (pack) or members (catalogue) decoded between two pauses: no decode task over 50 ms at 4× CPU (performance review r13, verification). */
const DECODE_STEP = 8000;

/** `decodePack` in steps, for the loader to run between pauses. */
export function* decodePackSteps(raw: unknown): Generator<void, unknown, void> {
  const c = raw as Partial<PackColumns> | null;
  if (typeof c !== 'object' || c === null || typeof c.nom !== 'string' || !Array.isArray(c.stem) || typeof c.gender !== 'string' || !Array.isArray(c.freq)) return raw;
  const noms = c.nom.split('\n');
  if (noms.length !== c.stem.length || noms.length !== c.gender.length || noms.length !== c.freq.length) fail('pack.columns.json: its columns differ in length');
  const words: WordRow[] = new Array<WordRow>(noms.length);
  for (let i = 0; i < noms.length; i++) {
    const n = noms[i] as string;
    const st = c.stem[i];
    words[i] = [n, typeof st === 'number' ? n.slice(0, n.length - st) : (st as string), GENDER_CODE[c.gender.charAt(i)] ?? '?', c.freq[i] as number];
    if (i % DECODE_STEP === DECODE_STEP - 1) yield;
  }
  return { version: c.version, built: c.built, words, refs: c.refs, glosses: c.glosses };
}

/** `decodeCatalog` in steps, for the loader to run between pauses. */
export function* decodeCatalogSteps(raw: unknown): Generator<void, unknown, void> {
  if (!Array.isArray(raw)) return raw;
  const out: unknown[] = [];
  let since = 0;
  for (const q of raw as PromptColumns[]) {
    if (typeof q !== 'object' || q === null || !Array.isArray(q.w) || !Array.isArray(q.r) || !Array.isArray(q.ref)) {
      out.push(q);
      continue;
    }
    if (q.r.length !== q.w.length || q.ref.length !== q.w.length) fail(`catalog.columns.json: ${String(q.id)}: its member columns differ in length`);
    const { w, r, ref, g, h, ...rest } = q;
    let rar = 0;
    const members: MemberRow[] = w.map((word, i) => {
      rar = i === 0 ? (r[0] as number) : rar + (r[i] as number);
      return [word, rar, ref[i] as number, g?.[String(i)] ?? -1, h?.[String(i)] ?? null];
    });
    const p: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rest)) {
      p[k] = v;
      if (k === 'daily') p['members'] = members; // catalog.json's key order: … daily, members, jewels …
    }
    if (!('members' in p)) p['members'] = members;
    out.push(p);
    since += w.length;
    if (since >= DECODE_STEP) {
      since = 0;
      yield;
    }
  }
  return out;
}

function runSteps(steps: Generator<void, unknown, void>): unknown {
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/** The column pack back into `pack.json`'s rows. A file that is not what the schema says becomes a pack the checks refuse. */
export function decodePack(raw: unknown): unknown {
  return runSteps(decodePackSteps(raw));
}

/** The column catalogue back into `catalog.json`'s prompts (keys in the same order). */
export function decodeCatalog(raw: unknown): unknown {
  return runSteps(decodeCatalogSteps(raw));
}

let KOSHA: Kosha | null = null;
let LOADING: Promise<void> | null = null;

/** True once the pack is in memory. */
export function koshaReady(): boolean {
  return KOSHA !== null;
}

/** The pack. Throws when it has not been loaded: nothing may be played from half a word list. */
export function kosha(): Kosha {
  if (KOSHA === null) throw new Error('kośa pack: not loaded — await loadKosha() before asking for prompts');
  return KOSHA;
}

/**
 * Puts an already parsed pack, catalogue and (optionally) filter file in place (the loader's last step; tests may call it
 * with fixtures). A filter file that does not belong to this pack and catalogue throws; with `strict` false it is left
 * out instead (the error is logged) and the game plays without filter cards.
 */
export function installKosha(pack: unknown, catalog: unknown, filters?: unknown, strict = true): void {
  const steps = installSteps(pack, catalog, filters, strict);
  while (!steps.next().done) {
    /* the same steps the loader runs in separate tasks */
  }
}

/** `installKosha` in four steps (the pack's check, the catalogue's, the filter file's bases, the filter cards' expansion), for the loader to run in separate tasks. */
function* installSteps(pack: unknown, catalog: unknown, filters: unknown, strict: boolean): Generator<void, void, void> {
  const p = checkPack(pack);
  yield;
  const c = checkCatalog(catalog, p);
  const byId = new Map<string, KoshaPrompt>(c.map((e) => [e.id, e]));
  yield;
  let fl: KoshaPrompt[] = [];
  if (filters !== undefined) {
    try {
      const bases = checkFilterBases(filters, p, byId);
      yield;
      fl = expandFilterRecords(filters, p, byId, bases);
    } catch (err) {
      if (strict) throw err;
      console.error('[shabda-sagara]', err instanceof Error ? err.message : err);
      fl = [];
    }
  }
  for (const e of fl) byId.set(e.id, e);
  KOSHA = { pack: p, catalog: c, filters: fl, byId };
  if (fl.length > 0) KOSHA.filterFile = filters;
}

/** Outside a production build a stale filter file stops the load; a production build plays without its filter cards. */
const STRICT_FILTERS: boolean = process.env.NODE_ENV !== 'production';

const pause = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

/** Runs a decode between pauses (a pause first, then one after each step) and returns what it gives. */
async function stepped(steps: Generator<void, unknown, void>): Promise<unknown> {
  for (;;) {
    await pause();
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/**
 * Loads the three files (once; later calls return the same promise). They arrive as separate chunks and are
 * unpacked in separate tasks, and checked in three more (pack, catalogue, filter cards), so no single step holds the
 * page for long.
 * Rejects when a file cannot be fetched or is not what the schema says; a later call tries again.
 */
export function loadKosha(): Promise<void> {
  if (KOSHA !== null) return Promise.resolve();
  if (LOADING === null) {
    const packFile = import('./kosha/pack.columns.json');
    const catalogFile = import('./kosha/catalog.columns.json');
    const filterFile = import('./kosha/filters.json');
    catalogFile.catch(() => undefined); // reported through the await below, not as a stray rejection
    filterFile.catch(() => undefined);
    LOADING = (async () => {
      const pack = await stepped(decodePackSteps((await packFile).default));
      const catalog = await stepped(decodeCatalogSteps((await catalogFile).default));
      const filters: unknown = (await filterFile).default;
      const steps = installSteps(pack, catalog, filters, STRICT_FILTERS);
      do await pause();
      while (!steps.next().done);
    })().catch((err: unknown) => {
      LOADING = null;
      throw err;
    });
  }
  return LOADING;
}
