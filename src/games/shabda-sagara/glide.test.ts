/**
 * Glide typing: key sequences, tap / swipe discrimination, decoding accuracy on synthetic
 * swipes over the real dictionary and real key geometry, determinism and performance.
 *
 * The tables this file measures are printed with GLIDE_REPORT=1:
 *   GLIDE_REPORT=1 node tools/test.mjs unit games/shabda-sagara/glide
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeDeva, spellingKey, validateDeva } from '@sanskrit';
import { type Rng, createRng } from '@sdk';
import { type AksharaKeyboardProps, BACKSPACE, ENTER, VIRAMA, VISARGA, applyKey, keysFor } from '@ui';
import { TAIL_RARITY, kosha as kosha_, loadKosha } from './kosha';
import { getPrompt, lexicon, promptInfos, swipeWords } from './content';
import type { GlideKeyboardProps } from './GlideKeyboard';
import {
  GLIDE,
  GLIDE_EXCLUSIONS,
  GLIDE_KEYS,
  type GlideIndex,
  type GlidePoint,
  type GlideTuning,
  type GlideWord,
  type KeyLayout,
  classifyGesture,
  collapseKeys,
  createGlideIndex,
  glideKeys,
  idealPath,
  keySequence,
  keyUnit,
} from './glide';

await loadKosha();

const REPORT = process.env['GLIDE_REPORT'] === '1';
const TUNE: Partial<GlideTuning> = process.env['GLIDE_TUNE'] ? (JSON.parse(process.env['GLIDE_TUNE']) as Partial<GlideTuning>) : {};
const say = (...lines: string[]): void => {
  if (REPORT) for (const l of lines) console.log(l);
};

// ── Fixture: the keyboard as the built game lays it out (measured with Playwright, see the report) ──
// label → [centre x, centre y, width, height] in px, relative to the keyboard's top-left corner.
const FIXTURE = {
  '360x640': {
    'अ': [17.1, 28, 26.2, 44], 'आ': [47.3, 28, 26.2, 44], 'इ': [77.4, 28, 26.2, 44], 'ई': [107.6, 28, 26.2, 44], 'उ': [137.8, 28, 26.2, 44], 'ऊ': [168, 28, 26.2, 44],
    'ऋ': [198.2, 28, 26.2, 44], 'ए': [228.3, 28, 26.2, 44], 'ऐ': [258.5, 28, 26.2, 44], 'ओ': [288.7, 28, 26.2, 44], 'औ': [318.9, 28, 26.2, 44], 'क': [18.6, 77, 29.2, 44],
    'ख': [51.8, 77, 29.2, 44], 'ग': [85, 77, 29.2, 44], 'घ': [118.2, 77, 29.2, 44], 'ङ': [151.4, 77, 29.2, 44], 'च': [184.6, 77, 29.2, 44], 'छ': [217.8, 77, 29.2, 44],
    'ज': [251, 77, 29.2, 44], 'झ': [284.2, 77, 29.2, 44], 'ञ': [317.4, 77, 29.2, 44], 'ट': [18.6, 126, 29.2, 44], 'ठ': [51.8, 126, 29.2, 44], 'ड': [85, 126, 29.2, 44],
    'ढ': [118.2, 126, 29.2, 44], 'ण': [151.4, 126, 29.2, 44], 'त': [184.6, 126, 29.2, 44], 'थ': [217.8, 126, 29.2, 44], 'द': [251, 126, 29.2, 44], 'ध': [284.2, 126, 29.2, 44],
    'न': [317.4, 126, 29.2, 44], 'प': [20.4, 175, 32.9, 44], 'फ': [57.3, 175, 32.9, 44], 'ब': [94.2, 175, 32.9, 44], 'भ': [131.1, 175, 32.9, 44], 'म': [168, 175, 32.9, 44],
    'य': [204.9, 175, 32.9, 44], 'र': [241.8, 175, 32.9, 44], 'ल': [278.7, 175, 32.9, 44], 'व': [315.6, 175, 32.9, 44], 'श': [18.5, 224, 29, 44], 'ष': [51.5, 224, 29, 44],
    'स': [84.6, 224, 29, 44], 'ह': [117.6, 224, 29, 44], 'ं': [150.6, 224, 29, 44], 'ः': [183.6, 224, 29, 44], '्': [216.6, 224, 29, 44], 'backspace': [258.3, 224, 46.4, 44],
    'enter': [308.8, 224, 46.4, 44],
  },
  '390x844': {
    'अ': [18.5, 28, 28.9, 44], 'आ': [51.4, 28, 28.9, 44], 'इ': [84.3, 28, 28.9, 44], 'ई': [117.2, 28, 28.9, 44], 'उ': [150.1, 28, 28.9, 44], 'ऊ': [183, 28, 28.9, 44],
    'ऋ': [215.9, 28, 28.9, 44], 'ए': [248.8, 28, 28.9, 44], 'ऐ': [281.7, 28, 28.9, 44], 'ओ': [314.6, 28, 28.9, 44], 'औ': [347.5, 28, 28.9, 44], 'क': [20.1, 77, 32.2, 44],
    'ख': [56.3, 77, 32.2, 44], 'ग': [92.5, 77, 32.2, 44], 'घ': [128.7, 77, 32.2, 44], 'ङ': [164.9, 77, 32.2, 44], 'च': [201.1, 77, 32.2, 44], 'छ': [237.3, 77, 32.2, 44],
    'ज': [273.5, 77, 32.2, 44], 'झ': [309.7, 77, 32.2, 44], 'ञ': [345.9, 77, 32.2, 44], 'ट': [20.1, 126, 32.2, 44], 'ठ': [56.3, 126, 32.2, 44], 'ड': [92.5, 126, 32.2, 44],
    'ढ': [128.7, 126, 32.2, 44], 'ण': [164.9, 126, 32.2, 44], 'त': [201.1, 126, 32.2, 44], 'थ': [237.3, 126, 32.2, 44], 'द': [273.5, 126, 32.2, 44], 'ध': [309.7, 126, 32.2, 44],
    'न': [345.9, 126, 32.2, 44], 'प': [22.1, 175, 36.2, 44], 'फ': [62.3, 175, 36.2, 44], 'ब': [102.6, 175, 36.2, 44], 'भ': [142.8, 175, 36.2, 44], 'म': [183, 175, 36.2, 44],
    'य': [223.2, 175, 36.2, 44], 'र': [263.5, 175, 36.2, 44], 'ल': [303.7, 175, 36.2, 44], 'व': [343.9, 175, 36.2, 44], 'श': [20, 224, 32, 44], 'ष': [55.9, 224, 32, 44],
    'स': [91.9, 224, 32, 44], 'ह': [127.9, 224, 32, 44], 'ं': [163.8, 224, 32, 44], 'ः': [199.8, 224, 32, 44], '्': [235.7, 224, 32, 44], 'backspace': [281.3, 224, 51.1, 44],
    'enter': [336.4, 224, 51.1, 44],
  },
  '360x640-rare': {
    'अ': [14.8, 28, 21.5, 44], 'आ': [40.3, 28, 21.5, 44], 'इ': [65.8, 28, 21.5, 44], 'ई': [91.4, 28, 21.5, 44], 'उ': [116.9, 28, 21.5, 44], 'ऊ': [142.5, 28, 21.5, 44],
    'ऋ': [168, 28, 21.5, 44], 'ए': [193.5, 28, 21.5, 44], 'ऐ': [219.1, 28, 21.5, 44], 'ओ': [244.6, 28, 21.5, 44], 'औ': [270.2, 28, 21.5, 44], 'ॠ': [295.7, 28, 21.5, 44],
    'ऌ': [321.2, 28, 21.5, 44], 'क': [18.6, 77, 29.2, 44], 'ख': [51.8, 77, 29.2, 44], 'ग': [85, 77, 29.2, 44], 'घ': [118.2, 77, 29.2, 44], 'ङ': [151.4, 77, 29.2, 44],
    'च': [184.6, 77, 29.2, 44], 'छ': [217.8, 77, 29.2, 44], 'ज': [251, 77, 29.2, 44], 'झ': [284.2, 77, 29.2, 44], 'ञ': [317.4, 77, 29.2, 44], 'ट': [18.6, 126, 29.2, 44],
    'ठ': [51.8, 126, 29.2, 44], 'ड': [85, 126, 29.2, 44], 'ढ': [118.2, 126, 29.2, 44], 'ण': [151.4, 126, 29.2, 44], 'त': [184.6, 126, 29.2, 44], 'थ': [217.8, 126, 29.2, 44],
    'द': [251, 126, 29.2, 44], 'ध': [284.2, 126, 29.2, 44], 'न': [317.4, 126, 29.2, 44], 'प': [20.4, 175, 32.9, 44], 'फ': [57.3, 175, 32.9, 44], 'ब': [94.2, 175, 32.9, 44],
    'भ': [131.1, 175, 32.9, 44], 'म': [168, 175, 32.9, 44], 'य': [204.9, 175, 32.9, 44], 'र': [241.8, 175, 32.9, 44], 'ल': [278.7, 175, 32.9, 44], 'व': [315.6, 175, 32.9, 44],
    'श': [18.5, 224, 29, 44], 'ष': [51.5, 224, 29, 44], 'स': [84.6, 224, 29, 44], 'ह': [117.6, 224, 29, 44], 'ं': [150.6, 224, 29, 44], 'ः': [183.6, 224, 29, 44],
    '्': [216.6, 224, 29, 44], 'backspace': [258.3, 224, 46.4, 44], 'enter': [308.8, 224, 46.4, 44],
  },
} as const;

type LayoutName = keyof typeof FIXTURE;
function layoutOf(name: LayoutName): KeyLayout {
  const out: Record<string, { x: number; y: number; w: number; h: number }> = {};
  for (const [label, r] of Object.entries<readonly number[]>(FIXTURE[name])) {
    const key = label === 'backspace' ? BACKSPACE : label === 'enter' ? ENTER : label;
    out[key] = { x: r[0] as number, y: r[1] as number, w: r[2] as number, h: r[3] as number };
  }
  return out;
}
const L360 = layoutOf('360x640');
const L390 = layoutOf('390x844');
const L360R = layoutOf('360x640-rare');
const LAYOUTS = [L360, L390] as const;

// ── The dictionary, exactly as the game injects it (Game.tsx: GLIDE_WORDS = () => swipeWords()) ──
function gameWords(): Iterable<GlideWord> {
  return swipeWords();
}
const INDEX: GlideIndex = createGlideIndex(gameWords(), L360);
INDEX.step();
const WORDS = INDEX.words();
/** Words that can be swiped on the game's usual keyboard (no avagraha key, no rare vowel keys). */
const SWIPEABLE = WORDS.filter((w) => idealPath(INDEX.keyPath(w) ?? [], L360) !== null);

