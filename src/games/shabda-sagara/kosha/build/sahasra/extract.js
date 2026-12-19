// Śabdasāgaraḥ kośa, round 14: the names of the Viṣṇu and Lalitā sahasranāmas, from two documents of sanskritdocuments.org
// each: the stotra (the hymn, the names in the nominative) and the nāmāvalī (the names one by one, in the dative with नमः).
// Run in a browser page on sanskritdocuments.org (the workspace has no network) after the four ITRANS files are fetched into
// window.__sd = { vsto, vnam, lsto, lnam } (vsahasranew.itx, vishnaam.itx, lalita.itx, lalitaa1000.itx).
// A name is kept only when the nāmāvalī's dative, turned into a nominative by rule, is found in the stotra at its place:
// "ok" (the stotra has the nominative as written) or "sandhi" (the stotra has its stem joined to the next word).
// Output: one line a name, "<n>\t<nominative SLP1>\t<dative SLP1>\t<ok|sandhi|NO>", and the SHA-256 of that text, so that the
// copy written into the repository can be checked byte for byte.

const ITR = [
  ['R^I', 'F'], ['R^i', 'f'], ['RRI', 'F'], ['RRi', 'f'], ['L^I', 'X'], ['L^i', 'x'], ['j~n', 'jY'], ['GY', 'jY'],
  ['kSh', 'kz'], ['x', 'kz'], ['chh', 'C'], ['Ch', 'C'], ['ch', 'c'], ['kh', 'K'], ['gh', 'G'], ['~N', 'N'], ['jh', 'J'], ['~n', 'Y'],
  ['Th', 'W'], ['Dh', 'Q'], ['th', 'T'], ['dh', 'D'], ['ph', 'P'], ['bh', 'B'], ['Sh', 'z'], ['sh', 'S'],
  ['aa', 'A'], ['ii', 'I'], ['uu', 'U'], ['ai', 'E'], ['au', 'O'], ['.a', "'"], ['.n', 'M'], ['.m', 'M'], ['.N', 'M'], ['.h', ''],
  ['A', 'A'], ['I', 'I'], ['U', 'U'], ['M', 'M'], ['H', 'H'], ['T', 'w'], ['D', 'q'], ['N', 'R'], ['w', 'v'],
];
function itr2slp(t) {
  let out = '', i = 0;
  while (i < t.length) {
    let hit = false;
    for (const [a, b] of ITR) if (t.startsWith(a, i)) { out += b; i += a.length; hit = true; break; }
    if (!hit) { out += t[i]; i++; }
  }
  return out;
}
const body = (t) => t.slice(t.indexOf('\\begin{document}'));

