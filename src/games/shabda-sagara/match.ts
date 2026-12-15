/**
 * Śabdasāgaraḥ — answer checking (pure).
 *
 * A typed word is ACCEPTED only when it is an answer's spelling (compared by `spellingKey`) or an
 * answer's bare stem. A near-miss is never accepted silently: when the typed text differs from
 * exactly one answer by the slips learners make (PRD.md → Spelling tolerance) the verdict is a
 * SUGGESTION, which the player confirms or ignores. Sanskrit is far larger than the packs and its
 * grammar lives in the endings, so:
 *  - only the named slips count (no arbitrary letter may be changed, added or dropped);
 *  - the first sound and the ending (from the last vowel on) must be exactly the answer's;
 *  - a typed word the packs know in any way is a word, not a slip.
 */
import { countAksharas, devaToSlp1, normalizeDeva, spellingKey, validateDeva } from '@sanskrit';
import type { Level } from '@sdk';
import { type Answer, type Prompt, lexicon } from './content';

export type RefusalReason = 'empty' | 'malformed' | 'elsewhere' | 'ending' | 'near' | 'unknown';

export type Verdict =
  | { kind: 'accepted'; answer: Answer; via: 'exact' | 'stem'; /** the cleaned text the player typed */ typed: string }
  | { kind: 'suggest'; answer: Answer; typed: string; distance: number }
  | {
      kind: 'refused';
      reason: RefusalReason;
      typed: string;
      /** what the packs say the typed word is (reason `elsewhere`) */
      gloss?: string;
      /** the answer the typed word shares everything but its ending with (reason `ending`) */
      near?: Answer;
    };

/** Typed text → the Devanagari word to compare: NFC, no joiners, no spaces or punctuation. */
export function cleanTyped(text: string): string {
  return normalizeDeva(text)
    .replace(/([\u0900-\u097f]):/g, '$1\u0903') // a colon typed for the visarga
    .replace(/[\s\u0964\u0965,.;:!?'"‘’“”\-–—]/g, '');
}

/** A final ह् read as a visarga (Roman "gajah" arrives as गजह्), or null when the text does not end that way. */
function finalHAsVisarga(typed: string): string | null {
  return /[\u0905-\u0939\u093e-\u094c]\u0939\u094d$/.test(typed) ? `${typed.slice(0, -2)}\u0903` : null;
}

// ── Slip distance over SLP1 sounds: named slips only ────────────────────────────────────────

const HALF = 0.5;
/** "Not a slip": no chain of named slips turns one string into the other. */
export const NO_SLIP = 99;
const GROUPS: readonly string[] = [
  'aA', 'iI', 'uU', 'fF', 'eE', 'oO', // vowel length; e/ai, o/au
  'kK', 'gG', 'cC', 'jJ', 'wW', 'qQ', 'tT', 'dD', 'pP', 'bB', // aspiration
  'tw', 'TW', 'dq', 'DQ', // dental / retroflex
  'Szs', // sibilants
  'NYRnmM', // nasals and anusvāra
  'bv',
];
const PAIR_COST: ReadonlyMap<string, number> = (() => {
  const m = new Map<string, number>();
  for (const g of GROUPS) for (const a of g) for (const b of g) if (a !== b) m.set(a + b, HALF);
  return m;
})();
const ASPIRATE: Readonly<Record<string, string>> = { k: 'K', g: 'G', c: 'C', j: 'J', w: 'W', q: 'Q', t: 'T', d: 'D', p: 'P', b: 'B' };
const VOWELS = 'aAiIuUfFxXeEoO';
const isVowel = (ch: string): boolean => ch !== '' && VOWELS.includes(ch);
const isConsonant = (ch: string): boolean => ch !== '' && !isVowel(ch) && ch !== 'M' && ch !== 'H' && ch !== '~' && ch !== "'";

function subCost(a: string, b: string): number {
  return a === b ? 0 : (PAIR_COST.get(a + b) ?? NO_SLIP);
}

/** A sound of `s` with no counterpart: only one half of a doubled consonant (पत्रम् / पत्त्रम्, गछति / गच्छति) is a slip. */
function gapCost(s: string, i: number): number {
  const ch = s.charAt(i);
  if (isConsonant(ch) && (s.charAt(i - 1) === ch || s.charAt(i + 1) === ch)) return HALF;
  if (ASPIRATE[ch] !== undefined && s.charAt(i + 1) === ASPIRATE[ch]) return HALF;
  return NO_SLIP;
}

/** Scratch grid for the distance computation, reused between calls (a check compares thousands of spellings). */
let GRID = new Float64Array(32 * 32);

/**
 * Cost of the named slips that turn one SLP1 string into the other (0 = same sounds; `NO_SLIP` or more =
 * they do not differ by slips alone). Symmetric.
 */
export function slipDistance(a: string, b: string): number {
  const n = a.length;
  const m = b.length;
  const w = m + 1;
  if ((n + 1) * w > GRID.length) GRID = new Float64Array((n + 1) * w * 2);
  const d = GRID;
  const at = (i: number, j: number): number => d[i * w + j] as number;
  const set = (i: number, j: number, v: number): void => {
    d[i * w + j] = Math.min(v, NO_SLIP);
  };
  set(0, 0, 0);
  for (let i = 1; i <= n; i++) set(i, 0, at(i - 1, 0) + gapCost(a, i - 1));
  for (let j = 1; j <= m; j++) set(0, j, at(0, j - 1) + gapCost(b, j - 1));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const x = a.charAt(i - 1);
      const y = b.charAt(j - 1);
      let best = Math.min(at(i - 1, j - 1) + subCost(x, y), at(i - 1, j) + gapCost(a, i - 1), at(i, j - 1) + gapCost(b, j - 1));
      if (i > 1 && j > 1) {
        const px = a.charAt(i - 2);
        const py = b.charAt(j - 2);
        // two neighbouring sounds swapped (जिव्हा for जिह्वा)
        if (x === py && px === y && x !== y) best = Math.min(best, at(i - 2, j - 2) + 1);
        // ज्ञ written ग्य, or the reverse
        if ((px === 'j' && x === 'Y' && py === 'g' && y === 'y') || (px === 'g' && x === 'y' && py === 'j' && y === 'Y')) best = Math.min(best, at(i - 2, j - 2) + HALF);
      }
      // ऋ written as रि / रु / र, or the reverse
      if (x === 'f' && j > 1 && b.charAt(j - 2) === 'r' && (y === 'i' || y === 'u' || y === 'a')) best = Math.min(best, at(i - 1, j - 2) + HALF);
      if (y === 'f' && i > 1 && a.charAt(i - 2) === 'r' && (x === 'i' || x === 'u' || x === 'a')) best = Math.min(best, at(i - 2, j - 1) + HALF);
      set(i, j, best);
    }
  }
  return at(n, m);
}