// ── Synthetic swipes ────────────────────────────────────────────────────────────────────────
interface Noise {
  /** s.d. of where in a key the finger aims, as a fraction of the key's width / height */
  aim: number;
  /** s.d. of the tremor added to every sample, in key units */
  jitter: number;
  /** how far before a key the finger may start turning, in key units (corner cutting) */
  cut: number;
  /** how far past a key the finger may run before turning, and past / short of the last key, in key units */
  overshoot: number;
  /** spread of the sample spacing (speed variation): 0 = even */
  speed: number;
}
const NOISE: Record<'clean' | 'low' | 'moderate' | 'high', Noise> = {
  clean: { aim: 0, jitter: 0, cut: 0, overshoot: 0, speed: 0 },
  low: { aim: 0.1, jitter: 0.03, cut: 0.25, overshoot: 0.15, speed: 0.4 },
  moderate: { aim: 0.18, jitter: 0.06, cut: 0.5, overshoot: 0.3, speed: 0.8 },
  high: { aim: 0.28, jitter: 0.1, cut: 0.8, overshoot: 0.5, speed: 1.2 },
};
const NOISE_NAMES = ['clean', 'low', 'moderate', 'high'] as const;

function gauss(rng: Rng): number {
  // sum of uniforms: bounded (|z| <= 3), smooth, deterministic
  let s = 0;
  for (let i = 0; i < 6; i++) s += rng.next();
  return (s - 3) * Math.SQRT2;
}

