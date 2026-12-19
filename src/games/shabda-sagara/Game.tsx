import { type CSSProperties, type ReactElement, type ReactNode, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type GameProps, dailyNumber, daysBetween } from '@sdk';
import { type RomanIndex, createRomanIndex, romanSpelling, splitAksharas } from '@sanskrit';
import { AVAGRAHA, BACKSPACE, Button, RomanInput, SaMixed, SaText, applyKey, cx, renderSa, useCountdown, useKeydown, usePaused } from '@ui';
import type { Answer, PackId, Prompt } from './content';
import type * as EngineModule from './engine';
import { GlideKeyboard, prebuildGlide } from './GlideKeyboard';
import type { GlideWord } from './glide';
import { cardLink, copyText, resultCard } from './card';
import { Diver, Medal } from './emblems';
import { Home, type Load } from './Home';
import { koshaReady, loadKosha } from './kosha';
import { hasRareVowel, isDevanagari, isRomanKey, mapDevanagari, typeAny, typeDevanagari, typeRoman, typedLength } from './input';
import { BEST_KEY, FLOOR_DEPTH, MAX_TYPED_AKSHARAS, MISS_EMOJI, PREVIEW_MS, ROUNDS, TIME_WARN_MS, WORDS, WORKS, ZONES, accepted, convertBests, currentRound, depth, depthOf, formatDepth, idle, points, roundMs, tierLine, tierOf, zoneFor } from './light';
import type { GameEvent, HintView, LogRow, LoggedEvent, State } from './logic';
import { Drift, Scene } from './Scene';
import { manifest } from './manifest';

/**
 * The rules and the word banks (`engine.ts`), loaded with the word lists after the title screen is up. Every
 * function that reads a prompt goes through `eng()`; it is only called once the dive is set up (`booted`).
 */
let ENGINE: typeof EngineModule | null = null;
function eng(): typeof EngineModule {
  if (ENGINE === null) throw new Error('shabda-sagara: the rules are not loaded yet');
  return ENGINE;
}
/**
 * The platform packs the rules read. Imported here as well (all at once, in parallel), so that each becomes a chunk
 * of its own and is evaluated in its own task as it arrives: evaluated together with the rules they would make one
 * long task on a slow phone.
 */
const PLATFORM_PACKS: readonly (() => Promise<unknown>)[] = [
  () => import('@content/dhatu'),
  () => import('@content/vocab'),
  () => import('@content/sentences'),
  () => import('@content/sandhi'),
  () => import('@content/shabda'),
  () => import('@content/subhashita'),
  () => import('@content/samasa'),
];
/** The rules and both word-list files, once per page. */
let LOADING: Promise<void> | null = null;
function loadEngine(): Promise<void> {
  LOADING ??= Promise.all([...PLATFORM_PACKS.map((load) => load()), loadKosha()])
    .then(() => import('./engine'))
    .then((m) => {
      ENGINE = m;
    });
  return LOADING;
}
const engineReady = (): boolean => ENGINE !== null && koshaReady();
/** Prompts of the last days' dailies, by date key (the variety rule; worked out once per page and day). */
const AVOID = new Map<string, ReadonlySet<string>>();
/** Sessions whose set-up work (prompt infos, the variety set) is done: `${mode}|${dateKey}`. */
const PREPARED = new Set<string>();
const prepKey = (ctx: GameProps['ctx']): string => `${ctx.mode}|${ctx.dateKey}`;
/** Today's day number counted from the manifest's `firstDay` (day 0; the dive number's #1): the daily plan's input. */
function dayOf(ctx: GameProps['ctx']): number {
  return Math.max(0, daysBetween(ctx.manifest.firstDay ?? ctx.dateKey, ctx.dateKey));
}
/** Today's planned seven (undefined for the other modes). Worked out at once if the preparation has not run. */
function avoidFor(ctx: GameProps['ctx']): ReadonlySet<string> | undefined {
  if (ctx.mode !== 'daily') return undefined;
  let set = AVOID.get(ctx.dateKey);
  if (set === undefined) {
    set = eng().dailyPlan(dayOf(ctx)) ?? new Set<string>();
    AVOID.set(ctx.dateKey, set);
  }
  return set;
}
/** Set-up work after the rules and word lists arrive, in slices: prompt infos, then today's plan. */
function* prepare(ctx: GameProps['ctx']): Generator<void, void, void> {
  yield* eng().infoSteps();
  if (ctx.mode === 'daily' && !AVOID.has(ctx.dateKey)) {
    AVOID.set(ctx.dateKey, (yield* eng().dailyPlanSteps(dayOf(ctx))) ?? new Set<string>());
  }
  PREPARED.add(prepKey(ctx));
}

/** Today's dive: one record whatever the level, because the seven prompts are the same for everyone. */
const DAILY_KEY = 'daily';
/** The level a dive of today was begun at (it is finished at that level's clock), or null when none has begun. */
function begunDailyLevel(ctx: GameProps['ctx']): number | null {
  const raw = ctx.store.get<{ dateKey?: unknown; log?: unknown; level?: unknown } | null>(DAILY_KEY, null);
  if (typeof raw !== 'object' || raw === null || raw.dateKey !== ctx.dateKey || !Array.isArray(raw.log) || raw.log.length === 0) return null;
  return typeof raw.level === 'number' && Number.isInteger(raw.level) && raw.level >= 1 && raw.level <= 5 ? raw.level : null;
}
const PACK_KEY = 'pack';

/** Ids of the prompts whose jewel the player has found, ever. */
const JEWELS_KEY = 'jewels';
/** Set once the player has started a first prompt: until then the first preview waits for a tap. */
const SEEN_KEY = 'seen';
/**
 * Set once the swipe helper has been shown: the first time the akṣara keyboard is up on a prompt, a see-through
 * fingertip draws a word over its keys and the bar says "Swipe across letters to type a word" (once ever). Swipe
 * typing itself is always on (owner, 17 Dec: no switch for it). A new key: players who saw v4's one-line tip see the
 * drawn helper once too.
 */
const TIP_KEY = 'swipeDemo';
const HIDDEN_KEYS = [AVAGRAHA] as const;
/**
 * The swipe dictionary: every word the game knows (all kośa words, all platform spellings), never one prompt's
 * answers. Module-level, because the keyboard builds its index once per reference.
 */
const GLIDE_WORDS = (): Iterable<GlideWord> => eng().swipeWords();
/**
 * Typing with the device's own keyboard in English letters: the default (owner, 17 Dec); the सं | En switch in the
 * play screen's bar changes it, and the choice is kept.
 */
const ROMAN_KEY = 'roman';
/** Only dictionary words are answers here, so a spelling made up by the rules alone comes after every word that matches loosely. */
const ROMAN_RULE_COST = 3;
/**
 * The Roman-typing dictionary: the swipe dictionary's words (platform spellings a little less likely), built once, in slices between frames, from
 * the first preview with Roman typing on (not on the title screen, where it cost dropped frames and 13 MB before any dive: performance
 * review v2.5). It answers while it grows; the first chips are right from the first word typed.
 */
let romanIndex: RomanIndex | null = null;
let romanStop: (() => void) | null = null;
function buildRomanIndex(done: () => void): void {
  if (romanIndex?.done === true) {
    done();
    return;
  }
  if (romanIndex === null) romanIndex = createRomanIndex(eng().romanWords());
  const index = romanIndex;
  romanStop?.();
  romanStop = runBetweenFrames(
    (function* (): Generator<void, void, void> {
      while (!index.step(32)) yield; // small steps: the build checks the clock between them
    })(),
    () => {
      romanStop = null;
      done();
    },
  );
}
/** A candidate as the entry can hold it: through the akṣara keyboard's rules (no avagraha, no ॐ), within the length cap. */
const forEntry = (deva: string): string => {
  const t = typeDevanagari('', deva);
  return typedLength(t) > MAX_TYPED_AKSHARAS ? '' : t;
};
/** Background building (banks, word list) runs this long at a stretch, then gives the frame back for this long. */
const WARM_SLICE_MS = 5;
const WARM_GAP_MS = 12;
/**
 * After a verdict the Next button ignores input this long, so a second tap on ⏎ (Next sits where ⏎ was) cannot skip
 * the reveal; the next prompt's Start does the same after Next, so a double tap on Next cannot skip the preview.
 */
const ARM_MS = 900;
/** A first tap on Pass asks; it stays armed this long. */
const PASS_ARM_MS = 2600;
/** Home → first prompt: the camera goes under the surface in this time (at once under reduced motion). */
const DIVE_MS = 820;
/** On the reveal the emblem lands first; the diver starts to sink after this (style.css uses the same delay). */
const SINK_DELAY_MS = 450;
/** True when the page was opened by a browser test (`e2e=1`): only then is the bot's snapshot computed. */
const IS_E2E = typeof window !== 'undefined' && /[?&]e2e=1(&|$)/.test(window.location.hash);


interface Boot {
  /** The word lists are not in memory yet: `state` is only the pack picker's, and nothing may be saved over a stored dive. */
  waiting: boolean;
  state: State;
  log: LoggedEvent[];
  /** Time left on the clock of a prompt that was being answered when the page was closed. */
  resumeMs: number | null;
  recorded: boolean;
}

function boot(ctx: GameProps['ctx']): Boot {
  if (!engineReady() || !PREPARED.has(prepKey(ctx))) return { waiting: true, state: idle(ctx.seed, ctx.level, ctx.mode), log: [], resumeMs: null, recorded: false };
  if (ctx.mode === 'daily') {
    const saved = eng().restoreDaily(ctx.store.get<unknown>(DAILY_KEY, null), ctx.dateKey, ctx.seed, begunDailyLevel(ctx) ?? ctx.level, avoidFor(ctx));
    if (saved) return { waiting: false, state: saved.state, log: saved.log, resumeMs: saved.state.phase === 'answer' ? saved.leftMs : null, recorded: saved.recorded };
  }
  return { waiting: false, state: eng().init(ctx.seed, ctx.level, ctx.mode, undefined, avoidFor(ctx)), log: [], resumeMs: null, recorded: false };
}

/** The title screen is up for a dive that has not begun (a daily in progress or finished goes straight in). */
const opensAtHome = (b: Boot): boolean => b.state.phase === 'pick' || (b.log.length === 0 && b.state.phase === 'preview' && b.state.index === 0);

/** True when storage holds a dive of today that has begun: it will be resumed, so the title screen is not shown while the word lists load. */
function hasBegunDaily(ctx: GameProps['ctx']): boolean {
  return ctx.mode === 'daily' && begunDailyLevel(ctx) !== null;
}

