import { type CSSProperties, type ReactElement, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type GameProps, SKILLS } from '@sdk';
import { AVAGRAHA, AksharaKeyboard, BACKSPACE, Button, Pill, SaMixed, SaText, applyKey, cx, renderSa, useCountdown, useKeydown } from '@ui';
import { type Family, MISS_EMOJI, PACK_SKILL, type PackId, type Prompt, TIERS, TITLE_SA, type Tier, ZONES, lexicon, promptInfos, tierOf, topicOf, zoneFor } from './content';

/** Cards that ask for a dictionary word: there another ending may be another good word, not a mistake. */
const WORD_FAMILIES: ReadonlySet<Family> = new Set<Family>(['cat', 'adi', 'aksharas', 'sankhya']);
import { hasRareVowel, isDevanagari, isRomanKey, mapDevanagari, typeAny, typeDevanagari, typeRoman, typedLength } from './input';
import {
  type GameEvent,
  type LogRow,
  type LoggedEvent,
  MAX_POINTS,
  MAX_TYPED_AKSHARAS,
  PREVIEW_MS,
  ROUNDS,
  type State,
  TIME_WARN_MS,
  accepted,
  acceptSuggestion,
  answerOf,
  begin,
  choosePack,
  currentPrompt,
  currentRound,
  depth,
  depthOf,
  formatDepth,
  hint,
  hintView,
  init,
  logEntry,
  logRows,
  next,
  packsFor,
  pass,
  points,
  probe,
  restoreDaily,
  roundMs,
  saveDaily,
  submit,
  suggestion,
  tierLine,
  timeUp,
  toResult,
} from './logic';

/** Today's dive is kept per level, so looking at another level does not wipe it. */
const dailyKey = (level: number): string => `daily:${level}`;
const PACK_KEY = 'pack';
const BEST_KEY = 'best';
/** Ids of the prompts whose jewel the player has found, ever. */
const JEWELS_KEY = 'jewels';
/** Set once the player has started a first prompt: until then the first preview waits for a tap. */
const SEEN_KEY = 'seen';
const HIDDEN_KEYS = [AVAGRAHA] as const;
/** After a verdict the Continue button ignores input this long, so a second ⏎ cannot skip the reveal. */
const ARM_MS = 450;
/** A first tap on Pass asks; it stays armed this long. */
const PASS_ARM_MS = 2600;
/** True when the page was opened by a browser test (`e2e=1`): only then is the bot's snapshot computed. */
const IS_E2E = typeof window !== 'undefined' && /[?&]e2e=1(&|$)/.test(window.location.hash);

const PACK_LABEL: Record<PackId, { en: string; hint: string; icon: string }> = {
  all: { en: 'Mixed dive', hint: 'Words, forms and verbs together', icon: '🌊' },
  words: { en: 'Words', hint: 'Topics, first sounds, genders, numbers', icon: '🐚' },
  nouns: { en: 'Noun forms', hint: 'Cases and numbers of nouns and pronouns', icon: '🪸' },
  verbs: { en: 'Verbs', hint: 'Tenses, persons, participles, prefixes', icon: '🐟' },
};

interface Boot {
  state: State;
  log: LoggedEvent[];
  /** Time left on the clock of a prompt that was being answered when the page was closed. */
  resumeMs: number | null;
  recorded: boolean;
}

function boot(ctx: GameProps['ctx']): Boot {
  if (ctx.mode === 'daily') {
    const saved = restoreDaily(ctx.store.get<unknown>(dailyKey(ctx.level), null), ctx.dateKey, ctx.seed, ctx.level);
    if (saved) return { state: saved.state, log: saved.log, resumeMs: saved.state.phase === 'answer' ? saved.leftMs : null, recorded: saved.recorded };
  }
  return { state: init(ctx.seed, ctx.level, ctx.mode), log: [], resumeMs: null, recorded: false };
}

/** A pointer press on a tool button must not move the focus there: Enter has to keep submitting the word. */
const keepFocus = (e: { preventDefault(): void }): void => e.preventDefault();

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

/** A number that runs up to its target (at once under reduced motion). */
function useCountUp(target: number, animate: boolean): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (!animate || from.current === target) {
      from.current = target;
      setShown(target);
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number): void => {
      const k = Math.min(1, (now - t0) / 700);
      const value = Math.round(start + (target - start) * (1 - (1 - k) * (1 - k)));
      setShown(value);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      from.current = target;
    };
  }, [target, animate]);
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

