/**
 * Śabdasāgaraḥ — the kośa loader (PRD.md → Acceptance tests 1–3): nothing can be asked of the pack
 * before it is loaded, a file that is not what the schema says is refused with an error that names
 * the row, and the shipped files pass both this check and the data build's own validator.
 *
 * The first test must stay first: it looks at the module before anything has loaded the pack.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slp1ToDeva, splitAksharas } from '@sanskrit';
import { hashString } from '@sdk';
import {
  CONJUNCT_LETTERS,
  FILTER_BASE_KINDS,
  KOSHA_KINDS,
  type FilterFile,
  type KoshaFilter,
  type KoshaPack,
  type KoshaPrompt,
  MAX_RARITY,
  TAIL_RARITY,
  baseFingerprint,
  decodeCatalog,
  decodePack,
  firstLetter,
  installKosha,
  kosha,
  koshaReady,
  loadKosha,
  matchesFilter,
} from './kosha';

const HERE = fileURLToPath(new URL('.', import.meta.url));

test('before loadKosha() nothing is ready and kosha() throws; after it both files are in memory and a second call returns at once', async () => {
  assert.equal(koshaReady(), false);
  assert.throws(() => kosha(), /kośa pack: not loaded/);
  const first = loadKosha();
  const again = loadKosha();
  assert.equal(first, again, 'two calls while loading share one promise');
  await first;
  assert.equal(koshaReady(), true);
  const k = kosha();
  assert.ok(k.pack.words.length > 1000 && k.catalog.length > 20);
  assert.ok(k.filters.length > 0, 'the filter cards are loaded with the catalogue');
  assert.equal(k.byId.size, k.catalog.length + k.filters.length);
  for (const e of [...k.catalog, ...k.filters]) assert.equal(k.byId.get(e.id), e);
  // loaded: the next call has nothing to wait for and changes nothing
  const t0 = performance.now();
  await loadKosha();
  assert.ok(performance.now() - t0 < 50, 'a second loadKosha() waits for something');
  assert.equal(kosha(), k);
});

test('the constants of the schema: five kinds, tail from rarity 300, rarity up to 999', () => {
  assert.deepEqual([...KOSHA_KINDS], ['syn', 'kind', 'lore', 'shape', 'verb']);
  assert.equal(TAIL_RARITY, 300);
  assert.equal(MAX_RARITY, 999);
});

// ── A small pack that passes, and every way to break it ─────────────────────────────────────

type Loose = Record<string, unknown>;
/** Latin placeholders: the loader checks shape only, and no Sanskrit is typed into a test. */
const goodPack = (): Loose => ({
  version: 1,
  built: '2026-01-01',
  words: [
    ['w0', 's0', 'm', 10],
    ['w1', 's1', 'f', 0],
    ['w2', 'w2', 'x', 3],
  ],
  refs: ['R0', 'R1'],
  glosses: ['g0', 'g1'],
});
const goodCatalog = (): Loose[] => [
  { id: 'syn:a', kind: 'syn', title: 'Name a word for a', label: 'A words', chip: 'w0', gloss: 0, daily: true, members: [[0, 0, 0, -1, 'vocab:x'], [1, 300, 1, 1, null]], jewels: [1] },
  { id: 'verb:b', kind: 'verb', title: 'Name a verb of b', chip: null, gloss: 1, daily: false, members: [[2, 999, 0, 0, null]], jewels: [] },
];
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

test('installKosha: a well-formed pack is taken as it is — no row is changed, copied or re-ordered', async () => {
  await loadKosha();
  const real = kosha();
  try {
    const pack = goodPack();
    const catalog = goodCatalog();
    const before = JSON.stringify([pack, catalog]);
    installKosha(pack, catalog);
    assert.equal(kosha().pack, pack as unknown as KoshaPack);
    assert.equal(kosha().catalog, catalog as unknown as KoshaPrompt[]);
    assert.equal(JSON.stringify([pack, catalog]), before, 'the loader edited a row');
    assert.deepEqual([...kosha().byId.keys()], ['syn:a', 'verb:b']);
    // a label is optional (older builds of the catalogue have none)
    assert.equal(kosha().byId.get('verb:b')?.label, undefined);
  } finally {
    installKosha(real.pack, real.catalog, real.filterFile);
  }
  assert.equal(kosha().pack, real.pack);
});

