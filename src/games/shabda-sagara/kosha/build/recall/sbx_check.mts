// Loads a pack + catalogue built elsewhere (a sandbox run of 05_catalog.py with recall-accept.json) into the game, the way
// .e2e/load-all.ts does, and gives the game's verdict on every probe word (as measure.mts).
// Usage (repository root): node --import tsx src/games/shabda-sagara/kosha/build/recall/sbx_check.mts <pack.json> <catalog.json> <in.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { installKosha } from '../../../kosha';
import { getPrompt, promptInfos } from '../../../content';
import { check } from '../../../match';
const [packF, catF, inF, outF] = process.argv.slice(2);
installKosha(JSON.parse(readFileSync(packF ?? '', 'utf8')), JSON.parse(readFileSync(catF ?? '', 'utf8')), undefined, true);
let n = 0, bad = 0;
for (const i of promptInfos()) { try { const p = getPrompt(i.id); if (!p || p.answers.length === 0) { bad++; console.log('empty', i.id); } n++; } catch (e) { bad++; console.log('ERR', i.id, String(e).slice(0, 200)); } }
console.log(`load: prompts ${n}, bad ${bad}`);
const input = JSON.parse(readFileSync(inF ?? '', 'utf8')) as Record<string, string[]>;
const out: Record<string, Record<string, string>> = {};
for (const [id, words] of Object.entries(input)) {
  const p = getPrompt(id); const r: Record<string, string> = {};
  for (const w of words) {
    if (!p) { r[w] = 'refused:no-such-card'; continue; }
    const v = check(p, w, 3) as { kind: string; reason?: string; answer?: { sa: string } };
    r[w] = v.kind === 'accepted' ? 'accepted' : v.kind === 'suggest' ? `suggest:${v.answer?.sa ?? ''}` : `refused:${v.reason ?? ''}`;
  }
  out[id] = r;
}
writeFileSync(outF ?? '/dev/stdout', JSON.stringify(out));