// nāmāvalī entries: the words between "OM" and "namaH", from the start line to the closing "iti"
function namavali(t, start) {
  const b = body(t); const lines = b.slice(b.indexOf(start) + start.length).split('\n');
  const out = [];
  for (const ln of lines) {
    if (/^\s*\|*\s*iti\s/.test(ln)) break;
    const m = ln.match(/OM\s+(.*?)\s+namaH/);
    if (!m) continue;
    const words = m[1].replace(/^aiM\s+hrIM\s+shrIM\s+/, '').replace(/\\-/g, '').trim().split(/\s+/);
    out.push(words.map(itr2slp));
  }
  return out;
}
// a name of two or more words with a case ending inside (muktAnAM paramAyai gataye) is a phrase: left out
function oneWord(ws) {
  if (ws.length === 1) return ws[0];
  if (ws.slice(0, -1).some((w) => /(M|H)$/.test(w) || /(asya|AnAm|IRAm)$/.test(w))) return null;
  return ws.join('');
}
// a dative made a nominative, by the stem class its ending shows (masculine/neuter for Viṣṇu, feminine for Lalitā)
function nomsMasc(d) {
  const c = [];
  const st = (n) => d.slice(0, d.length - n);
  if (d.endsWith('asmE')) c.push(st(4) + 'aH', st(4) + 'am');
  if (d.endsWith('Aya')) c.push(st(3) + 'aH', st(3) + 'am');
  if (d.endsWith('uve')) c.push(st(3) + 'UH');
  else if (d.endsWith('ave')) c.push(st(3) + 'uH', st(3) + 'u');
  if (d.endsWith('iye')) c.push(st(3) + 'IH');
  else if (d.endsWith('aye')) c.push(st(3) + 'iH', st(3) + 'i');
  if (d.endsWith('ine') || d.endsWith('iRe')) c.push(st(3) + 'I');
  if (d.endsWith('Gne')) c.push(st(3) + 'hA');
  if (d.endsWith('ane') || d.endsWith('aRe')) c.push(st(3) + 'A', st(3) + 'a');
  else if (/[^aiuAIUG](n|R)e$/.test(d)) c.push(st(2) + 'A');              // sahasramUrDne -> sahasramUrDA
  if (/(mat|vat)e$/.test(d) || d === 'mahate') c.push(st(3) + 'An');
  if (d.endsWith('ate')) c.push(st(3) + 'an');
  if (d.endsWith('tre')) c.push(st(3) + 'tA');
  if (d.endsWith('ase')) c.push(st(3) + 'aH', st(3) + 'AH');
  if (d.endsWith('uze')) c.push(st(3) + 'uH');
  if (d.endsWith('ize')) c.push(st(3) + 'iH');
  if (d.endsWith('te')) c.push(st(1));                                    // bhUtakfte -> bhUtakft
  if (d.endsWith('de')) c.push(st(2) + 't');
  if (d.endsWith('ce') || d.endsWith('je')) c.push(st(2) + 'k');
  if (d.endsWith('Se') || d.endsWith('ze') || d.endsWith('he')) c.push(st(2) + 'k', st(2) + 'w');
  if (d.endsWith('pe') || d.endsWith('be') || d.endsWith('Be')) c.push(st(2) + 'p');
  return [...new Set(c)];
}
function nomsFem(d) {
  const c = [];
  const st = (n) => d.slice(0, d.length - n);
  if (d.endsWith('AyE')) c.push(st(3) + 'A');
  if (d.endsWith('iyE')) c.push(st(3) + 'IH');
  if (d.endsWith('vE')) c.push(st(2) + 'UH', st(2) + 'U');
  if (/[^Ai]yE$/.test(d)) c.push(st(2) + 'I', st(2) + 'iH');
  if (d.endsWith('aye')) c.push(st(3) + 'iH');
  if (d.endsWith('tre')) c.push(st(3) + 'tA');
  if (d.endsWith('Se') || d.endsWith('ze') || d.endsWith('ce') || d.endsWith('je')) c.push(st(2) + 'k', st(2) + 'w');
  if (d.endsWith('te')) c.push(st(1));
  if (d.endsWith('de')) c.push(st(2) + 't');
  if (!c.length && /[^yAiIuUa]E$/.test(d)) c.push(st(1) + 'I');          // the file's shrImahArAj~nai for -rAjYyE
  return [...new Set(c)];
}