/**
 * Loads the rules and the word lists once per page, then does the set-up work in slices between frames (no long
 * task after the title screen is up), then starts the swipe index. Every dive after the first finds it all done.
 */
function useEngine(ctx: GameProps['ctx']): Load {
  const ready = (): boolean => engineReady() && PREPARED.has(prepKey(ctx));
  const [load, setLoad] = useState<Load>(() => (ready() ? 'ready' : 'loading'));
  useEffect(() => {
    if (ready()) {
      setLoad('ready');
      return;
    }
    let on = true;
    let stop = (): void => undefined;
    const failed = (err: unknown): void => {
      // a pack that fails its checks (or a chunk that cannot be fetched) leaves the title screen up with a
      // "did not load" line and Reload; never an empty screen
      console.error('[shabda-sagara] the word lists did not load:', err instanceof Error ? err.message : err);
      if (on) setLoad('failed');
    };
    loadEngine().then(() => {
      if (!on) return;
      let steps: Generator<void, void, void>;
      try {
        steps = prepare(ctx);
      } catch (err) {
        failed(err);
        return;
      }
      stop = runBetweenFrames(steps, () => {
        if (!on) return;
        setLoad('ready');
        // the swipe index only for a player whose keyboard is the akṣara one; with English letters (the default) the
        // keyboard builds it the first time it is shown, and taps work meanwhile (performance review v2.5 P1)
        if (ctx.store.get<boolean>(ROMAN_KEY, true) === false) prebuildGlide(GLIDE_WORDS);
      }, failed);
    }, failed);
    return () => {
      on = false;
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx]);
  return load;
}

/** Runs `work` to its end in short slices between frames, then calls `done`. Returns the function that stops it. */
function runBetweenFrames(work: Generator<void, void, void>, done?: () => void, failed?: (err: unknown) => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const slice = (): void => {
    const t0 = performance.now();
    try {
      do
        if (work.next().done) {
          done?.();
          return;
        }
      while (performance.now() - t0 < WARM_SLICE_MS);
    } catch (err) {
      if (failed) failed(err);
      else throw err;
      return;
    }
    timer = setTimeout(slice, WARM_GAP_MS);
  };
  timer = setTimeout(slice, WARM_GAP_MS);
  return () => clearTimeout(timer);
}

/** The seven prompts a dive will ask (drawn for a daily; for the other modes what the picked pack would draw), then everything they need. */
function* warmDive(state: State, pack: PackId): Generator<void, void, void> {
  const ids = state.rounds.length > 0 ? state.rounds.map((r) => r.promptId) : eng().pickPrompts(state.seed, state.level, pack, state.mode === 'daily');
  yield;
  yield* eng().warmSteps(ids);
}

/** A word of more than eight akṣaras (a hymn's name, सर्वप्रहरणायुधः): the entry and the reveal set it a size smaller (UX review r14 P1-3, P2-1). */
const isLong = (sa: string): boolean => sa !== '' && splitAksharas(sa).length > 8;

/** The on-screen keyboard can type this word (the browser bot taps keys; a word with a sign that has no key is passed over). */
const typable = (sa: string): boolean => typeDevanagari('', sa) === sa;

/** Long names of the source codes on the reveal's reason line, for screen readers. */
const SOURCES: readonly (readonly [string, string])[] = [
  ['AK', 'Amarakośa'],
  ['MW', 'Monier-Williams'],
  ['DCS', 'Digital Corpus of Sanskrit'],
];
/** The reveal's locus in Devanagari (owner, 17 Dec: no transliterated copy): "Amarakośa 2.5.1" → "अमरकोशः 2.5.1". */
function devaLocus(locus: string): string {
  let out = locus;
  for (const [roman, deva] of WORKS) out = out.replace(roman, deva);
  return out;
}
function sourceName(ref: string): string {
  const hit = SOURCES.find(([code]) => ref === code || ref.startsWith(`${code} `));
  return hit ? `${hit[1]}${ref.slice(hit[0].length)}` : ref;
}

/** A pointer press on a tool button must not move the focus there: Enter has to keep submitting the word. */
const keepFocus = (e: { preventDefault(): void }): void => e.preventDefault();

/** The operating system asks for less motion (the app's own setting is `ctx.settings.reducedMotion`). */
function systemReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Prompts whose answers need the keyboard's two rare vowel keys. */
const RARE = new WeakMap<Prompt, boolean>();
function needsRareVowels(prompt: Prompt): boolean {
  let need = RARE.get(prompt);
  if (need === undefined) {
    need = prompt.answers.some((a) => hasRareVowel(a.sa));
    RARE.set(prompt, need);
  }
  return need;
}

/** A depth that runs up to its target after `delayMs`, in steps of 100 (at once under reduced motion). */
function useCountUp(target: number, animate: boolean, delayMs = 0): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (!animate || from.current === target) {
      from.current = target;
      setShown(target);
      return;
    }
    const start = from.current;
    const t0 = performance.now() + delayMs;
    let raf = 0;
    const step = (now: number): void => {
      const k = Math.max(0, Math.min(1, (now - t0) / 900));
      // in whole hundreds (a depth is always one): "1 योजनानि" would be wrong Sanskrit for a frame (योजनम्)
      const value = k >= 1 ? target : Math.round((start + (target - start) * (1 - (1 - k) * (1 - k))) / 100) * 100;
      setShown(value);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      from.current = target;
    };
  }, [target, animate, delayMs]);
  return shown;
}

function Chips({ head }: { head: readonly string[] }): ReactElement | null {
  if (head.length === 0) return null;
  return (
    <span className="g-shabda-sagara__chips">
      {head.map((h) => (
        <SaText key={h} className="g-shabda-sagara__chip">
          {h}
        </SaText>
      ))}
    </span>
  );
}

