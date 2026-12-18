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
import { normalizeDeva, sameSpelling, spellingKey, splitAksharas, validateDeva } from '@sanskrit';
import { type Rng, createRng } from '@sdk';
import { ANUSVARA, type AksharaKeyboardProps, BACKSPACE, ENTER, VIRAMA, VISARGA, applyKey, keysFor } from '@ui';
import { TAIL_RARITY, kosha as kosha_, loadKosha } from './kosha';
import { getPrompt, lexicon, promptInfos, swipeWords } from './content';
import type { GlideKeyboardProps } from './GlideKeyboard';
import {
  GLIDE,
  GLIDE_EXCLUSIONS,
  GLIDE_KEYS,
  type GlideDecodeOptions,
  type GlideIndex,
  type GlidePoint,
  type GlideTuning,
  type GlideWord,
  type KeyLayout,
  afterSwipe,
  backspaceAfterSwipe,
  classifyGesture,
  collapseKeys,
  createGlideIndex,
  glideKeys,
  idealPath,
  keySequence,
  keyUnit,
  pickFromStrip,
  readSwipe,
  slideKey,
  stripLabels,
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
  assert.deepEqual(idx.stats(), { consumed: 4, candidates: 2, duplicates: 2, excluded: { space: 0, malformed: 0, 'no-key': 0, 'round-trip': 0, 'one-key': 0 }, nodes: 9, done: true });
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

/** Every beginning of a swipe-dictionary word (the words themselves included). Built on first use. */
let beginnings: Set<string> | null = null;
function isBeginning(text: string): boolean {
  if (beginnings === null) {
    beginnings = new Set();
    for (const w of WORDS) for (let i = 1; i <= w.length; i++) beginnings.add(w.slice(0, i));
  }
  return beginnings.has(text) || beginnings.has(spellingKey(text));
}
/** A random beginning of a random dictionary word, cut at a code unit (so it may end inside an akṣara cluster). */
function randomContext(rng: Rng): string {
  const w = SWIPEABLE[rng.int(SWIPEABLE.length)] as string;
  return w.slice(0, 1 + rng.int(Math.max(1, w.length - 1)));
}

test('candidates are dictionary words or the beginnings of one, and continue the entry: 300 swipes and 150 scribbles, on an empty entry and after one', () => {
  const lex = lexicon();
  const rng = createRng(17);
  const letters = GLIDE_KEYS.filter((k) => L360[k] !== undefined);
  const strangers: string[] = [];
  let seen = 0;
  let beginningsSeen = 0;
  for (let i = 0; i < 450; i++) {
    const keys = i < 300 ? pathOf(SWIPEABLE[rng.int(SWIPEABLE.length)] as string) : collapseKeys(Array.from({ length: 3 + rng.int(5) }, () => letters[rng.int(letters.length)] as string));
    if (keys.length < 2) continue;
    const context = i % 3 === 0 ? randomContext(rng) : '';
    const res = INDEX.decode(swipe(keys, L360, i % 2 === 0 ? NOISE.moderate : NOISE.high, createRng(i)), { limit: 8, context });
    for (const c of res.candidates) {
      seen++;
      if (!c.complete) beginningsSeen++;
      // a whole word is a word the game knows; anything else begins one (spelled as the player typed it)
      if (c.complete ? !lex.has(c.text) || !WEIGHT.has(c.text) : !isBeginning(c.text)) strangers.push(`${context}|${c.text}`);
      // the entry is kept: the swipe only adds (a vowel after consonant + virama takes the virama's place)
      const kept = c.text.startsWith(context) || (context.endsWith(VIRAMA) && c.text.startsWith(context.slice(0, -1)) && !c.text.startsWith(context));
      assert.ok(res.free || kept, `${context} → ${c.text}`);
      assert.ok(c.text.length > context.length - 1, `${context} → ${c.text}`);
    }
  }
  assert.ok(seen > 900 && beginningsSeen > 100, `${seen} candidates, ${beginningsSeen} beginnings`);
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
/**
 * Samples that survive a growing dictionary. A sample taken by index from the live list, with noise seeded by the
 * position, changes every swipe whenever one word is added; then a floor flips on luck. Here a word is in the
 * sample when its hash is among the smallest (a new word displaces one only if its own hash is smaller), and its
 * noise and layout come from its own hash, so adding words leaves the other swipes exactly as they were.
 * GLIDE_SALT=n draws an independent sample of the same size (how the floors' margins were measured).
 */
const SALT = Number(process.env['GLIDE_SALT'] ?? 0);
function stableHash(text: string, salt: number): number {
  let h = (0x811c9dc5 ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}
/** The n swipeable words with the smallest hash under `salt`. */
function stableSample(n: number, salt: number): string[] {
  return SWIPEABLE.map((w) => [stableHash(w, salt), w] as const)
    .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1))
    .slice(0, n)
    .map((x) => x[1]);
}
/** A word's own swipe: its layout and its noise seed, from its hash (`stream` keeps noise levels and tests apart). */
const layoutFor = (word: string): KeyLayout => LAYOUTS[stableHash(word, 9001) & 1] as KeyLayout;
const seedFor = (word: string, stream: number): Rng => createRng(stableHash(word, 7919 * (stream + 1) + SALT));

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
  const sample = stableSample(ACCURACY_SAMPLE, SALT);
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
    sample.forEach((word) => {
      const layout = layoutFor(word);
      INDEX.setLayout(layout);
      const keys = pathOf(word);
      const res = INDEX.decode(swipe(keys, layout, NOISE[level], seedFor(word, NOISE_NAMES.indexOf(level))), { tuning: TUNE });
      if (res.kind === 'tap') {
        taps[level] = (taps[level] ?? 0) + 1;
        if (tapNotes.length < 8) tapNotes.push(`${level}:${word}:${JSON.stringify(classifyGesture(swipe(keys, layout, NOISE[level], seedFor(word, NOISE_NAMES.indexOf(level))), layout))}`);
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
  // Floors. Since 17 Dec the sample is drawn by word hash (stableSample), so a growing dictionary changes few
  // swipes. Eight independent samples of 600 (GLIDE_SALT=0-7, 40,178 candidates, v4 decoder) measured:
  //   top-1 %   clean 97.7-99.3 (mean 98.7)  low 96.2-98.8 (98.0)  moderate 93.8-96.3 (95.2)  high 84.7-89.2 (86.8)
  //   top-3 %   clean 99.8-100              low 99.8-100          moderate 99.3-99.8 (99.7)  high 95.7-97.7 (96.8)
  // Each floor is about 3 standard deviations (binomial, n = 600) under the mean: a drop of 2-3 points fails.
  // Earlier figures: v1 (19,491 words) 99.6 / 98.2 / 95.3 / 88.1 top-1; v3 and v4 decoders on the same 2,400
  // words: 98.6 / 98.2 / 95.2 / 86.9 and 98.6 / 98.2 / 95.1 / 85.9 (glide-v4.md).
  const rate = (c: Cell | undefined, f: (c: Cell) => number): number => (c === undefined || c.n === 0 ? 100 : (100 * f(c)) / c.n);
  const floors: Record<(typeof NOISE_NAMES)[number], [number, number]> = { clean: [97, 99.5], low: [95.5, 99.5], moderate: [92.5, 99], high: [83, 94.5] };
  for (const level of NOISE_NAMES) {
    const [top1, top3] = floors[level];
    assert.ok(rate(total[level], (c) => c.top1) >= top1, `${level}: top-1 ${rate(total[level], (c) => c.top1).toFixed(1)} % < ${top1} %`);
    assert.ok(rate(total[level], (c) => c.top3) >= top3, `${level}: top-3 ${rate(total[level], (c) => c.top3).toFixed(1)} % < ${top3} %`);
  }
  // At moderate noise every length band keeps the word among the three suggestions. A band of 50 words or more
  // must reach 97 % (measured 98.7-100); a smaller band (2-4 keys: 1-41 words) is judged by its misses, at most
  // max(2, 5 %) of them (measured: never more than 1), so one unlucky word cannot fail it but a broken band does.
  for (const band of BANDS) {
    const c = table[band]?.['moderate'];
    if (c === undefined || c.n === 0) continue;
    if (c.n >= 50) assert.ok(rate(c, (x) => x.top3) >= 97, `moderate, ${band} keys: top-3 ${rate(c, (x) => x.top3).toFixed(1)} % of ${c.n}`);
    else assert.ok(c.n - c.top3 <= Math.max(2, Math.ceil(0.05 * c.n)), `moderate, ${band} keys: ${c.n - c.top3} of ${c.n} words not among the three`);
  }
  // familiar words do at least as well as the dictionary at large
  // (measured 96.8-100 over 77-99 familiar words per sample)
  assert.ok(rate(familiar['moderate'], (c) => c.top1) >= 94, `familiar words, moderate: top-1 ${rate(familiar['moderate'], (c) => c.top1).toFixed(1)} %`);
  // what is inserted without asking is usually right, and a careful swipe is always inserted
  assert.equal(total['clean']?.inserted, total['clean']?.n);
  assert.equal(total['low']?.inserted, total['low']?.n);
  assert.ok((100 * (total['moderate']?.insertedRight ?? 0)) / (total['moderate']?.inserted ?? 1) >= 92);
  assert.ok((taps['moderate'] ?? 0) + (taps['high'] ?? 0) <= 12, 'a sloppy swipe is read as a tap only when it starts on enter or backspace');
});

test('rejection: scribbles that follow no word are seldom inserted', () => {
  const rng = createRng(99);
  const letters = GLIDE_KEYS.filter((k) => L360[k] !== undefined);
  let words = 0;
  let starts = 0;
  let offered = 0;
  const n = 1000;
  const locs: number[] = [];
  for (let i = 0; i < n; i++) {
    // a path through 3-7 random keys: almost never a word, but often the beginning of one
    const keys = collapseKeys(Array.from({ length: 3 + rng.int(5) }, () => letters[rng.int(letters.length)] as string));
    if (keys.length < 2) continue;
    const res = INDEX.decode(swipe(keys, L360, NOISE.low, rng), { tuning: TUNE });
    if (res.decision === 'insert') {
      if (res.candidates[0]?.complete === true) words++;
      else starts++;
    }
    if (res.decision === 'choose') offered++;
    if (res.candidates[0]) locs.push(res.candidates[0].loc);
  }
  locs.sort((a, b) => a - b);
  say(`scribbles: ${n} random key paths → inserted ${words} words and ${starts} beginnings, offered ${offered}, nothing ${n - words - starts - offered}; best.loc p05 ${locs[Math.floor(locs.length * 0.05)]?.toFixed(2)} p50 ${locs[locs.length >> 1]?.toFixed(2)}`);
  // Measured. Words only (v1-v3): 3.7 % inserted, 14.6 % offered. With beginnings (v4): words 4-5 %, beginnings
  // 5-6 % (their stricter line, chooseLocFragment, halves that), offered about a quarter. A random path is often the
  // start of some word; inserting it is what the player's path says, and one ⌫ takes it back.
  assert.ok(words <= n * 0.06, `${words} scribbles inserted as words`);
  assert.ok(words + starts <= n * 0.13, `${words + starts} scribbles inserted`);
  assert.ok(words + starts + offered <= n * 0.45, `${words + starts + offered} scribbles matched`);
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
  const offered = INDEX.decode(near, { limit: 8 }).candidates;
  assert.ok(offered.length > 0);
  assert.ok(!offered.some((c) => (keySequence(c.text) ?? []).includes('ॠ')));
  assert.ok(!INDEX.decode(near, { limit: 8, fragments: false }).candidates.some((c) => pathOf(c.text).includes('ॠ')));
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

// ── Additive swipes: a swipe continues the entry ──────────────────────────────────────────────

/** Akṣara boundaries of a word, in code units (0 and the length included). */
function bounds(word: string): number[] {
  const out = [0];
  for (const a of splitAksharas(word)) out.push((out[out.length - 1] as number) + a.length);
  assert.equal(out[out.length - 1], word.length, word);
  return out;
}
/** A swipe through the keys that, typed after `context`, give `target` (a dictionary word or the beginning of one). */
function swipeAfter(context: string, target: string, layout: KeyLayout = L360, noise: Noise = NOISE.clean, rng: Rng = createRng(1)): GlidePoint[] {
  const keys = keySequence(target);
  assert.ok(keys, target);
  // after consonant + virama a vowel sign replaces the virama: the keys start where the bare consonant ends
  const from = context.endsWith(VIRAMA) && !target.startsWith(context) ? context.slice(0, -1) : context;
  const tail = collapseKeys(keys.slice(from.length));
  assert.equal(tail.reduce((t, k) => applyKey(t, k), context), target, `${context} + ${tail.join(' ')}`);
  return swipe(tail, layout, noise, rng);
}
const decodeAfter = (context: string, path: GlidePoint[], options: GlideDecodeOptions = {}): ReturnType<GlideIndex['decode']> => INDEX.decode(path, { limit: 3, ...options, context });

test('a swipe adds to the entry: the rest of a word, or the next piece of it, typed after what is there', () => {
  INDEX.setLayout(L360);
  for (const w of ['पुस्तकम्', 'गच्छति', 'रामाय', 'रामायणम्', 'वृक्षः']) assert.ok(WEIGHT.has(w), `${w} is in the dictionary`);
  // the rest of a word: the whole word comes out, and it is complete
  for (const [context, word] of [['पुस्', 'पुस्तकम्'], ['राम', 'रामायणम्'], ['वृ', 'वृक्षः'], ['रा', 'रामाय']] as const) {
    const res = decodeAfter(context, swipeAfter(context, word));
    assert.equal(res.decision, 'insert', `${context} + …`);
    assert.equal(res.candidates[0]?.text, word);
    assert.equal(res.candidates[0]?.complete, true);
    assert.equal(res.free, false);
    for (const c of res.candidates) assert.ok(c.text.startsWith(context), `${context} → ${c.text}`);
  }
  // building in pieces: रामा | यण | म्  (each piece swiped on its own, the entry growing)
  let entry = '';
  for (const piece of ['रामा', 'रामायण', 'रामायणम्']) {
    const res = decodeAfter(entry, swipeAfter(entry, piece));
    assert.equal(res.decision, 'insert', `${entry} → ${piece}`);
    assert.ok(res.candidates.some((c) => c.text === piece), `${entry} → ${piece}: ${res.candidates.map((c) => c.text).join(' / ')}`);
    entry = piece;
  }
  // a whole new word on an empty entry is still a whole word
  const fresh = decodeAfter('', swipeAfter('', 'पुस्तकम्'));
  assert.equal(fresh.candidates[0]?.text, 'पुस्तकम्');
  assert.equal(fresh.candidates[0]?.complete, true);
});

test('prefix constraint: after an entry, every candidate is that entry plus keys, and a dictionary word or the beginning of one', () => {
  const rng = createRng(41);
  let checked = 0;
  for (let i = 0; i < 200; i++) {
    const word = SWIPEABLE[rng.int(SWIPEABLE.length)] as string;
    const b = bounds(word);
    if (b.length < 3) continue;
    const cut = b[1 + rng.int(b.length - 2)] as number;
    const context = word.slice(0, cut);
    const keys = collapseKeys((keySequence(word) as string[]).slice(cut));
    if (keys.length < 2) continue;
    const res = decodeAfter(context, swipe(keys, L360, NOISE.moderate, createRng(i)), { limit: 8 });
    assert.equal(res.free, false, context);
    for (const c of res.candidates) {
      checked++;
      assert.ok(c.text.startsWith(context) && c.text.length > context.length, `${context} → ${c.text}`);
      assert.ok(isBeginning(c.text), `${context} → ${c.text} begins no dictionary word`);
      assert.equal(c.complete, INDEX.keyPath(c.text) !== undefined, `${c.text}: complete is ${c.complete}`);
    }
  }
  assert.ok(checked > 400, `${checked} candidates`);
});

test('akṣara boundaries: after consonant + virama a swipe may join a conjunct or bring a vowel sign; after an anusvara a stop finds the words spelled with its nasal', () => {
  INDEX.setLayout(L360);
  // inside a cluster: पुस् | तकम्  and  गच् | छति  (the entry ends in a virama, the swipe begins with the next consonant)
  for (const [context, word] of [['पुस्', 'पुस्तकम्'], ['गच्', 'गच्छति']] as const) {
    const res = decodeAfter(context, swipeAfter(context, word));
    assert.equal(res.candidates[0]?.text, word, context);
  }
  // राम् + आ य → रामाय: the keyboard turns a vowel after a virama into its sign, and so does the decoder
  assert.equal(applyKey('राम्', 'आ'), 'रामा');
  const sign = decodeAfter('राम्', swipeAfter('राम्', 'रामाय'));
  assert.equal(sign.candidates[0]?.text, 'रामाय');
  assert.equal(sign.free, false);
  // … while a consonant there still makes a conjunct: a candidate drops the virama only to bring a vowel sign
  for (const c of sign.candidates) assert.ok(c.text.startsWith('राम्') || /^राम[ा-ौ]/.test(c.text), c.text);
  // स + ं + कल्पः → संकल्पः: the dictionary spells it with ङ्; the player's anusvara is kept and means the same
  const word = 'सङ्कल्पः';
  assert.ok(WEIGHT.has(word));
  const keys = collapseKeys((keySequence(word) as string[]).slice('सङ्'.length));
  const res = decodeAfter(`स${ANUSVARA}`, swipe(keys, L360, NOISE.clean, createRng(1)));
  assert.equal(res.free, false);
  assert.equal(res.candidates[0]?.text, `स${ANUSVARA}कल्पः`);
  assert.ok(sameSpelling(res.candidates[0]?.text ?? '', word));
  for (const c of res.candidates) assert.ok(c.text.startsWith(`स${ANUSVARA}`), c.text);
  // an anusvara inside the entry is read the same way
  const mid = decodeAfter(`स${ANUSVARA}क`, swipe(collapseKeys((keySequence(word) as string[]).slice('सङ्क'.length)), L360, NOISE.clean, createRng(1)));
  assert.equal(mid.candidates[0]?.text, `स${ANUSVARA}कल्पः`);
});

test('an entry that begins no word, or a word nothing continues: the swipe is read as a new beginning and typed after it', () => {
  INDEX.setLayout(L360);
  const odd = 'ढढढ';
  assert.ok(!isBeginning(odd));
  const res = decodeAfter(odd, swipeAfter('', 'पुस्तकम्'));
  assert.equal(res.free, true);
  assert.equal(res.candidates[0]?.text, `${odd}पुस्तकम्`);
  // रामः ends a word and begins none
  assert.ok(![...WEIGHT.keys()].some((w) => w.startsWith('रामः') && w !== 'रामः'));
  const after = decodeAfter('रामः', swipeAfter('', 'गच्छति'));
  assert.equal(after.free, true);
  assert.equal(after.candidates[0]?.text, 'रामःगच्छति');
  // the keys are typed after the entry: a vowel after a consonant becomes its sign, as on the keyboard
  const typed = decodeAfter(odd, swipeAfter('', 'इति'));
  assert.equal(typed.free, true);
  assert.equal(typed.candidates[0]?.text, 'ढढढिति');
});

/** A word built in pieces of 1-3 akṣaras, each piece swiped after the right entry (a one-key piece is tapped). */
function piecesOf(word: string, rng: Rng): [number, number][] {
  const b = bounds(word);
  const out: [number, number][] = [];
  for (let i = 0; i < b.length - 1; ) {
    const j = Math.min(b.length - 1, i + 1 + rng.int(3));
    out.push([b[i] as number, b[j] as number]);
    i = j;
  }
  return out;
}

test('accuracy, piece by piece: words built from swipes of 1-3 akṣaras, and the rest of a word after any cut', () => {
  const sample = stableSample(Math.round(ACCURACY_SAMPLE / 2), SALT + 1000);
  interface Row {
    n: number;
    top1: number;
    top3: number;
    inserted: number;
    built: number;
    words: number;
    tailN: number;
    tail1: number;
    tail3: number;
  }
  const rows: Record<string, Row> = {};
  const misses: string[] = [];
  for (const level of NOISE_NAMES) {
    const r: Row = (rows[level] = { n: 0, top1: 0, top3: 0, inserted: 0, built: 0, words: 0, tailN: 0, tail1: 0, tail3: 0 });
    sample.forEach((word) => {
      const layout = layoutFor(word);
      INDEX.setLayout(layout);
      const keys = keySequence(word) as string[];
      const pr = seedFor(word, 10 + NOISE_NAMES.indexOf(level));
      let ok = true;
      for (const [a, b] of piecesOf(word, pr)) {
        const piece = collapseKeys(keys.slice(a, b));
        if (piece.length < 2) continue; // one key: a tap
        const res = INDEX.decode(swipe(piece, layout, NOISE[level], pr), { context: word.slice(0, a), tuning: TUNE });
        const rank = res.candidates.findIndex((c) => c.text === word.slice(0, b));
        r.n++;
        if (rank === 0) r.top1++;
        else ok = false;
        if (rank >= 0 && rank < 3) r.top3++;
        if (rank === 0 && res.decision === 'insert') r.inserted++;
        if (rank !== 0 && level === 'moderate' && misses.length < 24) misses.push(`${word.slice(0, a)}|${word.slice(a, b)}→${res.candidates.map((c) => c.text.slice(a) + (c.complete ? '' : '…')).join('/') || '∅'}`);
      }
      r.words++;
      if (ok) r.built++;
      // the rest of the word after a cut at an akṣara boundary or after a virama inside a cluster
      const cuts = [...bounds(word).slice(1, -1), ...[...word].flatMap((ch, j) => (ch === VIRAMA && j < word.length - 1 ? [j + 1] : []))];
      if (cuts.length === 0) return;
      const cut = cuts[pr.int(cuts.length)] as number;
      const rest = collapseKeys(keys.slice(cut));
      if (rest.length < 2) return;
      const res = INDEX.decode(swipe(rest, layout, NOISE[level], pr), { context: word.slice(0, cut), tuning: TUNE });
      const rank = res.candidates.findIndex((c) => c.text === word);
      r.tailN++;
      if (rank === 0) r.tail1++;
      if (rank >= 0 && rank < 3) r.tail3++;
    });
  }
  INDEX.setLayout(L360);
  const cells = (f: (r: Row) => [number, number]): string => NOISE_NAMES.map((l) => pct(...f(rows[l] as Row))).join('  ');
  say(
    `piece by piece, ${sample.length} words | top-1 %: ${NOISE_NAMES.join('  ')} | top-3 %: ${NOISE_NAMES.join('  ')}`,
    `  pieces of 1-3 akṣaras (${rows['clean']?.n}) | ${cells((r) => [r.top1, r.n])} | ${cells((r) => [r.top3, r.n])}`,
    `  rest of a word (${rows['clean']?.tailN})       | ${cells((r) => [r.tail1, r.tailN])} | ${cells((r) => [r.tail3, r.tailN])}`,
    `  word built with every piece first %: ${cells((r) => [r.built, r.words])}`,
    `  right piece inserted without asking %: ${cells((r) => [r.inserted, r.top1])}`,
    `  misses at moderate noise: ${misses.join('  ')}`,
  );
  const rate = (x: number, d: number): number => (d === 0 ? 100 : (100 * x) / d);
  // Floors about 3 standard deviations under the means of eight hash samples of 300 words (GLIDE_SALT=0-7, 17 Dec):
  //   pieces top-1 %   clean 95.5-97.8 (mean 96.8)  low 96.0-98.1 (96.9)  moderate 93.7-97.0 (95.0)  high 85.1-88.7 (86.8)
  //   pieces top-3 %   clean 99.8-100  low 99.8-100  moderate 99.1-100  high 96.8-98.3
  //   rest top-1 %     clean 98.6-100 (99.6)  low 99.0-100 (99.6)  moderate 97.2-99.7 (98.6)  high 91.1-96.9 (94.4)
  // A clean piece misses only where its path is also a whole word's path (the word comes first, the piece second).
  const floors: Record<(typeof NOISE_NAMES)[number], [number, number, number]> = { clean: [94.5, 99.5, 98], low: [94.5, 99.5, 97.5], moderate: [92, 98.5, 96], high: [82, 95, 90] };
  for (const level of NOISE_NAMES) {
    const r = rows[level] as Row;
    const [p1, p3, t1] = floors[level];
    assert.ok(rate(r.top1, r.n) >= p1, `${level}: pieces top-1 ${rate(r.top1, r.n).toFixed(1)} %`);
    assert.ok(rate(r.top3, r.n) >= p3, `${level}: pieces top-3 ${rate(r.top3, r.n).toFixed(1)} %`);
    assert.ok(rate(r.tail1, r.tailN) >= t1, `${level}: rest-of-word top-1 ${rate(r.tail1, r.tailN).toFixed(1)} %`);
  }
});

test('a whole word swiped on an empty entry decodes as before: a beginning displaces a careful swipe\'s word only when their paths are the same', () => {
  const sample = stableSample(300, SALT + 2000);
  const agree: Record<string, [number, number]> = {};
  for (const level of NOISE_NAMES) {
    let same = 0;
    let n = 0;
    for (const word of sample) {
      const layout = layoutFor(word);
      INDEX.setLayout(layout);
      const path = swipe(pathOf(word), layout, NOISE[level], seedFor(word, 20 + NOISE_NAMES.indexOf(level)));
      const on = INDEX.decode(path);
      const off = INDEX.decode(path, { fragments: false });
      n++;
      if (on.candidates[0]?.text === off.candidates[0]?.text) same++;
      // On a clean swipe a beginning comes first only when nothing in the path can tell it from the word: the same
      // keys once doubles collapse (द्विष्ट / द्विषष्ट…); then familiarity decides. With noise, fit (location and
      // shape) and familiarity together decide, as for two words.
      const first = on.candidates[0];
      if (level === 'clean' && first !== undefined && !first.complete) assert.deepEqual(collapseKeys(keySequence(first.text) ?? []), pathOf(word), `${word}: ${first.text}… comes first`);
      // without beginnings it is the whole-word decoder
      for (const c of off.candidates) assert.equal(c.complete, true);
    }
    agree[level] = [same, n];
  }
  INDEX.setLayout(L360);
  say(`first candidate the same with and without beginnings (whole-word swipes, empty entry): ${NOISE_NAMES.map((l) => `${l} ${pct(agree[l]?.[0] ?? 0, agree[l]?.[1] ?? 0)} %`).join(' | ')}`);
  // measured over eight hash samples of 300: clean 99.7-100, low 100, moderate 99.7-100, high 96.7-98.3 %
  const share = (l: string): number => (100 * (agree[l]?.[0] ?? 0)) / Math.max(1, agree[l]?.[1] ?? 0);
  assert.ok(share('clean') >= 99, `clean: ${share('clean').toFixed(1)} %`);
  assert.ok(share('low') >= 99, `low: ${share('low').toFixed(1)} %`);
  assert.ok(share('moderate') >= 98.5, `moderate: ${share('moderate').toFixed(1)} %`);
  assert.ok(share('high') >= 95, `high: ${share('high').toFixed(1)} %`);
});

test('the strip: it offers other readings of the last swipe only; a pick swaps what that swipe added; ⌫ straight after takes all of it back', () => {
  INDEX.setLayout(L360);
  const before = 'पुस्';
  const res = decodeAfter(before, swipeAfter(before, 'पुस्तकम्', L360, NOISE.moderate, createRng(3)));
  assert.equal(res.decision, 'insert');
  assert.ok(res.candidates.length >= 2);
  const { strip, entry } = afterSwipe(before, before, res);
  assert.ok(strip);
  assert.equal(entry, res.candidates[0]?.text);
  assert.equal(strip.before, before);
  assert.equal(strip.picked, 0);
  assert.equal(strip.expect, entry);
  for (const w of strip.words) assert.ok(w.startsWith(before), w);
  // a pick swaps only the swipe's part
  const picked = pickFromStrip(strip, 1);
  assert.ok(picked);
  assert.equal(picked.entry, strip.words[1]);
  assert.ok(picked.entry.startsWith(before));
  assert.equal(picked.strip.picked, 1);
  assert.equal(picked.strip.expect, picked.entry);
  assert.equal(pickFromStrip(picked.strip, 1), null, 'the candidate already in the entry');
  assert.equal(pickFromStrip(picked.strip, 9), null);
  // ⌫ straight after the swipe, or after a pick: back to the entry before the swipe
  assert.equal(backspaceAfterSwipe(strip, strip.expect), before);
  assert.equal(backspaceAfterSwipe(picked.strip, picked.entry), before);
  // ⌫ after another key (the entry is no longer what the strip put there): an ordinary ⌫, one sign
  assert.equal(backspaceAfterSwipe(strip, `${strip.expect}क`), null);
  assert.equal(backspaceAfterSwipe(null, before), null);
  // a loose fit offers without inserting: nothing to take back, and a pick puts the candidate in
  const loose = afterSwipe(before, before, { ...res, decision: 'choose' });
  assert.equal(loose.entry, null);
  assert.ok(loose.strip);
  assert.equal(loose.strip.picked, -1);
  assert.equal(loose.strip.expect, before);
  assert.equal(backspaceAfterSwipe(loose.strip, before), null);
  assert.equal(pickFromStrip(loose.strip, 0)?.entry, res.candidates[0]?.text);
  // on a refused word the game passes an empty base: the swipe starts a new word, and ⌫ empties the entry
  const fresh = afterSwipe('', 'रमः', decodeAfter('', swipeAfter('', 'गच्छति')));
  assert.equal(fresh.entry, 'गच्छति');
  assert.equal(backspaceAfterSwipe(fresh.strip, 'गच्छति'), '');
  // nothing matched: no strip, no change
  assert.deepEqual(afterSwipe(before, before, { ...res, decision: 'none', candidates: [] }), { strip: null, entry: null });
});

test('strip labels: whole words while they fit; then the beginning every candidate shares is left out; then only the last akṣaras', () => {
  const ws = ['पुस्तकम्', 'पुस्तकः', 'पुस्तकाभ्'];
  assert.deepEqual(stripLabels(ws, 0), ws.map((text) => ({ cut: false, text })));
  // the candidates of one swipe share their beginning and differ at the end: keep one shared akṣara for context
  assert.deepEqual(stripLabels(ws, 1), [
    { cut: true, text: 'स्तकम्' },
    { cut: true, text: 'स्तकः' },
    { cut: true, text: 'स्तकाभ्' },
  ]);
  // the last level keeps one akṣara: …kam | …kaḥ | …kābh
  assert.deepEqual(
    stripLabels(ws, 6).map((l) => l.text),
    ['कम्', 'कः', 'काभ्'],
  );
  // nothing shared: level 1 leaves the words whole, level 2+ keeps at most 7 - level akṣaras, never fewer than 1
  assert.deepEqual(stripLabels(['गजः', 'सीता'], 1), [
    { cut: false, text: 'गजः' },
    { cut: false, text: 'सीता' },
  ]);
  const long = 'उत्तररामचरितम्';
  assert.deepEqual(stripLabels([long], 1), [{ cut: false, text: long }]);
  for (const level of [2, 3, 4, 5, 6, 9]) {
    const [label] = stripLabels([long], level);
    assert.ok(label?.cut && long.endsWith(label.text), String(level));
    assert.equal(splitAksharas(label.text).length, Math.max(1, 7 - level), String(level));
  }
  // two labels are never the same: रामः / कामः would both be …मः
  for (const level of [0, 1, 2, 4, 6, 9]) {
    const labels = stripLabels(['रामः', 'कामः', 'वामः'], level).map((l) => l.text);
    assert.equal(new Set(labels).size, 3, `${level}: ${labels.join(' ')}`);
  }
  // a candidate is never reduced to nothing, even when it is the shared beginning of the others plus one akṣara
  for (const l of stripLabels(['रामः', 'रामा', 'रामौ'], 3)) assert.ok(l.text.length > 0);
});

// ── Reading a swipe in the game: continue, re-trace, replace, offer, or a slide to a neighbour ─────

test('readSwipe: a swipe that cannot continue the entry is never glued on and never lost', () => {
  INDEX.setLayout(L360);
  const read = (base: string, target: string, value = base, noise: Noise = NOISE.clean): ReturnType<typeof readSwipe> => readSwipe(INDEX, swipeAfter('', target, L360, noise), base, value, { layout: L360 });
  for (const w of ['वित्तम्', 'सीता', 'गजः', 'फलम्', 'रामः', 'पुस्तकम्']) assert.ok(WEIGHT.has(w), w);
  // the hint typed वि and the player swipes the whole word: it goes in, and ⌫ brings back वि
  const retrace = read('वि', 'वित्तम्');
  assert.equal(retrace.kind, 'retrace');
  assert.equal(retrace.entry, 'वित्तम्');
  assert.equal(backspaceAfterSwipe(retrace.strip, 'वित्तम्'), 'वि');
  // … and the reading as a piece is still on offer in the strip's last place (क + कु: कु, or ककु)
  const kaku = readSwipe(INDEX, swipeAfter('', 'कु'), 'क', 'क', { layout: L360 });
  if (kaku.kind === 'retrace') assert.ok(kaku.strip?.words.some((w) => w.startsWith('कक')) === true, kaku.strip?.words.join(' ') ?? '');
  // a whole word over a whole word: the player is trying again; the new word replaces it, ⌫ brings the old one back
  for (const [old, next] of [['रामः', 'सीता'], ['फलम्', 'गजः']] as const) {
    const r = read(old, next);
    assert.equal(r.kind, 'replace', `${old} + ${next}`);
    assert.equal(r.entry, next);
    assert.ok(r.strip?.replace);
    assert.equal(backspaceAfterSwipe(r.strip, next), old);
  }
  // letters that begin no word and are no word: kept; the new words are offered, a pick replaces, ⌫ restores
  const offer = read('ढढ', 'गजः');
  assert.equal(offer.kind, 'offer');
  assert.equal(offer.entry, null);
  assert.ok(offer.strip !== null && offer.strip.replace && offer.strip.picked === -1);
  const i = offer.strip.words.indexOf('गजः');
  assert.ok(i >= 0, offer.strip.words.join(' '));
  const picked = pickFromStrip(offer.strip, i);
  assert.equal(picked?.entry, 'गजः');
  assert.equal(backspaceAfterSwipe(picked?.strip ?? null, 'गजः'), 'ढढ');
  // pieces still continue the entry, also after a whole word that the piece extends
  for (const [base, word] of [['पुस्', 'पुस्तकम्'], ['राम', 'रामायणम्']] as const) {
    const r = readSwipe(INDEX, swipeAfter(base, word), base, base, { layout: L360 });
    assert.equal(r.kind, 'continue', base);
    assert.equal(r.entry, word);
    assert.equal(backspaceAfterSwipe(r.strip, word), base);
  }
  // nothing at all: a miss, so the keyboard can say so
  const none = readSwipe(INDEX, swipeAfter('', 'गजः'), 'रामः', 'रामः', { layout: L360, tuning: { rejectLoc: -1 } });
  assert.deepEqual([none.kind, none.miss, none.entry, none.strip], ['none', true, null, null]);
  // a refused word (empty base): a new word, as before
  const fresh = readSwipe(INDEX, swipeAfter('', 'सीता'), '', 'रमः', { layout: L360 });
  assert.equal(fresh.kind, 'new');
  assert.equal(fresh.entry, 'सीता');
});

test('readSwipe: pieces keep continuing; a whole word after a whole word, and the whole word after its first akṣara, go in', () => {
  const sample = stableSample(240, SALT + 3000);
  const rows: Record<string, { pieces: number; kept: number; after: number; afterOk: number; retrace: number; retraceOk: number }> = {};
  for (const level of ['clean', 'low', 'moderate'] as const) {
    const r = (rows[level] = { pieces: 0, kept: 0, after: 0, afterOk: 0, retrace: 0, retraceOk: 0 });
    sample.forEach((word, n) => {
      const layout = layoutFor(word);
      INDEX.setLayout(layout);
      const keys = keySequence(word) as string[];
      const rng = seedFor(word, 30 + NOISE_NAMES.indexOf(level));
      for (const [a, b] of piecesOf(word, rng)) {
        const piece = collapseKeys(keys.slice(a, b));
        if (piece.length < 2 || a === 0) continue;
        const read = readSwipe(INDEX, swipe(piece, layout, NOISE[level], rng), word.slice(0, a), word.slice(0, a), { layout });
        r.pieces++;
        if (read.kind === 'continue' || read.kind === 'slide') r.kept++;
      }
      // after another whole word (a retry): the new word replaces it, or is offered
      const other = sample[(n + 7) % sample.length] as string;
      const after = readSwipe(INDEX, swipe(pathOf(word), layout, NOISE[level], rng), other, other, { layout });
      r.after++;
      if (after.entry === word || (after.entry === null && after.strip?.words.includes(word) === true)) r.afterOk++;
      // after its first akṣara (a hint, or a tap): the whole word goes in
      const first = bounds(word)[1] as number;
      if (first < word.length) {
        const re = readSwipe(INDEX, swipe(pathOf(word), layout, NOISE[level], rng), word.slice(0, first), word.slice(0, first), { layout });
        r.retrace++;
        if (re.entry === word) r.retraceOk++;
      }
    });
  }
  INDEX.setLayout(L360);
  say(
    `readSwipe (${sample.length} words) | pieces read as continuations %: ${(['clean', 'low', 'moderate'] as const).map((l) => pct(rows[l]?.kept ?? 0, rows[l]?.pieces ?? 0)).join('  ')}`,
    `  whole word after another whole word, in the entry or offered %: ${(['clean', 'low', 'moderate'] as const).map((l) => pct(rows[l]?.afterOk ?? 0, rows[l]?.after ?? 0)).join('  ')}`,
    `  whole word after its first akṣara, in the entry %: ${(['clean', 'low', 'moderate'] as const).map((l) => pct(rows[l]?.retraceOk ?? 0, rows[l]?.retrace ?? 0)).join('  ')}`,
  );
  const rate = (x: number, d: number): number => (d === 0 ? 100 : (100 * x) / d);
  // Measured on five hash samples of 240 words (GLIDE_SALT=0-4): pieces read as continuations 99.6-100 % (the lab:
  // 5 of 5,652 re-read, all a piece that starts on the letter the entry ends with: क | कु → कु, ककु in the strip);
  // a whole word after another 97.1-99.2 / 97.1-98.3 / 93.8-97.9 %; after its first akṣara 97.5-99.1 / 96.6-98.3 /
  // 92.8-95.8 % (clean / low / moderate).
  const floors = { clean: [99, 95, 95], low: [99, 94.5, 94], moderate: [98.5, 91, 89.5] } as const;
  for (const level of ['clean', 'low', 'moderate'] as const) {
    const r = rows[level] as { pieces: number; kept: number; after: number; afterOk: number; retrace: number; retraceOk: number };
    const [p, a, t] = floors[level];
    assert.ok(rate(r.kept, r.pieces) >= p, `${level}: pieces kept ${rate(r.kept, r.pieces).toFixed(1)} %`);
    assert.ok(rate(r.afterOk, r.after) >= a, `${level}: word after word ${rate(r.afterOk, r.after).toFixed(1)} %`);
    assert.ok(rate(r.retraceOk, r.retrace) >= t, `${level}: re-trace ${rate(r.retraceOk, r.retrace).toFixed(1)} %`);
  }
});

test('a short slide from the key pressed to a neighbour types the key at release; real swipes and whole words are not affected', () => {
  const line = (from: string, to: string, steps = 8): GlidePoint[] => {
    const a = L360[from];
    const b = L360[to];
    assert.ok(a && b);
    return Array.from({ length: steps + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps, t: i * 25 }));
  };
  // the reviewer's slides: म→य, त→थ, न→ध, र→ल, and to the row below (क→ट) or above (क→अ)
  for (const [from, to] of [['म', 'य'], ['त', 'थ'], ['न', 'ध'], ['र', 'ल'], ['क', 'ट'], ['क', 'अ']] as const) assert.equal(slideKey(line(from, to), L360), to, `${from}→${to}`);
  // keys rows apart (a real two-key piece: र आ, स ई), three keys, a long slide, or ending on ⌫: not a slide
  for (const [from, to] of [['र', 'आ'], ['स', 'ई'], ['क', 'च']] as const) assert.equal(slideKey(line(from, to), L360), null, `${from}→${to}`);
  assert.equal(slideKey([...line('म', 'य'), ...line('य', 'र').slice(1)], L360), null);
  assert.equal(slideKey(line('्', BACKSPACE), L360), null);
  // a wobble that leaves the key into a gap and comes back: the key itself
  const k = L360['क'];
  assert.ok(k);
  assert.equal(slideKey([{ x: k.x, y: k.y, t: 0 }, { x: k.x, y: k.y + k.h / 2 + 2, t: 40 }, { x: k.x, y: k.y, t: 90 }], L360), 'क');
  // in the game: an empty entry and म→य types य …
  INDEX.setLayout(L360);
  const slid = readSwipe(INDEX, line('म', 'य'), '', '', { layout: L360 });
  assert.deepEqual([slid.kind, slid.key, slid.entry], ['slide', 'य', null]);
  // … but a slide that is a whole word close to the path stays that word: धन, and सम + यः
  assert.ok(WEIGHT.has('धन') && WEIGHT.has('समयः'));
  const dhana = readSwipe(INDEX, line('ध', 'न'), '', '', { layout: L360 });
  assert.equal(dhana.entry, 'धन');
  const samayah = readSwipe(INDEX, line('य', 'ः'), 'सम', 'सम', { layout: L360 });
  assert.equal(samayah.entry, 'समयः');
  // whole-word swipes of three keys or more are never slides (3,000 at high noise in the lab: none)
  for (const word of stableSample(400, SALT + 4000)) {
    const path = pathOf(word);
    if (path.length >= 3) assert.equal(slideKey(swipe(path, L360, NOISE.high, seedFor(word, 40)), L360), null, word);
  }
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
      // half of the swipes continue an entry (the rest of the word after its first akṣara), half start one
      const cut = i % 2 === 1 ? (bounds(word)[1] as number) : 0;
      const rest = collapseKeys((keySequence(word) as string[]).slice(cut));
      const path = swipe(rest.length >= 2 ? rest : pathOf(word), L360, NOISE[level], createRng(i));
      const context = rest.length >= 2 ? word.slice(0, cut) : '';
      const t = performance.now();
      const res = big.decode(path, { context });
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
/**
 * Compile-time: GlideKeyboard adds exactly these props to the platform keyboard's (the swipe helper's two draw a fixed
 * word, जलम्, never a prompt's). A prop for "this prompt's answers" would not type-check here.
 */
const API_IS_CLOSED: Same<Exclude<keyof GlideKeyboardProps, keyof AksharaKeyboardProps>, 'words' | 'onWord' | 'glide' | 'swipeBase' | 'demo' | 'onDemoEnd'> = true;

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
  assert.deepEqual(members, ['words', 'onWord', 'glide', 'swipeBase', 'demo', 'onDemoEnd']);
  // the decoder's answer does not depend on which prompt is on screen: there is no such input
  assert.equal(createGlideIndex.length, 2);
});