// Viṣṇu: align with the stotra's verses (sandhi fused, so on the flat text)
function stotraText(t, startWord, endWord) {
  const b = body(t); const i = b.lastIndexOf(startWord); const j = b.indexOf(endWord, i) + endWord.length;
  return itr2slp(b.slice(i, j)).replace(/\|\|?\s*\d+\s*\|\|?/g, ' ').replace(/[|\\\-0-9]/g, ' ').replace(/'/g, 'a');
}
// The sandhi forms the final of a nominative takes before the next word. (Second pass, 18 Dec: an "an" or "a" that goes on
// into the next syllable is the rest of a longer word, so prakASAya and sidDisADAya, typos of the nāmāvalī for prakASana-
// and sidDisADana-, are no longer confirmed by the stotra's prakASanaH and sidDisADanaH. Name 1000 stands at the end of
// the stotra in its stem form, sarvapraharaRAyuDa, and is kept by hand.)
function tailFits(tail, next) {
  if (tail === 'aH') return /^(aH|o|aS|as|az|a[AiIuUeEoOf])/.test(next) || next === '';
  if (tail === 'am') return /^(aM|am|aY|aR|aN)/.test(next) || /^an[^aAiIuUeEoOfH]/.test(next) || next === '';
  if (/^(iH|uH|UH|IH)$/.test(tail)) return new RegExp('^' + tail[0] + '(H|r|S|s|z)').test(next) || next === '';
  if (tail === 'i' || tail === 'u') return new RegExp('^' + tail + '(M|m|Y|N)').test(next);
  if (tail === 'A') return /^(A|e|o|E|O)/.test(next) || next === '';
  if (tail === 'a') return /^a(?![HMm])/.test(next);
  if (tail === 'I') return /^(I|y)/.test(next) || next === '';
  if (tail === 'An' || tail === 'an') return new RegExp('^' + tail[0] + '(n|M|Y|N|l|R|S)').test(next);
  if (/^(t|k|w|p)$/.test(tail) || tail === '') return /^(t|d|c|j|l|n|k|g|N|w|q|p|b|m|R|D|B|G|s|S|z|h)/.test(next) || next === '';
  if (tail === 'tA' || tail === 'hA') return new RegExp('^' + tail).test(next);
  if (tail === 'AH') return /^A(H|S|s|z|r)?/.test(next);
  return false;
}
function alignVishnu(names, S) {
  const flat = S.replace(/\s+/g, '');
  let p = 0, slack = 0; const out = [];
  for (const [i, dat] of names) {
    const cands = nomsMasc(dat);
    let best = null;
    for (const n of cands) {
      const core = n.replace(/(aH|am|iH|uH|UH|IH|AH|H|m|n|t|k|w|p)$/, '').replace(/[AIU]$/, '');
      if (core.length < 2) continue;
      const k = flat.indexOf(core, p);
      if (k < 0 || k - p > 90 + slack) continue;
      const next = flat.slice(k + core.length, k + core.length + 3);
      if (tailFits(n.slice(core.length), next) && (!best || k < best.k)) best = { n, k, len: core.length };
    }
    if (best) { out.push([i, best.n, dat, 'ok']); p = best.k + best.len; slack = 0; }
    else { out.push([i, cands[0] || '', dat, 'NO']); slack += 40; }
  }
  return out;
}
// Lalitā: the stotra's names are written apart (words joined by "\-"), a few joined by sandhi
function alignLalita(names, toks) {
  let p = 0; const out = [];
  for (const [i, dat] of names) {
    const cands = nomsFem(dat);
    let hit = -1, nom = '', how = '';
    for (let q = p; q < Math.min(toks.length, p + 6) && hit < 0; q++) for (const n of cands) if (toks[q] === n) { hit = q; nom = n; how = 'ok'; break; }
    if (hit < 0) {
      for (let q = Math.max(0, p - 1); q < Math.min(toks.length, p + 4) && hit < 0; q++) for (const n of cands) {
        const core = n.replace(/(iH|IH|UH|A|I|U)$/, '');
        if (core.length >= 4 && toks[q].includes(core)) { hit = q; nom = n; how = 'sandhi'; break; }
      }
    }
    if (hit >= 0) { out.push([i, nom, dat, how]); p = how === 'ok' ? hit + 1 : hit; }
    else out.push([i, cands[0] || '', dat, 'NO']);
  }
  return out;
}

async function run() {
  const s = window.__sd;
  const vn = namavali(s.vnam, 'atha shrIviShNusahasranAmAvaliH').map((ws, i) => [i + 1, oneWord(ws)]).filter((x) => x[1]);
  const vS = stotraText(s.vsto, 'vishvaM viShNurvaShaT.hkAro', 'sarvapraharaNAyudha');
  const ln = namavali(s.lnam, 'atha shrI lalitA sahasranAmAvalI').map((ws, i) => [i + 1, oneWord(ws)]).filter((x) => x[1]);
  const lb = body(s.lsto); const li = lb.indexOf('shrImAtA shrImahArAj~nI');
  const lend = lb.indexOf('iti shrI', li); const lj = lend > 0 ? lend : lb.length;
  const ltoks = itr2slp(lb.slice(li, lj).replace(/\\-/g, '')).replace(/'/g, 'a').replace(/\|\|?\s*\d+\s*\|\|?/g, ' ').replace(/[|0-9]/g, ' ').split(/\s+/).filter(Boolean);
  const V = alignVishnu(vn, vS), L = alignLalita(ln, ltoks);
  const txt = (rows) => rows.map((r) => r.join('\t')).join('\n') + '\n';
  const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  window.__out = { V: txt(V), L: txt(L) };
  const count = (R, k) => R.filter((r) => r[3] === k).length;
  return { vishnu: { entries: vn.length, ok: count(V, 'ok'), no: count(V, 'NO'), sha: await sha(window.__out.V), lastName: V[V.length - 1] },
           lalita: { entries: ln.length, tokens: ltoks.length, ok: count(L, 'ok'), sandhi: count(L, 'sandhi'), no: count(L, 'NO'), sha: await sha(window.__out.L), lastName: L[L.length - 1] },
           vNo: V.filter((r) => r[3] === 'NO').slice(0, 30).map((r) => r.join(' ')), lNo: L.filter((r) => r[3] === 'NO').slice(0, 30).map((r) => r.join(' ')) };
}
await run();