/** Depth and world on the left, the seven marks of the dive on the right. (Points are in the shell's top bar.) */
const Top = memo(function Top({ state, animate, delayMs }: { state: State; animate: boolean; delayMs: number }): ReactElement {
  const d = depth(state);
  const shown = useCountUp(d, animate, delayMs);
  // the world's name changes when the running number crosses into it
  const z = zoneFor(shown);
  return (
    <div className="g-shabda-sagara__top" data-testid="strip">
      {/* plain inline text, not a grid: Safari kept the grid's first column at the width of an earlier number while
          the count-up ran, so "yojanas" drew over "3,000" */}
      <div className="g-shabda-sagara__depth" data-testid="depth" data-depth={d}>
        <span className="g-shabda-sagara__depth-line">
          <span className="g-shabda-sagara__depth-n">↓ {formatDepth(shown)}</span> <SaText className="g-shabda-sagara__depth-u">{WORDS.unit.sa}</SaText>
        </span>
        <SaText className="g-shabda-sagara__zone">{z.sa}</SaText>
      </div>
      <ol className="g-shabda-sagara__slots" aria-label="Prompts of this dive">
        {Array.from({ length: ROUNDS }, (_, i) => {
          const r = state.rounds[i];
          const done = r !== undefined && r.outcome !== 'open';
          const now = i === state.index && state.phase !== 'log';
          const tier = r && r.tier !== null ? tierOf(r.tier) : null;
          return (
            <li key={i} className={cx('g-shabda-sagara__slot', done && 'is-done', now && !done && 'is-now', tier && `is-t${tier.id}`)} data-testid={`slot-${i}`} aria-label={`Prompt ${i + 1}: ${tier ? `${tier.en}, ${tier.points} points` : done ? 'nothing' : now ? 'now' : 'to come'}`}>
              <span aria-hidden="true">{tier ? tier.emoji : done ? MISS_EMOJI : ''}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
});

/** The slim depth gauge on the right edge: the sea and the seven lower worlds, and the diver. */
const Gauge = memo(function Gauge({ d, label }: { d: number; label: string }): ReactElement {
  const max = FLOOR_DEPTH;
  const zi = ZONES.indexOf(zoneFor(d));
  const at = Math.max(0, Math.min(100, (d / max) * 100));
  return (
    <div className="g-shabda-sagara__gauge" data-testid="gauge" data-depth={d} role="img" aria-label={label}>
      <div className="g-shabda-sagara__gauge-in">
        <div className="g-shabda-sagara__gauge-track" />
        {ZONES.map((z, i) => (
          <div key={z.sa} className={cx('g-shabda-sagara__tick', i < zi && 'is-passed', i === zi && 'is-here', i === zi + 1 && 'is-next')} style={{ top: `${(z.from / max) * 100}%` }}>
            <SaText className="g-shabda-sagara__tick-label">{z.sa}</SaText>
            <i />
          </div>
        ))}
        <div className="g-shabda-sagara__gauge-you" style={{ transform: `translateY(${at.toFixed(2)}%)` }}>
          <Diver />
        </div>
      </div>
    </div>
  );
});

/**
 * The countdown ring. It moves once a second, with the number in it, and has no transition: no main-thread
 * animation and one small repaint a second (an animated stroke would repaint every frame).
 */
const Ring = memo(function Ring({ seconds, totalMs, low }: { seconds: number; totalMs: number; low: boolean }): ReactElement {
  const round = 2 * Math.PI * 20;
  const k = Math.max(0, Math.min(1, (seconds * 1000) / totalMs));
  return (
    <div className={cx('g-shabda-sagara__ring', low && 'is-low')} data-testid="ring" aria-hidden="true">
      <svg viewBox="0 0 48 48" focusable="false">
        <circle cx="24" cy="24" r="20" className="g-shabda-sagara__ring-track" />
        <circle cx="24" cy="24" r="20" className="g-shabda-sagara__ring-arc" strokeDasharray={round.toFixed(2)} strokeDashoffset={(round * (1 - k)).toFixed(2)} transform="rotate(-90 24 24)" />
      </svg>
      <b>{seconds}</b>
    </div>
  );
});

/**
 * The clock of the prompt being answered: the only part of the play screen that updates ten times a second. It
 * keeps the time left in `leftRef` (for saving), and reports each new second (bar pill, ticks, test snapshot).
 */
const Clock = memo(function Clock({ startMs, totalMs, leftRef, onExpire, onSecond }: { startMs: number; totalMs: number; leftRef: { current: number }; onExpire: () => void; onSecond: (seconds: number) => void }): ReactElement {
  const { leftMs } = useCountdown(startMs, onExpire, true);
  leftRef.current = leftMs;
  const seconds = Math.max(0, Math.ceil(leftMs / 1000));
  useEffect(() => onSecond(seconds), [seconds, onSecond]);
  return <Ring seconds={seconds} totalMs={totalMs} low={leftMs < TIME_WARN_MS} />;
});

/** Start on the preview, with its own three-second count when the prompt starts by itself. */
function StartButton({ auto, armed, onTap, onExpire, keepFocus: keep = false }: { auto: boolean; armed: boolean; onTap: () => void; onExpire: () => void; keepFocus?: boolean }): ReactElement {
  const { leftMs } = useCountdown(PREVIEW_MS, onExpire, auto);
  return (
    // keepFocus: a tap leaves the focus in the Roman field, so the phone keyboard stays up
    <Button full onClick={onTap} onPointerDown={keep ? keepFocus : undefined} aria-disabled={!armed} aria-label={WORDS.start.en} data-testid="start">
      <SaText>{WORDS.start.sa}</SaText>
      {auto ? ` · ${Math.max(1, Math.ceil(leftMs / 1000))}` : null}
    </Button>
  );
}

/**
 * The keyboard switch in the bar, by the hint and pass tools: सं (the akṣara keyboard, with swipe typing) or En (the
 * device's keyboard, in English letters). A tap keeps the focus where it is, so the field's keyboard stays up until
 * the field itself goes.
 */
function KeyboardSwitch({ english, onChange }: { english: boolean; onChange: (english: boolean) => void }): ReactElement {
  return (
    <div className="g-shabda-sagara__kbd" role="group" aria-label="Keyboard" data-testid="kbd-mode" data-mode={english ? 'en' : 'sa'}>
      <button type="button" className={cx('g-shabda-sagara__kbd-opt', !english && 'is-on')} aria-pressed={!english} aria-label={WORDS.kbd.en} onPointerDown={keepFocus} onClick={() => onChange(false)} data-testid="kbd-sa">
        <SaText>{WORDS.kbd.sa}</SaText>
      </button>
      <button type="button" className={cx('g-shabda-sagara__kbd-opt', english && 'is-on')} aria-pressed={english} aria-label="English letters" onPointerDown={keepFocus} onClick={() => onChange(true)} lang="en" data-testid="kbd-en">
        En
      </button>
    </div>
  );
}

/**
 * A phone that raises its keyboard may scroll the page to keep the focused field in view, and leave it scrolled when
 * the screen under the field changes (the prompt then sits under the top edge, with room to spare below). While the
 * Roman field has the focus, whenever the visible area or the screen changes: if the field would be in view with the
 * page at the top, the page goes back to the top.
 */
function useFieldInView(field: { readonly current: HTMLInputElement | null }, on: boolean, screen: string): void {
  useEffect(() => {
    if (!on) return;
    const vv = window.visualViewport ?? null;
    let raf = 0;
    const settle = (): void => {
      raf = 0;
      const f = field.current;
      const page = document.scrollingElement ?? document.documentElement;
      if (f === null || document.activeElement !== f) return;
      if (page.scrollTop <= 0 && (vv?.offsetTop ?? 0) <= 0) return;
      const bottomAtTop = f.getBoundingClientRect().bottom + page.scrollTop;
      if (bottomAtTop + 8 <= (vv?.height ?? window.innerHeight)) window.scrollTo(0, 0);
    };
    const later = (): void => {
      if (raf === 0) raf = requestAnimationFrame(settle);
    };
    later();
    vv?.addEventListener('resize', later);
    vv?.addEventListener('scroll', later);
    window.addEventListener('scroll', later, { passive: true });
    document.addEventListener('focusin', later);
    return () => {
      vv?.removeEventListener('resize', later);
      vv?.removeEventListener('scroll', later);
      window.removeEventListener('scroll', later);
      document.removeEventListener('focusin', later);
      cancelAnimationFrame(raf);
    };
  }, [field, on, screen]);
}

/**
 * The card's title. A "starting with" filter card read in IAST names its letter as a quoted consonant or vowel with a
 * hyphen ("starting with ‘k-’", not "starting with ka", which reads as an article and as if only ka- words counted).
 */
function cardTitle(prompt: Prompt, script: string): string {
  const f = prompt.filter;
  if (!f || f.type !== 'starts' || script !== 'iast') return prompt.title;
  const at = prompt.title.lastIndexOf(f.value);
  if (at < 0) return prompt.title;
  return `${prompt.title.slice(0, at)}${startLetter(f.value, script)}${prompt.title.slice(at + f.value.length)}`;
}
/** A "starting with" letter as the card shows it: the letter itself, or in IAST a quoted consonant or vowel (‘k-’). */
function startLetter(value: string, script: string): string {
  if (script !== 'iast') return value;
  const vowel = /^[\u0905-\u0914\u0960\u0961]$/u.test(value);
  return `\u2018${renderSa(vowel ? value : `${value}\u094D`, 'iast')}-\u2019`;
}

/**
 * The hint: a picture and a meaning when they say more than the title, then the word's skeleton — the akṣaras shown and
 * one blank for each one still hidden ("पा _ _"). In the card; on short phones held upright in the bar's status slot
 * instead (`bar`; style.css shows one of the two), so that the card keeps its title (UX review v4 P1-4).
 */
function HintLine({ h, bar = false }: { h: HintView; bar?: boolean }): ReactElement {
  const Tag = bar ? 'span' : 'p';
  return (
    <Tag className={cx('g-shabda-sagara__hint', bar ? 'g-shabda-sagara__hint--bar' : 'g-shabda-sagara__faint g-shabda-sagara__hint--card')} data-testid={bar ? 'hint-bar' : 'hint-text'} data-stage={h.stage}>
      💡 {h.emoji ? `${h.emoji} ` : ''}
      {h.gloss ? (
        <>
          <SaMixed text={h.gloss} />
          {' · '}
        </>
      ) : null}
      <span className="g-shabda-sagara__skel" data-testid={bar ? 'hint-bar-skeleton' : 'hint-skeleton'} data-hidden={h.hidden}>
        {h.head ? <SaText className="g-shabda-sagara__sa">{h.head}</SaText> : null}
        <span className="g-shabda-sagara__blanks" aria-hidden="true">
          {Array.from({ length: h.hidden }, () => '_').join(' ')}
        </span>
      </span>
    </Tag>
  );
}

/** The prompt card (title, chip, note, hint): renders again only when one of these changes, not on every key. */
const PromptCard = memo(function PromptCard({ prompt, index, phase, noteOpen, onNote, h, script }: { prompt: Prompt; index: number; phase: State['phase']; noteOpen: boolean; onNote: () => void; h: HintView | null; script: string }): ReactElement {
  void script; // the card renders again when the script changes
  return (
    <section className={cx('g-shabda-sagara__prompt', prompt.note && phase !== 'reveal' && 'has-note')} data-testid="prompt" data-prompt={prompt.id} aria-label={`Prompt ${index + 1} of ${ROUNDS}`}>
      <div className="g-shabda-sagara__prompt-top">
        <span className="g-shabda-sagara__title" data-testid="title">
          <SaMixed text={cardTitle(prompt, script)} />
        </span>
        <Chips head={prompt.head} />
      </div>
      {prompt.note && phase !== 'reveal' ? (
        <button type="button" className={cx('g-shabda-sagara__q', noteOpen && 'is-open')} onPointerDown={keepFocus} onClick={onNote} aria-expanded={noteOpen} aria-label="About this prompt" data-testid="note-toggle">
          ?
        </button>
      ) : null}
      {prompt.note && noteOpen && phase !== 'reveal' ? (
        <p className="g-shabda-sagara__note" data-testid="note">
          <SaMixed text={prompt.note} />
        </p>
      ) : null}
      {h ? <HintLine h={h} /> : null}
    </section>
  );
});

function LogRowView({ row, i, open, onToggle, jewelShown, onShowJewel }: { row: LogRow; i: number; open: boolean; onToggle: () => void; jewelShown: boolean; onShowJewel: () => void }): ReactElement {
  const { prompt, round, answer, tier, jewels } = row;
  const jewel = jewels[0];
  const found = round.wordTier === 5;
  const showJewels = found || jewelShown;
  const style = { '--g-i': i } as CSSProperties;
  return (
    <li className={cx('g-shabda-sagara__row', tier ? `is-t${tier.id}` : 'is-miss')} style={style} data-testid={`log-${i}`}>
      <div className="g-shabda-sagara__row-head">
        <span className="g-shabda-sagara__row-emoji" aria-hidden="true">
          {tier ? tier.emoji : MISS_EMOJI}
        </span>
        <span className="g-shabda-sagara__row-main">
          {answer && tier ? (
            <>
              <SaText className="g-shabda-sagara__sa">{answer.sa}</SaText>
              <Gloss answer={answer} prompt={prompt} />
              {round.corrected ? <span className="g-shabda-sagara__gloss"> ✎</span> : null}
            </>
          ) : (
            <span className="g-shabda-sagara__muted">{round.outcome === 'passed' ? 'Passed' : 'Time’s up'}</span>
          )}
        </span>
        <span className="g-shabda-sagara__row-pts">{tier ? `+${tier.points}` : '0'}</span>
        {jewel ? (
          <span className="g-shabda-sagara__row-slot" data-testid={`jewel-${i}`} data-found={found}>
            {found ? (
              <span className="g-shabda-sagara__found" role="img" aria-label="Jewel found">
                ✓
              </span>
            ) : jewelShown ? null : (
              <button type="button" className="g-shabda-sagara__icon" onClick={onShowJewel} data-testid={`show-jewel-${i}`} aria-label="Show the jewel">
                {tierOf(5).emoji}
              </button>
            )}
          </span>
        ) : null}
        <button type="button" className={cx('g-shabda-sagara__icon', open && 'is-open')} onClick={onToggle} aria-expanded={open} aria-label={`Other answers (${prompt.answers.length})`} data-testid={`more-${i}`}>
          <span aria-hidden="true">▾</span>
        </button>
      </div>
      {jewel && jewelShown && !found ? (
        <div className="g-shabda-sagara__row-jewel" data-testid={`jewel-word-${i}`}>
          <span aria-hidden="true">{tierOf(5).emoji}</span> <SaText className="g-shabda-sagara__sa">{jewel.sa}</SaText>
          <Gloss answer={jewel} prompt={prompt} />
        </div>
      ) : null}
      {open ? (
        <div className="g-shabda-sagara__row-more">
          <div className="g-shabda-sagara__row-prompt">
            <SaMixed text={prompt.title} /> <Chips head={prompt.head} />
          </div>
          <ul className="g-shabda-sagara__samples" data-testid={`samples-${i}`}>
            {row.samples.map(({ tier: t, answers }) => (
              <li key={t.id} className={cx(tier?.id === t.id && 'is-mine')}>
                <span aria-hidden="true">{t.emoji}</span>
                <span className="g-shabda-sagara__sample-n" data-testid={`count-${i}-${t.id}`}>
                  {prompt.tierCounts[t.id] ?? 0}
                </span>
                <span className="g-shabda-sagara__sample-words">
                  {t.id === 5 && !showJewels ? (
                    <span className="g-shabda-sagara__muted">hidden</span>
                  ) : (
                    <>
                      {answers.map((a, k) => (
                        <span key={a.key}>
                          {k > 0 ? ' · ' : ''}
                          <SaText className="g-shabda-sagara__sa">{a.sa}</SaText>
                        </span>
                      ))}
                      {(prompt.tierCounts[t.id] ?? 0) > answers.length ? ' …' : ''}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}

/** What the screen says about a refused word, in a few words. (The live region says more.) */
function refusalText(ev: Extract<GameEvent, { kind: 'refused' }>, prompt: Prompt, script: string): string {
  if (ev.reason === 'used') return 'Already used.';
  if (ev.reason === 'ending') return 'Another ending.';
  if (ev.reason === 'near') return 'Check the spelling.';
  if (ev.reason === 'malformed') return 'Not a whole word.';
  // a filter card: a word of the right class with the wrong letter or ending is told so (not "filed under" its class)
  const miss = prompt.filter ? eng().filterMiss(ev.typed, prompt.id) : null;
  if (miss) return miss.type === 'starts' ? `Doesn't start with ${startLetter(miss.value, script)}.` : `Doesn't end in ${miss.value}.`;
  if (ev.reason === 'elsewhere') {
    // on an open prompt, a word the kośa files on another card is told where it belongs
    const label = eng().isKoshaId(prompt.id) ? eng().filedUnder(ev.typed, prompt.id) : undefined;
    return label ? `Filed under ${label}${label.endsWith('…') ? '' : '.'}` : 'Not on this card.';
  }
  return 'Not on the list.';
}

/** The meaning of an answer worth printing: none when it only repeats the prompt (a kośa member with no gloss of its own). */
function meaningOf(answer: Answer, prompt: Prompt): string {
  return answer.gloss === prompt.gloss ? '' : answer.gloss;
}

/** Word and meaning of an answer, as the reveal, the log and a shown jewel print them. */
function Gloss({ answer, prompt }: { answer: Answer; prompt: Prompt }): ReactElement | null {
  if (meaningOf(answer, prompt) === '') return null;
  return (
    <span className="g-shabda-sagara__gloss">
      {' '}
      <SaMixed text={answer.gloss} />
    </span>
  );
}

/** The whole game screen. Memoised: the shell re-renders its host when the bar changes, which must not re-render this. */
const Dive = memo(function Dive({ ctx, load }: GameProps & { load: Load }): ReactElement {
  const started = useMemo(() => boot(ctx), [ctx]);
  const [state, setState] = useState<State>(started.state);
  /** False until the word lists are in memory and the dive (new or stored) has been set up from them. */
  const [booted, setBooted] = useState(!started.waiting);
  /** A stored dive of today will be resumed once the word lists are there: until then the screen stays empty (no title screen flashes by). */
  const resuming = useMemo(() => started.waiting && hasBegunDaily(ctx), [started, ctx]);
  /** The title screen is up: a dive that has not begun (a daily in progress or finished goes straight in). */
  const [home, setHome] = useState<boolean>(() => !resuming && opensAtHome(started));
  const [diving, setDiving] = useState(false);
  /** Dive was pressed before the word lists were ready: the title stays, and the button says it is waiting. */
  const [waiting, setWaiting] = useState(false);
  const [text, setText] = useState('');
  const [recorded, setRecorded] = useState(started.recorded);
  const [armed, setArmed] = useState(true);
  /** Start on a preview that follows a Next ignores input for a moment (see ARM_MS). */
  const [startArmed, setStartArmed] = useState(true);
  const startArmedRef = useRef(true);
  startArmedRef.current = startArmed;
  const [nudge, setNudge] = useState(0);
  /** The entry holds a refused word: the next key typed starts a new word (⌫ edits the old one). */
  const [stale, setStale] = useState(false);
  /** The text a pending suggestion was made for; any edit withdraws the question. */
  const [askedFor, setAskedFor] = useState<string | null>(null);
  const [passArmed, setPassArmed] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [openRow, setOpenRow] = useState<number | null>(null);
  const [jewelsShown, setJewelsShown] = useState<readonly number[]>([]);
  const [shared, setShared] = useState<string | null>(null);
  /** The result card, shown for copying by hand when neither way of copying worked. */
  const [copyBox, setCopyBox] = useState<string | null>(null);
  /** The copy box's own Copy worked. */
  const [boxCopied, setBoxCopied] = useState(false);
  /** The dive log's button bar: focus goes back to Copy result when the copy box closes. */
  const finishRef = useRef<HTMLDivElement>(null);
  const copyArea = useRef<HTMLTextAreaElement>(null);
  const live = useRef(state);
  live.current = state;
  const homeRef = useRef(home);
  homeRef.current = home;
  const textRef = useRef(text);
  textRef.current = text;
  const staleRef = useRef(stale);
  staleRef.current = stale;
  const askedRef = useRef(askedFor);
  askedRef.current = askedFor;
  const logRef = useRef<LoggedEvent[]>(started.log);
  const resumeRef = useRef<number | null>(started.resumeMs);
  const finished = useRef(false);
  const alive = useRef(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const script = ctx.settings.script;
  const motion = useMemo(() => !ctx.settings.reducedMotion && !systemReducedMotion(), [ctx]);
  const paused = usePaused();
  const isDaily = ctx.mode === 'daily';
  const totalMs = roundMs(state.level, state.mode);
  const timed = totalMs > 0;
  const phase = state.phase;
  /** The word lists loaded but a dive could not be set up from them (a pack that passed the loader's checks but not the rules). */
  const [broken, setBroken] = useState(false);
  const shownLoad: Load = broken ? 'failed' : load;
  // a dive about to be resumed waits on an empty sea, but not for word lists that will never come
  const view = !booted && resuming && shownLoad !== 'failed' ? 'load' : home || phase === 'pick' ? 'home' : phase;
  /** No dive on screen yet: the title screen, or the empty sea of a dive about to be resumed. */
  const ashore = view === 'home' || view === 'load';
  // on the title screen nothing of a bank is touched: the first prompt's is built in the background
  const prompt = ashore ? null : eng().currentPrompt(state);
  const round = currentRound(state);
  const packs = useMemo<PackId[]>(() => (booted ? eng().packsFor(state.level) : []), [booted, state.level]);
  const [savedPack, setPack] = useState<PackId>(() => ctx.store.get<string>(PACK_KEY, 'all') as PackId);
  const pack: PackId = packs.includes(savedPack) ? savedPack : 'all';
  const [romanOn, setRomanOn] = useState<boolean>(() => ctx.store.get<boolean>(ROMAN_KEY, true) !== false);
  /** Bumped when the Roman dictionary has finished building, so open candidates are read again. */
  const [romanVersion, setRomanVersion] = useState(0);
  /** The English letters typed in the Roman field; the entry holds their chosen Devanagari. */
  const [roman, setRoman] = useState('');
  /** The Roman field, while it is on screen (a preview or a prompt being answered, with English keys). */
  const romanField = useRef<HTMLInputElement | null>(null);
  /** The last Devanagari the Roman field put in the entry: any other entry came from elsewhere (a hint, ✕, a verdict). */
  const romanPut = useRef('');
  /** The one-line swipe tip is still to be shown (once ever, on the first prompt answered with swipe typing on). */
  const [tipDue, setTipDue] = useState<boolean>(() => ctx.store.get<boolean>(TIP_KEY, false) !== true);
  const bootedRef = useRef(booted);
  bootedRef.current = booted;
  /** Dive was pressed before the word lists arrived: go in as soon as they do. */
  const wantsIn = useRef(false);
  const bestKey = `${BEST_KEY}:${state.level}`;
  const best = useMemo(() => {
    convertBests(ctx.store, manifest.levels);
    return ctx.store.get<number>(bestKey, 0);
  }, [ctx, bestKey]);
  const [jewelsFound, setJewelsFound] = useState<number>(() => ctx.store.get<string[]>(JEWELS_KEY, []).length);
  /** A player's very first prompt does not start by itself. */
  const firstEver = useMemo(() => !ctx.store.get<boolean>(SEEN_KEY, false), [ctx]);

  const persist = useCallback(
    (s: State, leftMs: number, rec: boolean): void => {
      // never before the stored dive has been read: an empty log would overwrite it
      if (isDaily && bootedRef.current) ctx.store.set(DAILY_KEY, eng().saveDaily(ctx.dateKey, ctx.seed, s.level, logRef.current, leftMs, rec, s.rounds.map((r) => r.promptId)));
    },
    [ctx, isDaily],
  );

  const say = useCallback((sa: string): string => renderSa(sa, ctx.settings.script), [ctx]);
  /** English text that may contain Devanagari runs, for the live region. */
  const sayMixed = useCallback((mixed: string): string => mapDevanagari(mixed, (run) => renderSa(run, ctx.settings.script)), [ctx]);
  const announced = useRef(0);
  /** Announces `message`; a repeated message is varied by a trailing space so that it is read again. */
  const announce = useCallback(
    (message: string): void => {
      announced.current += 1;
      ctx.announce(announced.current % 2 === 0 ? message : `${message} `);
    },
    [ctx],
  );
  /** The current prompt, for the live region. */
  const promptSpeech = useCallback(
    (s: State): string => {
      const p = eng().currentPrompt(s);
      return p ? `Prompt ${s.index + 1} of ${ROUNDS}: ${[sayMixed(p.title), ...p.head.map(say)].join(', ')}.${p.note ? ` ${sayMixed(p.note)}` : ''}` : '';
    },
    [say, sayMixed],
  );

  /** Applies a transition: log, sounds, announcements. `typed` is the text that was submitted with it. */
  const apply = useCallback(
    (nextState: State, typed = ''): void => {
      const before = live.current;
      if (nextState === before) return;
      const entry = eng().logEntry(before, nextState, typed);
      if (entry) logRef.current = [...logRef.current, entry];
      live.current = nextState;
      const ev: GameEvent = nextState.last;
      if (ev.kind === 'accepted') {
        ctx.sfx(ev.tier === 5 ? 'win' : ev.tier >= 3 ? 'levelup' : 'correct');
        ctx.haptic('success');
        const t = tierOf(ev.tier);
        const a = eng().answerOf(nextState.rounds[nextState.index] as State['rounds'][number]);
        const reached = zoneFor(depth(nextState));
        const crossedInto = zoneFor(depth(before)) !== reached ? ` You have reached ${say(reached.sa)}, ${reached.en}.` : '';
        const p = eng().currentPrompt(nextState);
        const meaning = a && p ? meaningOf(a, p) : '';
        const where = a?.tail ? eng().locusOf(a.ref) : null;
        announce(`${a ? `${say(a.sa)}${meaning ? `, ${sayMixed(meaning)}` : ''}${a.tail ? `, from the kośa${where ? `, ${where}` : ''}` : ''},` : ''} accepted${ev.corrected ? ', spelling corrected, one tier lower' : ''}: ${t.en}, plus ${t.points}. Depth ${formatDepth(depth(nextState))} yojanas.${crossedInto}`);
        setText('');
        setStale(false);
        setAskedFor(null);
        setArmed(false);
      } else if (ev.kind === 'suggest') {
        ctx.sfx('tap');
        ctx.haptic('light');
        const a = eng().suggestion(nextState);
        setAskedFor(typed);
        setStale(false);
        announce(`Did you mean ${a ? `${say(a.sa)}, ${sayMixed(a.gloss)}` : ''}? Press Enter to use it, one tier lower, or keep typing.`);
      } else if (ev.kind === 'refused') {
        ctx.sfx('wrong');
        ctx.haptic('error');
        setNudge((n) => n + 1);
        setStale(true);
        setAskedFor(null);
        announce(
          ev.reason === 'used'
            ? 'Already used in this dive. Try another word.'
            : ev.reason === 'elsewhere'
              ? 'That is a word we know, but not an answer to this prompt. Try another.'
              : ev.reason === 'ending'
                ? 'That word is in this list, but not with this ending.'
                : ev.reason === 'near'
                  ? 'Almost. Check the spelling.'
                  : ev.reason === 'malformed'
                    ? 'That is not a complete word yet.'
                    : 'Not in our lists; it may still be good Sanskrit. A miss costs nothing. Try another word.',
        );
      } else if (ev.kind === 'passed' || ev.kind === 'timeout') {
        ctx.sfx(ev.kind === 'timeout' ? 'lose' : 'tap');
        ctx.haptic(ev.kind === 'timeout' ? 'error' : 'light');
        announce(ev.kind === 'timeout' ? 'Time is up. Nothing scored for this prompt.' : 'Passed. Nothing scored for this prompt.');
        setText('');
        setStale(false);
        setAskedFor(null);
        setArmed(false);
      } else if (ev.kind === 'hint') {
        ctx.sfx('tap');
        const h = eng().hintView(nextState);
        if (h) announce(`Hint: ${h.gloss ? `${sayMixed(h.gloss)}. ` : ''}A word of ${h.size === 1 ? 'one akṣara' : `${h.size} akṣaras`}${h.head ? `, beginning ${say(h.head)}` : ''}.${h.more ? ' Tap the hint again for more.' : ''}`);
      } else if (ev.kind === 'next') {
        ctx.sfx('tap');
        announce(nextState.phase === 'log' ? `Dive complete. ${formatDepth(depth(nextState))} yojanas, ${say(zoneFor(depth(nextState)).sa)}.` : promptSpeech(nextState));
        setText('');
        setStale(false);
        setPassArmed(false);
        setNoteOpen(false);
        if (nextState.phase === 'preview') {
          startArmedRef.current = false;
          setStartArmed(false);
        }
      } else if (ev.kind === 'begin') {
        ctx.store.set(SEEN_KEY, true);
      }
      setState(nextState);
    },
    [ctx, say, sayMixed, announce, promptSpeech],
  );

  // ── home → dive ──────────────────────────────────────────────────────────────────────────
  const diveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      alive.current = false;
      clearTimeout(diveTimer.current);
    },
    [],
  );
  /** Leaves the title screen for the first prompt's preview. */
  const enter = useCallback((): void => {
    if (!bootedRef.current) {
      wantsIn.current = true;
      return;
    }
    let s = live.current;
    if (s.phase === 'pick') {
      s = eng().choosePack(s, savedPack);
      live.current = s;
      setState(s);
    }
    setHome(false);
    setDiving(false);
    announce(promptSpeech(s));
  }, [savedPack, announce, promptSpeech]);
  const enterRef = useRef(enter);
  enterRef.current = enter;
  // The word lists have arrived: set the dive up from them (a stored daily is replayed here), and go in if Dive was already pressed.
  useEffect(() => {
    if (booted || broken || load !== 'ready') return;
    let b: Boot;
    try {
      b = boot(ctx);
    } catch (err) {
      console.error('[shabda-sagara] the word lists did not load:', err instanceof Error ? err.message : err);
      setBroken(true);
      return;
    }
    logRef.current = b.log;
    resumeRef.current = b.resumeMs;
    live.current = b.state;
    bootedRef.current = true;
    setState(b.state);
    setRecorded(b.recorded);
    setHome(opensAtHome(b));
    setBooted(true);
    if (wantsIn.current) {
      wantsIn.current = false;
      setWaiting(false);
      descendRef.current();
    }
  }, [booted, broken, load, ctx]);
  // Banks, near-miss tables and the word list are built while the title screen is idle and the first prompt is read.
  const warmFor = booted && phase !== 'log' ? `${state.rounds.map((r) => r.promptId).join(' ')}|${pack}` : null;
  useEffect(() => {
    if (warmFor === null) return;
    return runBetweenFrames(warmDive(live.current, pack));
    // `warmFor` names the prompts and the pack; the state itself changes with every answer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warmFor]);
  /**
   * The सं | En switch. To English: the field mounts and takes the focus inside this tap (RomanInput focuses in a
   * layout effect, which React runs within the event), so a phone raises its keyboard at once. To the akṣara
   * keyboard: the field goes, and the phone's keyboard with it.
   */
  const onKeyboardMode = (english: boolean): void => {
    if (english === romanOn) {
      if (english) focusRoman();
      return;
    }
    ctx.store.set(ROMAN_KEY, english);
    setRomanOn(english);
    ctx.sfx('tap');
  };
  /** The descent from the title screen to the first preview (at once under reduced motion). */
  const descend = (): void => {
    if (!motion) {
      enter();
      return;
    }
    setDiving(true);
    diveTimer.current = setTimeout(enter, DIVE_MS);
  };
  const descendRef = useRef(descend);
  descendRef.current = descend;
  const onDive = (): void => {
    if (diving || waiting || !home || shownLoad === 'failed') return;
    if (!isDaily) ctx.store.set(PACK_KEY, pack);
    ctx.sfx('tap');
    ctx.haptic('light');
    if (!bootedRef.current) {
      // the word lists are still arriving: stay on the title and go down as soon as they are in
      wantsIn.current = true;
      setWaiting(true);
      return;
    }
    descend();
  };

  // ── clocks: in their own components (Clock, StartButton), so a tick re-renders a ring, not the screen ──────
  const autoStart = timed && !home && phase === 'preview' && !(firstEver && state.index === 0);
  /** Time left on the running clock (the Clock writes it); a full clock between prompts. */
  const leftRef = useRef<number>(totalMs);
  const answering = phase === 'answer';
  /** The clock this prompt's answering starts from: full, or what was left when a stored daily was closed. */
  const clockStart = useMemo(() => {
    if (!answering) return totalMs;
    const from = resumeRef.current ?? totalMs;
    resumeRef.current = null;
    leftRef.current = from;
    return from;
    // a new value per prompt answered
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answering, state.index, totalMs]);
  const onTimeUp = useCallback((): void => apply(eng().timeUp(live.current, textRef.current), textRef.current), [apply]);
  /** The test snapshot last published (the clock re-publishes it with the time left once a second). */
  const snapRef = useRef<Record<string, unknown> | null>(null);
  const onSecond = useCallback(
    (sec: number): void => {
      if (sec <= 5 && sec > 0) ctx.sfx('tick');
      // the shell's pill shows whole seconds: it is fed once a second, not ten times
      ctx.hud({ timeLeftMs: Math.max(0, sec * 1000 - 1), timeWarnMs: TIME_WARN_MS });
      if (IS_E2E && snapRef.current) ctx.expose({ ...snapRef.current, leftMs: Math.round(leftRef.current) });
    },
    [ctx],
  );

  // Reveal: ignore Continue for a moment.
  useEffect(() => {
    if (armed) return;
    const t = setTimeout(() => setArmed(true), ARM_MS);
    return () => clearTimeout(t);
  }, [armed]);

  useEffect(() => {
    if (startArmed) return;
    const t = setTimeout(() => setStartArmed(true), ARM_MS);
    return () => clearTimeout(t);
  }, [startArmed]);

  // Pass: the question lapses.
  useEffect(() => {
    if (!passArmed) return;
    const t = setTimeout(() => setPassArmed(false), PASS_ARM_MS);
    return () => clearTimeout(t);
  }, [passArmed]);

  // "Copied!" on the button goes back to "Copy result".
  useEffect(() => {
    if (shared === null) return;
    const t = setTimeout(() => setShared(null), 2200);
    return () => clearTimeout(t);
  }, [shared]);

  // Start and Next take the focus (Enter and a screen reader land there) after the new screen has painted: an
  // autoFocus would force its layout inside the commit that mounts it
  // (with English keys a preview's focus is the Roman field's instead, so a phone keyboard comes up; its Enter starts)
  useEffect(() => {
    if (phase !== 'preview' && phase !== 'reveal') return;
    if (romanOn && phase === 'preview') return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const raf = requestAnimationFrame(() => {
      t = setTimeout(() => rootRef.current?.querySelector<HTMLElement>('[data-testid="start"], [data-testid="continue"]')?.focus({ preventScroll: true }), 0);
    });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [phase, state.index, romanOn]);

  // A hint just shown is brought into view in the card (on a small screen the card may scroll inside itself).
  const hintStage = round?.hintStage ?? 0;
  useEffect(() => {
    if (hintStage === 0) return;
    const card = rootRef.current?.querySelector<HTMLElement>('[data-testid="prompt"]');
    // on short phones the hint is in the bar (style.css): the card keeps its title in view
    if (card && card.querySelector<HTMLElement>('[data-testid="hint-text"]')?.offsetParent) card.scrollTop = card.scrollHeight;
  }, [hintStage]);

  // The dive log starts at its top, with the depth in view.
  useEffect(() => {
    if (phase !== 'log') return;
    const el = rootRef.current;
    el?.scrollIntoView({ block: 'start' });
    el?.querySelector<HTMLElement>('[data-testid="summary"]')?.focus({ preventScroll: true });
  }, [phase]);

  // ── shell: top bar, persistence, test snapshot ───────────────────────────────────────────
  useEffect(() => {
    const done = state.rounds.filter((r) => r.outcome !== 'open').length;
    // on the title screen the bar shows the game's name, not an empty progress bar
    ctx.hud(ashore ? { progress: undefined, score: undefined } : { progress: done / ROUNDS, score: points(state) });
  }, [state, ashore, ctx]);
  useEffect(() => {
    // the pill stays in the bar for the whole dive (a full clock between prompts), so the bar does not jump; while a
    // prompt is answered the Clock feeds it once a second
    if (!(timed && !ashore && view !== 'log')) ctx.hud({ timeLeftMs: undefined });
    else if (!answering) ctx.hud({ timeLeftMs: totalMs, timeWarnMs: TIME_WARN_MS });
  }, [timed, ashore, view, answering, totalMs, ctx]);

  // Today's dive is saved on every event, and with the time left when the page is hidden or closed (not every second).
  useEffect(() => {
    if (booted) persist(state, phase === 'answer' ? leftRef.current : totalMs, recorded);
  }, [booted, state, phase, recorded, persist, totalMs]);
  const recordedRef = useRef(recorded);
  recordedRef.current = recorded;
  useEffect(() => {
    const save = (): void => {
      if (!bootedRef.current) return;
      const s = live.current;
      persist(s, s.phase === 'answer' ? leftRef.current : totalMs, recordedRef.current);
    };
    const onHide = (): void => {
      if (document.visibilityState === 'hidden') save();
    };
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [persist, totalMs]);

  // The bot's view of the prompt (a jewel, an easy answer, a wrong word, a slip that earns a suggestion) is costly
  // on the big form banks, so it is computed once per state and only for browser tests.
  const pr = useMemo(() => (IS_E2E && booted && !home ? eng().probe(state, typable) : null), [state, booted, home]);
  const promptIds = useMemo(() => state.rounds.map((r) => r.promptId), [state.rounds]);
  const pending = askedFor !== null && askedFor === text ? eng().suggestion(state) : null;
  // the swipe tip: up while the entry is empty on that prompt; gone for good once a word is entered, it is
  // dismissed, or the prompt ends
  const tip = tipDue && !romanOn && phase === 'answer' && text === '' && !stale;
  const tipShown = useRef(false);
  useEffect(() => {
    if (tip) {
      if (!tipShown.current) ctx.store.set(TIP_KEY, true);
      tipShown.current = true;
    } else if (tipShown.current && tipDue) setTipDue(false);
  }, [tip, tipDue, ctx]);
  const setTip = (on: boolean): void => setTipDue(on);
  useEffect(() => {
    // nothing is exposed until the dive is set up, so a test that waits for a phase waits for the word lists too
    if (!IS_E2E || !booted) return;
    snapRef.current = {
      phase: view,
      mode: state.mode,
      level: state.level,
      pack: view === 'home' ? pack : state.pack,
      packs,
      index: state.index,
      promptId: promptIds[state.index] ?? null,
      promptIds,
      family: prompt?.family ?? (eng().isKoshaId(promptIds[state.index] ?? '') ? (promptIds[state.index] ?? '').split(':')[0] : null),
      kosha: eng().isKoshaId(promptIds[state.index] ?? ''),
      promptGloss: prompt?.gloss ?? null,
      tip,
      roman: romanOn,
      romanText: roman,
      text,
      stale,
      timed,
      leftMs: Math.round(phase === 'answer' ? leftRef.current : totalMs),
      points: points(state),
      depth: depth(state),
      accepted: accepted(state),
      hintsLeft: state.hintsLeft,
      hintStage: round?.hintStage ?? 0,
      last: state.last.kind,
      reason: state.last.kind === 'refused' ? state.last.reason : null,
      corrected: state.last.kind === 'accepted' ? state.last.corrected : false,
      suggest: pending?.sa ?? null,
      tiers: state.rounds.map((r) => r.tier),
      wordTiers: state.rounds.map((r) => r.wordTier),
      jewel: pr?.jewel ?? null,
      foam: pr?.foam ?? null,
      tailWord: pr?.tailWord ?? null,
      elsewhere: pr?.elsewhere ?? null,
      typo: pr?.typo ?? null,
      recorded,
      jewelsFound,
    };
    ctx.expose(snapRef.current);
  }, [state, booted, view, pack, pr, pending, prompt, promptIds, romanOn, roman, round, text, stale, timed, totalMs, packs, recorded, jewelsFound, tip, ctx]);

  // ── input ────────────────────────────────────────────────────────────────────────────────
  /** Puts `nextText` in the entry. */
  const setEntry = useCallback(
    (nextText: string): void => {
      if (live.current.phase !== 'answer') return;
      if (nextText.length > textRef.current.length && typedLength(nextText) > MAX_TYPED_AKSHARAS) {
        ctx.haptic('light');
        return;
      }
      if (staleRef.current) setStale(false);
      if (askedRef.current !== null) setAskedFor(null);
      if (nextText === textRef.current) return;
      textRef.current = nextText;
      setText(nextText);
      ctx.sfx('tap');
    },
    [ctx],
  );
  /** The text new keys are added to: nothing, when the entry still shows a refused word. */
  const base = (): string => (staleRef.current ? '' : textRef.current);
  /** A key of the on-screen keyboard. On a refused word ⌫ edits that word and any other key starts a new one. */
  const onKeyboard = useCallback(
    (nextText: string): void => {
      const old = textRef.current;
      if (!staleRef.current || nextText.length < old.length) {
        setEntry(nextText);
        return;
      }
      if (nextText === old) return; // a sign that is not legal there
      let same = 0;
      while (same < old.length && old.charAt(same) === nextText.charAt(same)) same++;
      setEntry(typeDevanagari('', nextText.slice(same)));
    },
    [setEntry],
  );
  const onSubmit = useCallback((): void => {
    const s = live.current;
    if (s.phase !== 'answer' || textRef.current === '') return;
    if (askedRef.current !== null && askedRef.current === textRef.current && eng().suggestion(s)) {
      apply(eng().acceptSuggestion(s), textRef.current);
      return;
    }
    apply(eng().submit(s, textRef.current), textRef.current);
  }, [apply]);

  // ── Roman typing (the device's keyboard) ──
  /** The Roman field's choice goes into the entry as if typed. */
  const onRomanPreview = useCallback(
    (deva: string): void => {
      romanPut.current = deva;
      setEntry(deva);
    },
    [setEntry],
  );
  // an entry that did not come from the Roman field (a hint, ✕, an accepted word, a new prompt) rewrites the field:
  // empty for an empty entry, else how the entry is typed, so the next letter carries on from it
  useEffect(() => {
    // (a render behind what the field has already reported is not "from elsewhere": textRef holds the latest entry)
    if (!romanOn || text === romanPut.current || text !== textRef.current) return;
    romanPut.current = text;
    setRoman(text === '' ? '' : romanSpelling(text));
  }, [text, romanOn]);
  const typingView = view === 'preview' || view === 'answer';
  useEffect(() => {
    if (!romanOn || load !== 'ready' || !typingView) return;
    buildRomanIndex(() => setRomanVersion((v) => v + 1));
  }, [romanOn, load, typingView]);
  const onStart = useCallback((): void => apply(eng().begin(live.current)), [apply]);
  /**
   * Start by a tap or ⏎: ignored just after a Next, so a double tap there cannot skip the preview. With English keys
   * the tap also puts the focus in the Roman field, inside the tap, so a phone raises its keyboard (the first prompt
   * comes up after the descent, where a focus without a tap opens no keyboard on iOS).
   */
  const onStartTap = useCallback((): void => {
    const f = romanField.current;
    if (f !== null) {
      // a field that already has the focus without a keyboard (the first preview's, given after the descent) is let go
      // and focused again inside this tap: focusing the focused element does nothing (UX review v2.5 P1-1). With a
      // keyboard plainly up (the visible area much shorter than the page) it is left alone, so it does not flicker.
      const vv = window.visualViewport;
      const keyboardUp = vv !== null && vv !== undefined && vv.height < window.innerHeight * 0.8;
      if (document.activeElement === f && !keyboardUp) f.blur();
      if (document.activeElement !== f) {
        f.focus({ preventScroll: true });
        f.setSelectionRange(f.value.length, f.value.length);
      }
    }
    if (startArmedRef.current) onStart();
  }, [onStart]);
  const onNext = useCallback((): void => {
    if (!armed) return;
    apply(eng().next(live.current));
  }, [apply, armed]);
  /**
   * The Roman field stays mounted (and the phone's keyboard up) from prompt to prompt: Enter / Go sends the word,
   * goes on from the reveal, or starts the next prompt, as ⏎ does on a physical keyboard.
   */
  const onRomanEnter = useCallback(
    (deva: string): void => {
      const phase = live.current.phase;
      if (phase === 'reveal') onNext();
      else if (phase === 'preview') onStartTap();
      else if (phase === 'answer') {
        if (deva !== '' && deva !== textRef.current) onRomanPreview(deva);
        onSubmit();
      }
    },
    [onNext, onStartTap, onRomanPreview, onSubmit],
  );
  /** Letters typed into the Roman field: during a preview they start the clock and are kept (the field is not there in a reveal). */
  const onRomanType = useCallback(
    (value: string): void => {
      const phase = live.current.phase;
      if (phase === 'reveal' || phase === 'log') return;
      if (phase === 'preview') {
        if (value === '') return;
        onStart();
      }
      setRoman(value);
    },
    [onStart],
  );
  useFieldInView(romanField, romanOn, `${view}:${state.index}`);
  /** Puts the focus (and the caret, at the end) in the Roman field: a key typed with the focus elsewhere lands there. */
  const focusRoman = (): void => {
    const f = romanField.current;
    if (f === null) return;
    f.focus({ preventScroll: true });
    f.setSelectionRange(f.value.length, f.value.length);
  };
  const onPass = (): void => {
    if (!passArmed) {
      setPassArmed(true);
      ctx.sfx('tap');
      return;
    }
    setPassArmed(false);
    apply(eng().pass(live.current));
  };
  /**
   * 💡: the hint, and its letters typed into the entry when the entry is empty, holds a refused word or holds fewer of
   * those letters (the keyboard is new to many players). A word of the player's own in the entry is left alone.
   */
  const onHint = (): void => {
    const before = live.current;
    const after = eng().hint(before);
    if (after === before) return;
    apply(after);
    const head = eng().hintView(after)?.head ?? '';
    const typed = staleRef.current ? '' : textRef.current;
    if (head !== '' && head !== typed && head.startsWith(typed)) setEntry(head);
  };
  const hintable = useMemo(() => booted && eng().canHint(state), [booted, state]);
  /** The hint on the card, worked out when the state changes (not on every key). */
  const hv = useMemo(() => (booted && phase === 'answer' ? eng().hintView(state) : null), [booted, phase, state]);
  const onNote = useCallback((): void => setNoteOpen((o) => !o), []);
  const rows = useMemo(() => (phase === 'log' ? eng().logRows(state) : []), [phase, state]);
  const onClear = (): void => setEntry('');

  const finish = (): void => {
    if (finished.current || live.current.phase !== 'log') return;
    if (recorded) {
      // today's dive already went to the shell on an earlier visit: Back goes to the title screen (✕ there leaves)
      setHome(true);
      setDiving(false);
      return;
    }
    finished.current = true;
    const s = live.current;
    const reached = depth(s);
    if (reached > ctx.store.get<number>(bestKey, 0)) ctx.store.set(bestKey, reached);
    const have = new Set(ctx.store.get<string[]>(JEWELS_KEY, []));
    for (const r of s.rounds) if (r.wordTier === 5) have.add(r.promptId);
    ctx.store.set(JEWELS_KEY, [...have]);
    setJewelsFound(have.size);
    if (isDaily) {
      setRecorded(true);
      persist(s, totalMs, true);
    }
    ctx.finish(eng().toResult(s));
  };
  const onShare = (): void => {
    const s = live.current;
    if (s.phase !== 'log') return;
    // Krillion's "Copy result": the card goes to the clipboard (no share sheet, which a framed page may not open)
    const text = resultCard(ctx.manifest.title.sa, isDaily ? dailyNumber(ctx.manifest, ctx.dateKey) : null, points(s), tierLine(s), cardLink(ctx.manifest.id));
    void copyText(text).then((ok) => {
      if (!alive.current) return;
      if (ok) {
        setShared('Copied!');
        announce('Result copied.');
      } else {
        setBoxCopied(false);
        setCopyBox(text);
      }
    });
  };
  const closeCopy = (): void => {
    setCopyBox(null);
    requestAnimationFrame(() => finishRef.current?.querySelector<HTMLButtonElement>('button')?.focus());
  };
  /** The box's Copy: select the text and copy it inside this tap (iOS selects and copies only within a gesture). */
  const copyFromBox = (): void => {
    const el = copyArea.current;
    if (!el || copyBox === null) return;
    el.focus();
    el.select();
    el.setSelectionRange(0, copyBox.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    const done = (): void => {
      setBoxCopied(true);
      announce('Result copied.');
    };
    if (ok) done();
    else void navigator.clipboard?.writeText(copyBox).then(done, () => undefined);
  };

  useKeydown((e) => {
    const s = live.current;
    if (copyBox !== null) {
      if (e.key === 'Escape') closeCopy();
      return;
    }
    if (homeRef.current || e.ctrlKey || e.metaKey || e.altKey || ctx.isPaused()) return;
    // a held key must not run through the reveal, the next preview and the dive log
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return;
    const target = e.target as HTMLElement | null;
    const onButton = target?.tagName === 'BUTTON' && !target.closest('.sk-kbd');
    // typing in English letters: a letter or ⌫ typed with the focus elsewhere goes to the Roman field (the key's own
    // default action then types it there)
    if (romanOn && s.phase !== 'reveal' && (isRomanKey(e.key) || e.key === 'Backspace') && romanField.current !== null) {
      focusRoman();
      return;
    }
    if (s.phase === 'preview') {
      if (e.key === 'Enter' || e.key === ' ') {
        if (onButton) return;
        e.preventDefault();
        onStartTap();
      } else if (isRomanKey(e.key) || (e.key.length <= 2 && isDevanagari(e.key))) {
        // typing starts the clock and keeps the key
        e.preventDefault();
        onStart();
        setEntry(isRomanKey(e.key) ? typeRoman('', e.key) : typeDevanagari('', e.key));
      }
      return;
    }
    if (s.phase === 'reveal') {
      if (e.key === 'Enter' && !onButton) {
        e.preventDefault();
        onNext();
      }
      return;
    }
    if (s.phase !== 'answer') return;
    if (e.key === 'Enter') {
      // with a word in the entry, Enter always sends it, wherever the focus is; but on the keyboard switch it switches
      if (target?.closest('.g-shabda-sagara__kbd')) return;
      if (textRef.current === '' && onButton) return;
      e.preventDefault();
      onSubmit();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      setEntry(applyKey(textRef.current, BACKSPACE));
    } else if (e.key === 'Escape' && textRef.current !== '') {
      e.preventDefault();
      setEntry('');
    } else if (e.key.length <= 2 && isDevanagari(e.key)) {
      e.preventDefault();
      setEntry(typeDevanagari(base(), e.key));
    } else if (isRomanKey(e.key)) {
      e.preventDefault();
      setEntry(typeRoman(base(), e.key));
    }
  });

  useEffect(() => {
    const onPaste = (e: ClipboardEvent): void => {
      if (homeRef.current || live.current.phase !== 'answer' || ctx.isPaused()) return;
      // a paste into the Roman field is the field's own
      const t = e.target as HTMLElement | null;
      if (t?.tagName === 'INPUT' || t?.tagName === 'TEXTAREA') return;
      const pasted = e.clipboardData?.getData('text') ?? '';
      if (pasted.trim() === '') return;
      e.preventDefault();
      setEntry(typeAny('', pasted.trim().slice(0, 60)));
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [setEntry, ctx]);

  // ── views ────────────────────────────────────────────────────────────────────────────────
  const d = depth(state);
  const max = FLOOR_DEPTH;
  const deep = Math.min(1, d / max);
  const zoneNow = zoneFor(d);
  const zi = ZONES.indexOf(zoneNow);
  const floor = d >= max;
  const rootStyle = { '--g-deep': deep.toFixed(3) } as CSSProperties;
  const sa = (t: string): ReactElement => <SaText className="g-shabda-sagara__sa">{t}</SaText>;
  /** The diver has just sunk: a burst of streaks in the scene, once per accepted answer. */
  const rush = view === 'reveal' && round && round.points > 0 ? state.index : null;
  const rootClass = cx('sk-stage g-shabda-sagara', `g-shabda-sagara--${view}`, romanOn && 'is-roman', paused && 'is-paused', diving && 'is-diving', view === 'log' && floor && 'is-floor');
  const shownTotal = useCountUp(view === 'log' ? d : 0, motion && view === 'log', 250);

  let body: ReactNode;
  if (view === 'load') {
    body = null;
  } else if (view === 'home') {
    body = <Home ctx={ctx} roundMs={totalMs} packs={packs} pack={pack} onPack={setPack} onDive={onDive} diving={diving} waiting={waiting && shownLoad !== 'failed'} best={best} load={shownLoad} />;
  } else if (view === 'log') {
    const meta = recorded ? 'Done for today.' : best > 0 ? (d > best ? 'New best' : `Best ↓ ${formatDepth(best)}`) : '';
    body = (
      <>
        <div className="g-shabda-sagara__summary" data-testid="summary" tabIndex={-1}>
          <div className="g-shabda-sagara__arrive" aria-hidden="true">
            <i />
            <Diver />
          </div>
          <div className="g-shabda-sagara__summary-depth" data-testid="final-depth" data-depth={d} aria-label={`${formatDepth(d)} yojanas`}>
            ↓ {formatDepth(shownTotal)} <SaText className="g-shabda-sagara__summary-unit">{WORDS.unit.sa}</SaText>
          </div>
          <div className="g-shabda-sagara__summary-zone">
            <SaText className="g-shabda-sagara__zone">{zoneNow.sa}</SaText> <span className="g-shabda-sagara__muted">{zoneNow.en}</span>
          </div>
          <ol className="g-shabda-sagara__worlds" aria-label={`World ${zi + 1} of ${ZONES.length}`}>
            {ZONES.map((z, i) => (
              <li key={z.sa} className={cx(i < zi && 'is-passed', i === zi && 'is-here')} />
            ))}
          </ol>
          <div className="g-shabda-sagara__summary-line" aria-hidden="true">
            {tierLine(state)}
          </div>
          {meta ? (
            <p className="g-shabda-sagara__muted" data-testid="meta">
              {meta}
            </p>
          ) : null}
        </div>
        <ol className="g-shabda-sagara__rows" aria-label="Your seven answers">
          {rows.map((row, i) => (
            <LogRowView key={i} row={row} i={i} open={openRow === i} onToggle={() => setOpenRow(openRow === i ? null : i)} jewelShown={jewelsShown.includes(i)} onShowJewel={() => setJewelsShown((list) => [...list, i])} />
          ))}
        </ol>
        <div className="g-shabda-sagara__finish" ref={finishRef}>
          <Button variant="secondary" onClick={onShare} data-testid="share">
            {shared ?? 'Copy result'}
          </Button>
          <Button onClick={finish} aria-label={recorded ? WORDS.back.en : WORDS.finish.en} data-testid="finish">
            <SaText>{recorded ? WORDS.back.sa : WORDS.finish.sa}</SaText>
          </Button>
        </div>
        {copyBox !== null ? (
          <div
            className="g-shabda-sagara__copy"
            role="dialog"
            aria-modal="true"
            aria-labelledby="g-shabda-sagara-copy-h"
            data-testid="copy-box"
            onKeyDown={(e) => {
              if (e.key === 'Escape') closeCopy();
            }}
          >
            <div className="g-shabda-sagara__copy-box">
              <p id="g-shabda-sagara-copy-h" className="g-shabda-sagara__copy-h">
                Copy your result
              </p>
              <textarea
                className="g-shabda-sagara__copy-text"
                readOnly
                rows={copyBox.split('\n').length + 1}
                value={copyBox}
                data-testid="copy-text"
                ref={(el) => {
                  copyArea.current = el;
                  if (el && document.activeElement !== el) {
                    el.focus();
                    el.select();
                  }
                }}
              />
              <p className="g-shabda-sagara__copy-note">Or press and hold the text to copy it.</p>
              <div className="g-shabda-sagara__copy-btns">
                <Button variant="secondary" onClick={closeCopy} data-testid="copy-done">
                  Done
                </Button>
                <Button onClick={copyFromBox} data-testid="copy-again">
                  {boxCopied ? 'Copied!' : 'Copy'}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </>
    );
  } else if (!prompt || !round) {
    body = null;
  } else {
    const ev = state.last;
    const h = hv;
    let status: ReactNode = null;
    let tone: 'none' | 'bad' | 'ask' = 'none';
    if (phase === 'answer' && pending) {
      tone = 'ask';
      status = <>Did you mean {sa(pending.sa)}?</>;
    } else if (phase === 'answer' && ev.kind === 'refused' && stale) {
      tone = 'bad';
      status = <SaMixed text={refusalText(ev, prompt, script)} />;
    }
    const tier = round.tier === null ? null : tierOf(round.tier);
    const wordTier = round.wordTier === null ? null : tierOf(round.wordTier);
    const answer = eng().answerOf(round);
    const locus = answer?.tail ? eng().locusOf(answer.ref) : null;
    const rare = needsRareVowels(prompt);
    const before = d - depthOf(round.points);
    const crossed = round.points > 0 && zoneFor(before) !== zoneNow ? zoneNow : null;
    const gaugeLabel = `Depth: ${formatDepth(d)} of ${formatDepth(max)} yojanas, ${renderSa(zoneNow.sa, script)}`;

    body = (
      <>
        <Top state={state} animate={motion} delayMs={phase === 'reveal' ? SINK_DELAY_MS : 0} />

        <div className="g-shabda-sagara__mid">
          <div className="g-shabda-sagara__main">
            <Drift zone={zi} />
            <PromptCard prompt={prompt} index={state.index} phase={phase} noteOpen={noteOpen} onNote={onNote} h={pending ? null : h} script={script} />

            {phase === 'reveal' ? (
              <div className={cx('g-shabda-sagara__reveal', tier ? `is-t${tier.id}` : 'is-miss')} data-testid="reveal" data-tier={tier ? tier.id : 'miss'}>
                {tier && answer ? (
                  <>
                    <Medal tier={tier.id} className="g-shabda-sagara__reveal-medal" />
                    <div className="g-shabda-sagara__reveal-tier">
                      <SaText className="g-shabda-sagara__reveal-sa">{tier.sa}</SaText>
                      <span className="g-shabda-sagara__reveal-en">{tier.en}</span>
                    </div>
                    <div className={cx('g-shabda-sagara__reveal-word', isLong(answer.sa) && 'is-long')} data-testid="reveal-word">
                      <SaText className="g-shabda-sagara__sa">{answer.sa}</SaText>
                      {answer.emoji ? <span aria-hidden="true"> {answer.emoji}</span> : null}
                      <Gloss answer={answer} prompt={prompt} />
                    </div>
                    <div className="g-shabda-sagara__reveal-gain">
                      <b data-testid="reveal-points">+{tier.points}</b> · {formatDepth(depthOf(tier.points))} <SaText>{WORDS.unit.sa}</SaText>
                    </div>
                    {answer.tail ? (
                      // a kośa-only word: a small mark, and where a reader can look it up when the source says
                      <p className="g-shabda-sagara__reveal-line" data-testid="reveal-reason" aria-label={locus ? `From the kośa: ${locus}` : 'From the kośa'}>
                        <SaText className="g-shabda-sagara__kosha">{WORDS.kosha.sa}</SaText>
                        {locus ? (
                          <>
                            {' · '}
                            <SaMixed text={devaLocus(locus)} />
                          </>
                        ) : null}
                      </p>
                    ) : null}
                    {round.corrected && round.typed && wordTier ? (
                      <div className="g-shabda-sagara__fix" data-testid="reveal-fix">
                        ✎ Typed {sa(round.typed)} · counted as {sa(answer.sa)}
                        {wordTier.id === tier.id ? '' : ' · one tier lower'}
                      </div>
                    ) : null}
                    {crossed ? (
                      <div className="g-shabda-sagara__crossed" data-testid="crossed">
                        <span aria-hidden="true">↓</span> <SaText className="g-shabda-sagara__sa">{crossed.sa}</SaText> <span className="g-shabda-sagara__crossed-en">{crossed.en}</span>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Medal tier={null} className="g-shabda-sagara__reveal-medal" />
                    <div className="g-shabda-sagara__reveal-tier">
                      <span className="g-shabda-sagara__reveal-sa">{round.outcome === 'timeout' ? 'Time’s up' : 'Passed'}</span>
                    </div>
                    {round.typed ? <div className="g-shabda-sagara__fix">{sa(round.typed)} did not count.</div> : null}
                    <p className="g-shabda-sagara__reveal-line">Nothing sinks.</p>
                  </>
                )}
              </div>
            ) : null}
          </div>
          <Gauge d={d} label={gaugeLabel} />
        </div>

        {phase === 'reveal' ? (
          <Button full onClick={onNext} onPointerDown={romanOn ? keepFocus : undefined} aria-disabled={!armed} aria-label={state.index >= ROUNDS - 1 ? WORDS.log.en : WORDS.next.en} data-testid="continue">
            <SaText>{state.index >= ROUNDS - 1 ? WORDS.log.sa : WORDS.next.sa}</SaText>
          </Button>
        ) : phase === 'preview' ? (
          <StartButton key={state.index} auto={autoStart} armed={startArmed} onTap={onStartTap} onExpire={onStart} keepFocus={romanOn} />
        ) : (
          <>
            <div className="g-shabda-sagara__bar">
              <div className={cx('g-shabda-sagara__status', tone === 'bad' && 'is-bad', tone === 'ask' && 'is-ask')} data-testid="status">
                {status ? <span aria-hidden="true">{status}</span> : null}
                {h && !status ? <HintLine h={h} bar /> : null}
                {tip && !status && !h ? (
                  <span className="g-shabda-sagara__tip" data-testid="swipe-tip">
                    <span>Swipe across letters to type a word</span>
                    <button type="button" className="g-shabda-sagara__tip-x" onPointerDown={keepFocus} onClick={() => setTip(false)} aria-label="Dismiss the tip" data-testid="swipe-tip-close">
                      ✕
                    </button>
                  </span>
                ) : null}
                {pending ? (
                  <Button size="sm" onPointerDown={keepFocus} onClick={onSubmit} data-testid="suggest-yes" aria-label={`Yes, use ${renderSa(pending.sa, script)}, one tier lower`}>
                    Yes
                  </Button>
                ) : null}
              </div>
              <KeyboardSwitch english={romanOn} onChange={onKeyboardMode} />
              <button type="button" className="g-shabda-sagara__tool" onPointerDown={keepFocus} onClick={onHint} disabled={!hintable} data-testid="hint" data-state={hv ? (hv.more ? 'more' : 'done') : 'ready'} aria-label={hv ? (hv.more ? 'More of the hint, free' : `Hint shown; ${state.hintsLeft} left for other prompts`) : `Hint, ${state.hintsLeft} left`}>
                💡<span className="g-shabda-sagara__tool-n">{hv ? (hv.more ? '+' : '✓') : state.hintsLeft}</span>
              </button>
              <button type="button" className={cx('g-shabda-sagara__tool', passArmed && 'is-armed')} onPointerDown={keepFocus} onClick={onPass} data-testid="pass" aria-label={passArmed ? 'Tap again to pass this prompt' : 'Pass this prompt'}>
                {passArmed ? <span className="g-shabda-sagara__tool-ask">Pass?</span> : '⏭'}
              </button>
            </div>
            {romanOn ? null : <p className="g-shabda-sagara__roman">Roman keys work: gacchati, rAmaH.</p>}
            <div className="g-shabda-sagara__entry-row">
              {timed ? <Clock key={state.index} startMs={clockStart} totalMs={totalMs} leftRef={leftRef} onExpire={onTimeUp} onSecond={onSecond} /> : null}
              <div key={nudge} className={cx('g-shabda-sagara__entry', nudge > 0 && stale && 'is-bad', stale && 'is-stale', isLong(text) && 'is-long')} data-testid="entry" aria-live="polite" aria-label={`Your word: ${text ? renderSa(text, script) : 'empty'}`} onPointerDown={romanOn ? keepFocus : undefined} onClick={romanOn ? focusRoman : undefined}>
                {text ? <SaText>{text}</SaText> : <span className="g-shabda-sagara__placeholder">one word</span>}
                {text ? (
                  <button type="button" className="g-shabda-sagara__clear" onPointerDown={keepFocus} onClick={onClear} data-testid="clear" aria-label="Clear the word">
                    ✕
                  </button>
                ) : null}
              </div>
            </div>
            {romanOn ? null : (
              <GlideKeyboard value={text} onChange={onKeyboard} onWord={setEntry} swipeBase={stale || pending ? '' : text} onEnter={onSubmit} hiddenKeys={HIDDEN_KEYS} enterDisabled={text === ''} rareVowels={rare} words={GLIDE_WORDS} demo={tip ? (motion ? 'move' : 'still') : null} onDemoEnd={() => setTip(false)} />
            )}
          </>
        )}
        {/* the field is on screen for a preview and an answer only: in a reveal it goes, and the phone's keyboard with
            it, so the result is seen whole; Next brings it back with the focus, inside the tap (UX, owner 17 Dec) */}
        {romanOn && (phase === 'answer' || phase === 'preview') ? (
          <RomanInput className="g-shabda-sagara__roman-in" inputRef={romanField} value={roman} onValueChange={onRomanType} onPreview={onRomanPreview} onEnter={onRomanEnter} index={romanIndex} indexVersion={romanVersion} ruleCost={ROMAN_RULE_COST} adapt={forEntry} autoFocus placeholder="type in English: krishna" label="Type the word in English letters; Enter sends it" />
        ) : null}
      </>
    );
  }

  return (
    <div className={rootClass} style={rootStyle} data-phase={view} data-zone={zi} ref={rootRef}>
      <Scene rush={rush} />
      {body}
    </div>
  );
});

/**
 * The game. A session is one mode, level and seed: the shell remounts the game when the seed changes, and the
 * key below does the same when only the mode or the level does (the title screen's links, a daily's level).
 */
export default function Game({ ctx }: GameProps): ReactElement {
  const load = useEngine(ctx);
  return <Dive key={`${ctx.mode}|${ctx.level}|${ctx.seed}|${ctx.dateKey}`} ctx={ctx} load={load} />;
}