/** Largest total slip cost that still earns a suggestion, for an accepted spelling of `sounds` sounds. */
export function slipBudget(sounds: number, level: Level): number {
  const base = sounds <= 3 ? 0 : sounds <= 5 ? 0.5 : sounds <= 9 ? 1 : 1.5;
  return level >= 5 ? Math.min(base, 0.5) : level >= 4 ? Math.min(base, 1) : base;
}

/** The largest budget `slipBudget` ever returns. */
export const MAX_SLIP = 1.5;

/** A word in SLP1 cut before its last vowel: the body, and the ending that carries the grammar. */
export function splitEnding(slp: string): { body: string; ending: string } {
  for (let i = slp.length - 1; i >= 0; i--) {
    if (isVowel(slp.charAt(i))) return { body: slp.slice(0, i), ending: slp.slice(i) };
  }
  return { body: slp, ending: '' };
}

// ── Per-prompt index ────────────────────────────────────────────────────────────────────────

interface Spelling {
  slp: string;
  body: string;
  ending: string;
  answer: Answer;
}

interface Index {
  exact: Map<string, { answer: Answer; via: 'exact' | 'stem' }>;
  /** every accepted spelling, grouped by its ending (the near-miss search only looks at one group) */
  byEnding: Map<string, Spelling[]>;
  /** every accepted spelling by its body, for "another form of an answer" */
  byBody: Map<string, Answer>;
}
const INDEX = new WeakMap<Prompt, Index>();

function indexOf(prompt: Prompt): Index {
  const have = INDEX.get(prompt);
  if (have) return have;
  const exact: Index['exact'] = new Map();
  const byEnding: Index['byEnding'] = new Map();
  const byBody: Index['byBody'] = new Map();
  const file = (key: string, answer: Answer): void => {
    const slp = devaToSlp1(key);
    const { body, ending } = splitEnding(slp);
    const list = byEnding.get(ending);
    const item: Spelling = { slp, body, ending, answer };
    if (list) list.push(item);
    else byEnding.set(ending, [item]);
    if (body !== '' && !byBody.has(body)) byBody.set(body, answer); // answers are sorted: the most familiar wins
  };
  for (const answer of prompt.answers) {
    exact.set(answer.key, { answer, via: 'exact' });
    file(answer.key, answer);
  }
  for (const answer of prompt.answers) {
    for (const stem of answer.stems) {
      if (exact.has(stem)) continue;
      exact.set(stem, { answer, via: 'stem' });
      file(stem, answer);
    }
  }
  const idx: Index = { exact, byEnding, byBody };
  INDEX.set(prompt, idx);
  return idx;
}

