/**
 * The aksara keyboard with glide (swipe) typing: drag a finger over the keys of a word and the
 * word is entered, as on a phone's own keyboard. A drop-in replacement for `<AksharaKeyboard>`:
 * every prop of the platform keyboard is passed through and taps behave exactly as before,
 * because a tap is never touched here: the key's own click types it.
 *
 * How a press is handled:
 *  - pointer down on a letter or mark key starts *watching* (nothing is prevented or captured);
 *  - once the pointer has left that key and travelled far enough (`classifyGesture`), it is a
 *    swipe: the pointer is captured, a trail is drawn, and on release the path is decoded
 *    against the injected dictionary. The click a mouse would fire at the end is swallowed;
 *  - a press that never becomes a swipe is a tap, and the browser does what it always did.
 * Enter and backspace never start a swipe; a second finger cancels one; `disabled` and
 * `glide={false}` remove the pointer handlers altogether.
 *
 * One browser quirk is repaired here. When a finger lifts while it is still moving, Chromium
 * treats the next 150 ms or so as a fling and delivers pointer events but no click for a tap
 * that lands in it (measured on a bare page with `touch-action: none`, no code of ours). So
 * for a short while after a swipe a touch tap on one of our buttons is watched: if the
 * browser's click does not follow, the button is clicked from here, and a late click of the
 * browser's is dropped, so the tap is one key press either way.
 *
 * A swipe adds to the entry; it never replaces it. Taps and swipes mix freely, so a word can be
 * built a piece at a time: swipe its first syllables, then the rest (or tap a key in between).
 * The swipe is decoded as a continuation of what is in the entry (`swipeBase`, by default the
 * entry itself): only keys that, typed after it, give a dictionary word or the beginning of one
 * are candidates, and a candidate that completes a word is preferred to one that only goes on
 * with it. On an empty entry a swipe still gives a whole word as before (or a beginning).
 *
 * A swipe that cannot continue the entry is never glued on and never silently dropped
 * (`readSwipe`): the whole word swiped again after a hint or tapped letters replaces its beginning;
 * a whole word swiped over a whole word replaces it (⌫ brings the old one back); otherwise new
 * words are offered in the strip (marked ↺). A swipe that matches nothing says so in the strip.
 * A short slide from the key pressed to a neighbour types the key under the finger at release, as
 * a phone keyboard does (`slideKey`), instead of the two letters.
 *
 * After a swipe a strip above the keys shows up to three candidates for that swipe, each as the
 * whole entry it would make (a beginning of a word ends in "…"; buttons that do not fit leave out
 * the beginning all candidates share). The best is already in the entry; tapping another swaps
 * only what the swipe added; backspace straight after a swipe takes back everything that swipe
 * did (as a phone keyboard takes back a swiped word), and after any other key it removes one sign.
 *
 * No spoilers: the strip shows words, never meanings, and the candidates come from the one
 * dictionary passed as `words`, which must be the whole lexicon. There is deliberately no prop
 * for the current prompt or its answers: a strip that preferred fitting words would give the
 * answers away. `glide.test.ts` pins the prop list.
 */
import { type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactElement, memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AksharaKeyboard, type AksharaKeyboardProps, BACKSPACE, ENTER, SaText, applyKey, cx, renderSa, useLatest, useSettings } from '@ui';
import { type GlideIndex, type GlidePoint, type GlideStrip, type GlideWord, type KeyLayout, type KeyRect, backspaceAfterSwipe, classifyGesture, createGlideIndex, pickFromStrip, readSwipe, stripLabels } from './glide';

/** The dictionary: a list, or a function that returns one (a generator works: it is read a slice at a time). */
export type GlideWordSource = Iterable<GlideWord> | (() => Iterable<GlideWord>);