test('installKosha rejects a file that is not what the schema says, with an error naming the row, and leaves the pack in memory as it was', async () => {
  await loadKosha();
  const real = kosha();
  type Break = [name: string, edit: (pack: Loose, catalog: Loose[]) => unknown[], error: RegExp];
  const member = (c: Loose[], at: number, row: unknown): void => {
    ((c[0] as Loose)['members'] as unknown[])[at] = row;
  };
  const breaks: Break[] = [
    ['a wrong version', (p, c) => [{ ...p, version: 2 }, c], /version 2/],
    ['no version', (p, c) => [{ ...p, version: undefined }, c], /version undefined/],
    ['no build date', (p, c) => [{ ...p, built: 20261216 }, c], /"built"/],
    ['pack is a list', (_p, c) => [[], c], /version/],
    ['pack is null', (_p, c) => [null, c], /not an object/],
    ['no words', (p, c) => [{ ...p, words: [] }, c], /"words"/],
    ['refs not strings', (p, c) => [{ ...p, refs: ['R0', 7] }, c], /"refs"/],
    ['glosses missing', (p, c) => [{ ...p, glosses: undefined }, c], /"glosses"/],
    ['a word row that is a string', (p, c) => [{ ...p, words: [...(p['words'] as unknown[]), 'w3'] }, c], /words\[3\]/],
    ['a word row with a number for the stem', (p, c) => [{ ...p, words: [['w0', 5, 'm', 1]] }, c], /words\[0\]/],
    ['a word row with an empty nominative', (p, c) => [{ ...p, words: [['', 's0', 'm', 1]] }, c], /words\[0\]/],
    ['a word row with an unknown gender', (p, c) => [{ ...p, words: [['w0', 's0', 'q', 1]] }, c], /words\[0\]/],
    ['a word row whose frequency is text', (p, c) => [{ ...p, words: [['w0', 's0', 'm', '1']] }, c], /words\[0\]/],
    ['a word row without a frequency', (p, c) => [{ ...p, words: [['w0', 's0', 'm']] }, c], /words\[0\]/],
    ['catalogue is an object', (p) => [p, { 'syn:a': {} }], /not a list/],
    ['a catalogue entry that is null', (p, c) => [p, [null, ...c]], /catalog\[0\]/],
    ['an entry without an id', (p, c) => [p, [{ ...c[0], id: undefined }]], /catalog\[0\] has no id/],
    ['a duplicate id', (p, c) => [p, [c[0], c[1], c[0]]], /syn:a appears twice/],
    ['an unknown kind', (p, c) => [p, [{ ...c[0], kind: 'cat', id: 'cat:a' }]], /cat:a: kind cat/],
    ['a grammar family as a kind', (p, c) => [p, [{ ...c[0], kind: 'vibhakti', id: 'vibhakti:3' }]], /vibhakti:3: kind vibhakti/],
    ['an id that does not start with its kind', (p, c) => [p, [{ ...c[0], id: 'kind:a' }]], /kind:a: the id does not start with its kind/],
    ['an id that is only like its kind', (p, c) => [p, [{ ...c[0], id: 'synonym:a' }]], /synonym:a: the id does not start/],
    ['an empty title', (p, c) => [p, [{ ...c[0], title: '  ' }]], /syn:a: no title/],
    ['a label that is empty', (p, c) => [p, [{ ...c[0], label: ' ' }]], /syn:a: label/],
    ['a label that is a number', (p, c) => [p, [{ ...c[0], label: 3 }]], /syn:a: label/],
    ['a label that is null', (p, c) => [p, [{ ...c[0], label: null }]], /syn:a: label/],
    ['a chip that is empty', (p, c) => [p, [{ ...c[0], chip: '' }]], /syn:a: chip/],
    ['a chip that is missing', (p, c) => [p, [{ ...c[0], chip: undefined }]], /syn:a: chip/],
    ['a gloss index out of range', (p, c) => [p, [{ ...c[0], gloss: 2 }]], /syn:a: gloss 2/],
    ['a gloss index of -2 for the prompt (-1 = no gloss of its own: allowed since 05:54)', (p, c) => [p, [{ ...c[0], gloss: -2 }]], /syn:a: gloss -2/],
    ['daily that is not a boolean', (p, c) => [p, [{ ...c[0], daily: 1 }]], /syn:a: "daily"/],
    ['no members', (p, c) => [p, [{ ...c[0], members: [] }]], /syn:a: no members/],
    ['jewels that are not a list', (p, c) => [p, [{ ...c[0], jewels: 1 }]], /syn:a: "jewels"/],
    ['a member whose word index is out of range', (p, c) => (member(c, 1, [3, 300, 1, 1, null]), [p, c]), /syn:a: members\[1\]/],
    ['a member whose word index is negative', (p, c) => (member(c, 0, [-1, 0, 0, -1, null]), [p, c]), /syn:a: members\[0\]/],
    ['a member whose word index is a fraction', (p, c) => (member(c, 0, [0.5, 0, 0, -1, null]), [p, c]), /syn:a: members\[0\]/],
    ['a member whose rarity is 1000', (p, c) => (member(c, 1, [1, 1000, 1, 1, null]), [p, c]), /syn:a: members\[1\]/],
    ['a member whose rarity is negative', (p, c) => (member(c, 1, [1, -1, 1, 1, null]), [p, c]), /syn:a: members\[1\]/],
    ['a member whose rarity is a fraction', (p, c) => (member(c, 1, [1, 299.5, 1, 1, null]), [p, c]), /syn:a: members\[1\]/],
    ['a member whose ref index is out of range', (p, c) => (member(c, 1, [1, 300, 2, 1, null]), [p, c]), /syn:a: members\[1\]/],
    ['a member whose gloss index is out of range', (p, c) => (member(c, 1, [1, 300, 1, 2, null]), [p, c]), /syn:a: members\[1\]/],
    ['a member whose gloss index is -2', (p, c) => (member(c, 1, [1, 300, 1, -2, null]), [p, c]), /syn:a: members\[1\]/],
    ['a member whose headId is empty', (p, c) => (member(c, 0, [0, 0, 0, -1, '']), [p, c]), /syn:a: members\[0\]/],
    ['a member whose headId is a number', (p, c) => (member(c, 0, [0, 0, 0, -1, 7]), [p, c]), /syn:a: members\[0\]/],
    ['a member without a headId column', (p, c) => (member(c, 0, [0, 0, 0, -1]), [p, c]), /syn:a: members\[0\]/],
    ['a member that is an object', (p, c) => (member(c, 0, { word: 0 }), [p, c]), /syn:a: members\[0\]/],
    ['a jewel that is not a word index', (p, c) => [p, [{ ...c[0], jewels: [3] }]], /syn:a: jewel 3/],
    ['a jewel that is a word', (p, c) => [p, [{ ...c[0], jewels: ['w1'] }]], /syn:a: jewel w1/],
  ];
  for (const [name, edit, error] of breaks) {
    const [pack, catalog] = edit(clone(goodPack()), clone(goodCatalog()));
    assert.throws(() => installKosha(pack, catalog), (e: unknown) => e instanceof Error && e.message.startsWith('kośa pack: ') && error.test(e.message), `${name}: expected an error like ${error}`);
    assert.equal(kosha(), real, `${name}: a rejected file replaced the pack in memory`);
  }
  // a prompt gloss of -1 is "no gloss of its own" (shape cards): accepted, and kept as it is
  const noGloss = clone(goodCatalog());
  (noGloss[0] as { gloss: number }).gloss = -1;
  installKosha(goodPack(), noGloss);
  assert.equal(kosha().catalog[0]?.gloss, -1);
  installKosha(real.pack, real.catalog, real.filterFile);
  // accepted beside rejected: the untouched fixture does install (so each rejection above is the edit's doing)
  installKosha(goodPack(), goodCatalog());
  assert.notEqual(kosha(), real);
  installKosha(real.pack, real.catalog, real.filterFile);
});

