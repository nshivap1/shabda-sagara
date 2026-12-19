// Quality gates for the shipped pack, run with the PLATFORM utilities, and the 400-word learner test.
// Run from the repository root (after dump_platform.mts):  node --import tsx src/games/shabda-sagara/kosha/build/gates.mts
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { validateDeva, spellingKey, splitAksharas, devaToSlp1 } from '@sanskrit';
const W = process.env.KOSHA_WORK ?? '/home/claude/kosha-work';
const HERE = new URL('.', import.meta.url).pathname;
const packRaw = readFileSync(HERE + '../pack.json'); const catRaw = readFileSync(HERE + '../catalog.json');
const pack = JSON.parse(packRaw.toString('utf8')); const cat: any[] = JSON.parse(catRaw.toString('utf8'));
const plat = JSON.parse(readFileSync(W + '/tmp/platform2.json', 'utf8'));
const res: any = { sizes: { pack_raw: packRaw.length, pack_gzip: gzipSync(packRaw, { level: 9 }).length, catalog_raw: catRaw.length, catalog_gzip: gzipSync(catRaw, { level: 9 }).length } };
// 1. every string passes validateDeva and is NFC
const bad: string[] = []; let checked = 0;
for (const w of pack.words) for (const s of [w[0], w[1]]) { checked++; const v = validateDeva(s); if (!v.ok || s !== s.normalize('NFC')) bad.push(s); }
res.validateDeva = { strings: checked, failures: bad.length, list: bad.slice(0, 20) };
// 2. no duplicate member in a prompt (by word and by spelling key)
const dups: string[] = [];
for (const c of cat) { const a = new Set<number>(), b = new Set<string>(); for (const m of c.members) { const k = spellingKey(pack.words[m[0]][0]); if (a.has(m[0]) || b.has(k)) dups.push(c.id + ':' + pack.words[m[0]][0]); a.add(m[0]); b.add(k); } }
res.duplicates = { count: dups.length, list: dups.slice(0, 20) };
// 3. every headId names a real platform item whose form is the member word
const V = new Map(plat.vocab.map((v: any) => [v.id, v])), D = new Map(plat.dhatus.map((d: any) => [d.id, d])), X = new Map(plat.prefixed.map((x: any) => [x.id, x])), S = new Map(plat.shabda.map((s: any) => [s.id, s]));
const unresolved: string[] = []; let heads = 0;
for (const c of cat) for (const m of c.members) {
  const h: string | null = m[4]; if (!h) continue; heads++; const w = pack.words[m[0]][0]; let ok = false; let mm;
  if ((mm = /^vocab:(.+)$/.exec(h))) { const v: any = V.get(mm[1]); ok = !!v && spellingKey(v.sa) === spellingKey(w); }
  else if ((mm = /^dhatu:prefixed:(.+)$/.exec(h))) { const x: any = X.get(mm[1]); ok = !!x && x.lat3s === w; }
  else if ((mm = /^dhatu:(.+):lat\.([PA])\.1\.1$/.exec(h))) { const d: any = D.get(mm[1]); ok = !!d && (mm[2] === 'P' ? d.latP : d.latA)[0] === w; }
  else if ((mm = /^shabda:(.+):1\.1$/.exec(h))) { const s: any = S.get(mm[1]); ok = !!s && (Array.isArray(s.nom) ? s.nom : [s.nom]).includes(w); }
  if (!ok) unresolved.push(c.id + ' ' + w + ' ' + h);
}
res.headIds = { checked: heads, unresolved: unresolved.length, list: unresolved.slice(0, 20) };
// 4. order rules
const order: string[] = [];
for (const c of cat) {
  if (c.chip && pack.words[c.members[0][0]][0] !== c.chip) order.push(c.id + ': chip is not member #1');
  let headless = false; for (const m of c.members) { if (!m[4]) headless = true; else if (m[1] < 100 && headless) { order.push(c.id + ': level-1 head after a headless member: ' + pack.words[m[0]][0]); break; } }
  for (let i = 1; i < c.members.length; i++) if (c.members[i][1] < c.members[i - 1][1]) { order.push(c.id + ': not sorted by rarity'); break; }
}
res.order = { violations: order.length, list: order.slice(0, 20) };
// 4b. gates added on 16 Dec after the game engineer's play-through
const REFOK = /^(Amarakośa( \d+(\.\d+)*)?|Śabdakalpadruma|Vācaspatyam|dictionary|corpus \(DCS\)|Dhātupāṭha|course vocabulary|course verbs|curated list|Rāmāyaṇa \(corpus\)|Mahābhārata \(corpus\)|epics \(corpus\)|Mahābhārata \d+\.\d+|Brahmāṇḍapurāṇa)$/;      // round 14: the hymns' loci
const badRefs = pack.refs.filter((r: string) => !REFOK.test(r));
const untyp = pack.words.map((w: any) => w[0]).filter((s: string) => /.[\u0905-\u0914\u0960\u0961\u090c]/.test(s));
const ties: string[] = []; const jewLow: string[] = []; let jewLiteral = 0; const jewCount = new Map<number, string[]>();
for (const c of cat) {
  const r: number[] = c.members.map((m: any) => m[1]);
  for (let i = 1; i < Math.min(20, r.length); i++) if ((r[i] ?? 0) <= (r[i - 1] ?? 0)) { ties.push(c.id + ' #' + (i + 1)); break; }
  const p80 = r[Math.floor(0.8 * (r.length - 1))] ?? 0; const tp = r.filter((x) => x >= 300 && x < 800); const med: number | null = tp[Math.floor(tp.length / 2)] ?? null;
  // D1: a primary-sense member (300-799) in the rarer half of the prompt's primary-sense tail; any member only in an all-head closed list
  for (const j of c.jewels) { const jr = c.members.find((m: any) => m[0] === j)[1]; if (med !== null && (jr < med || jr >= 800)) jewLow.push(c.id + ' ' + pack.words[j][0] + ' ' + jr + ' (median ' + med + ')'); if (jr < p80) jewLiteral++; if (!jewCount.has(j)) jewCount.set(j, []); jewCount.get(j)!.push(c.id); }
}
const shared = [...jewCount.entries()].filter(([, ids]) => ids.length > 1).map(([j, ids]) => pack.words[j][0] + ' (' + ids.join(', ') + ')');
let lockMissing: string[] = [];
try { const lock = JSON.parse(readFileSync(HERE + 'ids.lock.json', 'utf8')); const have = new Set(cat.map((c) => c.id)); lockMissing = lock.ids.filter((id: string) => !have.has(id) && !(id in (lock.retired ?? {}))); } catch { /* no lock yet */ }
const u = (c: any, t: number) => c.members.filter((m: any) => m[1] < t).length;
res.added = { badRefs, untypable: untyp, tiesInFirst20: ties, jewelsBelowP80: jewLow, jewelsBelowLiteralP80OfWholeBank: jewLiteral, jewelsSharedByPrompts: shared, lockedIdsMissing: lockMissing,
  anusvaraBeforeStopOrNasal: pack.words.map((w: any) => w[0]).filter((s: string) => /\u0902[\u0915-\u092e]/.test(s)),
  banksUnder60: cat.filter((c) => c.members.length < 60).length, noMemberUnder100: cat.filter((c) => u(c, 100) === 0).map((c) => c.id), fewerThan3Under100: cat.filter((c) => u(c, 100) < 3).length, fewerThan4Under200: cat.filter((c) => u(c, 200) < 4).length, dailyFalse: cat.filter((c) => !c.daily).map((c) => c.id) };