export interface GlideKeyboardProps extends AksharaKeyboardProps {
  /**
   * Every word that can be swiped, with its familiarity (lower = better known). Pass a stable
   * reference (a module-level function or array): the index is built once per reference, in
   * the background, and shared by every keyboard that is given the same one. Without it the
   * component is the plain keyboard.
   */
  words?: GlideWordSource;
  /** The entry after a swipe, a pick from the strip or ⌫ straight after a swipe: what was there with the swipe's part. Defaults to `onChange`. */
  onWord?: (text: string) => void;
  /** Turn glide typing off (a setting). Default true. */
  glide?: boolean;
  /**
   * The text a swipe continues; defaults to `value`. The game passes '' while the entry shows a refused word,
   * so a swipe starts a new word there, as any key does.
   */
  swipeBase?: string;
  /**
   * The swipe helper over the keys: a see-through fingertip drawing a word ('move'), or the drawn path standing
   * still ('still', under reduced motion); null for none. The first touch on the keys ends it (`onDemoEnd`).
   */
  demo?: 'move' | 'still' | null;
  onDemoEnd?: () => void;
}

// ── The index: one per word source, built in slices between frames ──────────────────────────

/** Words indexed between two looks at the clock. */
const BUILD_STEP = 24;
/** Longest stretch of building in one go … */
const BUILD_SLICE_MS = 6;
/** … and the pause after it, so input and painting always get the larger share of a frame. */
const BUILD_GAP_MS = 10;

interface Entry {
  index: GlideIndex | null;
  open: () => Iterable<GlideWord>;
  done: boolean;
  timer: ReturnType<typeof setTimeout> | null;
  listeners: Set<() => void>;
}
const ENTRIES = new WeakMap<object, Entry>();
/** True while a finger is down on a keyboard: building waits, the gesture comes first. */
let touching = false;

function entryFor(source: GlideWordSource): Entry {
  let entry = ENTRIES.get(source);
  if (entry === undefined) {
    entry = { index: null, open: typeof source === 'function' ? source : () => source, done: false, timer: null, listeners: new Set() };
    ENTRIES.set(source, entry);
  }
  return entry;
}

function build(entry: Entry): void {
  if (entry.done || entry.timer !== null) return;
  entry.timer = setTimeout(() => {
    entry.timer = null;
    if (!touching) {
      const start = performance.now();
      entry.index ??= createGlideIndex(entry.open());
      let done = false;
      do done = entry.index.step(BUILD_STEP);
      while (!done && performance.now() - start < BUILD_SLICE_MS);
      if (done) {
        entry.done = true;
        for (const fn of entry.listeners) fn();
        return;
      }
    }
    build(entry);
  }, BUILD_GAP_MS);
}

/**
 * Starts building the swipe index for `source` in the background, before any keyboard is on screen (the same
 * index a keyboard given the same reference uses). Call it as soon as the word lists are in memory.
 */
export function prebuildGlide(source: GlideWordSource): void {
  build(entryFor(source));
}

const NO_CHANGE = (): void => undefined;
/**
 * The key grid. It renders again only when its look changes (vowel row, ⏎ on or off), not on every key: a tap is
 * read from the key's `data-testid` in the pad's capture handler, against the current text (see `pressKey`).
 */
const Keys = memo(function Keys(props: Omit<AksharaKeyboardProps, 'value' | 'onChange' | 'onEnter'>): ReactElement {
  return <AksharaKeyboard {...props} value="" onChange={NO_CHANGE} />;
});

// ── The component ───────────────────────────────────────────────────────────────────────────

/** A click that arrives this soon after a swipe ended, with no new press in between, is the swipe's own and is dropped. */
const CLICK_GUARD_MS = 400;
/** Samples kept in the drawn trail (the tail of the path). */
const TRAIL_POINTS = 56;
/** The trail stays this long after release (it fades by CSS). */
const TRAIL_LINGER_MS = 260;
/** A path longer than this is cut off (a finger resting on the glass for minutes). */
const MAX_POINTS = 1500;
/** Touch taps that begin this soon after a swipe ended are watched for a missing click (Chromium's window is about 150 ms). */
const RESCUE_WINDOW_MS = 600;
/** How long the browser gets to deliver the click of such a tap before it is made here. */
const RESCUE_WAIT_MS = 60;
/** A watched press is a tap only if it is released within this distance and time. */
const RESCUE_SLOP_PX = 10;
const RESCUE_PRESS_MS = 500;
/** After a click was made here, a click of the browser's on the same button is a duplicate for this long. */
const RESCUE_ECHO_MS = 500;