/** A swipe through the given keys with seeded human-like noise. */
function swipe(keys: readonly string[], layout: KeyLayout, noise: Noise, rng: Rng): GlidePoint[] {
  const unit = keyUnit(layout);
  const targets = keys.map((k) => {
    const r = layout[k];
    assert.ok(r, `key ${k} is in the layout`);
    return { x: r.x + gauss(rng) * noise.aim * r.w, y: r.y + gauss(rng) * noise.aim * r.h };
  });
  // way-points: corners are cut (rounded) or overshot
  const way: { x: number; y: number }[] = [targets[0] as { x: number; y: number }];
  for (let i = 1; i < targets.length; i++) {
    const p = targets[i] as { x: number; y: number };
    const a = targets[i - 1] as { x: number; y: number };
    const lenIn = Math.hypot(p.x - a.x, p.y - a.y) || 1;
    const dirIn = { x: (p.x - a.x) / lenIn, y: (p.y - a.y) / lenIn };
    const b = targets[i + 1];
    if (b === undefined) {
      const o = (rng.next() * 2 - 1) * noise.overshoot * unit;
      const d = Math.max(-0.4 * lenIn, o);
      way.push({ x: p.x + dirIn.x * d, y: p.y + dirIn.y * d });
      break;
    }
    const lenOut = Math.hypot(b.x - p.x, b.y - p.y) || 1;
    if (rng.chance(0.5)) {
      const d = Math.min(rng.next() * noise.cut * unit, 0.45 * Math.min(lenIn, lenOut));
      const from = { x: p.x - dirIn.x * d, y: p.y - dirIn.y * d };
      const to = { x: p.x + ((b.x - p.x) / lenOut) * d, y: p.y + ((b.y - p.y) / lenOut) * d };
      for (let s = 0; s <= 6; s++) {
        const u = s / 6;
        way.push({ x: (1 - u) * (1 - u) * from.x + 2 * u * (1 - u) * p.x + u * u * to.x, y: (1 - u) * (1 - u) * from.y + 2 * u * (1 - u) * p.y + u * u * to.y });
      }
    } else {
      const o = rng.next() * noise.overshoot * unit;
      way.push({ x: p.x + dirIn.x * o, y: p.y + dirIn.y * o });
    }
  }
  // walk the way-points at an uneven pace, adding a smooth tremor
  const out: GlidePoint[] = [];
  let t = 0;
  let nx = 0;
  let ny = 0;
  const sigma = noise.jitter * unit;
  const emit = (x: number, y: number): void => {
    nx = 0.8 * nx + 0.6 * gauss(rng) * sigma;
    ny = 0.8 * ny + 0.6 * gauss(rng) * sigma;
    out.push({ x: x + nx, y: y + ny, t });
    t += 10;
  };
  let pos = way[0] as { x: number; y: number };
  emit(pos.x, pos.y);
  for (let i = 1; i < way.length; i++) {
    const next = way[i] as { x: number; y: number };
    let left = Math.hypot(next.x - pos.x, next.y - pos.y);
    while (left > 0) {
      const stride = Math.max(1.5, 0.12 * unit * (1 + noise.speed * (rng.next() - 0.5) * 1.5));
      if (stride >= left) {
        pos = next;
        left = 0;
      } else {
        pos = { x: pos.x + ((next.x - pos.x) / left) * stride, y: pos.y + ((next.y - pos.y) / left) * stride };
        left -= stride;
      }
      emit(pos.x, pos.y);
    }
  }
  return out;
}

/** The weight the index holds for each word: the lowest it was listed with. */
const WEIGHT = new Map<string, number>();
for (const w of gameWords()) WEIGHT.set(w.text, Math.min(WEIGHT.get(w.text) ?? Infinity, w.weight));
/** "Familiar": the words a learner is taught — a kośa rarity under 300 is a weight under 75 (swipeWords: weight = rarity ÷ 4); platform spellings by lexicon rank. */
const FAMILIAR = TAIL_RARITY / 4 - 0.25;

const pathOf = (word: string): string[] => {
  const k = INDEX.keyPath(word);
  assert.ok(k, `${word} is indexed`);
  return k;
};
const bandOf = (keys: number): string => (keys <= 2 ? '2' : keys === 3 ? '3' : keys === 4 ? '4' : keys <= 6 ? '5-6' : keys <= 9 ? '7-9' : '10+');
const BANDS = ['2', '3', '4', '5-6', '7-9', '10+'] as const;
const pct = (n: number, d: number): string => (d === 0 ? '   – ' : `${((100 * n) / d).toFixed(1).padStart(5)}`);

// ── keySequence ─────────────────────────────────────────────────────────────────────────────

test('keySequence: inherent a needs no key, a vowel sign is its vowel key, conjuncts and final consonants take the virama key', () => {
  assert.deepEqual(keySequence('रामः'), ['र', 'आ', 'म', 'ः']);
  assert.deepEqual(keySequence('गच्छति'), ['ग', 'च', '्', 'छ', 'त', 'इ']);
  assert.deepEqual(keySequence('फलम्'), ['फ', 'ल', 'म', '्']);
  assert.deepEqual(keySequence('अहम्'), ['अ', 'ह', 'म', '्']);
  assert.deepEqual(keySequence('संस्कृतम्'), ['स', 'ं', 'स', '्', 'क', 'ऋ', 'त', 'म', '्']);
  assert.deepEqual(keySequence('ईश्वरः'), ['ई', 'श', '्', 'व', 'र', 'ः']);
  assert.equal(keySequence(''), null);
  assert.equal(keySequence('रामः गच्छति'), null);
  // the same keys the platform's own helper gives, for every word it can type
  for (const w of ['रामः', 'गच्छति', 'फलम्', 'वृक्षः', 'पितॄन्', 'ज्ञानम्', 'दुःखम्']) assert.deepEqual(keySequence(w), keysFor(w).filter((k, i, all) => !(k === 'अ' && i > 0 && all[i - 1] !== undefined && /[क-ह]/.test(all[i - 1] as string))), w);
});

test('collapseKeys: a key cannot follow itself on a path', () => {
  assert.deepEqual(collapseKeys(['त', 'त', 'ः']), ['त', 'ः']);
  assert.deepEqual(collapseKeys(['त', '्', 'त']), ['त', '्', 'त']);
  assert.deepEqual(collapseKeys([]), []);
});

test('glideKeys: reasons for leaving a word out', () => {
  assert.deepEqual(glideKeys('रामः'), { keys: ['र', 'आ', 'म', 'ः'] });
  assert.deepEqual(glideKeys('ततः'), { keys: ['त', 'ः'] });
  assert.deepEqual(glideKeys('मम'), { excluded: 'one-key' });
  assert.deepEqual(glideKeys('च'), { excluded: 'one-key' });
  assert.deepEqual(glideKeys('रामः गच्छति'), { excluded: 'space' });
  assert.deepEqual(glideKeys('ॐ'), { excluded: 'no-key' });
  assert.deepEqual(glideKeys('abc'), { excluded: 'malformed' });
  // a vowel in hiatus after a consonant's inherent a: the keyboard would turn it into a vowel sign
  assert.deepEqual(glideKeys('प्रउगम्'), { excluded: 'round-trip' });
});