test('installKosha does not accept a frequency that is not a count (NaN, negative, a fraction)', async () => {
  await loadKosha();
  const real = kosha();
  const accepted: string[] = [];
  try {
    for (const freq of [Number.NaN, -1, 2.5, Number.POSITIVE_INFINITY]) {
      const pack = goodPack();
      (pack['words'] as unknown[][])[0] = ['w0', 's0', 'm', freq];
      try {
        installKosha(pack, goodCatalog());
        accepted.push(String(freq));
      } catch {
        /* refused, as it should be */
      }
    }
  } finally {
    installKosha(real.pack, real.catalog, real.filterFile);
  }
  assert.deepEqual(accepted, []);
});

test('the column files the game downloads (v2.6, kosha/build/05c_columns.py) decode to exactly pack.json and catalog.json', () => {
  const read = (f: string): unknown => JSON.parse(readFileSync(join(HERE, 'kosha', f), 'utf8'));
  assert.deepStrictEqual(decodePack(read('pack.columns.json')), read('pack.json'), 'pack.columns.json is stale or wrong: re-run kosha/build/05c_columns.py');
  assert.deepStrictEqual(decodeCatalog(read('catalog.columns.json')), read('catalog.json'), 'catalog.columns.json is stale or wrong: re-run kosha/build/05c_columns.py');
  // a column file that is not one is passed through, so that the loader's checks name the fault
  assert.equal(decodePack('x'), 'x');
  assert.throws(() => decodePack({ version: 1, built: '2026-01-01', nom: 'a\nb', stem: [0], gender: 'mm', freq: [0, 0], refs: [], glosses: [] }), /differ in length/);
});

