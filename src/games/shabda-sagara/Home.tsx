/**
 * The title screen: the sea at its surface, the name of the game, one line of rules and one big button.
 * UI state only (which pack is picked); the rules live in logic.ts. Changing the mode or the level is a
 * navigation: the links below carry the new route and the shell starts a fresh session for it.
 */
import { type ReactElement, useEffect, useRef } from 'react';
import { type GameMode, type GameProps, type Level, dailyNumber } from '@sdk';
import { Button, SaText, cx } from '@ui';
import type { PackId } from './content';
import { Medal } from './emblems';
import { ROUNDS, TIERS, TITLE_SA, WORDS, formatDepth } from './light';
import { manifest as MANIFEST } from './manifest';

/** Query keys of the current address that a mode or level change must keep (test hooks, debug overrides). */
const KEEP = ['e2e', 'seed', 'script', 'labs'] as const;

const MODE_LABEL: Readonly<Record<GameMode, string>> = { daily: 'Daily', endless: 'Endless', practice: 'Practice', timed: 'Timed' };
const PACK_LABEL: Readonly<Record<PackId, { en: string; say: string }>> = {
  all: { en: 'Mixed', say: 'Mixed: the daily blend of open prompts' },
  syn: { en: 'Synonyms', say: 'Synonyms: many words for one thing, and the names of the gods' },
  kind: { en: 'Kinds', say: 'Kinds: a tree, a bird, a part of the body' },
  lore: { en: 'Epics', say: 'Epics and lore: characters, places, stars and texts' },
  shape: { en: 'Shapes', say: 'Word shapes: endings and beginnings' },
  verb: { en: 'Verbs', say: 'Verbs by meaning' },
  grammar: { en: 'Grammar', say: 'Grammar: cases, tenses, participles, compounds' },
};

/** Where the word lists stand: still arriving, in memory, or not to be had (offline before the first visit was cached). */
export type Load = 'loading' | 'ready' | 'failed';

/** The number of the daily dive for a date key (YYYY-MM-DD): #1 is the manifest's `firstDay`; the share card counts the same way. */
export function diveNumber(dateKey: string): number {
  return dailyNumber(MANIFEST, dateKey);
}

/**
 * The route of this game in another mode or level, keeping the test and debug keys of the current address.
 * It is used as the `href` of a plain link: the shell's router follows in-app links by setting `location.hash`
 * (and keeps the route in memory where the hash cannot change), and remounts the game for the new session.
 */
export function routeFor(gameId: string, mode: GameMode, level: Level): string {
  const query = new URLSearchParams();
  query.set('mode', mode);
  query.set('level', String(level));
  try {
    const now = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
    for (const k of KEEP) {
      const v = now.get(k);
      if (v !== null) query.set(k, v);
    }
  } catch {
    /* no readable address: the plain route still works */
  }
  return `#/play/${gameId}?${query.toString()}`;
}

export interface HomeProps {
  ctx: GameProps['ctx'];
  /** Clock per prompt in ms (0: none). */
  roundMs: number;
  packs: readonly PackId[];
  pack: PackId;
  onPack: (p: PackId) => void;
  onDive: () => void;
  /** The descent has begun: the controls are leaving. */
  diving: boolean;
  /** Dive was pressed before the word lists were in: the button waits (and the dive starts when they are). */
  waiting: boolean;
  /** Deepest dive so far at this level, in yojanas. */
  best: number;
  load: Load;
  /** Swipe typing is on. */
  glide: boolean;
  onGlide: (on: boolean) => void;
  /** Typing with the device's own keyboard in English letters. */
  roman: boolean;
  onRoman: (on: boolean) => void;
}