// Layout the gesture depends on is set here rather than in the stylesheet, so the component
// works wherever it is mounted; colours and sizes are in style.css (design tokens).
const PAD: CSSProperties = { position: 'relative' };
const PAD_LIVE: CSSProperties = { position: 'relative', touchAction: 'none' };
const TRAIL: CSSProperties = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' };
/** The note a swipe that matched nothing leaves in the strip (tokens only). */
const MISS: CSSProperties = { alignSelf: 'center', color: 'var(--ink-3)', fontSize: 'var(--fs-sm)', fontStyle: 'italic' };
/** How long that note stays. */
const MISS_MS = 1600;
/** Label levels the strip may step through when its buttons overflow (see `stripLabels`). */
const MAX_LABEL_LEVEL = 6;

interface Active {
  id: number;
  /** The keyboard's top-left corner at press time: the path is kept relative to it. */
  left: number;
  top: number;
  points: GlidePoint[];
  layout: KeyLayout | null;
  swiping: boolean;
  /** The element the pointer is captured by (implicitly for touch, explicitly for a mouse). */
  holder: Element | null;
}

interface Watched {
  id: number;
  el: HTMLButtonElement;
  x: number;
  y: number;
  t: number;
  timer: ReturnType<typeof setTimeout> | null;
}

function measure(pad: HTMLElement, left: number, top: number): KeyLayout {
  const out: Record<string, KeyRect> = {};
  pad.querySelectorAll<HTMLElement>('[data-testid^="key-"]').forEach((el) => {
    const id = (el.getAttribute('data-testid') ?? '').slice(4);
    const r = el.getBoundingClientRect();
    out[id === 'backspace' ? BACKSPACE : id === 'enter' ? ENTER : id] = { x: r.left - left + r.width / 2, y: r.top - top + r.height / 2, w: r.width, h: r.height };
  });
  return out;
}

const keyOf = (target: EventTarget | null): string | null => (target instanceof Element ? (target.closest('[data-testid^="key-"]')?.getAttribute('data-testid') ?? null) : null);
/** A press on a suggestion must not take the focus: Enter has to keep submitting the word. */
const keepFocus = (e: { preventDefault(): void }): void => e.preventDefault();

