// Re-runs a reviewer probe against the built catalogue. Two formats:
//   "id|common answers|rarer answers|answers to refuse"  (sa-review/kind/probe*.txt)   and   "## id" + "word: …" lines (sa-review/lore/accept1.txt)
// Usage (repo root): node --import tsx src/games/shabda-sagara/kosha/build/probe.mts <file> [--list]
import { readFileSync } from 'node:fs';
import { spellingKey } from '@sanskrit';
type Cat = { id: string; kind: string; members: [number, number, number, number, string | null][] }[];
const HERE = new URL('.', import.meta.url).pathname;
const pack = JSON.parse(readFileSync(HERE + '../pack.json', 'utf8')) as { words: [string, string, string, number][] };
const cat = JSON.parse(readFileSync(HERE + '../catalog.json', 'utf8')) as Cat;
const lock = JSON.parse(readFileSync(HERE + 'ids.lock.json', 'utf8')) as { split?: Record<string, string[]>; half_of?: Record<string, string> };
const keys = new Map<string, Set<string>>();
for (const c of cat) keys.set(c.id, new Set(c.members.flatMap((m) => { const w = pack.words[m[0]]; return w ? [spellingKey(w[0]), spellingKey(w[1])] : []; })));
const part = (x: string, i: number): string => x.split(':')[i] ?? '';
const resolve = (id: string): string[] => {
  if (keys.has(id)) return [id];
  const h = lock.half_of?.[id]; if (h) return [h];
  const sp = lock.split?.[id]; if (sp) return sp.filter((x) => keys.has(x));
  const u = cat.find((c) => c.kind === part(id, 0) && (part(c.id, 1).split('-or-').includes(part(id, 1)) || part(c.id, 1).split('-').includes(part(id, 1)))); return u ? [u.id] : [];
};
const file = process.argv[2] ?? ''; const flag = process.argv[3];
const acc = { n: 0, a: 0 }, rej = { n: 0, r: 0 }; const per: Record<string, string> = {}; const miss: string[] = []; const leak: string[] = [];
const test = (id: string, w: string): boolean => resolve(id).some((x) => keys.get(x)?.has(spellingKey(w)) ?? false);
const text = readFileSync(file, 'utf8');
if (text.includes('|')) {
  for (const line of text.split('\n')) {
    const parts = line.split('|'); const head = (parts[0] ?? '').trim().split(/\s+/);
    const id = head[0] ?? ''; const inline = head.length > 1;           // "id words | | wrong" (verify probe) or "id|common|rarer|wrong" (kind probes)
    const c1 = inline ? [...head.slice(1), parts[1] ?? ''].join(' ') : parts[1] ?? ''; const c2 = inline ? '' : parts[2] ?? ''; const bad = inline ? parts[2] ?? '' : parts[3] ?? '';
    if (!id.includes(':')) continue;
    let a = 0, n = 0, r = 0, m = 0;
    for (const w of `${c1} ${c2}`.split(/\s+/).filter(Boolean)) { n++; if (test(id, w)) a++; else miss.push(`${id}: ${w}`); }
    for (const w of bad.split(/\s+/).filter(Boolean)) { m++; if (!test(id, w)) r++; else leak.push(`${id}: ${w}`); }
    acc.n += n; acc.a += a; rej.n += m; rej.r += r; per[id] = `${a}/${n}` + (m ? ` rej ${r}/${m}` : '');
  }
} else {
  let id = '';
  for (const line of text.split('\n')) { const h = /^## (\S+)/.exec(line); if (h) { id = h[1] ?? ''; continue; } const m = /^([ऀ-ॿ]+):/.exec(line); if (!m || !id) continue; const w = m[1] ?? ''; acc.n++; if (test(id, w)) acc.a++; else miss.push(`${id}: ${w}`); }
}
console.log(JSON.stringify({ file: file.split('/').slice(-2).join('/'), accepted: `${acc.a}/${acc.n}`, pct: +(100 * acc.a / Math.max(1, acc.n)).toFixed(1), refused: `${rej.r}/${rej.n}`, rejectPct: rej.n ? +(100 * rej.r / rej.n).toFixed(1) : null }));
if (flag === '--list') { console.log('NOT ACCEPTED: ' + miss.join(' | ')); console.log('WRONGLY ACCEPTED: ' + leak.join(' | ')); console.log(JSON.stringify(per)); }
