// The game's own verdict on every probe word, card by card (level 3, exactly as a player gets it).
// Usage (repository root): node --import tsx src/games/shabda-sagara/kosha/build/recall/measure.mts <in.json> <out.json>
//   in.json: { "<card id>": ["<word>", …] }    out.json: { "<card id>": { "<word>": "accepted" | "suggest:<answer>" | "refused:<reason>" } }
import { readFileSync, writeFileSync } from 'node:fs';
import { loadKosha } from '../../../kosha';
import { getPrompt } from '../../../content';
import { check } from '../../../match';
await loadKosha();
const input = JSON.parse(readFileSync(process.argv[2] ?? '', 'utf8')) as Record<string, string[]>;
const out: Record<string, Record<string, string>> = {};
for (const [id, words] of Object.entries(input)) {
  const p = getPrompt(id);
  const r: Record<string, string> = {};
  for (const w of words) {
    if (!p) { r[w] = 'refused:no-such-card'; continue; }
    const v = check(p, w, 3) as { kind: string; reason?: string; answer?: { sa: string } };
    r[w] = v.kind === 'accepted' ? 'accepted' : v.kind === 'suggest' ? `suggest:${v.answer?.sa ?? ''}` : `refused:${v.reason ?? ''}`;
  }
  out[id] = r;
}
writeFileSync(process.argv[3] ?? '/dev/stdout', JSON.stringify(out, null, 0));
console.log('cards', Object.keys(out).length, 'words', Object.values(out).reduce((a, r) => a + Object.keys(r).length, 0));
