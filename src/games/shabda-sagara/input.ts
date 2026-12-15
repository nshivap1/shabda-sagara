/**
 * Śabdasāgaraḥ — typing rules for the entry line (pure; kept out of logic.ts only because the
 * key-press editing rules live in the UI package).
 *
 * Three ways in: the on-screen akṣara keyboard (`applyKey`), a physical Devanagari layout or
 * paste (`typeDevanagari`), and Roman letters on a physical keyboard (`typeRoman`): each Latin
 * key is added to the word's Harvard-Kyoto spelling and the whole word is transliterated again,
 * so the entry always holds well-formed Devanagari. Nothing Roman is stored or compared.
 */
import { normalizeDeva, splitAksharas, transliterate, validateDeva } from '@sanskrit';
import { AVAGRAHA, applyKey, keysFor } from '@ui';

/** True for text made only of Devanagari code points (U+0900–U+097F). */
export function isDevanagari(s: string): boolean {
  return s !== '' && [...s].every((ch) => {
    const cp = ch.codePointAt(0) ?? 0;
    return cp >= 0x900 && cp <= 0x97f;
  });
}

/** Number of akṣara-sized pieces in the entry while typing (a trailing halanta fragment counts). */
export function typedLength(text: string): number {
  return splitAksharas(text, { keepSeparators: true }).length;
}

/** Latin keys that mean something: Harvard-Kyoto letters, plus w (= v), x (= kṣ) and : (= visarga). */
const ROMAN = /^[aAiIuUReoMHkgGcjJTDNtdnpbmyrlvzSshwx:]$/;

export function isRomanKey(ch: string): boolean {
  return ROMAN.test(ch);
}

function ok(deva: string): boolean {
  return deva === '' || (isDevanagari(deva) && validateDeva(deva).ok);
}

/**
 * Adds one Latin key to the Devanagari entry. Harvard-Kyoto with the usual conveniences:
 * `aa ii uu` (and `ee oo`) → ā ī ū, `sh` → ś, `Sh` → ṣ, `w` → v, `x` → kṣ, `:` → visarga.
 * Returns the text unchanged when the key means nothing here.
 */
export function typeRoman(text: string, ch: string): string {
  if (!isRomanKey(ch) || !ok(text)) return text;
  let hk = transliterate(text, 'deva', 'hk');
  const last = hk.slice(-1);
  const prev = hk.slice(-2, -1);
  if (ch === 'a' && last === 'a') hk = `${hk.slice(0, -1)}A`;
  else if (ch === 'i' && last === 'i' && prev !== 'a') hk = `${hk.slice(0, -1)}I`;
  else if (ch === 'u' && last === 'u' && prev !== 'a') hk = `${hk.slice(0, -1)}U`;
  else if (ch === 'e' && last === 'e') hk = `${hk.slice(0, -1)}I`;
  else if (ch === 'o' && last === 'o') hk = `${hk.slice(0, -1)}U`;
  else if (ch === 'h' && last === 's') hk = `${hk.slice(0, -1)}z`;
  else if (ch === 'h' && last === 'S') return text; // Sh = ṣ, already there
  else if (ch === 'w') hk += 'v';
  else if (ch === 'x') hk += 'kS';
  else if (ch === ':') hk += 'H';
  else hk += ch;
  const next = transliterate(hk, 'hk', 'deva');
  return ok(next) && next !== '' ? next : text;
}

/**
 * Types Devanagari text (a key of a physical Devanagari layout, or a paste) onto the entry
 * through the on-screen keyboard's rules; signs that are illegal where they land are dropped.
 */
export function typeDevanagari(text: string, addition: string): string {
  let out = text;
  for (const key of keysFor(normalizeDeva(addition))) {
    if (key === AVAGRAHA || key === ' ') continue;
    out = applyKey(out, key);
  }
  return out;
}

/** Types pasted text of either kind; anything that is neither Devanagari nor a Roman key is skipped. */
export function typeAny(text: string, addition: string): string {
  let out = text;
  for (const ch of addition.normalize('NFC')) {
    if (isDevanagari(ch)) out = typeDevanagari(out, ch);
    else if (isRomanKey(ch)) out = typeRoman(out, ch);
  }
  return out;
}

/** Applies `fn` to every run of Devanagari in a mixed English / Sanskrit string (for live-region text). */
export function mapDevanagari(text: string, fn: (run: string) => string): string {
  return text.replace(/[\u0900-\u097F]+/g, fn);
}

/** True when the word needs the keyboard's rare vowel keys (it contains the long vocalic r, as in the accusative plural of father). */
export function hasRareVowel(sa: string): boolean {
  return /[\u0960\u0944]/.test(sa);
}