test('keySequence round trip over the whole dictionary: every candidate types back to itself; the rest are counted', () => {
  const stats = INDEX.stats();
  assert.ok(stats.done);
  const all = new Set<string>();
  for (const w of gameWords()) all.add(w.text);
  assert.equal(stats.consumed - stats.duplicates, all.size);
  const excludedTotal = GLIDE_EXCLUSIONS.reduce((n, r) => n + stats.excluded[r], 0);
  assert.equal(stats.candidates + excludedTotal, all.size);
  const byReason: Record<string, string[]> = {};
  let ok = 0;
  for (const text of all) {
    const res = glideKeys(text);
    if ('excluded' in res) {
      (byReason[res.excluded] ??= []).push(text);
      assert.equal(INDEX.keyPath(text), undefined, text);
      continue;
    }
    ok++;
    const keys = keySequence(text);
    assert.ok(keys);
    assert.equal(keys.reduce((t, k) => applyKey(t, k), ''), normalizeDeva(text), text);
    assert.ok(validateDeva(text).ok, text);
    assert.deepEqual(INDEX.keyPath(text), collapseKeys(keys), text);
    for (const k of keys) assert.ok(GLIDE_KEYS.includes(k), `${text}: ${k}`);
  }
  assert.equal(ok, stats.candidates);
  say(`dictionary: ${all.size} distinct words, ${stats.candidates} glide candidates, ${excludedTotal} excluded`, ...GLIDE_EXCLUSIONS.map((r) => `  ${r}: ${stats.excluded[r]}  ${(byReason[r] ?? []).slice(0, 12).join(' ')}`));
  // measured: v1 19,491 words → 19,478 candidates; v2 (swipeWords) 37,663 distinct words. The floor guards against a regression that drops words wholesale.
  assert.ok(stats.candidates >= all.size * 0.98, `${stats.candidates} of ${all.size}`);
});

test('weights: a word listed twice keeps its lower weight; the source is read lazily', () => {
  let pulled = 0;
  function* source(): Generator<GlideWord> {
    for (const w of [
      { text: 'रामः', weight: 90 },
      { text: 'रामः', weight: 40 },
      { text: 'रामः', weight: 70 },
      { text: 'फलम्', weight: 50 },
    ]) {
      pulled++;
      yield w;
    }
  }
  const idx = createGlideIndex(source(), L360);
  assert.equal(pulled, 0);
  assert.equal(idx.step(2), false);
  assert.equal(pulled, 2);
  assert.equal(idx.step(), true);
  assert.deepEqual(idx.stats(), { consumed: 4, candidates: 2, duplicates: 2, excluded: { space: 0, malformed: 0, 'no-key': 0, 'round-trip': 0, 'one-key': 0 }, done: true });
  const res = idx.decode(swipe(['र', 'आ', 'म', 'ः'], L360, NOISE.clean, createRng(1)));
  assert.equal(res.candidates[0]?.text, 'रामः');
  assert.equal(res.candidates[0]?.weight, 40);
});

// ── The dictionary is the game's whole word list, never a prompt's answers ──────────────────

test('the glide dictionary is the whole lexicon (less the kośa bare stems) and never one prompt\'s bank: every answer of every prompt is in it, and it is the same whatever was played', () => {
  const lex = lexicon();
  const kosha = kosha_();
  const texts = new Set<string>();
  for (const w of gameWords()) {
    texts.add(w.text);
    assert.ok(Number.isFinite(w.weight) && w.weight >= 0 && w.weight <= 250, `${w.text}: weight ${w.weight}`);
  }
  // nothing that is not a word of the game
  const strangers = [...texts].filter((t) => !lex.has(t));
  assert.deepEqual(strangers.slice(0, 10), [], `${strangers.length} dictionary words the lexicon does not know`);
  // everything of the lexicon but a kośa word's bare stem (a swipe enters the nominative; the stem is still accepted when typed)
  const stems = new Set(kosha.pack.words.map((w) => spellingKey(w[1])));
  const noms = new Set(kosha.pack.words.map((w) => spellingKey(w[0])));
  const left = [...lex.keys()].filter((k) => !texts.has(k));
  const notStem = left.filter((k) => !stems.has(k) || noms.has(k));
  assert.deepEqual(notStem.slice(0, 10), [], `${notStem.length} lexicon words that cannot be swiped and are not a kośa bare stem`);
  for (const n of noms) assert.ok(texts.has(n), `the kośa word ${n} cannot be swiped`);
  // PRD 25c: no pack word that no catalogue member holds (a row the build kept but no prompt uses is not offered)
  const held = new Set(kosha.catalog.flatMap((e) => e.members.map((m) => spellingKey((kosha.pack.words[m[0]] as readonly string[])[0] as string))));
  const loose = [...noms].filter((n) => !held.has(n) && texts.has(n));
  assert.deepEqual(loose.slice(0, 10), [], `${loose.length} pack words that no prompt holds are swipeable`);
  // every answer of every prompt, open and grammar, can be swiped — and no prompt's bank is the dictionary
  let largest = 0;
  for (const info of promptInfos()) {
    const p = getPrompt(info.id);
    assert.ok(p, info.id);
    const keys = new Set(p.answers.map((a) => a.key));
    largest = Math.max(largest, keys.size);
    for (const k of keys) assert.ok(texts.has(k), `${info.id}: the answer ${k} is not in the swipe dictionary`);
    assert.ok(texts.size > keys.size * 5, `${info.id}: the dictionary (${texts.size}) is not much larger than the bank (${keys.size})`);
  }
  assert.ok(texts.size >= 30000, `${texts.size} words`);
  say(`swipe dictionary: ${texts.size} distinct words; lexicon ${lex.size}, of which ${left.length} kośa bare stems are not swiped; largest bank ${largest}`);
  // the same list after prompts were built and checked in another order
  for (const info of [...promptInfos()].reverse().slice(0, 12)) getPrompt(info.id);
  const again = new Set<string>();
  for (const w of gameWords()) again.add(w.text);
  assert.deepEqual([...again].sort(), [...texts].sort());
});