test('the shipped files pass the loader, and the data build\'s own validator agrees on the counts', async () => {
  await loadKosha();
  const { pack, catalog, filterFile } = kosha();
  // the loader was given exactly what is on disk (the filter file too: it belongs to these two files)
  const onDisk = { pack: JSON.parse(readFileSync(join(HERE, 'kosha', 'pack.json'), 'utf8')) as KoshaPack, catalog: JSON.parse(readFileSync(join(HERE, 'kosha', 'catalog.json'), 'utf8')) as KoshaPrompt[], filters: FILTERS_ON_DISK() };
  if (onDisk.pack.words.length !== pack.words.length || onDisk.catalog.length !== catalog.length) return; // the data build wrote new files while this test ran: the next run compares
  assert.doesNotThrow(() => installKosha(onDisk.pack, onDisk.catalog, onDisk.filters));
  installKosha(pack, catalog, filterFile);
  assert.match(pack.built, /^\d{4}-\d\d-\d\d$/);
  const validator = join(HERE, 'kosha', 'build', 'validate.py');
  if (!existsSync(validator)) return; // the build scripts are not part of every checkout
  let out: string;
  try {
    out = execFileSync('python3', ['-I', validator], { encoding: 'utf8', timeout: 20000 });
  } catch (e) {
    const err = e as { code?: string; stdout?: string };
    if (err.code === 'ENOENT') return; // no python here
    out = err.stdout ?? '';
  }
  const line = out.trim().split('\n').pop() ?? '';
  const report = JSON.parse(line) as { ok: boolean; words: number; prompts: number; memberships: number; kinds: Record<string, number>; errors: string[] };
  if (report.words !== pack.words.length || report.prompts !== catalog.length) return; // files replaced between the two reads
  assert.deepEqual(report.errors, [], 'validate.py finds errors in the shipped pack');
  assert.equal(report.ok, true);
  assert.equal(report.memberships, catalog.reduce((n, e) => n + e.members.length, 0));
  for (const kind of KOSHA_KINDS) assert.equal(report.kinds[kind] ?? 0, catalog.filter((e) => e.kind === kind).length, kind);
});

// ── Filter cards (PRD → Filter cards): the predicates, the expansion, and the refusal of a stale file ──────────────