/** Every spelling the prompt accepts (answers and stems), as `spellingKey`s. */
export function acceptedSpellings(prompt: Prompt): string[] {
  return [...indexOf(prompt).exact.keys()];
}

/** Text that cannot be a word: no vowel at all, or the same vowel letter three times running. */
function notAWord(typed: string): boolean {
  return countAksharas(typed) === 0 || /([\u0905-\u0914])\1\1/.test(typed);
}

/**
 * Checks a typed word against one prompt. Does not know about the dive (reuse is the caller's rule).
 * `accepted` → an answer; `suggest` → one answer is a slip away, ask the player; `refused` → why.
 */
/** The first sound is the answer's own; the one spelling of a first sound learners do get wrong is ज्ञ as ग्य. */
function sameOnset(answer: string, typed: string): boolean {
  if (answer.charAt(0) === typed.charAt(0)) return true;
  return (answer.startsWith('jY') && typed.startsWith('gy')) || (answer.startsWith('gy') && typed.startsWith('jY'));
}

export function check(prompt: Prompt, text: string, level: Level): Verdict {
  let typed = cleanTyped(text);
  if (typed === '') return { kind: 'refused', reason: 'empty', typed };
  if (!validateDeva(typed).ok || notAWord(typed)) return { kind: 'refused', reason: 'malformed', typed };
  const idx = indexOf(prompt);
  let key = spellingKey(typed);
  let hit = idx.exact.get(key);
  if (!hit && !lexicon().has(key)) {
    // not a word as typed: Roman typists write the visarga as a final h
    const alt = finalHAsVisarga(typed);
    if (alt !== null) {
      typed = alt;
      key = spellingKey(alt);
      hit = idx.exact.get(key);
    }
  }
  if (hit) return { kind: 'accepted', answer: hit.answer, via: hit.via, typed };
  const known = lexicon().get(key);
  if (known !== undefined) return { kind: 'refused', reason: 'elsewhere', typed, gloss: known };

  const slp = devaToSlp1(key);
  // a consonant-final answer typed without its virāma (फलम for फलम्) is that answer, one slip away
  const candidates: { body: string; ending: string; cost: number }[] = [{ ...splitEnding(slp), cost: 0 }];
  if (slp.endsWith('a') && isConsonant(slp.charAt(slp.length - 2))) candidates.push({ ...splitEnding(slp.slice(0, -1)), cost: HALF });

  // answers within their budget: same first sound, same ending, a body that differs by named slips only
  const within = new Map<Answer, number>();
  // answers one slip away that are too short to be suggested: they still make the typed word ambiguous
  const rivals = new Set<Answer>();
  for (const c of candidates) {
    for (const s of idx.byEnding.get(c.ending) ?? []) {
      if (!sameOnset(s.slp, slp)) continue;
      if (Math.abs(s.body.length - c.body.length) > 3) continue;
      const dist = slipDistance(c.body, s.body) + c.cost;
      if (dist === 0) continue;
      if (dist > slipBudget(s.slp.length, level)) {
        if (dist <= HALF) rivals.add(s.answer);
        continue;
      }
      const prev = within.get(s.answer);
      if (prev === undefined || dist < prev) within.set(s.answer, dist);
    }
  }
  for (const a of within.keys()) rivals.delete(a);
  if (within.size === 1 && rivals.size === 0) {
    const [answer, distance] = [...within.entries()][0] as [Answer, number];
    return { kind: 'suggest', answer, typed, distance };
  }
  if (within.size + rivals.size > 1) return { kind: 'refused', reason: 'near', typed };
  // the same word with another ending: a different form (or gender), never a spelling slip
  const sameBody = idx.byBody.get(splitEnding(slp).body);
  if (sameBody !== undefined && splitEnding(slp).body.length >= 2) return { kind: 'refused', reason: 'ending', typed, near: sameBody };
  return { kind: 'refused', reason: 'unknown', typed };
}