test('candidates are always lexicon words: every candidate of 300 swipes and 150 scribbles is a word the game knows', () => {
  const lex = lexicon();
  const rng = createRng(17);
  const letters = GLIDE_KEYS.filter((k) => L360[k] !== undefined);
  const strangers: string[] = [];
  let seen = 0;
  for (let i = 0; i < 450; i++) {
    const keys = i < 300 ? pathOf(SWIPEABLE[rng.int(SWIPEABLE.length)] as string) : collapseKeys(Array.from({ length: 3 + rng.int(5) }, () => letters[rng.int(letters.length)] as string));
    if (keys.length < 2) continue;
    const res = INDEX.decode(swipe(keys, L360, i % 2 === 0 ? NOISE.moderate : NOISE.high, createRng(i)), { limit: 8 });
    for (const c of res.candidates) {
      seen++;
      if (!lex.has(c.text)) strangers.push(c.text);
    }
  }
  assert.ok(seen > 900, `${seen} candidates`);
  assert.deepEqual(strangers.slice(0, 10), []);
});

// ── Tap or swipe ────────────────────────────────────────────────────────────────────────────

test('tap / swipe: a press that stays on its key, barely moves, or is a flick is a tap', () => {
  const k = L360['क'];
  const g = L360['ग'];
  assert.ok(k && g);
  const unit = keyUnit(L360);
  const line = (x0: number, y0: number, x1: number, y1: number, ms: number, n = 12): GlidePoint[] => Array.from({ length: n + 1 }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n, t: (ms * i) / n }));
  // no movement at all
  assert.equal(classifyGesture([{ x: k.x, y: k.y, t: 0 }, { x: k.x, y: k.y, t: 120 }], L360).kind, 'tap');
  // a long drift that never leaves the key (keys are taller than 0.4 units)
  const drift = classifyGesture(line(k.x, k.y - k.h / 2 + 1, k.x, k.y + k.h / 2 - 1, 300), L360);
  assert.equal(drift.kind, 'tap');
  assert.ok(drift.travel > 1 && !drift.leftStartKey);
  // leaves the key, but by less than the travel threshold
  const edge = classifyGesture(line(k.x + k.w / 2 - 2, k.y, k.x + k.w / 2 - 2 + 0.35 * unit, k.y, 200), L360);
  assert.equal(edge.kind, 'tap');
  assert.ok(edge.leftStartKey);
  // a flick: off the key and 0.7 units away in 50 ms
  assert.equal(classifyGesture(line(k.x + k.w / 2 - 2, k.y, k.x + k.w / 2 - 2 + 0.7 * unit, k.y, 50), L360).kind, 'tap');
  // the same movement at a human pace is a swipe
  assert.equal(classifyGesture(line(k.x + k.w / 2 - 2, k.y, k.x + k.w / 2 - 2 + 0.7 * unit, k.y, 200), L360).kind, 'swipe');
  // a fast swipe across two keys is still a swipe
  assert.equal(classifyGesture(line(k.x, k.y, g.x, g.y, 60), L360).kind, 'swipe');
  // nothing that starts on backspace or enter is a swipe
  for (const control of [BACKSPACE, ENTER]) {
    const c = L360[control];
    assert.ok(c);
    const path = line(c.x, c.y, k.x, k.y, 400, 40);
    assert.equal(classifyGesture(path, L360).kind, 'tap');
    assert.equal(classifyGesture(path, L360).startKey, control);
    assert.deepEqual(INDEX.decode(path).candidates, []);
  }
  // empty input and an unmeasured keyboard
  assert.equal(classifyGesture([], L360).kind, 'tap');
  assert.equal(classifyGesture(line(0, 0, 200, 0, 300), {}).kind, 'tap');
  assert.equal(GLIDE.tapTravel, 0.4);
});

test('tap / swipe: 2,000 simulated taps are taps on both layouts; a tap decodes to nothing', () => {
  const rng = createRng(20261215);
  let n = 0;
  for (const layout of LAYOUTS) {
    INDEX.setLayout(layout);
    const labels = Object.keys(layout);
    for (let i = 0; i < 1000; i++) {
      const r = layout[labels[rng.int(labels.length)] as string];
      assert.ok(r);
      // a finger lands anywhere on the key and rolls up to 6 px over 40-260 ms
      const x = r.x + (rng.next() - 0.5) * r.w * 0.96;
      const y = r.y + (rng.next() - 0.5) * r.h * 0.96;
      const ang = rng.next() * Math.PI * 2;
      const roll = rng.next() * 6;
      const ms = 40 + rng.next() * 220;
      const steps = 1 + rng.int(5);
      const path: GlidePoint[] = Array.from({ length: steps + 1 }, (_, s) => ({ x: x + (Math.cos(ang) * roll * s) / steps, y: y + (Math.sin(ang) * roll * s) / steps, t: (ms * s) / steps }));
      assert.equal(classifyGesture(path, layout).kind, 'tap', JSON.stringify(path));
      const res = INDEX.decode(path);
      assert.equal(res.kind, 'tap');
      assert.equal(res.decision, 'none');
      n++;
    }
  }
  assert.equal(n, 2000);
  INDEX.setLayout(L360);
});

// ── Accuracy ────────────────────────────────────────────────────────────────────────────────

interface Cell {
  n: number;
  top1: number;
  top3: number;
  inserted: number;
  insertedRight: number;
  none: number;
}
const cell = (): Cell => ({ n: 0, top1: 0, top3: 0, inserted: 0, insertedRight: 0, none: 0 });
/** Words per noise level. 2,400 in version 1 (19,491 words); 600 since the dictionary doubled (39,265 entries) and each decode costs twice as much — the whole unit run must stay under a minute. GLIDE_SAMPLE=2400 gives the full report. */
const ACCURACY_SAMPLE = Number(process.env['GLIDE_SAMPLE'] ?? 600);

/** Words that share their whole key path with a more familiar word can never be the first suggestion. */
function shadowed(): Set<string> {
  const best = new Map<string, { text: string; weight: number }>();
  const clamp = (w: number): number => Math.min(GLIDE.weightMax, Math.max(GLIDE.weightMin, w));
  for (const text of WORDS) {
    const key = pathOf(text).join(' ');
    const w = WEIGHT.get(text) as number;
    const b = best.get(key);
    if (b === undefined || clamp(w) < clamp(b.weight) || (clamp(w) === clamp(b.weight) && (w < b.weight || (w === b.weight && text < b.text)))) best.set(key, { text, weight: w });
  }
  const out = new Set<string>();
  for (const text of WORDS) if ((best.get(pathOf(text).join(' ')) as { text: string }).text !== text) out.add(text);
  return out;
}