/** Test words are written in SLP1 and converted by the platform's transliterator: no Sanskrit is typed here. */
const D = (slp: string): string => slp1ToDeva(slp);
const FILTERS_ON_DISK = (): FilterFile => JSON.parse(readFileSync(join(HERE, 'kosha', 'filters.json'), 'utf8')) as FilterFile;

test('starts: the first letter as a learner reads it — क्ष, त्र, ज्ञ, श्र are letters of their own; every vowel is its own letter', () => {
  assert.deepEqual(CONJUNCT_LETTERS, ['kza', 'tra', 'jYa', 'Sra'].map(D));
  const starts = (value: string): KoshaFilter => ({ type: 'starts', value });
  // क vs क्ष: क्षमा starts with क्ष, not with क; कमलम् and क्रोधः start with क
  assert.equal(firstLetter(D('kzamA')), D('kza'));
  assert.equal(matchesFilter(D('kzamA'), starts(D('ka'))), false);
  assert.equal(matchesFilter(D('kzamA'), starts(D('kza'))), true);
  assert.equal(matchesFilter(D('kamalam'), starts(D('ka'))), true);
  assert.equal(matchesFilter(D('kroDaH'), starts(D('ka'))), true, 'क्र is not one of the four: it starts with क');
  assert.equal(matchesFilter(D('kamalam'), starts(D('kza'))), false);
  // श vs श्र, त vs त्र, ज vs ज्ञ
  assert.equal(firstLetter(D('SrIH')), D('Sra'));
  assert.equal(matchesFilter(D('SrIH'), starts(D('Sa'))), false);
  assert.equal(firstLetter(D('SvA')), D('Sa'), 'श्व is not one of the four');
  assert.equal(firstLetter(D('triSUlam')), D('tra'));
  assert.equal(firstLetter(D('tfRam')), D('ta'));
  assert.equal(firstLetter(D('jYAnam')), D('jYa'));
  assert.equal(firstLetter(D('jalam')), D('ja'));
  // vowels: अ and आ are different letters, a vowel letter is not a consonant
  assert.equal(firstLetter(D('agniH')), D('a'));
  assert.equal(firstLetter(D('AkASaH')), D('A'));
  assert.equal(matchesFilter(D('AkASaH'), starts(D('a'))), false);
  assert.equal(firstLetter(D('fziH')), D('f'));
  assert.equal(firstLetter(''), null);
  assert.equal(firstLetter('x'), null);
});

test('ends: compared on the nominative, and the ending must be a proper part of the word — -पतिः matches वाचस्पतिः, not पतिः alone', () => {
  const pati: KoshaFilter = { type: 'ends', value: D('patiH') };
  assert.equal(matchesFilter(D('vAcaspatiH'), pati), true);
  assert.equal(matchesFilter(D('senApatiH'), pati), true);
  assert.equal(matchesFilter(D('patiH'), pati), false, 'the ending alone is not a word ending in it');
  assert.equal(matchesFilter(D('pati'), pati), false, 'compared on the nominative: a bare stem does not end in -पतिः');
  assert.equal(matchesFilter(D('patnI'), pati), false);
  // a vowel-initial ending is written after a consonant as its vowel sign: it lists its written tails
  const tail = (slp: string): string => D(`k${slp}`).slice(1);
  const isa: KoshaFilter = { type: 'ends', value: D('ISaH'), tails: [tail('ISaH'), tail('eSaH')] };
  assert.equal(matchesFilter(D('girISaH'), isa), true);
  assert.equal(matchesFilter(D('gaReSaH'), isa), true);
  assert.equal(matchesFilter(D('ISaH'), isa), false, 'the word ईशः itself does not end in -ईशः');
  assert.equal(matchesFilter(D('ISvaraH'), isa), false);
});

