// Gates for the filter cards (kosha/filters.json, written by 05b_filters.py). Run from the repository root after 05b:
//   node --import tsx src/games/shabda-sagara/kosha/build/gates_filters.mts
// Fails (exit 1) on: a file the game's loader refuses; a pick that does not meet its written condition, or (a starts card) a
// base member that meets it and is not picked (an ends card picks only real compounds: 05b's stem rule); a floor broken (bank 12, 40 % removed, jewel in the bank and a tail word, daily = 3 under rarity 300);
// a sensitive member; a string that is not valid NFC Devanagari; a title over 60 characters; a letter on more than a fifth of
// the starts cards; a locked id that is neither shipped nor retired with a reason; more than 60 KB gzip. Writes
// $KOSHA_WORK/tmp/gates_filters.json.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { validateDeva } from '@sanskrit';
import { type FilterFile, type KoshaFilter, type KoshaPrompt, filterTails, installKosha, kosha, matchesFilter } from '../../kosha';

const W = process.env.KOSHA_WORK ?? '/home/claude/kosha-work';
const HERE = new URL('.', import.meta.url).pathname;
const read = (f: string): string => readFileSync(HERE + f, 'utf8');
const raw = readFileSync(HERE + '../filters.json');
const file = JSON.parse(raw.toString('utf8')) as FilterFile;
const fails: Record<string, string[]> = {};
const fail = (gate: string, line: string): void => void (fails[gate] ??= []).push(line);

try {
  installKosha(JSON.parse(read('../pack.json')), JSON.parse(read('../catalog.json')), file);
} catch (e) {
  fail('loader', e instanceof Error ? e.message : String(e));
}
const { pack, filters, byId } = kosha();
const nom = (w: number): string => (pack.words[w] as readonly string[])[0] as string;
const sens = JSON.parse(read('curated/sensitive.json')) as { words: { sa: string }[]; rule_fragments?: { contains?: string[]; except?: Record<string, unknown> } };
const extra = existsSync(HERE + 'sensitive-extra.json') ? (JSON.parse(read('sensitive-extra.json')) as { words: { sa: string }[] }).words : [];
const SENS = new Set([...sens.words, ...extra].map((x) => x.sa));
const FRAG = sens.rule_fragments?.contains ?? [];
const EXC = new Set(Object.keys(sens.rule_fragments?.except ?? {}));
const sensitive = (sa: string): boolean => SENS.has(sa) || (!EXC.has(sa) && FRAG.some((f) => sa.includes(f)));
const devaOk = (s: string | undefined): boolean => s !== undefined && s === s.normalize('NFC') && (s.match(/[\u0900-\u097f]+/g) ?? []).every((run) => validateDeva(run).ok || /^[\u093e-\u094d\u0902\u0903]/.test(run));

const letters = new Map<string, number>();
for (const f of filters) {
  const base = byId.get(f.base as string) as KoshaPrompt;
  const cond = f.filter as KoshaFilter;
  const want = base.members.filter((m) => matchesFilter(nom(m[0]), cond));
  if (cond.type === 'starts' && (want.length !== f.members.length || want.some((m, i) => m !== f.members[i]))) fail('predicate', `${f.id}: ${f.members.length} picked, the condition takes ${want.length}`);
  if (cond.type === 'ends' && f.members.some((m) => !want.includes(m))) fail('predicate', `${f.id}: a pick does not end in -${cond.value}`);
  const bank = new Set(f.members.map((m) => nom(m[0])));
  if (bank.size < 12) fail('floors', `${f.id}: bank ${bank.size}`);
  if (bank.size > 0.6 * new Set(base.members.map((m) => nom(m[0]))).size) fail('floors', `${f.id}: removes under 40 %`);
  if (f.daily !== (base.daily && f.members.filter((m) => m[1] < 300).length >= 3)) fail('floors', `${f.id}: daily is ${f.daily}`);
  for (const j of f.jewels) {
    const m = f.members.find((x) => x[0] === j);
    if (!m || m[1] < 300) fail('floors', `${f.id}: jewel ${nom(j)} is not a tail word of the bank`);
  }
  for (const m of f.members) if (sensitive(nom(m[0]))) fail('sensitive', `${f.id}: ${nom(m[0])}`);
  for (const s of [f.title, f.label, cond.value, ...filterTails(cond)]) if (!devaOk(s)) fail('deva', `${f.id}: ${s}`);
  if (f.title.length > 60) fail('title', `${f.id}: ${f.title.length} characters`);
  if (cond.type === 'starts') letters.set(cond.value, (letters.get(cond.value) ?? 0) + 1);
}
const starts = [...letters.values()].reduce((a, b) => a + b, 0);
for (const [l, n] of letters) if (n > starts / 5) fail('spread', `${l} on ${n} of ${starts} starts cards`);
const lock = JSON.parse(read('filters.lock.json')) as { ids: Record<string, string>; retired: Record<string, string> };
for (const f of filters) if (!(f.id in lock.ids)) fail('lock', `${f.id} is not locked`);
for (const id of Object.keys(lock.ids)) if (!byId.has(id) && !(lock.retired[id] ?? '').trim()) fail('lock', `${id} is locked, not shipped and not retired with a reason`);
const gz = gzipSync(raw, { level: 9 }).length;
if (gz > 60_000) fail('size', `${gz} bytes gzip`);

const res = { cards: filters.length, daily: filters.filter((f) => f.daily).length, gzip: gz, raw: raw.length, letters: Object.fromEntries([...letters].sort((a, b) => b[1] - a[1])), fails };
writeFileSync(W + '/tmp/gates_filters.json', JSON.stringify(res, null, 1));
const n = Object.values(fails).reduce((a, b) => a + b.length, 0);
console.log(JSON.stringify({ ok: n === 0, cards: res.cards, daily: res.daily, gzip: gz, failures: Object.fromEntries(Object.entries(fails).map(([k, v]) => [k, v.slice(0, 5)])) }));
if (n > 0) process.exit(1);