test('accuracy: 600 random dictionary words × 4 noise levels on the measured layouts', () => {
  const rng = createRng(7);
  const sample: string[] = [];
  const picked = new Set<number>();
  while (sample.length < ACCURACY_SAMPLE) {
    const i = rng.int(SWIPEABLE.length);
    if (picked.has(i)) continue;
    picked.add(i);
    sample.push(SWIPEABLE[i] as string);
  }
  const twins = shadowed();
  const table: Record<string, Record<string, Cell>> = {};
  const total: Record<string, Cell> = {};
  const noTwin: Record<string, Cell> = {};
  const familiar: Record<string, Cell> = {};
  const locRight: Record<string, number[]> = {};
  const locWrong: Record<string, number[]> = {};
  const taps: Record<string, number> = {};
  const tapNotes: string[] = [];
  const misses: string[] = [];
  for (const level of NOISE_NAMES) {
    total[level] = cell();
    noTwin[level] = cell();
    familiar[level] = cell();
    locRight[level] = [];
    locWrong[level] = [];
    sample.forEach((word, i) => {
      const layout = LAYOUTS[i % 2] as KeyLayout;
      INDEX.setLayout(layout);
      const keys = pathOf(word);
      const res = INDEX.decode(swipe(keys, layout, NOISE[level], createRng(i * 31 + level.length)), { tuning: TUNE });
      if (res.kind === 'tap') {
        taps[level] = (taps[level] ?? 0) + 1;
        if (tapNotes.length < 8) tapNotes.push(`${level}:${word}:${JSON.stringify(classifyGesture(swipe(keys, layout, NOISE[level], createRng(i * 31 + level.length)), layout))}`);
      }
      const rank = res.candidates.findIndex((c) => c.text === word);
      const band = bandOf(keys.length);
      const cells = [((table[band] ??= {})[level] ??= cell()), total[level] as Cell, ...(twins.has(word) ? [] : [noTwin[level] as Cell]), ...((WEIGHT.get(word) ?? 999) <= FAMILIAR ? [familiar[level] as Cell] : [])];
      for (const c of cells) {
        c.n++;
        if (rank === 0) c.top1++;
        if (rank >= 0 && rank < 3) c.top3++;
        if (res.decision === 'insert') c.inserted++;
        if (res.decision === 'insert' && rank === 0) c.insertedRight++;
        if (res.decision === 'none') c.none++;
      }
      const best = res.candidates[0];
      if (best !== undefined) ((rank === 0 ? locRight[level] : locWrong[level]) as number[]).push(best.loc);
      if (level === 'moderate' && rank !== 0 && misses.length < 40) misses.push(`${word}→${res.candidates.map((c) => c.text).join('/') || '∅'}${twins.has(word) ? '(twin)' : ''}`);
    });
  }
  INDEX.setLayout(L360);
  const row = (label: string, cells: Record<string, Cell>, f: (c: Cell) => string): string => `${label.padEnd(10)}${NOISE_NAMES.map((l) => f(cells[l] ?? cell())).join('  ')}`;
  const q = (xs: number[], p: number): string => (xs.length === 0 ? '  –  ' : ([...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(p * xs.length))] as number).toFixed(2));
  say(
    `accuracy over ${sample.length} words; ${twins.size} of ${WORDS.length} dictionary words (${((100 * twins.size) / WORDS.length).toFixed(1)} %) share their key path with a more familiar word`,
    `keys   n   | top-1 %: ${NOISE_NAMES.join('  ')} | top-3 %: ${NOISE_NAMES.join('  ')}`,
    ...BANDS.map((b) => `${b.padEnd(5)} ${String(table[b]?.['clean']?.n ?? 0).padStart(5)} | ${row('', table[b] ?? {}, (c) => pct(c.top1, c.n))} | ${row('', table[b] ?? {}, (c) => pct(c.top3, c.n))}`),
    `all   ${String(sample.length).padStart(5)} | ${row('', total, (c) => pct(c.top1, c.n))} | ${row('', total, (c) => pct(c.top3, c.n))}`,
    `no twin ${String(noTwin['clean']?.n).padStart(4)}| ${row('', noTwin, (c) => pct(c.top1, c.n))} | ${row('', noTwin, (c) => pct(c.top3, c.n))}`,
    `familiar ${String(familiar['clean']?.n).padStart(3)}| ${row('', familiar, (c) => pct(c.top1, c.n))} | ${row('', familiar, (c) => pct(c.top3, c.n))}`,
    row('inserted %', total, (c) => pct(c.inserted, c.n)),
    row('right|ins%', total, (c) => pct(c.insertedRight, c.inserted)),
    row('none %', total, (c) => pct(c.none, c.n)),
    `best.loc when right: ${NOISE_NAMES.map((l) => `${l} p50 ${q(locRight[l] as number[], 0.5)} p95 ${q(locRight[l] as number[], 0.95)} p99 ${q(locRight[l] as number[], 0.99)}`).join(' | ')}`,
    `best.loc when wrong: ${NOISE_NAMES.map((l) => `${l} p50 ${q(locWrong[l] as number[], 0.5)} p95 ${q(locWrong[l] as number[], 0.95)}`).join(' | ')}`,
    `misses at moderate noise: ${misses.join('  ')}`,
  );
  say(`swipes read as taps: ${JSON.stringify(taps)} ${tapNotes.join(' ')}`);
  assert.equal((taps['clean'] ?? 0) + (taps['low'] ?? 0), 0, 'a clean swipe is never read as a tap');
  // Floors, under the figures measured on the v2 dictionary (swipeWords()):
  //   top-1 / top-3 %          clean        low          moderate     high
  //   00:54 build, 1,200 words 98.4 / 100   97.4 / 100   93.8 / 99.8  87.1 / 97.9   (37,663 distinct words)
  //   00:54 build, 2,400 words 98.3 / 100   97.7 / 100   94.2 / 99.8  88.2 / 97.7
  //   05:45 build,   800 words 98.4 / 100   97.4 / 99.9  94.6 / 99.9  85.6 / 97.5   (38,467 distinct words)
  //   05:45 build, 2,400 words 98.1 / 100   97.3 / 100   95.3 / 99.8  86.9 / 97.3
  //   05:54 build,   800 words 98.4 / 99.8  96.4 / 99.9  95.3 / 99.6  88.6 / 97.4   (each rebuild moves a figure by up to a point)
  // Version 1 (19,491 words) measured clean 99.6, low 98.2, moderate 95.3, high 88.1 top-1: twice the words cost
  // about one point of top-1 when clean or low; top-3 did not move. The run is deterministic; the slack is for a
  // dictionary that grows again.
  const rate = (c: Cell | undefined, f: (c: Cell) => number): number => (c === undefined || c.n === 0 ? 100 : (100 * f(c)) / c.n);
  const floors: Record<(typeof NOISE_NAMES)[number], [number, number]> = { clean: [97, 99.5], low: [95.5, 99.5], moderate: [92, 99], high: [84, 95.5] };
  for (const level of NOISE_NAMES) {
    const [top1, top3] = floors[level];
    assert.ok(rate(total[level], (c) => c.top1) >= top1, `${level}: top-1 ${rate(total[level], (c) => c.top1).toFixed(1)} % < ${top1} %`);
    assert.ok(rate(total[level], (c) => c.top3) >= top3, `${level}: top-3 ${rate(total[level], (c) => c.top3).toFixed(1)} % < ${top3} %`);
  }
  // at moderate noise every length band keeps the word among the three suggestions
  // (a band of few words moves by 3 % a miss: 93 % below 50 words, 97 % above)
  for (const band of BANDS) {
    const c = table[band]?.['moderate'];
    assert.ok(rate(c, (x) => x.top3) >= ((c?.n ?? 0) < 50 ? 93 : 97), `moderate, ${band} keys: top-3 ${rate(c, (x) => x.top3).toFixed(1)} % of ${c?.n}`);
  }
  // familiar words do at least as well as the dictionary at large
  assert.ok(rate(familiar['moderate'], (c) => c.top1) >= 95, `familiar words, moderate: top-1 ${rate(familiar['moderate'], (c) => c.top1).toFixed(1)} %`);
  // what is inserted without asking is usually right, and a careful swipe is always inserted
  assert.equal(total['clean']?.inserted, total['clean']?.n);
  assert.equal(total['low']?.inserted, total['low']?.n);
  assert.ok((100 * (total['moderate']?.insertedRight ?? 0)) / (total['moderate']?.inserted ?? 1) >= 92);
  assert.ok((taps['moderate'] ?? 0) + (taps['high'] ?? 0) <= 12, 'a sloppy swipe is read as a tap only when it starts on enter or backspace');
});