/** The seven slots of the dive and the depth reached. */
function Strip({ state, animate }: { state: State; animate: boolean }): ReactElement {
  const d = depth(state);
  const shown = useCountUp(d, animate);
  const z = zoneFor(d);
  return (
    <div className="g-shabda-sagara__strip" data-testid="strip">
      <ol className="g-shabda-sagara__slots" aria-label="Prompts of this dive">
        {Array.from({ length: ROUNDS }, (_, i) => {
          const r = state.rounds[i];
          const done = r !== undefined && r.outcome !== 'open';
          const now = i === state.index && state.phase !== 'log';
          const tier = r && r.tier !== null ? tierOf(r.tier) : null;
          return (
            <li key={i} className={cx('g-shabda-sagara__slot', done && 'is-done', now && !done && 'is-now', tier && `is-t${tier.id}`)} data-testid={`slot-${i}`} aria-label={`Prompt ${i + 1}: ${tier ? `${tier.en}, ${tier.points} points` : done ? 'nothing' : now ? 'now' : 'to come'}`}>
              <span aria-hidden="true">{tier ? tier.emoji : done ? MISS_EMOJI : i + 1}</span>
            </li>
          );
        })}
      </ol>
      <div className="g-shabda-sagara__depth" data-testid="depth" data-depth={d}>
        <span className="g-shabda-sagara__depth-n">
          ↓ {formatDepth(shown)} <span className="g-shabda-sagara__depth-u">yojanas</span>
        </span>
        <SaText className="g-shabda-sagara__zone">{z.sa}</SaText>
      </div>
    </div>
  );
}