// 4c. round-3 gates (data engineer 2): one gate per class of bug fixed
const LEGAL = new Set([...'aAiIuUfFxXeEoOkwtpNRnmlHM']);
const r3: Record<string, string[]> = {};
r3.nominativeEndsInStemConsonant = pack.words.filter((w: any) => w[2] !== 'x' && !LEGAL.has(devaToSlp1(w[0]).slice(-1))).map((w: any) => w[0]);
const DBL = /r([kKgGcCjJwWqQRtTdDnpPbBmyvlSzs])\1/;
// a spelling the platform's own vocabulary prints (कार्त्तिकः, vocab) is the platform's to change: listed, not failed
const PLATSP = new Set(plat.vocab.flatMap((v: any) => [v.sa, v.stem].filter(Boolean)));
res.doubledAfterRInPlatform = pack.words.flatMap((w: any) => [w[0], w[1]].filter((x: string) => DBL.test(devaToSlp1(x)) && PLATSP.has(x)));
r3.doubledAfterR = pack.words.flatMap((w: any) => [w[0], w[1]].filter((x: string) => DBL.test(devaToSlp1(x)) && !PLATSP.has(x)));
const PLURAL = new Set<string>(); try { for (const v of Object.values(JSON.parse(readFileSync(HERE + 'curated/must-accept.json', 'utf8')).prompts as Record<string, { accept: any[] }>)) for (const x of v.accept ?? []) if (/plural/.test(x.evidence ?? '')) PLURAL.add(x.sa); } catch { /* none */ }
r3.longerThan14Aksharas = pack.words.map((w: any) => w[0]).filter((x: string) => splitAksharas(x).length > 14);
r3.nominativeNotFromStem = pack.words.filter((w: any) => !PLURAL.has(w[0])).filter((w: any) => { const [n, s, g] = [devaToSlp1(w[0]), devaToSlp1(w[1]), w[2]]; const e = s.slice(-1);
  const want = e === 'a' && g === 'm' ? [s + 'H'] : e === 'a' && g === 'n' ? [s + 'm'] : (e === 'A' || e === 'I') && g === 'f' ? [s, s + 'H'] : null; return want !== null && !want.includes(n); }).map((w: any) => w[0] + ' <- ' + w[1]);
