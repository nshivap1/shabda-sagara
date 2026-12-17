/**
 * Phonetic Roman input: Sanskrit typed with the letters of an ordinary English keyboard
 * (a phone's own keyboard, no diacritics, any capitalisation) turned into Devanagari.
 *
 * The model is Google Input Tools' Sanskrit transliteration (input code `sa-t-i0-und`), which we
 * measured on 904 inputs in December 2026 (the fixtures in `roman.fixture.ts`; findings in
 * `ROMAN.md`). It works the way Google's does, in two layers:
 *
 *  1. **Rules** ({@link romanLiteral}). The input is read left to right into Roman units (`ksh`,
 *     `chh`, `th`, `aa`, `ee`, `ri`, …). Most units have more than one reading (`t` is त or ट,
 *     `n` is न ण ङ ञ or an anusvāra, `h` is ह or a visarga, `a` is अ or आ); each reading has a cost
 *     that depends on its neighbours, and the cheapest spellings come first. The costs follow
 *     Google's conventions: case is ignored, length is only what is typed (`aa ii ee uu oo`), `sh`
 *     is श, `x` and `ksh` are क्ष, `gy` is ज्ञ, `ri` after a consonant and before a consonant is ऋ,
 *     `h` after a vowel and before a stop or at the end is a visarga, `m` before a consonant or at
 *     the end is an anusvāra, `n` takes the place of the stop after it, and a word that ends in a
 *     consonant gets its inherent अ.
 *  2. **A dictionary** ({@link createRomanIndex}). Google ranks real words first, which is why it
 *     writes `krishna` as कृष्ण and `sita` as सीता. Here the caller supplies the words (each game
 *     knows its own), and a word is found by a *loose key* in which everything a casual romaniser
 *     leaves out is folded together: vowel length, retroflex against dental, श against ष, the
 *     nasal before a consonant, a doubled letter, ṛ against `ri`. Looser tiers then forgive a
 *     missing visarga or final vowel, a missing aspirate, `s` for `sh`, `b` for `v`.
 *
 * Where this differs from Google, it is on purpose, and every difference is a Sanskrit spelling rule or
 * the dictionary's own evidence (ROMAN.md lists them): class nasals and anusvāra, ṇatva and ṣatva with
 * their limits, ज्ञ for every jñ spelling, श्री, no visarga before a voiced sound, फ and क for f and q,
 * the daṇḍas and ऽ, and IAST read as IAST. Everything is pure and deterministic.
 */
import { devaToSlp1, iastToDeva, slp1ToDeva, toDevaDigits, validateDeva } from './translit';
import { spellingKey } from './equivalence';

// ── Rules ────────────────────────────────────────────────────────────────────────────────────

type Kind = 'S' | 'C' | 'V' | 'X'; // start of word, consonant, vowel, a sign (visarga, anusvāra)
interface Partial {
  slp: string;
  cost: number;
  last: Kind;
}
type Ctx = { prev: Kind; slp: string; rest: string };
type Reading = readonly [slp: string, cost: number];
type Rule = (c: Ctx) => readonly Reading[];

const VOWEL_START = /^[aeiou]/;
const VELAR = /^(k|g|x|q)/;
const PALATAL = /^(c|j)/;
const DENTAL = /^(t|d)/;
const LABIAL = /^(p|b|f|m)/;
/** Letters before which a typed `h` after a vowel is a real ह, not a visarga (a visarga never stands before a voiced sound). */
const H_STAYS = /^(m|n|y|r|l|v|w|g|j|d|b)/;
/** The consonants that stop ṇatva (n → ṇ after r ṛ ṣ in the same word). */
const NATVA_BLOCK = /[cCjJYwWqQRtTdDnlSs]/;

