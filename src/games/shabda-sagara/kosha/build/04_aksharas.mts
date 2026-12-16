// Akṣara facts and script validation for every verified word, computed with the PLATFORM utilities
// (splitAksharas, aksharaParts, validateDeva) so that the shape prompts never test code points.
// Run from the repository root:  node --import tsx src/games/shabda-sagara/kosha/build/04_aksharas.mts
import { readFileSync, writeFileSync } from 'node:fs';
import { splitAksharas, aksharaParts, validateDeva, spellingKey } from '@sanskrit';
const W = process.env.KOSHA_WORK ?? '/home/claude/kosha-work';
const words: string[] = JSON.parse(readFileSync(W + '/tmp/words_for_aksharas.json', 'utf8'));
const out: Record<string, unknown> = {}; let bad = 0;
for (const w of words) {
  const v = validateDeva(w);
  if (!v.ok) { bad++; out[w] = { ok: false }; continue; }
  const ak = splitAksharas(w);
  out[w] = { ok: true, ak, cons: ak.map((a) => aksharaParts(a).consonants.join('')), key: spellingKey(w), nfc: w === w.normalize('NFC') };
}
writeFileSync(W + '/tmp/aksharas.json', JSON.stringify(out));
console.log('words', words.length, 'invalid', bad);