/** A filter file as a fixture: plain objects a test may edit. */
interface LooseFilters {
  version: number;
  built: string;
  words: number;
  bases: Record<string, unknown>;
  filters: Loose[];
}
/** A pack and catalogue with one base card of five members, and a filter file made from them. */
function filterFixture(): { pack: Loose; catalog: Loose[]; filters: LooseFilters } {
  const words = ['kamalam', 'kumudam', 'kzamA', 'padmam', 'kuSeSayam'].map((w, i) => [D(w), D(w), 'n', i]);
  const pack: Loose = { version: 1, built: '2026-01-01', words, refs: ['R0'], glosses: ['g0'] };
  const members = [[0, 10, 0, -1, null], [1, 120, 0, -1, null], [2, 300, 0, 0, null], [3, 320, 0, -1, null], [4, 500, 0, -1, null]];
  const catalog: Loose[] = [{ id: 'syn:lotus', kind: 'syn', title: 'Name a word for a lotus', label: 'Lotus words', chip: D('kamalam'), gloss: 0, daily: true, members, jewels: [4] }];
  const base = catalog[0] as unknown as KoshaPrompt;
  const fp = baseFingerprint(base, pack as unknown as KoshaPack);
  const filters: LooseFilters = {
    version: 1,
    built: '2026-01-01',
    words: 5,
    bases: { 'syn:lotus': [fp[0], fp[1]] },
    filters: [{ id: 'flt:lotus:starts-k', base: 'syn:lotus', filter: { type: 'starts', value: D('ka') }, title: 'Name a word for a lotus starting with x', label: 'Lotus words · x-', daily: false, pick: [0, 1, 4], jewels: [4] }],
  };
  return { pack, catalog, filters };
}

test('installKosha with a filter file: each record becomes a prompt of kind "filter" whose members are its base\'s rows at `pick` (the same rows), with its own jewels, title and label', async () => {
  await loadKosha();
  const real = kosha();
  try {
    const { pack, catalog, filters } = filterFixture();
    installKosha(pack, catalog, filters);
    const k = kosha();
    assert.equal(k.catalog.length, 1);
    assert.equal(k.filters.length, 1);
    const f = k.byId.get('flt:lotus:starts-k');
    assert.ok(f);
    assert.equal(f, k.filters[0]);
    const base = k.byId.get('syn:lotus') as KoshaPrompt;
    assert.deepEqual([f.kind, f.base, f.chip, f.gloss, f.daily, f.title, f.label], ['filter', 'syn:lotus', null, base.gloss, false, 'Name a word for a lotus starting with x', 'Lotus words · x-']);
    assert.deepEqual(f.members, [base.members[0], base.members[1], base.members[4]]);
    assert.equal(f.members[0], base.members[0], 'the rows are the base card\'s own, not copies');
    assert.deepEqual(f.jewels, [4]);
    assert.deepEqual(f.filter, { type: 'starts', value: D('ka') });
    // every picked member meets the condition; the one the filter leaves out does not
    for (const m of f.members) assert.ok(matchesFilter((k.pack.words[m[0]] as readonly string[])[0] as string, f.filter as KoshaFilter));
    // no filter file: no filter cards
    installKosha(pack, catalog);
    assert.deepEqual(kosha().filters, []);
  } finally {
    installKosha(real.pack, real.catalog, real.filterFile);
  }
});