/** The kind of a reading is the kind of its last letter (`ri` read as r + i ends in a vowel). */
const kindOf = (slp: string): Kind => (/[aAiIuUfFxXeEoO]$/.test(slp) ? 'V' : /^[MH']$/.test(slp) ? 'X' : 'C');
const nextIsConsonant = (rest: string): boolean => rest !== '' && !VOWEL_START.test(rest);

/** ṇatva applies to an n typed here: an r, ṛ or ṣ earlier in the word, nothing in between that stops it. */
function natva(slp: string): boolean {
  for (let i = slp.length - 1; i >= 0; i--) {
    const ch = slp.charAt(i);
    if (/[rfFz]/.test(ch)) return true;
    if (NATVA_BLOCK.test(ch)) return false;
  }
  return false;
}

const fixed =
  (...readings: Reading[]): Rule =>
  () =>
    readings;

const RULES: readonly (readonly [string, Rule])[] = [
  // three letters
  ['cchh', fixed(['cC', 0])],
  ['ksh', fixed(['kz', 0])],
  ['gny', fixed(['jY', 0], ['gny', 0.6])],
  ['cch', fixed(['cC', 0], ['cc', 0.6])],
  ['chh', fixed(['C', 0])],
  ['dny', fixed(['jY', 0], ['dny', 0.6])],
  ['lri', fixed(['x', 0], ['lri', 0.4])],
  ['rii', fixed(['rI', 0], ['F', 0.6])],
  ['ruu', fixed(['rU', 0])],
  // two letters: vowels
  ['aa', fixed(['A', 0])],
  ['ii', fixed(['I', 0])],
  ['ee', fixed(['I', 0], ['e', 0.8])],
  ['uu', fixed(['U', 0])],
  ['oo', fixed(['U', 0], ['o', 0.8])],
  ['ai', fixed(['E', 0], ['ai', 1])],
  ['au', fixed(['O', 0], ['au', 1])],
  ['ou', fixed(['O', 0.1])],
  [
    'ri',
    ({ prev, slp, rest }) => {
      const before = nextIsConsonant(rest) && !rest.startsWith('y');
      if (/^[sS]$/.test(slp) && !VOWEL_START.test(rest)) return [['rI', 0], ['ri', 0.2], ['f', 0.4]];      // shri, sri: श्री
      if (prev === 'C' && /[tw]$/.test(slp)) return [['ri', 0], ['f', 0.15]];      // after t: त्रि, रात्रि, मन्त्री more often than तृ (पितृ comes from the dictionary)
      if (prev === 'C') return before || rest === '' ? [['f', 0], ['ri', 0.3]] : [['ri', 0], ['f', 0.5]];
      if (prev === 'S') return before ? [['f', 0], ['ri', 0.4]] : [['ri', 0], ['f', 0.5]];
      return [['ri', 0], ['f', 0.8]];
    },
  ],
  ['ru', ({ prev }) => (prev === 'C' ? [['ru', 0], ['f', 0.4]] : [['ru', 0]])],
  // two letters: consonants
  ['kh', fixed(['K', 0])],
  ['gh', fixed(['G', 0])],
  // gy: ज्ञ (Google), but ग्य after a consonant, and a near tie after a vowel (भाग्य, योग्य as often as विज्ञान)
  ['gy', ({ prev }) => (prev === 'C' ? [['gy', 0], ['jY', 0.5]] : prev === 'V' ? [['jY', 0], ['gy', 0.1]] : [['jY', 0], ['gy', 0.3]])],
  ['ch', fixed(['c', 0], ['C', 0.7])],
  ['jh', fixed(['J', 0])],
  ['jn', fixed(['jY', 0], ['jn', 0.4])],
  ['th', ({ slp }) => (/[zR]$/.test(slp) ? [['W', 0], ['T', 0.3]] : [['T', 0], ['W', 0.5]])],
  ['dh', ({ slp }) => (/[zR]$/.test(slp) ? [['Q', 0], ['D', 0.3]] : [['D', 0], ['Q', 0.5]])],
  ['ph', fixed(['P', 0])],
  ['bh', fixed(['B', 0])],
  [
    'sh',
    ({ slp, rest }) => {
      const afterA = /[aA]$/.test(slp);
      if (/^(t|k|p|x)/.test(rest) || (/^n/.test(rest) && !afterA) || (/^m/.test(rest) && /[iIuUfFeEoO]$/.test(slp))) return [['z', 0], ['S', 0.1]];
      if (/^c/.test(rest)) return [['S', 0], ['z', 0.6]];
      if (/[iIuUfFeEoOr]$/.test(slp)) return [['z', 0], ['S', 0.05], ['sh', 1.2]];      // ṣatva territory: ष after i u ṛ e o r four times in five
      return [['S', 0], ['z', 0.4], ['sh', 1.2]];
    },
  ],
  // one letter: vowels
  ['a', fixed(['a', 0], ['A', 1])],
  ['i', fixed(['i', 0], ['I', 0.9])],
  ['u', fixed(['u', 0], ['U', 0.9])],
  ['e', fixed(['e', 0])],
  ['o', fixed(['o', 0])],
  // one letter: consonants
  ['k', fixed(['k', 0])],
  ['g', fixed(['g', 0])],
  ['c', fixed(['c', 0])],
  ['j', fixed(['j', 0])],
  ['t', ({ slp }) => (/[zR]$/.test(slp) ? [['w', 0], ['t', 0.3]] : [['t', 0], ['w', 0.6]])],
  ['d', ({ slp }) => (/R$/.test(slp) ? [['q', 0.1], ['d', 0.2]] : [['d', 0], ['q', 0.6]])],
  [
    'n',
    ({ prev, slp, rest }) => {
      if (VELAR.test(rest)) return [['N', 0], ['M', 0.3], ['n', 0.7]];
      if (PALATAL.test(rest)) return [['Y', 0], ['M', 0.3], ['n', 0.7]];
      if (DENTAL.test(rest)) return [['n', 0], ['M', 0.4], ['R', 0.5]];
      if (/^(s|z|h)/.test(rest) && prev === 'V') return [['M', 0], ['n', 0.5]];
      if (slp.endsWith('z')) return [['R', 0], ['n', 0.3]];
      if (/[kKgGpPbBm]$/.test(slp) || rest.startsWith('n')) return [['n', 0], ['R', 0.6]];
      const vowelNext = rest === '' || VOWEL_START.test(rest) || /^(n|m|y|v|w)/.test(rest);
      if (vowelNext && prev !== 'S' && natva(slp)) return [['R', 0], ['n', 0.4]];
      if (/^r[iu]/.test(rest)) return [['n', 0], ['R', 0.7]];
      if (LABIAL.test(rest)) return [['n', 0], ['M', 0.3], ['m', 0.5]];
      if (nextIsConsonant(rest)) return [['n', 0], ['M', 0.4], ['R', 0.8]];
      return [['n', 0], ['R', 0.7]];
    },
  ],
  ['p', fixed(['p', 0])],
  ['b', fixed(['b', 0])],
  [
    'm',
    ({ prev, slp, rest }) => {
      if (prev !== 'V' || /^r[iu]/.test(rest)) return [['m', 0], ...(prev === 'V' ? ([['M', 0.4]] as const) : [])];
      if (slp === 'sa' && /^(y|l|r)/.test(rest)) return [['M', 0], ['m', 0.3]];      // the prefix sam-: संयोग, संलाप, संरक्षण
      if (rest === '') return [['M', 0], ['m', 0.2]];
      // inside a word m stays म् before a nasal, y or l (निम्न, काम्य); before a stop, a sibilant, v or ह it is ं
      if (/^(n|m|y|l)/.test(rest)) return [['m', 0], ['M', 0.3]];
      if (nextIsConsonant(rest)) return [['M', 0], ['m', LABIAL.test(rest) ? 0.2 : 0.3]];
      return [['m', 0]];
    },
  ],
  ['y', fixed(['y', 0])],
  ['r', fixed(['r', 0])],
  ['l', fixed(['l', 0], ['L', 1.2])],
  ['v', fixed(['v', 0])],
  ['w', fixed(['v', 0])],
  ['s', ({ prev, rest }) => (/^c/.test(rest) || (prev === 'S' && /^rii?(?![aeiou])/.test(rest)) ? [['S', 0], ['s', 0.6]] : [['s', 0], ['S', 0.7], ['z', 0.9]])],      // श्च; sri is श्री
  [
    'h',
    ({ prev, rest }) => {
      if (prev !== 'V') return [['h', 0]];
      if (rest === '' || (nextIsConsonant(rest) && !H_STAYS.test(rest))) return [['H', 0], ['h', 0.6]];
      if (H_STAYS.test(rest)) return [['h', 0], ['H', 0.5]];
      return [['h', 0]];
    },
  ],
  ['x', fixed(['kz', 0])],
  ['z', fixed(['S', 0], ['z', 0.5])],
  ['f', fixed(['P', 0])],
  ['q', fixed(['k', 0])],
  [':', ({ prev }) => (prev === 'V' ? [['H', 0]] : [])],
  ["'", ({ prev }) => (prev === 'V' ? [["'", 0]] : [])],
];

/** Cost of leaving a word-final consonant without its inherent अ (Google adds the अ). */
const FINAL_HALANTA = 0.35;
const BEAM = 16;

/** The letters a word may contain: anything else splits words or passes through untouched. */
const WORD_CHAR = /[a-z:']/;

function readWord(word: string, limit: number): { slp: string; cost: number }[] {
  const s = word.toLowerCase().slice(0, MAX_WORD);
  const n = s.length;
  const beams: Partial[][] = Array.from({ length: n + 1 }, () => []);
  beams[0] = [{ slp: '', cost: 0, last: 'S' }];
  for (let i = 0; i < n; i++) {
    const here = beams[i] as Partial[];
    if (here.length === 0) continue;
    here.sort((a, b) => a.cost - b.cost);
    here.length = Math.min(here.length, BEAM);
    // the longest unit only: `kh` is ख, never क then ह (a rule lists the split readings it allows)
    const hit = RULES.find(([unit]) => s.startsWith(unit, i));
    if (hit) {
      const [unit, rule] = hit;
      const rest = s.slice(i + unit.length);
      const to = beams[i + unit.length] as Partial[];
      const before = to.length;
      for (const p of here)
        for (const [slp, cost] of rule({ prev: p.last, slp: p.slp, rest })) {
          // a visarga, anusvāra or avagraha only ever follows a vowel
          if (/^[MH']$/.test(slp) && p.last !== 'V') continue;
          to.push({ slp: p.slp + slp, cost: p.cost + cost, last: kindOf(slp) });
        }
      if (to.length === before) for (const p of here) to.push(p); // a sign with nothing to stand on is dropped
    } else for (const p of here) (beams[i + 1] as Partial[]).push(p); // an unknown letter is skipped
  }
  const done: { slp: string; cost: number }[] = [];
  for (const p of beams[n] as Partial[]) {
    if (p.last === 'C') {
      done.push({ slp: `${p.slp}a`, cost: p.cost });
      done.push({ slp: p.slp, cost: p.cost + FINAL_HALANTA });
    } else done.push({ slp: p.slp, cost: p.cost });
  }
  done.sort((a, b) => a.cost - b.cost);
  const seen = new Set<string>();
  const out: { slp: string; cost: number }[] = [];
  for (const d of done) {
    if (d.slp === '' || seen.has(d.slp)) continue;
    seen.add(d.slp);
    out.push(d);
    if (out.length >= limit) break;
  }
  return out;
}

const IAST_MARKS = /[āīūṛṝḷḹṅñṭḍṇśṣḥṃṁĀĪŪṚṜḶṄÑṬḌṆŚṢḤṂ]/;
/** Letters read from one word (the rules are a beam search: longer input costs more, never more than this). */
const MAX_WORD = 64;

/**
 * A word typed with some IAST marks (a phone's long-press): read as IAST, with the ASCII habits the same
 * typist mixes in (`sh` for ś, a final `h` for ḥ). `null` when the reading is not well-formed.
 */
function iastReading(word: string): string | null {
  const w = word.toLowerCase().replace(/sh/g, 'ś').replace(/([aāiīuūṛeo])h$/, '$1ḥ');
  const d = iastToDeva(w);
  return d !== '' && !/[a-z]/i.test(d) && validateDeva(d).ok ? d : null;
}

/** IAST marks folded to the plain spelling a dictionary key is read from (ā → aa, ś → sh, ṃ → m). */
function foldMarks(word: string): string {
  const MAP: Record<string, string> = { ā: 'aa', ī: 'ii', ū: 'uu', ṛ: 'ri', ṝ: 'rii', ḷ: 'li', ḹ: 'lii', ṅ: 'n', ñ: 'n', ṇ: 'n', ṭ: 't', ḍ: 'd', ś: 'sh', ṣ: 'sh', ḥ: 'h', ṃ: 'm', ṁ: 'm' };
  return word
    .normalize('NFC')
    .toLowerCase()
    .replace(/[āīūṛṝḷḹṅñṇṭḍśṣḥṃṁ]/g, (c) => MAP[c] ?? c)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Rule-only readings of one Roman word, cheapest first (no dictionary). Every result is
 * well-formed Devanagari. A word with IAST diacritics is read as IAST; `om` is also ॐ.
 * @example romanLiteral('kha')[0]   // 'ख'
 * @example romanLiteral('kripa')[0] // 'कृप'
 */
export function romanLiteral(word: string, limit = 5): string[] {
  const w = word.trim().normalize('NFC');
  if (w === '') return [];
  if (IAST_MARKS.test(w)) {
    const d = iastReading(w);
    return d === null ? romanLiteral(foldMarks(w), limit) : [d];
  }
  const out = readWord(w, limit + 1).map((r) => slp1ToDeva(r.slp));
  if (/^(om|aum)$/i.test(w)) out.unshift('ॐ');
  return [...new Set(out)].slice(0, limit);
}

// ── Loose keys ───────────────────────────────────────────────────────────────────────────────

/** SLP1 letter → loose unit. ṛ is `ri`; retroflex and dental, श and ष, all nasals meet. */
const SLP_UNIT: Readonly<Record<string, string>> = {
  a: 'a', A: 'a', i: 'i', I: 'i', u: 'u', U: 'u', f: 'ri', F: 'ri', x: 'li', X: 'li', e: 'e', E: 'ai', o: 'o', O: 'au',
  k: 'k', K: 'kh', g: 'g', G: 'gh', N: 'n', c: 'ch', C: 'chh', j: 'j', J: 'jh', Y: 'n',
  w: 't', W: 'th', q: 'd', Q: 'dh', R: 'n', t: 't', T: 'th', d: 'd', D: 'dh', n: 'n',
  p: 'p', P: 'ph', b: 'b', B: 'bh', m: 'm', y: 'y', r: 'r', l: 'l', v: 'v', S: 'sh', z: 'sh', s: 's', h: 'h', L: 'l',
  M: 'm', H: 'h',
};
const VOWEL_UNITS = new Set(['a', 'i', 'u', 'ri', 'li', 'e', 'ai', 'o', 'au']);
const MERGES_NASAL = new Set(['k', 'kh', 'g', 'gh', 'ch', 'chh', 'j', 'jh', 't', 'th', 'd', 'dh', 'p', 'ph', 'b', 'bh', 'sh', 's', 'h']);
/** Unaspirated → aspirated of the same place: `t` then `th` is one `th` (as in बुद्ध, उत्थान). */
const ASPIRATE: Readonly<Record<string, string>> = { k: 'kh', g: 'gh', ch: 'chh', j: 'jh', t: 'th', d: 'dh', p: 'ph', b: 'bh' };
const DEASPIRATE: Readonly<Record<string, string>> = { kh: 'k', gh: 'g', chh: 'ch', jh: 'j', th: 't', dh: 'd', ph: 'p', bh: 'b' };

/** Roman letters → loose units. Ambiguous spellings give each of their readings. */
const ROMAN_UNITS: readonly (readonly [string, readonly (readonly string[])[]])[] = [
  ['ksh', [['k', 'sh']]],
  ['chh', [['chh']]],
  ['dny', [['d', 'n', 'y'], ['j', 'n']]],
  ['gny', [['j', 'n'], ['g', 'n', 'y']]],
  ['cchh', [['chh']]],
  ['cch', [['chh'], ['ch']]],
  ['aa', [['a']]],
  ['ii', [['i']]],
  ['ee', [['i']]],
  ['uu', [['u']]],
  ['oo', [['u']]],
  ['ai', [['ai']]],
  ['au', [['au']]],
  ['ou', [['au']]],
  ['kh', [['kh']]],
  ['gh', [['gh']]],
  ['gy', [['j', 'n'], ['g', 'y']]],
  ['gn', [['g', 'n'], ['j', 'n']]],
  ['ch', [['ch']]],
  ['jh', [['jh']]],
  ['th', [['th']]],
  ['dh', [['dh']]],
  ['ph', [['ph']]],
  ['bh', [['bh']]],
  ['sh', [['sh']]],
  ['a', [['a']]],
  ['i', [['i']]],
  ['u', [['u']]],
  ['e', [['e']]],
  ['o', [['o']]],
  ['c', [['ch']]],
  ['x', [['k', 'sh']]],
  ['w', [['v']]],
  ['z', [['sh']]],
  ['f', [['ph']]],
  ['q', [['k']]],
  [':', [['h']]],
];
const SINGLE = new Set('bdghjklmnprstvy');

function romanUnitSets(word: string): string[][] {
  let paths: string[][] = [[]];
  const s = word.toLowerCase();
  let i = 0;
  while (i < s.length) {
    const hit = ROMAN_UNITS.find(([r]) => s.startsWith(r, i));
    if (hit) {
      const next: string[][] = [];
      for (const p of paths) for (const reading of hit[1]) next.push([...p, ...reading]);
      paths = next.slice(0, 8);
      i += hit[0].length;
    } else {
      const ch = s.charAt(i);
      if (SINGLE.has(ch)) paths = paths.map((p) => [...p, ch]);
      i += 1;
    }
  }
  return paths;
}

/** Folds a unit sequence: nasals before a consonant meet, doubles and unaspirated + aspirated merge. */
function fold(units: readonly string[]): string[] {
  const out: string[] = [];
  units.forEach((u, i) => {
    let unit = u;
    const next = units[i + 1];
    // before a stop, a sibilant or ह every nasal is one sound (गङ्गा = गंगा = ganga, संस्कृत = sanskrit);
    // before a semivowel or another nasal n and m stay apart (कन्या is not काम्य; मृ is m + ṛ)
    if ((unit === 'n' || unit === 'm') && next !== undefined && MERGES_NASAL.has(next)) unit = 'n';
    const prev = out[out.length - 1];
    if (prev !== undefined && !VOWEL_UNITS.has(unit) && (prev === unit || ASPIRATE[prev] === unit)) out[out.length - 1] = unit;
    else out.push(unit);
  });
  return out;
}

/**
 * Drops a final visarga (`h`) and, unless `keepA`, then a final `a`: what is left when the ending is not typed
 * (`rama`, `arjun` for रामः, अर्जुनः). A dictionary word also drops a final `m` (कमलम् → kamala, kamal); a typed
 * word does not, or `bhim` would meet भीः.
 */
function bare(units: readonly string[], dropM = true, keepA = false): string[] {
  const out = [...units];
  if (out.length > 2 && (out[out.length - 1] === 'h' || (dropM && out[out.length - 1] === 'm'))) out.pop();
  if (!keepA && out.length > 2 && out[out.length - 1] === 'a') out.pop();
  return out;
}

type End = 'long' | 'short' | 'none';
/** Whether a word ends in a long vowel, a short one, or something else. */
const devaEnd = (slp: string): End => (/[AIUF]$/.test(slp) ? 'long' : /[aiuf]$/.test(slp) ? 'short' : 'none');
const romanEnd = (word: string): End => (/(aa|ii|ee|uu|oo)$/i.test(word) ? 'long' : /[aiu]$/i.test(word) ? 'short' : 'none');


/** One mark per vowel letter of the joined key: L long, s short, x neither (e, o, ai, au). */
function devaLen(slp: string): string {
  let o = '';
  for (const ch of slp) o += /[AIUF]/.test(ch) ? 'L' : /[aiufx]/.test(ch) ? 's' : /[eo]/.test(ch) ? 'x' : /[EO]/.test(ch) ? 'xx' : '';
  return o;
}
function romanLen(word: string): string {
  const s = word.toLowerCase();
  let o = '';
  for (let i = 0; i < s.length; ) {
    const two = s.slice(i, i + 2);
    if (/^(aa|ii|ee|uu|oo)$/.test(two)) { o += 'L'; i += 2; continue; }
    if (/^(ai|au|ou)$/.test(two)) { o += 'xx'; i += 2; continue; }
    const c = s.charAt(i);
    if (/[aiu]/.test(c)) o += '?'; else if (/[eo]/.test(c)) o += 'x';
    i += 1;
  }
  return o;
}
const LONG_TYPED_COST = 0.35;
function lengthClash(typed: string, word: string): number {
  let n = 0;
  for (let i = 0; i < Math.min(typed.length, word.length); i++) if (typed[i] === 'L' && word[i] === 's') n++;
  return n * LONG_TYPED_COST;
}

/** The loosest reading: no aspirates, `s` for `sh`, `v` for `b`, `ri` for `ru`, no `h` before a consonant. */
function looser(units: readonly string[]): string[] {
  const out: string[] = [];
  units.forEach((u, i) => {
    let unit = DEASPIRATE[u] ?? u;
    if (unit === 'sh') unit = 's';
    if (unit === 'b') unit = 'v';
    if (unit === 'u' && out[out.length - 1] === 'r') {
      out[out.length - 1] = 'ri';
      return;
    }
    if (unit === 'h' && out.length > 0 && VOWEL_UNITS.has(out[out.length - 1] as string) && units[i + 1] !== undefined && !VOWEL_UNITS.has(units[i + 1] as string)) return;
    if (unit === 'm' && units[i + 1] !== undefined && units[i + 1] !== 'r' && !VOWEL_UNITS.has(units[i + 1] as string)) unit = 'n';
    // IAST with its marks dropped writes ṛ as a bare r between consonants: krsna, drsti, rsi
    const after = units[i + 1];
    if (unit === 'r' && (out.length === 0 || !VOWEL_UNITS.has(out[out.length - 1] as string)) && (after === undefined ? out.length > 0 : !VOWEL_UNITS.has(after))) unit = 'ri';
    out.push(unit);
  });
  return fold(out);
}

function devaUnits(deva: string): string[] | null {
  const units: string[] = [];
  for (const ch of devaToSlp1(deva)) {
    const u = SLP_UNIT[ch];
    if (u === undefined) {
      if (ch === '~' || ch === "'") continue;
      return null;
    }
    units.push(u);
  }
  return units.length > 0 ? units : null;
}

const join = (units: readonly string[]): string => units.join('');

/**
 * The loose key of a word, typed in Roman letters or written in Devanagari: what two spellings
 * share when they differ only in what a casual romaniser leaves out. `null` for a word with no
 * letters. A Roman word with ambiguous letters (`gy`, `gn`, `dny`) has its first reading's key.
 * @example romanKey('कृष्णः') === romanKey('krishnah')   // true
 * @example romanKey('सीता') === romanKey('Seeta')        // true
 */
export function romanKey(word: string): string | null {
  const w = word.trim();
  if (w === '') return null;
  if (/[\u0900-\u097f]/.test(w)) {
    const units = devaUnits(w);
    return units ? join(fold(units)) : null;
  }
  const first = romanUnitSets(w)[0];
  return first && first.length > 0 ? join(fold(first)) : null;
}

// ── Dictionary ───────────────────────────────────────────────────────────────────────────────

/** A dictionary word: Devanagari as it should be entered, and how familiar it is (lower = better known). */
export interface RomanWord {
  text: string;
  weight: number;
}

/** How closely a dictionary word matched what was typed. */
export type RomanTier = 'exact' | 'key' | 'visarga' | 'ending' | 'loose';

export interface RomanCandidate {
  /** Devanagari. */
  text: string;
  tier: RomanTier | 'rule';
  /** Lower is better; comparable across tiers (see {@link ROMAN_TIER_COST}). */
  cost: number;
}

/**
 * Tier costs. `visarga`: the word is typed without its final visarga or anusvāra (`rama` for रामः); `ending`:
 * without its final अः or अम् too (`arjun`). A key match whose final vowel was typed short for long, or long for
 * short, adds {@link ROMAN_LENGTH_COST}: leaving out a final visarga and a final length are equally common.
 * A dictionary word adds its weight / {@link ROMAN_WEIGHT_SCALE} (about 1.4 for a weight of 250); a rule reading
 * adds its own cost to 1.5. So a familiar word that matches the key beats every rule reading, and a rule reading
 * beats a word that matches only loosely and is little known.
 */
export const ROMAN_TIER_COST: Readonly<Record<RomanTier | 'rule', number>> = { exact: -0.3, key: 0, visarga: 0.1, ending: 0.2, loose: 1, rule: 1.5 };
export const ROMAN_LENGTH_COST = 0.1;
export const ROMAN_WEIGHT_SCALE = 180;

export interface RomanIndex {
  /** Adds up to `budget` words from the source; returns true when the source is used up. */
  step(budget?: number): boolean;
  /** True once every word of the source is in. */
  readonly done: boolean;
  /** Words indexed so far. */
  readonly size: number;
  /** Dictionary words that a Roman word may stand for, best first (`rules`: its rule readings, if already read). */
  lookup(word: string, limit?: number, rules?: readonly RomanCandidate[]): RomanCandidate[];
}

interface Slot {
  text: string;
  weight: number;
  end: End;
  len: string;
}

function put(map: Map<string, Slot[]>, key: string, slot: Slot): void {
  const list = map.get(key);
  if (list === undefined) {
    map.set(key, [slot]);
    return;
  }
  const same = list.find((s) => s.text === slot.text);
  if (same) same.weight = Math.min(same.weight, slot.weight);
  else list.push(slot);
}

/**
 * A dictionary for {@link romanCandidates}. Build it in one go (`createRomanIndex(words)` then
 * `step(Infinity)`) or a slice at a time from an idle callback; it answers lookups while it grows.
 * A word that is not well-formed Devanagari is skipped.
 */
export function createRomanIndex(words: Iterable<RomanWord>): RomanIndex {
  const iter = words[Symbol.iterator]();
  const byKey = new Map<string, Slot[]>();
  const byVisarga = new Map<string, Slot[]>();
  const byBare = new Map<string, Slot[]>();
  const byLoose = new Map<string, Slot[]>();
  const byExact = new Map<string, Slot>();
  let done = false;
  let size = 0;
  const index: RomanIndex = {
    step(budget = 2000): boolean {
      for (let n = 0; n < budget && !done; n++) {
        const r = iter.next();
        if (r.done === true) {
          done = true;
          break;
        }
        const text = r.value.text.trim();
        const units = text.includes(' ') ? null : devaUnits(text);
        if (units === null) continue;
        const slot: Slot = { text, weight: r.value.weight, end: devaEnd(devaToSlp1(text)), len: devaLen(devaToSlp1(text)) };
        const key = fold(units);
        put(byKey, join(key), slot);
        if (/[hm]$/.test(join(key))) put(byVisarga, join(bare(key, true, true)), slot);
        put(byBare, join(bare(key)), slot);
        const loose = looser(units);
        put(byLoose, join(loose), slot);
        put(byLoose, join(bare(loose)), slot);
        const exact = spellingKey(text);
        const had = byExact.get(exact);
        if (had === undefined || had.weight > slot.weight) byExact.set(exact, slot);
        size += 1;
      }
      return done;
    },
    get done() {
      return done;
    },
    get size() {
      return size;
    },
    lookup(typed: string, limit = 6, rules?: readonly RomanCandidate[]): RomanCandidate[] {
      const found = new Map<string, RomanCandidate>();
      const word = IAST_MARKS.test(typed) ? foldMarks(typed) : typed;
      const tlen = romanLen(word);
      const add = (slot: Slot, tier: RomanTier, extra = 0): void => {
        const cost = ROMAN_TIER_COST[tier] + extra + slot.weight / ROMAN_WEIGHT_SCALE + (tier === 'loose' ? 0 : lengthClash(tlen, slot.len));
        const had = found.get(slot.text);
        if (had === undefined || had.cost > cost) found.set(slot.text, { text: slot.text, tier, cost });
      };
      for (const units of romanUnitSets(word)) {
        if (units.length === 0) continue;
        const key = fold(units);
        const end = romanEnd(word);
        for (const s of byKey.get(join(key)) ?? []) add(s, 'key', end !== 'none' && s.end !== 'none' && end !== s.end ? ROMAN_LENGTH_COST : 0);
        for (const s of byVisarga.get(join(key)) ?? []) add(s, 'visarga');
        for (const s of byBare.get(join(bare(key, false))) ?? []) add(s, 'ending');
        const loose = looser(units);
        for (const s of byLoose.get(join(loose)) ?? []) add(s, 'loose');
        for (const s of byLoose.get(join(bare(loose, false))) ?? []) add(s, 'loose');
      }
      // a rule reading that is itself a dictionary word is the best match of all
      for (const r of (rules ?? readWordCosts(typed, 4)).slice(0, 4)) {
        const s = byExact.get(spellingKey(r.text));
        if (s) add(s, 'exact', r.cost - ROMAN_TIER_COST.rule);
      }
      return [...found.values()].sort((a, b) => a.cost - b.cost || a.text.length - b.text.length).slice(0, limit);
    },
  };
  return index;
}

// ── Candidates ───────────────────────────────────────────────────────────────────────────────

/**
 * Devanagari candidates for one typed Roman word, best first: dictionary words (when an index is
 * given) mixed with the rule readings by cost, without repeats. The first candidate is what
 * Space or Enter should take.
 */
export function romanCandidates(word: string, options: { index?: RomanIndex; limit?: number; ruleCost?: number } = {}): RomanCandidate[] {
  const limit = options.limit ?? 6;
  const w = word.trim();
  if (w === '' || !/[a-zA-Z\u00c0-\u024f\u1e00-\u1eff]/.test(w)) return [];
  const read = readWordCosts(w, Math.max(limit, 4));
  const dict = options.index ? options.index.lookup(w, limit, read) : [];
  const shift = (options.ruleCost ?? ROMAN_TIER_COST.rule) - ROMAN_TIER_COST.rule;
  const rules = read.slice(0, limit).map((r) => ({ ...r, cost: r.cost + shift }));
  const seen = new Set<string>();
  const out: RomanCandidate[] = [];
  for (const c of [...dict, ...rules].sort((a, b) => a.cost - b.cost)) {
    const k = spellingKey(c.text);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(c);
    if (out.length >= limit) break;
  }
  return out;
}

function readWordCosts(word: string, limit: number): RomanCandidate[] {
  const w = word.normalize('NFC');
  if (IAST_MARKS.test(w)) {
    // typed with marks: their reading first among the rules; a dictionary word it spells is found as `exact`
    const d = iastReading(w);
    const plain = readWordCosts(foldMarks(w), limit);
    return d === null ? plain : [{ text: d, tier: 'rule', cost: ROMAN_TIER_COST.rule - 0.01 }, ...plain.filter((r) => r.text !== d)];
  }
  const out = readWord(w, limit).map((r) => ({ text: slp1ToDeva(r.slp), tier: 'rule' as const, cost: ROMAN_TIER_COST.rule + r.cost }));
  if (/^(om|aum)$/i.test(w)) out.unshift({ text: 'ॐ', tier: 'rule', cost: ROMAN_TIER_COST.rule - 0.01 });
  return out;
}

/**
 * Transliterates a whole line, word by word (each word on its own, as Google does): letters
 * become the best candidate, digits become Devanagari digits, `|` and `||` the daṇḍas, anything
 * else is kept.
 * @example romanToDeva('rama krishna 108') // 'रम कृष्ण १०८' (with no index)
 */
export function romanToDeva(text: string, options: { index?: RomanIndex } = {}): string {
  let out = '';
  let word = '';
  const flush = (): void => {
    if (word !== '') out += romanCandidates(word, { index: options.index, limit: 1 })[0]?.text ?? '';
    word = '';
  };
  const s = text.normalize('NFC');
  for (let i = 0; i < s.length; i++) {
    const ch = s.charAt(i);
    if (WORD_CHAR.test(ch.toLowerCase()) || IAST_MARKS.test(ch)) {
      word += ch;
      continue;
    }
    flush();
    if (ch >= '0' && ch <= '9') out += toDevaDigits(ch);
    else if (ch === '|') {
      if (s.charAt(i + 1) === '|') {
        out += '॥';
        i += 1;
      } else out += '।';
    } else out += ch;
  }
  flush();
  return out;
}

// ── The other way ────────────────────────────────────────────────────────────────────────────

const SPELL: Readonly<Record<string, string>> = {
  a: 'a', A: 'aa', i: 'i', I: 'ii', u: 'u', U: 'uu', f: 'ri', F: 'rii', x: 'lri', X: 'lrii', e: 'e', E: 'ai', o: 'o', O: 'au',
  k: 'k', K: 'kh', g: 'g', G: 'gh', N: 'n', c: 'ch', C: 'chh', j: 'j', J: 'jh', Y: 'n',
  w: 't', W: 'th', q: 'd', Q: 'dh', R: 'n', t: 't', T: 'th', d: 'd', D: 'dh', n: 'n',
  p: 'p', P: 'ph', b: 'b', B: 'bh', m: 'm', y: 'y', r: 'r', l: 'l', v: 'v', S: 'sh', z: 'sh', s: 's', h: 'h', L: 'l',
  M: 'm', H: 'h', "'": "'", '~': 'n',
};

/**
 * How to type a Devanagari word on an English keyboard: the careful plain spelling (long vowels
 * doubled, ś ṣ → sh, c → ch, ṛ → ri, ḥ → h, ṃ → m, jñ → gy, kṣ → ksh). Reading it back with a
 * dictionary that holds the word gives the word first. Anything that is not a Devanagari letter
 * is kept.
 * @example romanSpelling('कृष्णः')  // 'krishnah'
 * @example romanSpelling('ज्ञानम्') // 'gyaanam'
 */
export function romanSpelling(deva: string): string {
  const slp = devaToSlp1(deva).replace(/jY/g, '\u0001');
  let out = '';
  for (const ch of slp) out += ch === '\u0001' ? 'gy' : (SPELL[ch] ?? ch);
  return out;
}
