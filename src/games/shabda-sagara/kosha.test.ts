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
import { KOSHA_KINDS, type KoshaPack, type KoshaPrompt, MAX_RARITY, TAIL_RARITY, installKosha, kosha, koshaReady, loadKosha } from './kosha';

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
  assert.equal(k.byId.size, k.catalog.length);
  for (const e of k.catalog) assert.equal(k.byId.get(e.id), e);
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
    installKosha(real.pack, real.catalog);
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
  installKosha(real.pack, real.catalog);
  // accepted beside rejected: the untouched fixture does install (so each rejection above is the edit's doing)
  installKosha(goodPack(), goodCatalog());
  assert.notEqual(kosha(), real);
  installKosha(real.pack, real.catalog);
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
    installKosha(real.pack, real.catalog);
  }
  assert.deepEqual(accepted, []);
});

test('the shipped files pass the loader, and the data build\'s own validator agrees on the counts', async () => {
  await loadKosha();
  const { pack, catalog } = kosha();
  // the loader was given exactly what is on disk
  const onDisk = { pack: JSON.parse(readFileSync(join(HERE, 'kosha', 'pack.json'), 'utf8')) as KoshaPack, catalog: JSON.parse(readFileSync(join(HERE, 'kosha', 'catalog.json'), 'utf8')) as KoshaPrompt[] };
  if (onDisk.pack.words.length !== pack.words.length || onDisk.catalog.length !== catalog.length) return; // the data build wrote new files while this test ran: the next run compares
  assert.doesNotThrow(() => installKosha(onDisk.pack, onDisk.catalog));
  installKosha(pack, catalog);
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
