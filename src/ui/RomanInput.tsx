/**
 * Sanskrit through the device's own keyboard: the player types English letters into an ordinary
 * text field (krishna, sita, gyaan) and picks the Devanagari from a row of candidates, the way
 * Google Input Tools works. The reading is `@sanskrit`'s Roman engine (`romanCandidates`), with
 * the game's own dictionary when it passes one.
 *
 * Controlled: the game owns the typed Roman text (`value`) so it can clear it after an accepted
 * word or put a hint's spelling in it. What the player types or picks is reported as Devanagari
 * (`onPreview`, '' for nothing); a `value` the game sets is not. Enter (or the keyboard's Go key)
 * reports the chosen candidate through `onEnter`. Chip taps keep the focus in the field, so the
 * keyboard stays up; the chips are out of the Tab order (Alt+←/→ in the field changes the choice), so Enter
 * never lands on a chip.
 *
 * The field turns off autocorrect, autocapitalisation and spell-check: a phone keyboard must not
 * turn "rama" into "Ramada". Its own swipe typing would give English words, so the component says
 * nothing about it; tapping is the way in.
 */
import { type KeyboardEvent, type ReactElement, type Ref, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { type RomanCandidate, type RomanIndex, romanCandidates } from '@sanskrit';
import { cleanRoman } from './keyboardLogic';
import { cx } from './primitives';
import { SaText } from './SaText';

export interface RomanInputProps {
  /** The typed Roman text. */
  value: string;
  onValueChange: (roman: string) => void;
  /** The chosen candidate as Devanagari, '' when there is none; called on every change. */
  onPreview: (deva: string) => void;
  /** Enter / Go, with the chosen candidate ('' when there is none, or when the game set the text: send the entry as it is). */
  onEnter: (deva: string) => void;
  /** The game's dictionary; without one only the rules are used. */
  index?: RomanIndex | null;
  /** Bump when the index has grown, so open candidates are read again. */
  indexVersion?: number;
  /**
   * Cost of a reading from the rules alone (`@sanskrit`'s ROMAN_TIER_COST.rule by default). A game whose answers
   * are only dictionary words raises it (about 3), so a loosely typed word still beats a made-up spelling.
   */
  ruleCost?: number;
  /** Most chips shown (default 5). */
  limit?: number;
  /** Maps each candidate before it is shown (a game may drop signs its entry cannot hold); '' drops it. */
  adapt?: (deva: string) => string;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
  inputRef?: Ref<HTMLInputElement>;
  'data-testid'?: string;
}

const keepFocus = (e: { preventDefault(): void }): void => e.preventDefault();

export function RomanInput({ value, onValueChange, onPreview, onEnter, index = null, indexVersion = 0, ruleCost, limit = 5, adapt, placeholder = 'type in English letters', label = 'Type the word in English letters', disabled, autoFocus, className, inputRef, 'data-testid': testId = 'roman' }: RomanInputProps): ReactElement {
  const [picked, setPicked] = useState(0);
  /** The text the player last typed: while `value` is something else, the game set it and nothing is chosen. */
  const typed = useRef<string | null>(null);
  const candidates = useMemo((): RomanCandidate[] => {
    const raw = romanCandidates(value, { index: index ?? undefined, limit: limit + 3, ruleCost });
    const seen = new Set<string>();
    const out: RomanCandidate[] = [];
    for (const c of raw) {
      const text = adapt ? adapt(c.text) : c.text;
      if (text === '' || seen.has(text)) continue;
      seen.add(text);
      out.push({ ...c, text });
      if (out.length >= limit) break;
    }
    return out;
    // indexVersion: the same index object holds more words now
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, index, indexVersion, limit, adapt, ruleCost]);
  const chosen = candidates[Math.min(picked, candidates.length - 1)]?.text ?? '';

  // report the choice when the player changed it: typing, a chip, or the dictionary growing under what they typed.
  // A `value` set by the game (a hint's spelling, an emptied field) is not reported: the entry already holds it.
  const reported = useRef<string | null>(null);
  useEffect(() => {
    if (typed.current !== value) {
      reported.current = null; // the next thing typed is reported even if it reads the same as before
      return;
    }
    if (reported.current === chosen) return;
    reported.current = chosen;
    onPreview(chosen);
  }, [value, chosen, onPreview]);
  const pick = (i: number, text: string): void => {
    setPicked(i);
    typed.current = value;
    reported.current = text;
    onPreview(text);
  };

  const live = typed.current === value;
  const own = useRef<HTMLInputElement | null>(null);
  // a layout effect: React runs it within the tap that mounted the field, so a phone treats the focus as the tap's
  // and raises its keyboard
  useLayoutEffect(() => {
    if (autoFocus && !disabled) own.current?.focus({ preventScroll: true });
  }, [autoFocus, disabled]);

  const setRefs = (el: HTMLInputElement | null): void => {
    own.current = el;
    if (typeof inputRef === 'function') inputRef(el);
    else if (inputRef && typeof inputRef === 'object') (inputRef as { current: HTMLInputElement | null }).current = el;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) onEnter(typed.current === value ? chosen : '');
    } else if (e.key === 'Escape' && value !== '') {
      e.preventDefault();
      setPicked(0);
      typed.current = '';
      onValueChange('');
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.altKey && candidates.length > 1) {
      e.preventDefault();
      setPicked((p) => (p + (e.key === 'ArrowRight' ? 1 : candidates.length - 1)) % candidates.length);
    }
  };

  return (
    <div className={cx('sk-roman', className)} data-testid={testId}>
      <div className="sk-roman__chips" role="listbox" aria-label="Devanagari candidates" data-testid={`${testId}-chips`}>
        {candidates.map((c, i) => (
          <button
            key={c.text}
            type="button"
            role="option"
            aria-selected={live && c.text === chosen}
            className={cx('sk-roman__chip', live && c.text === chosen && 'is-on')}
            tabIndex={-1}
            onPointerDown={keepFocus}
            onClick={() => pick(i, c.text)}
            disabled={disabled}
            data-testid={`${testId}-chip`}
          >
            <SaText>{c.text}</SaText>
          </button>
        ))}
      </div>
      <input
        ref={setRefs}
        className="sk-roman__field"
        type="text"
        inputMode="text"
        enterKeyHint="go"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        lang="en"
        value={value}
        placeholder={placeholder}
        aria-label={label}
        disabled={disabled}
        onChange={(e) => {
          const next = cleanRoman(e.currentTarget.value);
          setPicked(0);
          typed.current = next;
          onValueChange(next);
        }}
        onKeyDown={onKeyDown}
        data-testid={`${testId}-field`}
      />
    </div>
  );
}