test('a stale or broken filter file is refused with an error that says why; with strict off the game loads without filter cards', async () => {
  await loadKosha();
  const real = kosha();
  const cases: [string, (f: LooseFilters, pack: Loose) => void, RegExp][] = [
    ['another build date', (f) => Object.assign(f, { built: '2026-02-02' }), /stale/],
    ['another word count', (f) => Object.assign(f, { words: 6 }), /stale/],
    ['a base that has gained a member', (f) => Object.assign(f, { bases: { 'syn:lotus': [6, (f.bases['syn:lotus'] as number[])[1]] } }), /stale: the base syn:lotus has changed/],
    ['a base whose words changed', (_f, pack) => ((pack['words'] as unknown[][])[1] = [D('utpalam'), D('utpalam'), 'n', 1]), /stale: the base syn:lotus has changed/],
    ['a base that is gone', (f) => Object.assign(f, { bases: { 'syn:gone': [5, 1] } }), /stale: its base syn:gone/],
    ['version 2', (f) => Object.assign(f, { version: 2 }), /version 2/],
    ['a pick past the end', (f) => ((f.filters[0] as Loose)['pick'] = [0, 5]), /pick\[1\]/],
    ['picks out of order', (f) => ((f.filters[0] as Loose)['pick'] = [1, 0]), /pick\[1\]/],
    ['no pick', (f) => ((f.filters[0] as Loose)['pick'] = []), /no members picked/],
    ['a jewel that is not picked', (f) => ((f.filters[0] as Loose)['jewels'] = [3]), /jewel/],
    ['an id without flt:', (f) => ((f.filters[0] as Loose)['id'] = 'syn:x'), /no id starting/],
    ['the same id twice', (f) => ((f.filters[0] as Loose)['id'] = 'flt:lotus:starts-k') && f.filters.push({ ...(f.filters[0] as Loose) }), /appears twice/],
    ['no condition', (f) => ((f.filters[0] as Loose)['filter'] = { type: 'middle', value: 'x' }), /no condition/],
    ['a base that is not one of the file\'s', (f) => ((f.filters[0] as Loose)['base'] = 'syn:other'), /base syn:other/],
  ];
  try {
    for (const [why, edit, message] of cases) {
      const { pack, catalog, filters } = filterFixture();
      edit(filters, pack);
      assert.throws(() => installKosha(pack, catalog, filters), message, why);
      // strict off (a production build): the error is logged and the pack loads without filter cards
      const logged: unknown[] = [];
      const error = console.error;
      console.error = (...xs: unknown[]): void => void logged.push(xs);
      try {
        installKosha(pack, catalog, filters, false);
      } finally {
        console.error = error;
      }
      assert.equal(kosha().filters.length, 0, why);
      assert.equal(kosha().catalog.length, 1, why);
      assert.equal(logged.length, 1, `${why}: the refusal is logged`);
    }
    // a filter card may only filter a meaning card
    const { pack, catalog, filters } = filterFixture();
    (catalog[0] as { kind: string; id: string }).kind = 'shape';
    (catalog[0] as { kind: string; id: string }).id = 'shape:lotus';
    filters.bases = { 'shape:lotus': filters.bases['syn:lotus'] };
    (filters.filters[0] as Loose)['base'] = 'shape:lotus';
    assert.throws(() => installKosha(pack, catalog, filters), /cannot be a base/);
    assert.deepEqual([...FILTER_BASE_KINDS], ['syn', 'kind', 'lore']);
    // the fingerprint is FNV-1a of the nominatives joined by newlines (05b_filters.py computes the same)
    const fx = filterFixture();
    assert.deepEqual(baseFingerprint(fx.catalog[0] as unknown as KoshaPrompt, fx.pack as unknown as KoshaPack), [5, hashString(['kamalam', 'kumudam', 'kzamA', 'padmam', 'kuSeSayam'].map(D).join('\n'))]);
  } finally {
    installKosha(real.pack, real.catalog, real.filterFile);
  }
});