r3.glossOver6Words = pack.glosses.filter((g: string) => g.trim().split(/\s+/).length > 6);
const outside = (t: string) => t.replace(/\([^()]*\)/g, ' ');
const isUnion = (t: string) => / or /.test(outside(t)) || /,/.test(outside(t));
r3.titleOver10Words = cat.filter((c) => c.title.trim().split(/\s+/).length > 10).map((c) => c.title);
r3.verbTitleWithForm = cat.filter((c) => c.kind === 'verb' && /he\/she/.test(c.title)).map((c) => c.id);
r3.formVerbPrompts = cat.filter((c) => c.id === 'verb:prefixed' || c.id === 'verb:ends-te').map((c) => c.id);
let FLOORS8: Record<string, number> = {}; try { FLOORS8 = JSON.parse(readFileSync(HERE + 'ids.lock.json', 'utf8')).floors ?? {}; } catch { /* no lock yet */ }      // round 8: names cards 12, Amarakośa synonym cards 15
r3.belowFloor = cat.filter((c) => c.members.length < (FLOORS8[c.id] ?? (c.kind === 'verb' ? 15 : 20)) || c.members.filter((m: any) => m[1] < 200).length < 4).map((c) => c.id + ' ' + c.members.length);
r3.jewelShared = shared;
r3.jewelNotPrimary = jewLow;
const unions = cat.filter((c) => isUnion(c.title)); const brackets = cat.filter((c) => /\(/.test(c.title));
const unionShare = unions.length / cat.length;
if (unionShare > 0.35) r3.unionShareOver35 = [`${unions.length} of ${cat.length}`];
function shapeRule(title: string): ((w: any) => boolean) | null {
  const plain = outside(title); const gender = /\bfeminine\b/.test(plain) ? 'f' : /\bneuter\b/.test(plain) ? 'n' : null;
  const runs = (plain.match(/-?[\u0900-\u097f]+-?/g) ?? []).map((x) => x.replace(/^-|-$/g, ''));
  let fits: ((sa: string) => boolean) | null = null;
  if (/\bof one (?:akṣara|syllable)\b/.test(plain)) fits = (sa) => splitAksharas(sa).length === 1;
  else if (/\bending in a consonant\b/.test(plain)) { const not = (title.match(/\(not ([^)]*)\)/)?.[1] ?? '').match(/[\u0900-\u097f]+/g) ?? []; fits = (sa) => { const l = devaToSlp1(sa).slice(-1); return !'aAiIuUfFxXeEoOHM'.includes(l) && !not.some((x) => sa.endsWith(x)); }; }
  else if (/\bending in\b/.test(plain) && runs.length) fits = (sa) => runs.some((x) => sa.endsWith(x)) && !runs.includes(sa);      // D4 (round 9): the ending itself (त्वम्, पतिः) is no answer
  else if (/\bstarting with\b/.test(plain) && runs.length) { const f = runs.flatMap((x) => (x.endsWith('र्') ? [x, ...['ष्', 'स्', 'श्', 'ः'].map((y) => x.slice(0, -2) + y)] : [x])); fits = (sa) => f.some((x) => sa.startsWith(x)) && !f.includes(sa); }
  else if (/\bcontaining\b/.test(plain) && runs.length) fits = (sa) => runs.some((x) => sa.includes(x)) && !runs.includes(sa);
  if (!fits) return null; const ff = fits; return (w) => ff(w[0]) && (gender === null || w[2].includes(gender));
}
r3.shapeCardNotTheSpellingFilter = []; r3.shapeTitleUnread = [];
for (const c of cat.filter((x) => x.kind === 'shape')) {
  const rule = shapeRule(c.title); if (!rule) { r3.shapeTitleUnread.push(c.title); continue; }
  const have = new Set(c.members.map((m: any) => spellingKey(pack.words[m[0]][0])));
  const missing = pack.words.filter((w: any) => rule(w) && !have.has(spellingKey(w[0]))).map((w: any) => w[0]);
  const wrong = c.members.filter((m: any) => !rule(pack.words[m[0]])).map((m: any) => pack.words[m[0]][0]);
  if (missing.length || wrong.length) r3.shapeCardNotTheSpellingFilter.push(`${c.id}: missing ${missing.length} (${missing.slice(0, 4).join(' ')}), wrong ${wrong.length} (${wrong.slice(0, 4).join(' ')})`);
}
const MUST: Record<string, string[]> = { 'verb:motion': ['चलति', 'सरति', 'विशति', 'आरोहति'], 'lore:ramayana-character': ['वाली', 'लवः', 'मेघनादः'], 'kind:bird': ['चकोरः'], 'kind:disease': ['पाण्डुः', 'विषूचिका'] };
r3.refusedRegression = [];
for (const [id, ws] of Object.entries(MUST)) { const c = cat.find((x) => x.id === id); const have = new Set((c?.members ?? []).flatMap((m: any) => [spellingKey(pack.words[m[0]][0]), spellingKey(pack.words[m[0]][1])])); for (const w of ws) if (!have.has(spellingKey(w))) r3.refusedRegression.push(`${id}: ${w}`); }
// R5: no sensitive word anywhere (curated/sensitive.json, words and fragments)
try {
  const SJ = JSON.parse(readFileSync(HERE + 'curated/sensitive.json', 'utf8')); const SW = new Set(SJ.words.map((x: any) => x.sa)); const FR: string[] = SJ.rule_fragments?.contains ?? []; const EX = new Set(Object.keys(SJ.rule_fragments?.except ?? {}));
  r3.sensitiveInPack = pack.words.map((w: any) => w[0]).filter((x: string) => SW.has(x) || (!EX.has(x) && FR.some((f) => x.includes(f))));
} catch { r3.sensitiveListMissing = ['curated/sensitive.json']; }
// R6: every must-accept entry is accepted, or the build lists it (must-accept-unresolved.json) with the reason
try {
  const MA = JSON.parse(readFileSync(HERE + 'curated/must-accept.json', 'utf8')).prompts as Record<string, { accept: any[] }>;
  const UN = new Set((JSON.parse(readFileSync(HERE + 'must-accept-unresolved.json', 'utf8')).unresolved as any[]).map((x) => x.sa));
  const lk = JSON.parse(readFileSync(HERE + 'ids.lock.json', 'utf8'));
  const keyOf = new Map<string, Set<string>>(); for (const c of cat) keyOf.set(c.id, new Set(c.members.flatMap((m: any) => [spellingKey(pack.words[m[0]][0]), spellingKey(pack.words[m[0]][1])])));
  const part = (x: string, i: number): string => x.split(':')[i] ?? '';
  const halfOf: Record<string, string> = lk.half_of ?? {};
  const tgt = (id: string): string[] => keyOf.has(id) ? [id] : halfOf[id] ? [halfOf[id] as string] : ((lk.split?.[id] ?? []) as string[]).length ? (lk.split[id] as string[]) : [...keyOf.keys()].filter((x) => part(x, 0) === part(id, 0) && (part(x, 1).split('-or-').includes(part(id, 1)) || part(x, 1).split('-').includes(part(id, 1)))).slice(0, 1);
  const per: Record<string, [number, number]> = {}; r3.mustAcceptRefused = []; const known: string[] = [];
  for (const [id, v] of Object.entries(MA)) for (const x of v.accept ?? []) {
    const k = part(id, 0); const cnt: [number, number] = per[k] ?? [0, 0]; per[k] = cnt; cnt[1]++;
    if (tgt(id).some((t) => keyOf.get(t)?.has(spellingKey(x.sa)))) cnt[0]++; else if (UN.has(x.sa)) known.push(`${id}: ${x.sa}`); else r3.mustAcceptRefused.push(`${id}: ${x.sa}`);
  }
  res.mustAccept = { perKind: Object.fromEntries(Object.entries(per).map(([k, [a, n]]) => [k, `${a}/${n} (${(100 * a / n).toFixed(1)} %)`])), unresolvedListed: known.length, unresolved: known };
} catch (err) { r3.mustAcceptGateError = [String(err).slice(0, 200)]; }
// R6: every must-reject entry is refused by its prompt (aliases: halves the curator wrote against)
try {
  const MRJ = JSON.parse(readFileSync(HERE + 'curated/must-reject.json', 'utf8')) as { prompts: Record<string, { sa: string }[]>; id_aliases?: Record<string, string> };
  const lk2 = JSON.parse(readFileSync(HERE + 'ids.lock.json', 'utf8')) as { split?: Record<string, string[]>; half_of?: Record<string, string> };
  const keyOf2 = new Map<string, Set<string>>(); for (const c of cat) keyOf2.set(c.id, new Set(c.members.flatMap((m: any) => [spellingKey(pack.words[m[0]][0]), spellingKey(pack.words[m[0]][1])])));
  let n = 0, ok = 0; r3.mustRejectAccepted = [];
  for (const [id0, lst] of Object.entries(MRJ.prompts)) {
    const id = MRJ.id_aliases?.[id0] ?? id0; const ts = keyOf2.has(id) ? [id] : lk2.half_of?.[id] ? [lk2.half_of[id] as string] : (lk2.split?.[id] ?? []);
    for (const x of lst) { n++; if (ts.some((t) => keyOf2.get(t)?.has(spellingKey(x.sa)))) r3.mustRejectAccepted.push(`${id}: ${x.sa}`); else ok++; }
  }
  res.mustReject = `${ok}/${n} refused (${(100 * ok / Math.max(1, n)).toFixed(1)} %)`;
} catch (err) { r3.mustRejectGateError = [String(err).slice(0, 200)]; }
// R9 (v4): curated/recall-accept.json -- every entry names a card, is typable, is neither sensitive nor refused, and is a member of that card
{
  const bad9: string[] = []; let ra: any[] = [];
  for (const f9 of ['recall-accept.json', 'kin-names.json', 'epic-names.json', 'sahasra-names.json']) {      // round 9: kin-names.json (stream A) has the same contract
    try { const x9 = JSON.parse(readFileSync(HERE + 'curated/' + f9, 'utf8')); if (Array.isArray(x9)) ra.push(...x9); else bad9.push('curated/' + f9 + ' is not a list'); } catch (err) { bad9.push('curated/' + f9 + ': ' + String(err).slice(0, 120)); }
  }
  const byId = new Map(cat.map((c: any) => [c.id, c]));
  const sens9 = new Set<string>(JSON.parse(readFileSync(HERE + 'curated/sensitive.json', 'utf8')).words.map((x: any) => x.sa));
  try { for (const x of JSON.parse(readFileSync(HERE + 'sensitive-extra.json', 'utf8')).words) sens9.add(x.sa); } catch { /* none */ }
  const mr9 = JSON.parse(readFileSync(HERE + 'curated/must-reject.json', 'utf8')) as { prompts: Record<string, { sa: string }[]>; id_aliases?: Record<string, string> };
  const refused9 = (id: string): Set<string> => new Set(Object.entries(mr9.prompts).filter(([p]) => p === id || mr9.id_aliases?.[p] === id).flatMap(([, l]) => l.map((x) => x.sa)));
  for (const e of ra) {
    const at = `${e?.card} ${e?.word}`; const c: any = byId.get(e?.card);
    if (!c) { bad9.push(at + ': no such card'); continue; }
    if (typeof e.word !== 'string' || !validateDeva(e.word).ok || /.[\u0905-\u0914\u0960\u0961\u090c]/.test(e.word)) { bad9.push(at + ': not typable'); continue; }
    if (sens9.has(e.word)) bad9.push(at + ': on the sensitive list');
    if (refused9(e.card).has(e.word)) bad9.push(at + ': refused by must-reject.json');
    else if (!c.members.some((m: any) => spellingKey(pack.words[m[0]][0]) === spellingKey(e.word))) bad9.push(at + ': not a member of the card in the build');
  }
  r3.recallAcceptBad = bad9;
}
// R7: the pack loads in the game
try { execFileSync(process.execPath, ['--import', 'tsx', '.e2e/load-all.ts'], { cwd: HERE + '../../../../../', stdio: 'pipe', timeout: 300000 }); r3.gameLoaderFails = []; } catch (err: any) { r3.gameLoaderFails = [String(err.stdout ?? err).slice(0, 300)]; }
res.round3 = { ...r3, unions: unions.length, unionShare: +(100 * unionShare).toFixed(1), brackets: brackets.map((c) => c.title), prompts: cat.length };
const r3fail = Object.entries(r3).filter(([, v]) => v.length > 0).map(([k]) => k);
res.shapeHeads = Object.fromEntries(['shape:ends-ana', 'shape:ends-aka', 'shape:has-jna-ksha', 'shape:starts-su-dur'].map((id) => { const c = cat.find((x) => x.id === id); return [id, c ? c.members.slice(0, 8).filter((m: any) => m[4]).length : null]; }));
// 5. the 400-word learner test against the final catalogue
const MAP: Record<string, string[]> = {
  'animals': ['kind:animal', 'kind:reptile-or-insect', 'kind:water-creature-or-plant', 'syn:elephant', 'syn:horse', 'syn:snake', 'syn:lion', 'syn:monkey', 'syn:dog-or-jackal', 'syn:cow-or-bull', 'syn:boar-or-buffalo', 'syn:fish-or-frog', 'syn:bee'],
  'birds': ['kind:bird', 'syn:bird', 'syn:crow-or-owl', 'syn:peacock-or-cuckoo', 'kind:reptile-or-insect', 'syn:bee', 'syn:garuda'],
  'body': ['kind:body-part', 'syn:body', 'syn:eye-or-ear'],
  'food': ['kind:food-or-drink', 'kind:produce', 'syn:water'],
  'nature': ['kind:tree', 'kind:flower-or-creeper', 'kind:herb-or-grass', 'kind:plant', 'kind:plant-part', 'kind:sky-thing', 'kind:place-in-nature', 'kind:land', 'kind:fire-or-light', 'kind:gem-or-metal', 'syn:water', 'syn:sun', 'syn:moon', 'syn:fire', 'syn:wind', 'syn:earth', 'syn:sky', 'syn:ocean', 'syn:river', 'syn:mountain', 'syn:cloud', 'syn:night', 'syn:lotus', 'syn:tree', 'syn:gold', 'syn:forest-or-garden', 'syn:ray-or-light', 'syn:lightning-or-thunderbolt', 'syn:darkness-or-day', 'lore:river', 'lore:mountain'],
  'people & family': ['kind:relative', 'syn:person', 'syn:woman', 'syn:child', 'syn:wife-or-husband', 'syn:friend-or-enemy', 'syn:king', 'syn:servant-or-thief', 'syn:wise-person', 'kind:ruler-or-officer', 'kind:priest-or-scholar', 'kind:trade-or-craft'],
  'professions': ['kind:trade-or-craft', 'kind:ruler-or-officer', 'kind:priest-or-scholar', 'kind:army-term', 'kind:art-or-skill', 'syn:king', 'syn:wise-person', 'syn:servant-or-thief'],
  'places': ['kind:building', 'syn:town', 'kind:place-in-nature', 'kind:land', 'syn:house', 'syn:path', 'syn:forest-or-garden', 'syn:heaven-or-hell', 'lore:epic-place', 'lore:heaven-hell-world', 'syn:ocean', 'syn:river', 'syn:mountain'],
  'time': ['kind:time', 'lore:month-or-season', 'syn:night', 'syn:darkness-or-day', 'lore:nakshatra-or-rashi'],
  'house & clothing': ['kind:household', 'kind:clothing', 'kind:ornament', 'kind:building', 'kind:vehicle', 'syn:house', 'kind:food-or-drink'],
};
try { const lk = JSON.parse(readFileSync(HERE + 'ids.lock.json', 'utf8')); for (const t of Object.keys(MAP)) MAP[t] = (MAP[t] ?? []).flatMap((id) => (lk.split?.[id] as string[] | undefined) ?? [id]); } catch { /* no lock */ }
const where = new Map<string, string[]>();
for (const c of cat) for (const m of c.members) for (const s of [pack.words[m[0]][0], pack.words[m[0]][1]]) { const k = spellingKey(s); if (!where.has(k)) where.set(k, []); const a = where.get(k)!; if (!a.includes(c.id)) a.push(c.id); }
const T: { topic: string; words: string[] }[] = JSON.parse(readFileSync(HERE + 'learner400.json', 'utf8'));
const rows: any[] = []; const refusals: string[] = []; let N = 0, A = 0;
for (const t of T) {
  let a = 0, el = 0, no = 0;
  for (const w of t.words) {
    const ids = where.get(spellingKey(w)) ?? [];
    if (ids.some((id) => (MAP[t.topic] ?? []).includes(id))) a++;
    else if (ids.length) { el++; refusals.push(`${t.topic}: ${w} — in the pack, but only under ${ids.filter((i) => !i.startsWith('shape:')).slice(0, 3).join(', ') || 'shape prompts'}`); }
    else { no++; refusals.push(`${t.topic}: ${w} — not in the pack`); }
  }
  N += t.words.length; A += a; rows.push({ topic: t.topic, words: t.words.length, accepted: a, refused: t.words.length - a, refusedPct: Math.round(100 * (t.words.length - a) / t.words.length), elsewhere: el, absent: no });
}
res.learner = { words: N, accepted: A, refused: N - A, refusedPct: +(100 * (N - A) / N).toFixed(1), rows, refusals };
writeFileSync(W + '/tmp/gates.json', JSON.stringify(res, null, 1));
const pass = !bad.length && !dups.length && !unresolved.length && !order.length && !badRefs.length && !untyp.length && !ties.length && !jewLow.length && !lockMissing.length && r3fail.length === 0;
console.log(JSON.stringify({ round3Failing: r3fail, mustAccept: res.mustAccept?.perKind, mustAcceptUnresolved: res.mustAccept?.unresolvedListed, mustAcceptRefused: (r3.mustAcceptRefused ?? []).slice(0, 30), mustReject: res.mustReject, mustRejectAccepted: (r3.mustRejectAccepted ?? []).slice(0, 30) }));
console.log(JSON.stringify({ pass, sizes: res.sizes, validateDeva: res.validateDeva, duplicates: res.duplicates, headIds: res.headIds, order: res.order, shapeHeads: res.shapeHeads, added: { ...res.added, noMemberUnder100: res.added.noMemberUnder100.length }, learner: { words: N, accepted: A, refusedPct: res.learner.refusedPct, rows } }));
console.log(refusals.join('\n'));
if (!pass) process.exit(1);
