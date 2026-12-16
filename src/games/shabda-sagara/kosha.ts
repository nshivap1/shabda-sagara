/**
 * Śabdasāgaraḥ — loader for the game-local kośa pack (`kosha/pack.json`, `kosha/catalog.json`).
 *
 * The two files are the deep word lists behind the open prompts: attested words with a verified
 * nominative, and the prompts they answer (see `kosha/README.md` and PRD.md → Sanskrit rules).
 * They are large, so they are not part of the game's own chunk: `loadKosha()` imports them as two
 * lazy chunks, one after the other, and only then can `content.ts` answer anything about a kośa
 * prompt. Nothing here indexes anything: the rows are checked for shape and kept as they are.
 *
 * This file never changes a row. A row that is not what the schema says stops the load with an
 * error that names the row.
 */

export type KoshaKind = 'syn' | 'kind' | 'lore' | 'shape' | 'verb';
export const KOSHA_KINDS: readonly KoshaKind[] = ['syn', 'kind', 'lore', 'shape', 'verb'];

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
}

export interface Kosha {
  pack: KoshaPack;
  catalog: readonly KoshaPrompt[];
  byId: ReadonlyMap<string, KoshaPrompt>;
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
  const kinds: ReadonlySet<string> = new Set(KOSHA_KINDS);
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

/** Puts an already parsed pack and catalogue in place (the loader's last step; tests may call it with fixtures). */
export function installKosha(pack: unknown, catalog: unknown): void {
  const p = checkPack(pack);
  const c = checkCatalog(catalog, p);
  KOSHA = { pack: p, catalog: c, byId: new Map(c.map((e) => [e.id, e])) };
}

const pause = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

/**
 * Loads the two files (once; later calls return the same promise). They arrive as separate chunks and are
 * unpacked in separate tasks, with the shape check in a third, so no single step holds the page for long.
 * Rejects when a file cannot be fetched or is not what the schema says; a later call tries again.
 */
export function loadKosha(): Promise<void> {
  if (KOSHA !== null) return Promise.resolve();
  if (LOADING === null) {
    const packFile = import('./kosha/pack.json');
    const catalogFile = import('./kosha/catalog.json');
    catalogFile.catch(() => undefined); // reported through the await below, not as a stray rejection
    LOADING = (async () => {
      const pack: unknown = (await packFile).default;
      await pause();
      const catalog: unknown = (await catalogFile).default;
      await pause();
      installKosha(pack, catalog);
    })().catch((err: unknown) => {
      LOADING = null;
      throw err;
    });
  }
  return LOADING;
}
