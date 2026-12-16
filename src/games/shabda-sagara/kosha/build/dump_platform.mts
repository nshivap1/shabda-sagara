// Dumps the platform packs the kośa build needs (head words, ids, levels) to JSON. Read-only use of the platform.
// Run from the repository root:  node --import tsx src/games/shabda-sagara/kosha/build/dump_platform.mts <out.json>
import { writeFileSync } from 'node:fs';
import { VOCAB } from '@content/vocab';
import { DHATUS, PREFIXED } from '@content/dhatu';
import { SHABDA } from '@content/shabda';
import { cardinal, cardinalVariants, splitAksharas, aksharaParts, validateDeva, spellingKey } from '@sanskrit';
const out = process.argv[2] ?? '/home/claude/kosha-work/tmp/platform2.json';
const seen: Record<string, number> = {};
const vocab = VOCAB.map((v: any) => { const k = v.category; seen[k] = (seen[k] ?? 0) + 1; return { id: v.id, sa: v.sa, stem: v.stem ?? null, pos: v.pos, gender: v.gender ?? null, en: v.en, category: v.category, level: v.level, emoji: v.emoji ?? null, place: seen[k] }; });
const dhatus = DHATUS.map((d: any) => ({ id: d.id, dhatu: d.dhatu, gana: d.gana, pada: d.pada, en: d.en, artha: d.artha ?? null, dhatupatha: d.dhatupatha ?? null, level: d.level, latP: d.forms?.lat?.P?.[0]?.[0] ?? [], latA: d.forms?.lat?.A?.[0]?.[0] ?? [] }));
const prefixed = PREFIXED.map((p: any) => ({ id: p.id, upasarga: p.upasarga, base: p.base, lat3s: p.lat3s, en: p.en, level: p.level }));
const shabda = SHABDA.map((p: any) => ({ id: p.id, keys: Object.keys(p), stem: p.stem ?? null, gender: p.gender ?? null, en: p.en ?? null, level: p.level, genderless: p.genderless ?? false, nom: (p.forms?.[0]?.[0]) ?? (p.table?.[0]?.[0]) ?? null }));
const numbers: any[] = [];
for (let n = 1; n <= 1000; n++) { try { numbers.push({ n, sa: cardinal(n), variants: cardinalVariants(n) }); } catch { /* out of range */ } }
// akṣara facts for a word list are computed by aksharas.ts; here only a self-test
writeFileSync(out, JSON.stringify({ vocab, dhatus, prefixed, shabda, numbers }));
console.log('vocab', vocab.length, 'dhatus', dhatus.length, 'prefixed', prefixed.length, 'shabda', shabda.length, 'numbers', numbers.length);
console.log(JSON.stringify(dhatus[0]), JSON.stringify(prefixed[0]), JSON.stringify(shabda[0]).slice(0, 300), JSON.stringify(numbers[100]), splitAksharas('क्ष्म्या ज्ञानम्').join('|'), JSON.stringify(aksharaParts('ज्ञा')), JSON.stringify(validateDeva('जलम्')), spellingKey('गंगा'));