export function Home({ ctx, roundMs, packs, pack, onPack, onDive, diving, waiting, best, load, glide, onGlide, roman, onRoman }: HomeProps): ReactElement {
  const { manifest, mode, level } = ctx;
  // the picked pack is in view when the row is wider than the screen
  const packsRef = useRef<HTMLDivElement>(null);
  const shown = packs.length;
  useEffect(() => {
    const row = packsRef.current;
    const on = row?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (row && on) row.scrollLeft = Math.max(0, on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2);
  }, [shown]);
  const levels = manifest.levels;
  const at = levels.indexOf(level);
  const lower = at > 0 ? levels[at - 1] : undefined;
  const higher = at >= 0 ? levels[at + 1] : undefined;
  const rule = `${ROUNDS} prompts · ${roundMs > 0 ? `${Math.round(roundMs / 1000)} s each` : 'no clock'} · rarer words sink deeper`;
  const step = (to: Level | undefined, glyph: string, label: string, id: string): ReactElement =>
    to === undefined ? (
      <span className="g-shabda-sagara__step is-off" aria-hidden="true">
        {glyph}
      </span>
    ) : (
      <a className="g-shabda-sagara__step" href={routeFor(manifest.id, mode, to)} aria-label={label} data-testid={id}>
        {glyph}
      </a>
    );
  return (
    <div className={cx('g-shabda-sagara__home', diving && 'is-leaving')} data-testid="home">
      <header className="g-shabda-sagara__home-top">
        <h1 className="g-shabda-sagara__home-title">
          <SaText shloka>{TITLE_SA}</SaText>
        </h1>
        <p className="g-shabda-sagara__home-sub">{manifest.title.en}</p>
        <p className="g-shabda-sagara__home-rule" data-testid="rule">
          {rule}
        </p>
      </header>
      <div className="g-shabda-sagara__home-sea">
        <Button className={cx('g-shabda-sagara__dive', waiting && 'is-waiting')} onClick={onDive} disabled={diving || load === 'failed'} aria-busy={waiting} aria-label={WORDS.dive.en} data-testid="begin" autoFocus>
          {waiting ? (
            <span className="g-shabda-sagara__wait" role="status" aria-label="Filling the sea: the word lists are still arriving">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <SaText>{WORDS.dive.sa}</SaText>
          )}
        </Button>
        {load === 'failed' ? (
          <p className="g-shabda-sagara__home-no" data-testid="load-failed" role="alert">
            The word lists did not load.{' '}
            <button type="button" className="g-shabda-sagara__reload" onClick={() => window.location.reload()} data-testid="reload">
              Reload
            </button>
          </p>
        ) : (
          <p className="g-shabda-sagara__home-no" data-testid="dive-no">
            {/* the mode is named once, in the switch below; the daily has its number */}
            {[mode === 'daily' ? `Dive #${diveNumber(ctx.dateKey)}` : '', best > 0 ? `Best ↓ ${formatDepth(best)}` : ''].filter(Boolean).join(' · ') || '\u00a0'}
          </p>
        )}
        <ol className="g-shabda-sagara__legend" aria-label={`Points: ${TIERS.map((t) => `${t.en} ${t.points}`).join(', ')}`}>
          {TIERS.map((t) => (
            <li key={t.id}>
              <Medal tier={t.id} />
              <b aria-hidden="true">{t.points}</b>
            </li>
          ))}
        </ol>
        <nav className="g-shabda-sagara__modes" aria-label="Mode">
          {manifest.modes.map((m) =>
            m === mode ? (
              <span key={m} className="g-shabda-sagara__mode is-on" aria-current="page" data-testid={`mode-${m}`}>
                {MODE_LABEL[m]}
              </span>
            ) : (
              <a key={m} className="g-shabda-sagara__mode" href={routeFor(manifest.id, m, level)} data-testid={`mode-${m}`}>
                {MODE_LABEL[m]}
              </a>
            ),
          )}
        </nav>
        <div className="g-shabda-sagara__options">
          <div className="g-shabda-sagara__level" role="group" aria-label={`Level ${level}`}>
            {step(lower, '‹', `Level ${lower ?? ''}`, 'level-down')}
            <span className="g-shabda-sagara__level-n" data-testid="level">
              Level {level}
            </span>
            {step(higher, '›', `Level ${higher ?? ''}`, 'level-up')}
          </div>
          <button type="button" className={cx('g-shabda-sagara__toggle', roman && 'is-on')} role="switch" aria-checked={roman} onClick={() => onRoman(!roman)} aria-label="English keys: type in English letters" data-testid="roman-toggle">
            <i aria-hidden="true" />
            English keys
          </button>
          {/* kept in place while English keys are on (dimmed), so the switch above never moves under the finger */}
          <button type="button" className={cx('g-shabda-sagara__toggle', glide && !roman && 'is-on', roman && 'is-idle')} role="switch" aria-checked={glide && !roman} aria-disabled={roman} onClick={() => !roman && onGlide(!glide)} aria-label={roman ? 'Swipe typing, off while English keys are on' : 'Swipe typing'} data-testid="glide-toggle">
            <i aria-hidden="true" />
            Swipe
          </button>
        </div>
        {mode !== 'daily' && packs.length > 1 ? (
          <div className="g-shabda-sagara__packs" role="radiogroup" aria-label="Pack" ref={packsRef}>
            {packs.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={pack === p} aria-label={PACK_LABEL[p].say} className={cx('g-shabda-sagara__pack', pack === p && 'is-on')} onClick={() => onPack(p)} data-testid={`pack-${p}`}>
                {PACK_LABEL[p].en}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