test('rejection: scribbles that follow no word are not inserted', () => {
  const rng = createRng(99);
  const letters = GLIDE_KEYS.filter((k) => L360[k] !== undefined);
  let inserted = 0;
  let offered = 0;
  const n = 1000;
  const locs: number[] = [];
  for (let i = 0; i < n; i++) {
    // a path through 3-7 random keys: almost never a word
    const keys = collapseKeys(Array.from({ length: 3 + rng.int(5) }, () => letters[rng.int(letters.length)] as string));
    if (keys.length < 2) continue;
    const res = INDEX.decode(swipe(keys, L360, NOISE.low, rng), { tuning: TUNE });
    if (res.decision === 'insert') inserted++;
    if (res.decision === 'choose') offered++;
    if (res.candidates[0]) locs.push(res.candidates[0].loc);
  }
  locs.sort((a, b) => a - b);
  say(`scribbles: ${n} random key paths → inserted ${inserted}, offered ${offered}, nothing ${n - inserted - offered}; best.loc p05 ${locs[Math.floor(locs.length * 0.05)]?.toFixed(2)} p50 ${locs[locs.length >> 1]?.toFixed(2)}`);
  // measured: 2-3 % are inserted (a random path that happens to lie on a word), about 10 % are offered
  assert.ok(inserted <= n * 0.06, `${inserted} scribbles inserted`);
  assert.ok(inserted + offered <= n * 0.25, `${inserted + offered} scribbles matched`);
});

test('layouts: the same word decodes on every measured layout, and a word needing a hidden key is never offered', () => {
  const rare = WORDS.find((w) => pathOf(w).includes('ॠ'));
  assert.ok(rare, 'the dictionary has a word with the long vocalic r');
  for (const layout of [L360, L390, L360R]) {
    INDEX.setLayout(layout);
    for (const word of ['रामः', 'गच्छति', 'फलम्', 'वृक्षः']) {
      const res = INDEX.decode(swipe(pathOf(word), layout, NOISE.low, createRng(5)));
      assert.equal(res.candidates[0]?.text, word);
      assert.equal(res.decision, 'insert');
    }
  }
  // with the rare vowel keys on screen the word can be swiped …
  INDEX.setLayout(L360R);
  assert.equal(INDEX.decode(swipe(pathOf(rare), L360R, NOISE.clean, createRng(1))).candidates[0]?.text, rare);
  // … and without them it is not a candidate at all
  assert.equal(idealPath(pathOf(rare), L360), null);
  INDEX.setLayout(L360);
  const near = swipe(pathOf(rare).map((k) => (k === 'ॠ' ? 'ऋ' : k)), L360, NOISE.clean, createRng(1));
  assert.ok(!INDEX.decode(near, { limit: 8 }).candidates.some((c) => pathOf(c.text).includes('ॠ')));
});

// ── Determinism ─────────────────────────────────────────────────────────────────────────────

test('determinism: the same path gives the same answer; slicing the build differently gives the same index', () => {
  const sliced = createGlideIndex(gameWords(), L360);
  let slices = 0;
  while (!sliced.step(97)) slices++;
  assert.ok(slices > 100);
  const single = createGlideIndex(gameWords(), L360);
  while (!single.step(13));
  assert.deepEqual(sliced.words(), INDEX.words());
  assert.deepEqual(single.words(), INDEX.words());
  assert.deepEqual(sliced.stats(), INDEX.stats());
  const rng = createRng(3);
  for (let i = 0; i < 80; i++) {
    const word = SWIPEABLE[rng.int(SWIPEABLE.length)] as string;
    const path = swipe(pathOf(word), L360, NOISE.moderate, createRng(i));
    const a = INDEX.decode(path, { limit: 5 });
    assert.deepEqual(INDEX.decode(path, { limit: 5 }), a);
    assert.deepEqual(sliced.decode(path, { limit: 5 }), a);
    assert.deepEqual(single.decode(path, { limit: 5 }), a);
    // the order is total: best first, never two equal texts
    for (let k = 1; k < a.candidates.length; k++) assert.ok((a.candidates[k - 1]?.score ?? 0) >= (a.candidates[k]?.score ?? 0));
    assert.equal(new Set(a.candidates.map((c) => c.text)).size, a.candidates.length);
  }
});