export function GlideKeyboard({ words, onWord, glide = true, swipeBase, demo = null, onDemoEnd, ...keyboard }: GlideKeyboardProps): ReactElement {
  const { value, onChange, disabled } = keyboard;
  const { value: _value, onChange: _onChange, onEnter, ...look } = keyboard;
  const { script } = useSettings();
  const valueRef = useLatest(value);
  const changeRef = useLatest(onChange);
  const enterRef = useLatest(onEnter);
  /** A tap on a key (or Enter / Space on a focused key): applied to the current text, then the key's own handler is skipped. */
  const pressKey = (e: ReactMouseEvent<HTMLDivElement>): void => {
    if (e.isPropagationStopped()) return;
    const id = keyOf(e.target);
    if (id === null) return;
    e.stopPropagation();
    const k = id === 'key-backspace' ? BACKSPACE : id === 'key-enter' ? ENTER : id.slice(4);
    if (k === ENTER) enterRef.current?.();
    else changeRef.current(applyKey(valueRef.current, k));
  };
  const on = glide && words !== undefined;
  const live = on && disabled !== true;
  const entry = on && words !== undefined ? entryFor(words) : null;
  const [ready, setReady] = useState(entry?.done ?? false);
  const [strip, setStrip] = useState<GlideStrip | null>(null);
  /** The entry a swipe that matched nothing left (the note shows while the entry is still that), or null. */
  const [missed, setMissed] = useState<string | null>(null);
  const missTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Strip labels: how far they are shortened, for which candidates (a strip that does not fit steps up). */
  const [fit, setFit] = useState({ key: '', level: 0 });
  const stripRef = useRef<HTMLDivElement>(null);
  const shown = on && strip !== null && strip.expect === value ? strip : null;
  const missShown = on && shown === null && missed !== null && missed === value;
  const fitKey = shown === null ? '' : `${script}|${shown.picked}|${shown.words.join('|')}`;
  const level = fit.key === fitKey ? fit.level : 0;
  const latest = useLatest({ value, base: swipeBase ?? value, onChange, onWord, entry });

  const padRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<SVGPolylineElement>(null);
  const gesture = useRef<Active | null>(null);
  const guardUntil = useRef(0);
  const frame = useRef(0);
  const linger = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeEnd = useRef(-Infinity);
  const watched = useRef<Watched | null>(null);
  const echo = useRef<{ el: HTMLButtonElement; until: number } | null>(null);

  useEffect(() => {
    if (entry === null) {
      setReady(false);
      return undefined;
    }
    setReady(entry.done);
    if (entry.done) return undefined;
    const fn = (): void => setReady(true);
    entry.listeners.add(fn);
    build(entry);
    return () => {
      entry.listeners.delete(fn);
    };
  }, [entry]);

  // a strip belongs to one entry text: typing, clearing or a new prompt retires it
  useEffect(() => {
    if (strip !== null && strip.expect !== value) setStrip(null);
  }, [strip, value]);
  // buttons that do not fit their text step to shorter labels before the strip is painted
  useLayoutEffect(() => {
    const el = stripRef.current;
    if (el === null || shown === null || level >= MAX_LABEL_LEVEL) return;
    const over = Array.from(el.querySelectorAll('button')).some((b) => b.scrollWidth > b.clientWidth + 1);
    if (over) setFit({ key: fitKey, level: level + 1 });
  });
  useEffect(
    () => () => {
      if (missTimer.current !== null) clearTimeout(missTimer.current);
    },
    [],
  );

  const clearTrail = (): void => {
    if (frame.current !== 0) cancelAnimationFrame(frame.current);
    frame.current = 0;
    if (linger.current !== null) clearTimeout(linger.current);
    linger.current = null;
    lineRef.current?.setAttribute('points', '');
    lineRef.current?.style.removeProperty('stroke');
    trailRef.current?.removeAttribute('data-fading');
  };
  const drawTrail = (): void => {
    frame.current = 0;
    const g = gesture.current;
    const line = lineRef.current;
    if (g === null || line === null) return;
    let points = '';
    for (let i = Math.max(0, g.points.length - TRAIL_POINTS); i < g.points.length; i++) {
      const p = g.points[i] as GlidePoint;
      points += `${p.x.toFixed(1)},${p.y.toFixed(1)} `;
    }
    line.setAttribute('points', points);
  };
  const abort = (): void => {
    const g = gesture.current;
    gesture.current = null;
    touching = false;
    if (g !== null && g.holder === padRef.current) {
      try {
        padRef.current?.releasePointerCapture(g.id);
      } catch {
        // the pointer is already gone
      }
    }
    clearTrail();
  };
  useEffect(
    () => () => {
      // unmount (the round ended under the finger): drop the gesture, let the build go on
      if (gesture.current !== null) touching = false;
      gesture.current = null;
      if (frame.current !== 0) cancelAnimationFrame(frame.current);
      if (linger.current !== null) clearTimeout(linger.current);
      if (watched.current !== null && watched.current.timer !== null) clearTimeout(watched.current.timer);
      watched.current = null;
    },
    [],
  );
  useEffect(() => {
    if (!live && gesture.current !== null) abort();
  });

  const commit = (text: string): void => {
    const now = latest.current;
    if (now === null) return;
    (now.onWord ?? now.onChange)(text);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    guardUntil.current = 0; // a new press is never swallowed
    if (missed !== null) setMissed(null);
    if (gesture.current !== null) abort(); // a second finger ends the swipe; neither becomes one
    else clearTrail();
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const pad = padRef.current;
    const key = keyOf(e.target);
    if (pad === null || key === 'key-backspace' || key === 'key-enter') return;
    const box = pad.getBoundingClientRect();
    gesture.current = { id: e.pointerId, left: box.left, top: box.top, points: [{ x: e.clientX - box.left, y: e.clientY - box.top, t: e.nativeEvent.timeStamp }], layout: null, swiping: false, holder: null };
    touching = true;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const g = gesture.current;
    if (g === null || e.pointerId !== g.id) return;
    const pad = padRef.current;
    if (pad === null) return;
    const x = e.clientX - g.left;
    const y = e.clientY - g.top;
    const last = g.points[g.points.length - 1] as GlidePoint;
    if (Math.abs(x - last.x) < 1 && Math.abs(y - last.y) < 1) return;
    if (g.points.length < MAX_POINTS) g.points.push({ x, y, t: e.nativeEvent.timeStamp });
    if (!g.swiping) {
      g.layout ??= measure(pad, g.left, g.top);
      if (classifyGesture(g.points, g.layout).kind !== 'swipe') return;
      g.swiping = true;
      // Touch pointers are captured by the key they went down on; a mouse is captured here, so
      // the swipe keeps arriving (and ends) even when it runs off the keyboard.
      const target = e.target instanceof Element ? e.target : null;
      if (target !== null && target.hasPointerCapture(g.id)) g.holder = target;
      else {
        try {
          pad.setPointerCapture(g.id);
          g.holder = pad;
        } catch {
          g.holder = null;
        }
      }
    }
    if (frame.current === 0) frame.current = requestAnimationFrame(drawTrail);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const g = gesture.current;
    if (g === null || e.pointerId !== g.id) return;
    gesture.current = null;
    touching = false;
    if (!g.swiping || g.layout === null) {
      clearTrail();
      return; // a tap: the key's own click types it
    }
    guardUntil.current = e.nativeEvent.timeStamp + CLICK_GUARD_MS;
    swipeEnd.current = e.nativeEvent.timeStamp;
    trailRef.current?.setAttribute('data-fading', 'true');
    if (linger.current !== null) clearTimeout(linger.current);
    linger.current = setTimeout(clearTrail, TRAIL_LINGER_MS);
    // a swipe is never a tap whose click went missing (the watcher may have armed one for an out-and-back path)
    unwatch();
    const now = latest.current;
    if (now === null) return;
    const index = now.entry?.index ?? null;
    if (index === null) return;
    index.setLayout(g.layout);
    // the swipe continues the entry, or re-traces it, or replaces a whole word, or offers new words; a short
    // slide to a neighbouring key types the key under the finger, as a tap would (readSwipe)
    const read = readSwipe(index, g.points, now.base, now.value, { limit: 3, layout: g.layout });
    if (read.kind === 'slide' && read.key !== undefined) {
      setStrip(null);
      now.onChange(applyKey(now.value, read.key));
      return;
    }
    setStrip(read.strip);
    if (read.entry !== null) commit(read.entry);
    if (read.miss) {
      lineRef.current?.style.setProperty('stroke', 'var(--bad)');
      setMissed(now.value);
      if (missTimer.current !== null) clearTimeout(missTimer.current);
      missTimer.current = setTimeout(() => setMissed(null), MISS_MS);
    }
  };

  const onPointerLost = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const g = gesture.current;
    if (g === null || e.pointerId !== g.id) return;
    // lostpointercapture bubbles: only the element this gesture relies on counts
    if (e.type === 'lostpointercapture' && g.holder !== null && e.target !== g.holder) return;
    abort();
  };

  const onClickCapture = (e: ReactMouseEvent<HTMLDivElement>): void => {
    // The click a mouse fires where a swipe ends. A click from the keyboard or a screen reader
    // (detail 0) is never a swipe's, and a new press has already reset the guard.
    if (e.detail !== 0 && e.nativeEvent.timeStamp <= guardUntil.current) {
      guardUntil.current = 0;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    // backspace straight after a swipe takes back everything that swipe added
    const back = keyOf(e.target) === 'key-backspace' ? backspaceAfterSwipe(shown, value) : null;
    if (back !== null) {
      e.stopPropagation();
      setStrip(null);
      commit(back);
    }
  };

  // ── a tap straight after a swipe (see the note on Chromium at the top) ──
  const unwatch = (): void => {
    if (watched.current !== null && watched.current.timer !== null) clearTimeout(watched.current.timer);
    watched.current = null;
  };
  /** The browser did not click a watched tap: click its button from here. */
  const makeClick = (w: Watched): void => {
    if (w.timer !== null) clearTimeout(w.timer);
    if (watched.current === w) watched.current = null;
    if (!w.el.isConnected || w.el.disabled) return;
    echo.current = { el: w.el, until: performance.now() + RESCUE_ECHO_MS };
    w.el.click();
  };
  const onTapDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    // a tap still waiting for its click when the next finger lands will not get one: make it now, in order
    const pending = watched.current;
    if (pending !== null && pending.timer !== null) makeClick(pending);
    unwatch();
    if (e.pointerType !== 'touch' || !e.isPrimary || e.nativeEvent.timeStamp - swipeEnd.current > RESCUE_WINDOW_MS) return;
    const el = e.target instanceof Element ? e.target.closest('button') : null;
    if (el === null || el.disabled) return;
    watched.current = { id: e.pointerId, el, x: e.clientX, y: e.clientY, t: e.nativeEvent.timeStamp, timer: null };
  };
  const onTapUp = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const w = watched.current;
    if (w === null || w.id !== e.pointerId || w.timer !== null) return;
    if (Math.hypot(e.clientX - w.x, e.clientY - w.y) > RESCUE_SLOP_PX || e.nativeEvent.timeStamp - w.t > RESCUE_PRESS_MS) {
      watched.current = null; // a swipe or a long press, not a tap
      return;
    }
    w.timer = setTimeout(() => makeClick(w), RESCUE_WAIT_MS);
  };
  const onTapCancel = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (watched.current !== null && watched.current.id === e.pointerId && watched.current.timer === null) watched.current = null;
  };
  const onTapClick = (e: ReactMouseEvent<HTMLDivElement>): void => {
    if (!e.nativeEvent.isTrusted) return; // the click made here
    unwatch(); // the browser delivered the click after all
    const made = echo.current;
    echo.current = null;
    if (made !== null && performance.now() <= made.until && e.target instanceof Node && made.el.contains(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const pick = (i: number): void => {
    const next = shown === null ? null : pickFromStrip(shown, i);
    if (next === null) return;
    setStrip(next.strip);
    commit(next.entry);
  };

  return (
    <div
      className={cx('g-shabda-sagara__glide', on && 'is-on')}
      data-testid="glide-keyboard"
      data-glide={!on ? 'off' : ready ? 'ready' : 'building'}
      onPointerDownCapture={live ? onTapDown : undefined}
      onPointerUpCapture={live ? onTapUp : undefined}
      onPointerCancelCapture={live ? onTapCancel : undefined}
      onClickCapture={on ? onTapClick : undefined}
    >
      {on ? (
        <div ref={stripRef} className={cx('g-shabda-sagara__glide-strip', (shown !== null || missShown) && 'is-shown', shown?.ambiguous === true && 'is-ambiguous')} role="group" aria-label="Swipe suggestions" data-testid="glide-strip">
          {shown === null
            ? null
            : stripLabels(shown.words, level).map((label, i) => {
                const w = shown.words[i] as string;
                const part = shown.complete[i] === false;
                const offer = shown.replace && shown.picked < 0;
                return (
                  <button
                    type="button"
                    key={w}
                    className={cx('g-shabda-sagara__glide-word', i === shown.picked && 'is-picked')}
                    aria-pressed={i === shown.picked}
                    aria-label={`${offer ? 'Replace with ' : ''}${renderSa(w, script)}${part ? ', the beginning of a word' : ''}`}
                    onPointerDown={keepFocus}
                    onClick={() => pick(i)}
                    disabled={disabled}
                    data-testid={`glide-word-${i}`}
                    data-part={part ? 'true' : undefined}
                    data-replace={offer ? 'true' : undefined}
                  >
                    {offer ? '↺ ' : null}
                    {label.cut ? '…' : null}
                    <SaText>{label.text}</SaText>
                    {part ? '…' : null}
                  </button>
                );
              })}
          {missShown ? (
            <span role="status" style={MISS} data-testid="glide-miss">
              no word on that path
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        ref={padRef}
        className="g-shabda-sagara__glide-pad"
        style={live ? PAD_LIVE : PAD}
        onPointerDown={live ? onPointerDown : undefined}
        onPointerMove={live ? onPointerMove : undefined}
        onPointerUp={live ? onPointerUp : undefined}
        onPointerCancel={live ? onPointerLost : undefined}
        onLostPointerCapture={live ? onPointerLost : undefined}
        onPointerDownCapture={demo !== null ? onDemoEnd : undefined}
        onClickCapture={(e) => {
          if (on) onClickCapture(e);
          pressKey(e);
        }}
      >
        <Keys {...look} />
        {on ? (
          <svg ref={trailRef} className="g-shabda-sagara__glide-trail" style={TRAIL} aria-hidden="true" focusable="false">
            <polyline ref={lineRef} fill="none" />
          </svg>
        ) : null}
        {demo !== null && on ? <SwipeDemo mode={demo} /> : null}
      </div>
    </div>
  );
}

// ── The swipe helper ──────────────────────────────────────────────────────────────────────

/** The word the helper draws: जलम् ("water"), down, across and down again over four keys of the akṣara keyboard. */
export const DEMO_KEYS = ['\u091C' /* ज */, '\u0932' /* ल */, '\u092E' /* म */, '\u094D' /* ् */] as const;
/** One pass of the helper: the fingertip draws for the first 60 %, rests, fades, then a pause. Three passes. */
const DEMO_MS = 2600;
const DEMO_PASSES = 3;
const DEMO_IN = 0.06;
const DEMO_DRAWN = 0.6;
const DEMO_REST = 0.78;
const DEMO_OUT = 0.88;
/** Dots of the drawn path, about this far apart (px). */
const DEMO_STEP = 14;
interface DemoPoint {
  x: number;
  y: number;
  /** How far along the path, 0–1. */
  at: number;
}

/**
 * A see-through fingertip that draws a word over the keys, leaving a dotted path, three times; transform and
 * opacity only (Web Animations). It never takes a touch: the keys under it work as ever. Under reduced motion the
 * path and the fingertip stand still. Key positions are read from the keys themselves, again when the pad resizes;
 * a keyboard without one of the keys shows no helper.
 */
function SwipeDemo({ mode }: { mode: 'move' | 'still' }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState<{ keys: DemoPoint[]; dots: DemoPoint[] } | null>(null);
  /** The key positions last drawn: a resize that moves nothing does not restart the animations (performance review v2.5). */
  const drawn = useRef('');
  useLayoutEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const measure = (): void => {
      const box = host.getBoundingClientRect();
      const rects = DEMO_KEYS.map((k) => host.querySelector(`[data-testid="key-${k}"]`)?.getBoundingClientRect() ?? null);
      if (rects.some((r) => r === null || r.width === 0)) {
        drawn.current = '';
        setPath(null);
        return;
      }
      const xy = rects.map((r) => ({ x: (r as DOMRect).left + (r as DOMRect).width / 2 - box.left, y: (r as DOMRect).top + (r as DOMRect).height / 2 - box.top }));
      const sig = xy.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ');
      if (sig === drawn.current) return;
      drawn.current = sig;
      const legs = xy.slice(1).map((b, i) => Math.hypot(b.x - (xy[i] as { x: number }).x, b.y - (xy[i] as { y: number }).y));
      const total = legs.reduce((a, b) => a + b, 0) || 1;
      const keys: DemoPoint[] = [];
      const dots: DemoPoint[] = [];
      let run = 0;
      xy.forEach((p, i) => {
        keys.push({ ...p, at: run / total });
        const leg = legs[i];
        const next = xy[i + 1];
        if (leg === undefined || next === undefined) return;
        const n = Math.max(1, Math.round(leg / DEMO_STEP));
        for (let k = i === 0 ? 0 : 1; k < n; k++) dots.push({ x: p.x + ((next.x - p.x) * k) / n, y: p.y + ((next.y - p.y) * k) / n, at: (run + (leg * k) / n) / total });
        run += leg;
      });
      const last = xy[xy.length - 1] as { x: number; y: number };
      dots.push({ ...last, at: 1 });
      setPath({ keys, dots });
    };
    measure();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    ro?.observe(host);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (mode !== 'move' || path === null || el === null || typeof el.animate !== 'function') return;
    const when = (at: number): number => DEMO_IN + (DEMO_DRAWN - DEMO_IN) * at;
    const first = path.keys[0] as DemoPoint;
    const last = path.keys[path.keys.length - 1] as DemoPoint;
    const tr = (p: { x: number; y: number }): string => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    const timing: KeyframeAnimationOptions = { duration: DEMO_MS, iterations: DEMO_PASSES, fill: 'both', easing: 'linear' };
    const anims: Animation[] = [];
    const tip = el.querySelector<HTMLElement>('[data-demo="tip"]');
    if (tip !== null) {
      anims.push(
        tip.animate(
          [
            { transform: tr(first), opacity: 0, offset: 0 },
            { transform: tr(first), opacity: 0.9, offset: DEMO_IN },
            ...path.keys.slice(1).map((p) => ({ transform: tr(p), opacity: 0.9, offset: when(p.at) })),
            { transform: tr(last), opacity: 0.9, offset: DEMO_REST },
            { transform: tr(last), opacity: 0, offset: DEMO_OUT },
            { transform: tr(last), opacity: 0, offset: 1 },
          ],
          timing,
        ),
      );
    }
    el.querySelectorAll<HTMLElement>('[data-demo="dot"]').forEach((dot, i) => {
      const at = when((path.dots[i] as DemoPoint).at);
      anims.push(
        dot.animate(
          [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: at },
            { opacity: 0.55, offset: Math.min(at + 0.02, DEMO_REST) },
            { opacity: 0.55, offset: DEMO_REST },
            { opacity: 0, offset: DEMO_OUT },
            { opacity: 0, offset: 1 },
          ],
          timing,
        ),
      );
    });
    return () => anims.forEach((a) => a.cancel());
  }, [mode, path]);
  const still = mode === 'still';
  const end = path?.keys[path.keys.length - 1];
  return (
    <div ref={ref} className="g-shabda-sagara__demo" aria-hidden="true" data-testid="swipe-demo" data-mode={mode} data-drawn={path === null ? 'false' : 'true'}>
      {path?.dots.map((d, i) => <i key={i} data-demo="dot" className="g-shabda-sagara__demo-dot" style={{ left: `${d.x}px`, top: `${d.y}px`, opacity: still ? 0.5 : 0 }} />)}
      {end ? <i data-demo="tip" className="g-shabda-sagara__demo-tip" style={{ transform: `translate(${end.x}px, ${end.y}px)`, opacity: still ? 0.35 : 0 }} /> : null}
    </div>
  );
}