/** The sea and the seven lower worlds, with the one reached marked and the distance to the next. */
function Ladder({ d, caption }: { d: number; caption: boolean }): ReactElement {
  const z = zoneFor(d);
  const zi = ZONES.indexOf(z);
  const nextZone = ZONES[zi + 1];
  return (
    <div className="g-shabda-sagara__worlds">
      <ol className="g-shabda-sagara__ladder" aria-label="The sea and the seven lower worlds">
        {ZONES.map((zz, i) => (
          <li key={zz.sa} className={cx(i < zi && 'is-passed', i === zi && 'is-here')}>
            <SaText>{zz.sa}</SaText>
          </li>
        ))}
      </ol>
      {caption ? (
        <p className="g-shabda-sagara__muted" data-testid="to-next">
          {d >= depthOf(MAX_POINTS) ? (
            'Seven jewels. The lowest world, lit by the jewels of the nāgas.'
          ) : nextZone ? (
            <>
              {formatDepth(nextZone.from - d)} yojanas more to <SaText>{nextZone.sa}</SaText>.
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

function PromptCard({ prompt, index, children }: { prompt: Prompt; index: number; children?: ReactNode }): ReactElement {
  return (
    <section className="g-shabda-sagara__prompt" data-testid="prompt" data-prompt={prompt.id} aria-label={`Prompt ${index + 1} of ${ROUNDS}`}>
      <div className="g-shabda-sagara__prompt-top">
        <span className="g-shabda-sagara__count">
          {index + 1}/{ROUNDS}
        </span>
        <Chips head={prompt.head} />
        <span className="g-shabda-sagara__title">{prompt.title}</span>
      </div>
      <p className="g-shabda-sagara__ask">{prompt.ask}</p>
      {prompt.note ? (
        <p className="g-shabda-sagara__note">
          <SaMixed text={prompt.note} />
        </p>
      ) : null}
      {children}
    </section>
  );
}

/** How many answers sit in each tier of the prompt; the player's tier is marked. */
function Bank({ prompt, mine }: { prompt: Prompt; mine: Tier | null }): ReactElement {
  return (
    <div className="g-shabda-sagara__bank" data-testid="bank" role="group" aria-label={`Answers in this prompt: ${TIERS.map((t) => `${prompt.tierCounts[t.id] ?? 0} ${t.en}`).join(', ')}`}>
      {TIERS.map((t) => (
        <span key={t.id} className={cx('g-shabda-sagara__bank-cell', mine?.id === t.id && 'is-mine')} data-testid={`bank-${t.id}`}>
          <span aria-hidden="true">{t.emoji}</span>
          <b>{prompt.tierCounts[t.id] ?? 0}</b>
        </span>
      ))}
    </div>
  );
}

function LogRowView({ row, i, open, onToggle, jewelShown, onShowJewel }: { row: LogRow; i: number; open: boolean; onToggle: () => void; jewelShown: boolean; onShowJewel: () => void }): ReactElement {
  const { prompt, round, answer, tier, jewels } = row;
  const jewel = jewels[0];
  const found = round.wordTier === 5;
  const showJewels = found || jewelShown;
  return (
    <li className={cx('g-shabda-sagara__row', tier ? `is-t${tier.id}` : 'is-miss')} data-testid={`log-${i}`}>
      <div className="g-shabda-sagara__row-head">
        <span className="g-shabda-sagara__row-emoji" aria-hidden="true">
          {tier ? tier.emoji : MISS_EMOJI}
        </span>
        <span className="g-shabda-sagara__row-main">
          <span className="g-shabda-sagara__row-prompt">
            <Chips head={prompt.head} /> {prompt.title}
          </span>
          {answer && tier ? (
            <span className="g-shabda-sagara__row-answer">
              <SaText className="g-shabda-sagara__sa">{answer.sa}</SaText>
              <span className="g-shabda-sagara__gloss">
                {' '}
                — <SaMixed text={answer.senses[0]?.gloss ?? ''} />
                {round.corrected ? ' · spelling corrected' : ''}
              </span>
            </span>
          ) : (
            <span className="g-shabda-sagara__row-answer g-shabda-sagara__muted">
              {round.outcome === 'passed' ? 'Passed' : 'Time ran out'}
              {round.typed ? (
                <>
                  {' '}
                  (<SaText>{round.typed}</SaText> did not count)
                </>
              ) : null}
            </span>
          )}
        </span>
        <span className="g-shabda-sagara__row-pts">{tier ? `+${tier.points}` : '0'}</span>
      </div>
      {jewel ? (
        <div className="g-shabda-sagara__row-jewel" data-testid={`jewel-${i}`}>
          {found ? (
            <>
              <span aria-hidden="true">{tierOf(5).emoji}</span> You found {jewels.length > 1 ? `one of the ${jewels.length} jewels` : 'the jewel'}.
            </>
          ) : jewelShown ? (
            <>
              <span aria-hidden="true">{tierOf(5).emoji}</span> {jewels.length > 1 ? `A jewel (one of ${jewels.length})` : 'The jewel'}: <SaText className="g-shabda-sagara__sa">{jewel.sa}</SaText>
              <span className="g-shabda-sagara__gloss">
                {' '}
                — <SaMixed text={jewel.senses[0]?.gloss ?? ''} />
              </span>
            </>
          ) : (
            <button type="button" className="g-shabda-sagara__more" onClick={onShowJewel} data-testid={`show-jewel-${i}`}>
              <span aria-hidden="true">{tierOf(5).emoji}</span> Show the jewel — or keep it for next time
            </button>
          )}
        </div>
      ) : null}
      <button type="button" className="g-shabda-sagara__more" onClick={onToggle} aria-expanded={open} data-testid={`more-${i}`}>
        {open ? 'Hide the other answers' : `What else was down there? (${prompt.answers.length} answers)`}
      </button>
      {open ? (
        <ul className="g-shabda-sagara__samples" data-testid={`samples-${i}`}>
          {row.samples.map(({ tier: t, answers }) => (
            <li key={t.id}>
              <span aria-hidden="true">{t.emoji}</span>
              <span className="g-shabda-sagara__sample-n">{prompt.tierCounts[t.id] ?? 0}</span>
              <span className="g-shabda-sagara__sample-words">
                {t.id === 5 && !showJewels ? (
                  <span className="g-shabda-sagara__muted">kept hidden</span>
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
      ) : null}
    </li>
  );
}

export default function Game({ ctx }: GameProps): ReactElement {
  const started = useMemo(() => boot(ctx), [ctx]);
  const [state, setState] = useState<State>(started.state);
  const [text, setText] = useState('');
  const [recorded, setRecorded] = useState(started.recorded);
  const [armed, setArmed] = useState(true);
  const [nudge, setNudge] = useState(0);
  /** The entry holds a refused word: the next key typed starts a new word (⌫ edits the old one). */
  const [stale, setStale] = useState(false);
  /** The text a pending suggestion was made for; any edit withdraws the question. */
  const [askedFor, setAskedFor] = useState<string | null>(null);
  const [passArmed, setPassArmed] = useState(false);
  const [openRow, setOpenRow] = useState<number | null>(null);
  const [jewelsShown, setJewelsShown] = useState<readonly number[]>([]);
  const live = useRef(state);
  live.current = state;
  const textRef = useRef(text);
  textRef.current = text;
  const staleRef = useRef(stale);
  staleRef.current = stale;
  const askedRef = useRef(askedFor);
  askedRef.current = askedFor;
  const logRef = useRef<LoggedEvent[]>(started.log);
  const resumeRef = useRef<number | null>(started.resumeMs);
  const finished = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const script = ctx.settings.script;
  const motion = !ctx.settings.reducedMotion;
  const isDaily = ctx.mode === 'daily';
  const totalMs = roundMs(state.level, state.mode);
  const timed = totalMs > 0;
  const phase = state.phase;
  const prompt = currentPrompt(state);
  const round = currentRound(state);
  const packs = useMemo(() => packsFor(state.level), [state.level]);
  const [pack, setPack] = useState<PackId>(() => {
    const saved = ctx.store.get<string>(PACK_KEY, 'all') as PackId;
    return packsFor(started.state.level).includes(saved) ? saved : 'all';
  });
  const bestKey = `${BEST_KEY}:${state.level}`;
  const best = useMemo(() => ctx.store.get<number>(bestKey, 0), [ctx, bestKey]);
  const [jewelsFound, setJewelsFound] = useState<number>(() => ctx.store.get<string[]>(JEWELS_KEY, []).length);
  /** A player's very first prompt does not start by itself. */
  const firstEver = useMemo(() => !ctx.store.get<boolean>(SEEN_KEY, false), [ctx]);

  const persist = useCallback(
    (s: State, leftMs: number, rec: boolean): void => {
      if (isDaily) ctx.store.set(dailyKey(s.level), saveDaily(ctx.dateKey, ctx.seed, s.level, logRef.current, leftMs, rec));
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

  /** Applies a transition: log, sounds, announcements. `typed` is the text that was submitted with it. */
  const apply = useCallback(
    (nextState: State, typed = ''): void => {
      const before = live.current;
      if (nextState === before) return;
      const entry = logEntry(before, nextState, typed);
      if (entry) logRef.current = [...logRef.current, entry];
      live.current = nextState;
      const ev: GameEvent = nextState.last;
      if (ev.kind === 'accepted') {
        ctx.sfx(ev.tier === 5 ? 'win' : ev.tier >= 3 ? 'levelup' : 'correct');
        ctx.haptic('success');
        const t = tierOf(ev.tier);
        const a = answerOf(nextState.rounds[nextState.index] as State['rounds'][number]);
        announce(`${a ? say(a.sa) : ''} accepted${ev.corrected ? ', spelling corrected' : ''}: ${t.en}, plus ${t.points}. Depth ${formatDepth(depth(nextState))} yojanas.`);
        setText('');
        setStale(false);
        setAskedFor(null);
        setArmed(false);
      } else if (ev.kind === 'suggest') {
        ctx.sfx('tap');
        ctx.haptic('light');
        const a = suggestion(nextState);
        setAskedFor(typed);
        setStale(false);
        announce(`Did you mean ${a ? say(a.sa) : ''}? Press Enter to use it, one tier lower, or keep typing.`);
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
              ? 'That word is in our lists, but not in this prompt’s list. Try another.'
              : ev.reason === 'ending'
                ? 'That word is in this list, but not with this ending.'
                : ev.reason === 'near'
                  ? 'Almost. Check the spelling.'
                  : ev.reason === 'malformed'
                    ? 'That is not a complete word yet.'
                    : 'Not in our lists. Try another word.',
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
        const h = hintView(nextState);
        if (h) announce(`Hint: think of ${sayMixed(h.gloss)}${h.stage === 2 ? (h.first ? `. It begins with ${say(h.first)} and has ${h.size} akṣaras.` : '. It has one akṣara.') : '.'}`);
      } else if (ev.kind === 'next') {
        ctx.sfx('tap');
        const p = currentPrompt(nextState);
        announce(nextState.phase === 'log' ? `Dive complete. ${formatDepth(depth(nextState))} yojanas.` : p ? `Prompt ${nextState.index + 1} of ${ROUNDS}: ${p.head.map(say).join(', ')}. ${p.title}. ${p.ask}` : '');
        setText('');
        setStale(false);
        setPassArmed(false);
      } else if (ev.kind === 'begin') {
        ctx.store.set(SEEN_KEY, true);
      }
      setState(nextState);
    },
    [ctx, say, sayMixed, announce],
  );

  // ── clocks ───────────────────────────────────────────────────────────────────────────────
  const { leftMs, reset } = useCountdown(totalMs, () => apply(timeUp(live.current, textRef.current), textRef.current), timed && phase === 'answer');
  const autoStart = timed && phase === 'preview' && !(firstEver && state.index === 0);
  const preview = useCountdown(PREVIEW_MS, () => apply(begin(live.current)), autoStart);
  const resetPreview = preview.reset;
  // The countdown still holds the previous prompt's value until the effect below has reset it:
  // `clockFor` says which prompt the value on the clock belongs to.
  const [clockFor, setClockFor] = useState(-1);
  useEffect(() => {
    if (phase === 'preview') resetPreview();
    if (phase === 'answer') {
      reset(resumeRef.current ?? totalMs);
      resumeRef.current = null;
      setClockFor(state.index);
    }
  }, [phase, state.index, reset, resetPreview, totalMs]);
  /** Time left as shown: the running clock while answering, a full clock otherwise. */
  const shownMs = phase === 'answer' ? (clockFor === state.index ? leftMs : (resumeRef.current ?? totalMs)) : totalMs;

  const seconds = Math.ceil(shownMs / 1000);
  useEffect(() => {
    if (timed && phase === 'answer' && seconds <= 5 && seconds > 0) ctx.sfx('tick');
  }, [seconds, timed, phase, ctx]);

  // Reveal: ignore Continue for a moment.
  useEffect(() => {
    if (armed) return;
    const t = setTimeout(() => setArmed(true), ARM_MS);
    return () => clearTimeout(t);
  }, [armed]);

  // Pass: the question lapses.
  useEffect(() => {
    if (!passArmed) return;
    const t = setTimeout(() => setPassArmed(false), PASS_ARM_MS);
    return () => clearTimeout(t);
  }, [passArmed]);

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
    ctx.hud({ progress: phase === 'pick' ? 0 : done / ROUNDS, score: points(state) });
  }, [state, phase, ctx]);
  useEffect(() => {
    // the pill stays in the bar for the whole dive (showing a full clock between prompts), so the bar does not jump
    ctx.hud({ timeLeftMs: timed && phase !== 'pick' && phase !== 'log' ? shownMs : undefined, timeWarnMs: TIME_WARN_MS });
  }, [timed, phase, shownMs, ctx]);

  // The first refusal needs the list of every word the packs know (≈ 60 ms to build): build it while the
  // first prompt is being read instead.
  useEffect(() => {
    if (phase !== 'preview' || state.index !== 0) return;
    const t = setTimeout(() => lexicon(), 400);
    return () => clearTimeout(t);
  }, [phase, state.index]);

  const leftRef = useRef(shownMs);
  leftRef.current = shownMs;
  useEffect(() => {
    persist(state, phase === 'answer' ? leftRef.current : totalMs, recorded);
  }, [state, phase, seconds, recorded, persist, totalMs]);

  // The bot's view of the prompt (a jewel, an easy answer, a wrong word, a slip that earns a suggestion) is costly
  // on the big form banks, so it is computed once per state and only for browser tests.
  const pr = useMemo(() => (IS_E2E ? probe(state) : null), [state]);
  const pending = askedFor !== null && askedFor === text ? suggestion(state) : null;
  useEffect(() => {
    if (!IS_E2E) return;
    ctx.expose({
      phase,
      mode: state.mode,
      level: state.level,
      pack: state.pack,
      packs,
      index: state.index,
      promptId: prompt?.id ?? null,
      family: prompt?.family ?? null,
      text,
      stale,
      timed,
      leftMs: Math.round(shownMs),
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
      elsewhere: pr?.elsewhere ?? null,
      typo: pr?.typo ?? null,
      recorded,
      jewelsFound,
    });
  }, [state, pr, pending, phase, prompt, round, text, stale, timed, shownMs, packs, recorded, jewelsFound, ctx]);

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
    if (askedRef.current !== null && askedRef.current === textRef.current && suggestion(s)) {
      apply(acceptSuggestion(s), textRef.current);
      return;
    }
    apply(submit(s, textRef.current), textRef.current);
  }, [apply]);
  const onStart = useCallback((): void => apply(begin(live.current)), [apply]);
  const onNext = useCallback((): void => {
    if (!armed) return;
    apply(next(live.current));
  }, [apply, armed]);
  const onPass = (): void => {
    if (!passArmed) {
      setPassArmed(true);
      ctx.sfx('tap');
      return;
    }
    setPassArmed(false);
    apply(pass(live.current));
  };
  const onHint = (): void => apply(hint(live.current));
  const onClear = (): void => setEntry('');
  const onDive = (): void => {
    ctx.store.set(PACK_KEY, pack);
    ctx.sfx('tap');
    setState(choosePack(live.current, pack));
  };

  const finish = (): void => {
    if (finished.current || live.current.phase !== 'log') return;
    if (recorded) {
      // today's dive already went to the shell on an earlier visit: looking at it again scores nothing
      ctx.exit();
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
    ctx.finish(toResult(s));
  };

  useKeydown((e) => {
    const s = live.current;
    if (e.ctrlKey || e.metaKey || e.altKey || ctx.isPaused()) return;
    // a held key must not run through the reveal, the next preview and the dive log
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return;
    const target = e.target as HTMLElement | null;
    const onButton = target?.tagName === 'BUTTON' && !target.closest('.sk-kbd');
    if (s.phase === 'preview') {
      if (e.key === 'Enter' || e.key === ' ') {
        if (onButton) return;
        e.preventDefault();
        onStart();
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
      // with a word in the entry, Enter always sends it, wherever the focus is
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
      if (live.current.phase !== 'answer' || ctx.isPaused()) return;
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
  const deep = Math.min(1, d / depthOf(MAX_POINTS));
  const rootStyle = { '--g-deep': deep.toFixed(3) } as CSSProperties;
  const sa = (t: string): ReactElement => <SaText className="g-shabda-sagara__sa">{t}</SaText>;

  if (phase === 'pick') {
    return (
      <div className="sk-stage g-shabda-sagara g-shabda-sagara--pick" style={rootStyle} data-phase={phase} ref={rootRef}>
        <div className="g-shabda-sagara__hero">
          <div className="g-shabda-sagara__hero-icon" aria-hidden="true">
            🌊
          </div>
          <SaText className="g-shabda-sagara__hero-title">{TITLE_SA}</SaText>
          <p className="g-shabda-sagara__hero-line">Seven prompts. The rarer your word, the deeper you dive.</p>
          <p className="g-shabda-sagara__muted">
            {timed ? `${Math.round(totalMs / 1000)} seconds a prompt.` : 'No clock in practice — take your time.'}
            {best > 0 ? ` Your deepest: ${formatDepth(best)} yojanas.` : ''}
            {jewelsFound > 0 ? ` Jewels found: ${jewelsFound} of ${promptInfos().length}.` : ''}
          </p>
        </div>
        <div className="g-shabda-sagara__packs" role="radiogroup" aria-label="Choose what to dive for">
          {packs.map((p) => (
            <button key={p} type="button" role="radio" aria-checked={pack === p} className={cx('g-shabda-sagara__pack', pack === p && 'is-on')} onClick={() => setPack(p)} data-testid={`pack-${p}`}>
              <span className="g-shabda-sagara__pack-icon" aria-hidden="true">
                {PACK_LABEL[p].icon}
              </span>
              <span className="g-shabda-sagara__pack-text">
                <span className="g-shabda-sagara__pack-name">
                  {p !== 'all' ? <SaText>{SKILLS[PACK_SKILL[p]].sa}</SaText> : null} {PACK_LABEL[p].en}
                </span>
                <span className="g-shabda-sagara__muted">{PACK_LABEL[p].hint}</span>
              </span>
            </button>
          ))}
        </div>
        <Button full onClick={onDive} data-testid="dive" autoFocus>
          Dive
        </Button>
      </div>
    );
  }

  if (phase === 'log') {
    const rows = logRows(state);
    const z = zoneFor(d);
    const floor = d >= depthOf(MAX_POINTS);
    return (
      <div className={cx('sk-stage g-shabda-sagara g-shabda-sagara--log', floor && 'is-floor')} style={rootStyle} data-phase={phase} ref={rootRef}>
        <div className="g-shabda-sagara__summary" data-testid="summary" tabIndex={-1}>
          <div className="g-shabda-sagara__summary-line" aria-hidden="true">
            {tierLine(state)}
          </div>
          <div className="g-shabda-sagara__summary-depth" data-testid="final-depth">
            ↓ {formatDepth(d)} <span className="g-shabda-sagara__summary-unit">yojanas</span>
          </div>
          <div className="g-shabda-sagara__summary-zone">
            <SaText className="g-shabda-sagara__zone">{z.sa}</SaText> <span className="g-shabda-sagara__muted">— {z.en}</span>
          </div>
          <Ladder d={d} caption />
          <p className="g-shabda-sagara__muted">
            {best > 0 && !recorded ? (d > best ? `Your deepest dive yet (before: ${formatDepth(best)}). ` : `Your deepest: ${formatDepth(best)}. `) : ''}
            {recorded ? 'Today’s dive is done and recorded — a new one tomorrow.' : ''}
          </p>
        </div>
        <ol className="g-shabda-sagara__rows" aria-label="Your seven answers">
          {rows.map((row, i) => (
            <LogRowView key={i} row={row} i={i} open={openRow === i} onToggle={() => setOpenRow(openRow === i ? null : i)} jewelShown={jewelsShown.includes(i)} onShowJewel={() => setJewelsShown((list) => [...list, i])} />
          ))}
        </ol>
        <div className="g-shabda-sagara__finish">
          <Button full onClick={finish} data-testid="finish">
            {recorded ? 'Back to games' : 'Finish'}
          </Button>
        </div>
      </div>
    );
  }

  if (!prompt || !round) return <div className="sk-stage g-shabda-sagara" data-phase={phase} ref={rootRef} />;

  // status line
  const ev = state.last;
  const h = hintView(state);
  let message: ReactNode;
  let tone: 'info' | 'bad' | 'ask' = 'info';
  if (phase === 'preview') message = <>Read the prompt. {autoStart ? 'The clock starts in a moment.' : timed ? 'The clock starts when you do.' : 'Start when you are ready.'}</>;
  else if (pending) {
    tone = 'ask';
    message = (
      <>
        Did you mean {sa(pending.sa)}
        <span className="g-shabda-sagara__gloss">
          {' '}
          (<SaMixed text={(pending.senses[0]?.gloss ?? '').replace(/\s*\((m|f|n)\.\)$/, '')} />)
        </span>
        ? One tier lower — or keep typing.
      </>
    );
  } else if (ev.kind === 'refused' && stale) {
    tone = 'bad';
    if (ev.reason === 'used') message = <>{sa(ev.typed)} has already scored in this dive. Try another word.</>;
    else if (ev.reason === 'elsewhere') {
      const topic = prompt.family === 'cat' ? topicOf(ev.typed) : undefined;
      const meaning = ev.gloss ? (
        <>
          {' '}
          (<SaMixed text={ev.gloss} />)
        </>
      ) : null;
      if (prompt.family === 'cat')
        message = topic ? (
          <>
            {sa(ev.typed)}
            {meaning} is filed under “{topic}” here, so it does not score on this card. Try another.
          </>
        ) : (
          <>
            {sa(ev.typed)} is in our lists, but not on this card’s list. Try another.
          </>
        );
      // a form, shape or gender card: the word is fine; what the card can count is what its small print says
      else
        message = (
          <>
            {sa(ev.typed)} is Sanskrit we know, but this card cannot count it. {prompt.note ?? 'Only the words on this card’s list count.'}
          </>
        );
    } else if (ev.reason === 'ending')
      message = WORD_FAMILIES.has(prompt.family) ? (
        <>
          {sa(ev.typed)}: our list has this word with another ending (another gender or form). Yours may be right too — it is just not on the list.
        </>
      ) : (
        <>
          {sa(ev.typed)}: that word is in this list, but not with this ending — and here the ending is the answer.
        </>
      );
    else if (ev.reason === 'near') message = <>Almost — {sa(ev.typed)} is one slip from more than one answer. Check the spelling.</>;
    else if (ev.reason === 'malformed') message = <>That does not look like a complete word yet.</>;
    else
      message = (
        <>
          {sa(ev.typed)} is not in our lists (it may still be good Sanskrit). Try another — a miss costs nothing.
        </>
      );
  } else
    message = (
      <>
        <span className="g-shabda-sagara__stock">Type one word and press ⏎.{timed ? '' : ' No clock here.'}</span>
        <span className="g-shabda-sagara__stock-note">{prompt.note ?? 'Type one word and press ⏎.'}</span>
      </>
    );

  // Once the player is being told something (a hint, a question, a refusal) the prompt's small print gives way,
  // and the stock line gives way to a hint: on a 640 px phone the keyboard must never be pushed off the screen.
  const hinted = h !== null && phase === 'answer';
  const tight = phase === 'answer' && (hinted || tone !== 'info');
  const stock = phase === 'answer' && tone === 'info';

  const tier = round.tier === null ? null : tierOf(round.tier);
  const wordTier = round.wordTier === null ? null : tierOf(round.wordTier);
  const answer = answerOf(round);
  const pct = timed ? Math.max(0, Math.min(100, (shownMs / totalMs) * 100)) : 100;
  const rare = needsRareVowels(prompt);
  const deeper = wordTier ? prompt.tierCounts.slice(wordTier.id + 1).reduce((sum, n) => sum + n, 0) : 0;
  const before = d - depthOf(round.points);
  const crossed = round.points > 0 && zoneFor(before) !== zoneFor(d) ? zoneFor(d) : null;

  return (
    <div className={cx('sk-stage g-shabda-sagara', `g-shabda-sagara--${phase}`, tight && 'is-tight')} style={rootStyle} data-phase={phase} ref={rootRef}>
      <Strip state={state} animate={motion} />

      <PromptCard prompt={prompt} index={state.index}>
        {timed && phase !== 'reveal' ? (
          <div className={cx('g-shabda-sagara__clock', phase === 'answer' && shownMs < TIME_WARN_MS && 'is-low')} aria-hidden="true">
            <div className="g-shabda-sagara__clock-fill" style={{ width: `${phase === 'preview' ? 100 : pct}%` }} />
          </div>
        ) : null}
      </PromptCard>

      {phase === 'reveal' ? (
        <div className={cx('g-shabda-sagara__reveal', tier ? `is-t${tier.id}` : 'is-miss')} data-testid="reveal" data-tier={tier ? tier.id : 'miss'} role="status">
          {tier && answer ? (
            <>
              <div className="g-shabda-sagara__reveal-emoji" aria-hidden="true">
                {tier.emoji}
              </div>
              <div className="g-shabda-sagara__reveal-tier">
                <SaText className="g-shabda-sagara__reveal-sa">{tier.sa}</SaText>
                <span className="g-shabda-sagara__muted"> {tier.en}</span>
                <Pill tone="accent" data-testid="reveal-points">
                  +{tier.points}
                </Pill>
              </div>
              <div className="g-shabda-sagara__reveal-word" data-testid="reveal-word">
                <SaText className="g-shabda-sagara__sa">{answer.sa}</SaText>
                {answer.emoji ? <span aria-hidden="true"> {answer.emoji}</span> : null}
                <span className="g-shabda-sagara__gloss">
                  {' '}
                  — <SaMixed text={answer.senses[0]?.gloss ?? ''} />
                </span>
              </div>
              {round.corrected && round.typed && wordTier ? (
                <div className="g-shabda-sagara__fix" data-testid="reveal-fix">
                  ✎ You typed {sa(round.typed)}; counted as {sa(answer.sa)}. Its own tier is {sa(wordTier.sa)}
                  {wordTier.id === tier.id ? '.' : ' — one tier lower for the spelling.'}
                </div>
              ) : null}
              <p className="g-shabda-sagara__reveal-line">
                {tier.line} <b>↓ {formatDepth(depthOf(tier.points))} yojanas.</b>
                {deeper > 0 ? ` ${deeper} answer${deeper === 1 ? '' : 's'} lay deeper.` : ' Nothing lay deeper.'}
              </p>
              {crossed ? (
                <div className="g-shabda-sagara__crossed" data-testid="crossed">
                  You have reached {sa(crossed.sa)} <span className="g-shabda-sagara__gloss">— {crossed.en}</span>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <div className="g-shabda-sagara__reveal-emoji" aria-hidden="true">
                {MISS_EMOJI}
              </div>
              <div className="g-shabda-sagara__reveal-tier">{round.outcome === 'timeout' ? 'Time ran out' : 'Passed'}</div>
              {round.typed ? <div className="g-shabda-sagara__fix">{sa(round.typed)} was in the box when the time ran out, and it did not count.</div> : null}
              <p className="g-shabda-sagara__reveal-line">Nothing sinks this time. The answers are in the dive log at the end.</p>
            </>
          )}
          <Bank prompt={prompt} mine={tier} />
          <Ladder d={d} caption={false} />
          <Button full onClick={onNext} aria-disabled={!armed} data-testid="continue" autoFocus>
            {state.index >= ROUNDS - 1 ? 'See the dive log' : 'Next prompt'}
          </Button>
        </div>
      ) : (
        <>
          <div className={cx('g-shabda-sagara__status', tone === 'bad' && 'is-bad', tone === 'ask' && 'is-ask')} data-testid="status" role="status">
            {hinted && stock ? null : <div>{message}</div>}
            {pending ? (
              <Button size="sm" onPointerDown={keepFocus} onClick={onSubmit} data-testid="suggest-yes">
                Yes, use it ⏎
              </Button>
            ) : null}
            {h && phase === 'answer' && !pending ? (
              <div className="g-shabda-sagara__hint" data-testid="hint-text" data-stage={h.stage}>
                💡 Think of: {h.emoji ? `${h.emoji} ` : ''}
                <b>
                  <SaMixed text={h.gloss} />
                </b>
                {h.stage === 2 ? (
                  h.first ? (
                    <>
                      {' '}
                      — begins with {sa(h.first)}, {h.size} akṣaras
                    </>
                  ) : (
                    ' — one akṣara'
                  )
                ) : null}
              </div>
            ) : null}
          </div>

          {phase === 'preview' ? (
            <div className="g-shabda-sagara__ready">
              <ul className="g-shabda-sagara__legend" aria-label="The six tiers, from the word everyone knows to the jewel">
                {TIERS.map((t) => (
                  <li key={t.id}>
                    <span aria-hidden="true">{t.emoji}</span>
                    <SaText>{t.sa}</SaText>
                    <b>{t.points}</b>
                  </li>
                ))}
              </ul>
              <Button full onClick={onStart} data-testid="start" autoFocus>
                {autoStart ? `Start now (${Math.max(1, Math.ceil(preview.leftMs / 1000))})` : 'Start'}
              </Button>
            </div>
          ) : (
            <>
              <p className="g-shabda-sagara__roman">Keyboard: Roman letters turn into Devanagari — gacchati, rAmaH, shiva, pitaa.</p>
              <div className="g-shabda-sagara__entry-row">
                <button type="button" className="g-shabda-sagara__tool" onPointerDown={keepFocus} onClick={onHint} disabled={round.hintStage === 2 || (round.hintStage === 0 && state.hintsLeft <= 0)} data-testid="hint" aria-label={`Hint, ${state.hintsLeft} left`}>
                  💡<span className="g-shabda-sagara__tool-n">{round.hintStage === 1 ? '+' : state.hintsLeft}</span>
                </button>
                <div key={nudge} className={cx('g-shabda-sagara__entry', nudge > 0 && stale && 'is-bad', stale && 'is-stale')} data-testid="entry" aria-live="polite" aria-label={`Your word: ${text ? renderSa(text, script) : 'empty'}`}>
                  {text ? <SaText>{text}</SaText> : <span className="g-shabda-sagara__placeholder">one word…</span>}
                  {text ? (
                    <button type="button" className="g-shabda-sagara__clear" onPointerDown={keepFocus} onClick={onClear} data-testid="clear" aria-label="Clear the word">
                      ✕
                    </button>
                  ) : null}
                </div>
                <button type="button" className={cx('g-shabda-sagara__tool', passArmed && 'is-armed')} onPointerDown={keepFocus} onClick={onPass} data-testid="pass" aria-label={passArmed ? 'Tap again to pass this prompt' : 'Pass this prompt'}>
                  {passArmed ? <span className="g-shabda-sagara__tool-ask">Pass?</span> : '⏭'}
                </button>
              </div>
              <AksharaKeyboard value={text} onChange={onKeyboard} onEnter={onSubmit} hiddenKeys={HIDDEN_KEYS} enterDisabled={text === ''} rareVowels={rare} />
            </>
          )}
        </>
      )}
    </div>
  );
}