test('a partly built index already decodes the words it has', () => {
  const idx = createGlideIndex(gameWords(), L360);
  idx.step(400);
  assert.equal(idx.stats().done, false);
  const word = idx.words()[10] as string;
  assert.equal(idx.decode(swipe(pathOf(word), L360, NOISE.clean, createRng(1))).candidates.some((c) => c.text === word), true);
});

// ── Performance ─────────────────────────────────────────────────────────────────────────────

/** The real dictionary padded to 60,000 candidates with compound-like strings (real word + real word); never shown. */
function sixtyThousand(): GlideWord[] {
  const rng = createRng(60000);
  const out: GlideWord[] = [...gameWords()];
  const seen = new Set(out.map((w) => w.text));
  const heads = WORDS.filter((w) => !w.endsWith(VIRAMA) && !w.endsWith(VISARGA) && [...w].length <= 5);
  let candidates = INDEX.stats().candidates;
  while (candidates < 60000) {
    const text = `${heads[rng.int(heads.length)] as string}${WORDS[rng.int(WORDS.length)] as string}`;
    if (seen.has(text) || 'excluded' in glideKeys(text)) continue;
    seen.add(text);
    out.push({ text, weight: 60 + rng.int(180) });
    candidates++;
  }
  return out;
}

test('performance: a 60,000-word index builds in small slices and decodes a swipe in a few ms', () => {
  const words = sixtyThousand();
  const big = createGlideIndex(words, L360);
  const CHUNK = 64;
  const chunkMs: number[] = [];
  const t0 = performance.now();
  for (;;) {
    const t = performance.now();
    const done = big.step(CHUNK);
    chunkMs.push(performance.now() - t);
    if (done) break;
  }
  const buildMs = performance.now() - t0;
  chunkMs.sort((a, b) => a - b);
  const stats = big.stats();
  assert.ok(stats.candidates >= 60000, String(stats.candidates));
  const at = (xs: number[], p: number): number => xs[Math.min(xs.length - 1, Math.floor(p * xs.length))] as number;
  const rng = createRng(11);
  const perLevel: string[] = [];
  const all: number[] = [];
  let right = 0;
  let n = 0;
  let scored = 0;
  let considered = 0;
  for (const level of ['low', 'moderate', 'high'] as const) {
    const ms: number[] = [];
    for (let i = 0; i < 140; i++) {
      const word = SWIPEABLE[rng.int(SWIPEABLE.length)] as string;
      const path = swipe(pathOf(word), L360, NOISE[level], createRng(i));
      const t = performance.now();
      const res = big.decode(path);
      const dt = performance.now() - t;
      if (i >= 20) ms.push(dt); // the first calls warm the JIT
      if (res.candidates.slice(0, 3).some((c) => c.text === word)) right++;
      n++;
      scored += res.scored;
      considered += res.considered;
    }
    ms.sort((a, b) => a - b);
    all.push(...ms);
    perLevel.push(`${level} p50 ${at(ms, 0.5).toFixed(2)} p95 ${at(ms, 0.95).toFixed(2)} max ${at(ms, 1).toFixed(2)}`);
  }
  all.sort((a, b) => a - b);
  say(
    `build 60k: ${words.length} entries → ${stats.candidates} candidates in ${buildMs.toFixed(0)} ms (${((1000 * buildMs) / words.length).toFixed(1)} µs/word); slices of ${CHUNK}: p50 ${at(chunkMs, 0.5).toFixed(2)} ms, p99 ${at(chunkMs, 0.99).toFixed(2)} ms, max ${at(chunkMs, 1).toFixed(2)} ms`,
    `decode 60k (ms): ${perLevel.join(' | ')} | all p50 ${at(all, 0.5).toFixed(2)} p95 ${at(all, 0.95).toFixed(2)}`,
    `decode 60k: neighbourhood ${(considered / n).toFixed(0)} words, scored ${(scored / n).toFixed(0)}; top-3 on the padded dictionary ${pct(right, n)} %`,
  );
  // generous margins; measured on the build machine: 64-word slices p50 0.3 ms, p99 1-5 ms; decode p50 ≈ 1 ms, p95 4-6 ms
  assert.ok(at(chunkMs, 0.99) < 16, `p99 slice ${at(chunkMs, 0.99)} ms`);
  assert.ok(buildMs < 6000, `build ${buildMs} ms`);
  assert.ok(at(all, 0.5) < 10, `decode p50 ${at(all, 0.5)} ms`);
  assert.ok(at(all, 0.95) < 30, `decode p95 ${at(all, 0.95)} ms`);
});

// ── The component cannot be told the answers ────────────────────────────────────────────────

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
/** Compile-time: GlideKeyboard adds exactly three props to the platform keyboard's. A prop for "this prompt's answers" would not type-check here. */
const API_IS_CLOSED: Same<Exclude<keyof GlideKeyboardProps, keyof AksharaKeyboardProps>, 'words' | 'onWord' | 'glide'> = true;

test('no spoilers: the keyboard takes one dictionary and nothing about the prompt', () => {
  assert.ok(API_IS_CLOSED);
  const dir = new URL('.', import.meta.url);
  const component = readFileSync(new URL('GlideKeyboard.tsx', dir), 'utf8');
  const decoder = readFileSync(new URL('glide.ts', dir), 'utf8');
  for (const [name, src] of [['GlideKeyboard.tsx', component], ['glide.ts', decoder]] as const) {
    // neither file can reach the prompts, the matcher or the game state
    const imports = [...src.matchAll(new RegExp(`${'fr'}om\\s+'(.+?)'`, 'g'))].map((m) => m[1] as string);
    assert.ok(imports.length >= 2, name);
    for (const from of imports) assert.ok(['@ui', '@sanskrit', '@sdk', 'react', './glide'].includes(from), `${name} imports ${from}`);
    assert.ok(!/gloss|\.en\b/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')), `${name} never touches a meaning`);
  }
  const props = /export interface GlideKeyboardProps extends AksharaKeyboardProps \{([\s\S]*?)\n\}/.exec(component);
  assert.ok(props);
  const members = [...(props[1] as string).matchAll(/^ {2}(\w+)\??:/gm)].map((m) => m[1]);
  assert.deepEqual(members, ['words', 'onWord', 'glide']);
  // the decoder's answer does not depend on which prompt is on screen: there is no such input
  assert.equal(createGlideIndex.length, 2);
});