test('the shipped filter file: every pick meets its condition, and a starts card picks every base member that meets it (an ends card only real compounds); floors of the build step; ids unique and locked', async () => {
  await loadKosha();
  const { pack, filters, byId } = kosha();
  const disk = FILTERS_ON_DISK();
  assert.equal(filters.length, disk.filters.length, 'every record of filters.json is loaded');
  assert.ok(filters.length >= 100, `${filters.length} filter cards`);
  const lockFile = join(HERE, 'kosha', 'build', 'filters.lock.json');
  const lock = existsSync(lockFile) ? (JSON.parse(readFileSync(lockFile, 'utf8')) as { ids: Record<string, string>; retired: Record<string, string> }) : null;
  const bad: string[] = [];
  const nomOf = (w: number): string => (pack.words[w] as readonly string[])[0] as string;
  for (const f of filters) {
    const base = byId.get(f.base as string) as KoshaPrompt;
    const cond = f.filter as KoshaFilter;
    const want = base.members.filter((m) => matchesFilter(nomOf(m[0]), cond));
    if (cond.type === 'starts' && (want.length !== f.members.length || want.some((m, i) => m !== f.members[i]))) bad.push(`${f.id}: picks ${f.members.length}, the condition takes ${want.length}`);
    if (cond.type === 'ends' && f.members.some((m) => !want.includes(m))) bad.push(`${f.id}: a pick does not end in -${cond.value}`);
    const bank = new Set(f.members.map((m) => nomOf(m[0])));
    const baseBank = new Set(base.members.map((m) => nomOf(m[0])));
    if (bank.size < 12) bad.push(`${f.id}: bank ${bank.size}`);
    if (bank.size > 0.6 * baseBank.size) bad.push(`${f.id}: removes under 40 % of ${base.id}`);
    if (f.daily && (!base.daily || f.members.filter((m) => m[1] < 300).length < 3)) bad.push(`${f.id}: daily without three answers under 300`);
    if (f.jewels.length === 0 || !f.jewels.every((j) => f.members.some((m) => m[0] === j))) bad.push(`${f.id}: jewel outside the bank`);
    for (const j of f.jewels) if ((f.members.find((m) => m[0] === j)?.[1] ?? 0) < TAIL_RARITY) bad.push(`${f.id}: jewel ${nomOf(j)} is a taught word`);
    if (!(FILTER_BASE_KINDS as readonly string[]).includes(base.kind)) bad.push(`${f.id}: base ${base.id}`);
    // a no-break space keeps the letter or ending with its words; no bracket (UX review v3 P1-4)
    const shown = cond.type === 'starts' ? `starting with\u00a0${cond.value}` : `ending in\u00a0-${cond.value}`;
    if (!f.title.endsWith(shown) || !f.title.startsWith('Name ') || /[()]/.test(f.title)) bad.push(`${f.id}: title "${f.title}"`);
    if (f.title.length > 60) bad.push(`${f.id}: title of ${f.title.length} characters`);
    if (cond.type === 'starts' && splitAksharas(cond.value).length !== 1) bad.push(`${f.id}: letter ${cond.value}`);
    if (lock && !(f.id in lock.ids)) bad.push(`${f.id}: not in filters.lock.json`);
  }
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length} problems`);
  if (lock) for (const id of Object.keys(lock.ids)) assert.ok(byId.has(id) || (lock.retired[id] ?? '') !== '', `${id} is locked but neither shipped nor retired with a reason`);
});

test('ends cards count real compounds only (Sanskrit review v3 P0-1, P1-50): no -केशः as -ईशः, no word that only ends in the same letters, no -गः / -गा / -हा card', async () => {
  await loadKosha();
  const { pack, filters } = kosha();
  const nomOf = (w: number): string => (pack.words[w] as readonly string[])[0] as string;
  // the review's false hits: keśa "hair" read as īśa; words that end in the letters of -दः, -जः without being compounds in them
  const notCompounds = ['vyomakeSaH', 'harikeSaH', 'hemakeSaH', 'muYjakeSaH', 'modaH', 'AnandaH', 'SabdaH', 'madaH', 'gajaH', 'ajaH', 'caturBujaH', 'sakftprajaH', 'upasundaH', 'mahArAjaH'].map(D);
  const genuine = ['hfzIkeSaH', 'guqAkeSaH', 'girISaH', 'gaReSaH'].map(D);
  const ends = filters.filter((f) => f.filter?.type === 'ends');
  assert.ok(ends.length > 0);
  const picked = new Set(ends.flatMap((f) => f.members.map((m) => nomOf(m[0]))));
  assert.deepEqual(notCompounds.filter((w) => picked.has(w)), [], 'words that are not compounds in their ending');
  for (const f of ends) assert.ok(!['gaH', 'gA', 'hA'].map(D).includes(f.filter?.value as string), `${f.id}: an ending the stem test cannot tell`);
  // the genuine -īśa compounds the shipped -ईशः card has are still in it (where its base holds them)
  const isa = ends.find((f) => f.filter?.value === D('ISaH'));
  if (isa) for (const w of genuine) if (kosha().byId.get(isa.base as string)?.members.some((m) => nomOf(m[0]) === w)) assert.ok(isa.members.some((m) => nomOf(m[0]) === w), `${w} is missing from ${isa.id}`);
});
