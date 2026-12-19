import { test } from 'node:test';
import assert from 'node:assert/strict';
import { type GameSession, type OpenOptions, expectNoOverflow, gameSuite } from '../../../tests/e2e/harness';
import { romanSpelling } from '@sanskrit';

interface Snap {
  phase: 'home' | 'preview' | 'answer' | 'reveal' | 'log';
  mode: string;
  level: number;
  pack: string;
  packs: string[];
  index: number;
  promptId: string | null;
  /** The seven prompt ids of the dive (empty before a pack is chosen). */
  promptIds: string[];
  /** The prompt's kind: syn · kind · lore · shape · verb, or a grammar family. */
  family: string | null;
  /** The prompt is an open (kośa) prompt, not one of the grammar pack. */
  kosha: boolean;
  /** The catalogue's gloss of the prompt itself (open prompts): a member without its own gloss carries it, and the reveal leaves it out. */
  promptGloss: string | null;
  /** The once-only swipe tip is on screen. */
  tip: boolean;
  text: string;
  timed: boolean;
  leftMs: number;
  points: number;
  depth: number;
  accepted: number;
  hintsLeft: number;
  hintStage: number;
  last: string;
  reason: string | null;
  corrected: boolean;
  stale: boolean;
  suggest: string | null;
  tiers: (number | null)[];
  wordTiers: (number | null)[];
  jewelsFound: number;
  roman: boolean;
  romanText: string;
  jewel: string | null;
  foam: string | null;
  /** A rare kośa-only answer of the prompt that is not its jewel. */
  tailWord: string | null;
  elsewhere: string | null;
  typo: { typed: string; answer: string } | null;
  recorded: boolean;
}

/** Vowel signs are typed with the independent-vowel key (same mapping as `keysFor` in @ui). */
const UNMATRA: Record<string, string> = { 'ा': 'आ', 'ि': 'इ', 'ी': 'ई', 'ु': 'उ', 'ू': 'ऊ', 'ृ': 'ऋ', 'ॄ': 'ॠ', 'े': 'ए', 'ै': 'ऐ', 'ो': 'ओ', 'ौ': 'औ' };
const keysOf = (word: string): string[] => [...word].map((ch) => UNMATRA[ch] ?? ch);
const snap = (g: GameSession): Promise<Snap> => g.state<Snap>();
const JEWEL = '💎';
const FOAM = '🫧';
const MISS = '⬛';
/** Id prefixes of the open prompts: the five catalogue kinds and the filter cards (`flt:`). */
const OPEN_KINDS = ['syn', 'kind', 'lore', 'shape', 'verb', 'flt'];
const GRAMMAR_FAMILIES = ['linga', 'vibhakti', 'shabda', 'lakara', 'dhatu', 'krt', 'upasarga', 'samasa'];
const DEVANAGARI = /[ऀ-ॿ]/;

async function typeWord(g: GameSession, word: string): Promise<void> {
  for (const k of keysOf(word)) await g.tap(`key-${k}`);
  await g.waitForState(`s => s.text === ${JSON.stringify(word)}`);
}
async function clearEntry(g: GameSession): Promise<void> {
  for (let i = 0; i < 40 && (await snap(g)).text !== ''; i++) await g.tap('key-backspace');
}
/**
 * Draws a word over the keyboard with one finger: real touch events through the centres of its keys (the keys a
 * typist would tap, a doubled key visited once), about 12 px apart.
 */
async function swipeWord(g: GameSession, word: string): Promise<void> {
  const cdp = await g.page.context().newCDPSession(g.page);
  const keys = keysOf(word).filter((k, i, all) => i === 0 || k !== all[i - 1]);
  const centres: { x: number; y: number }[] = [];
  for (const k of keys) {
    const b = await g.page.locator(`[data-testid="key-${k}"]`).boundingBox();
    assert.ok(b, `key ${k} is on screen`);
    centres.push({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
  }
  const path = [centres[0] as { x: number; y: number }];
  for (let i = 1; i < centres.length; i++) {
    const a = centres[i - 1] as { x: number; y: number };
    const b = centres[i] as { x: number; y: number };
    const steps = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 12));
    for (let k = 1; k <= steps; k++) path.push({ x: a.x + ((b.x - a.x) * k) / steps, y: a.y + ((b.y - a.y) * k) / steps });
  }
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: { x: number; y: number }): Promise<unknown> =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [{ x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10, id: 1 }] : [] });
  await touch('touchStart', path[0]);
  for (const at of path.slice(1)) await touch('touchMove', at);
  await touch('touchEnd');
  await cdp.detach();
}
/** Title screen → the first prompt's preview (the descent is instant under reduced motion, which the harness sets). */
async function dive(g: GameSession): Promise<void> {
  await g.waitForState("s => s.phase === 'home'");
  await g.tap('begin');
  await g.waitForState("s => s.phase === 'preview'");
}
/** (Title screen →) preview → answering. */
async function start(g: GameSession): Promise<Snap> {
  await g.waitForState("s => s.phase === 'home' || s.phase === 'preview' || s.phase === 'answer'");
  if ((await snap(g)).phase === 'home') await dive(g);
  // Start ignores taps for a moment after Next (a double tap on Next must not skip the preview)
  if ((await snap(g)).phase === 'preview') await g.page.locator('[data-testid="start"][aria-disabled="false"]').click();
  await g.waitForState("s => s.phase === 'answer'");
  return snap(g);
}
/** Types a word with real key taps, presses ⏎ and waits for the reveal. */
async function answer(g: GameSession, word: string): Promise<Snap> {
  await typeWord(g, word);
  await g.tap('key-enter');
  await g.waitForState("s => s.phase === 'reveal'");
  return snap(g);
}
async function cont(g: GameSession): Promise<void> {
  await g.page.locator('[data-testid="continue"][aria-disabled="false"]').click();
  await g.waitForState("s => s.phase !== 'reveal'");
}

gameSuite('shabda-sagara', ({ open: openGame, openRoute }) => {
  /**
   * Most tests type on the akṣara keyboard, so they start with it stored as the player's choice; `english` opens as a
   * new player does, with English letters (the default since 17 Dec).
   */
  const open = (opts: OpenOptions & { english?: boolean } = {}): Promise<GameSession> => {
    const { english = false, ...rest } = opts;
    return openGame(english ? rest : { ...rest, storage: { 'samskuru:v1:game:shabda-sagara:roman': 'false', ...rest.storage } });
  };
  test('daily: seven jewels typed on the akṣara keyboard reach the dive log, 3 stars and a seven-emoji share', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42 });
    // the title screen is up at once; the snapshot appears when the word lists are in memory
    await g.waitForState("s => s.phase === 'home'");
    const diveNo = Number(/^Dive #(\d+)/.exec(await g.page.locator('[data-testid="dive-no"]').innerText())?.[1]);
    assert.ok(diveNo >= 1, 'the title screen numbers the daily');
    // the big buttons are in Sanskrit, and a screen reader hears them in English (owner, 17 Dec)
    assert.equal((await g.page.locator('[data-testid="begin"]').textContent())?.trim(), 'निमज्ज');
    assert.equal(await g.page.locator('[data-testid="begin"]').getAttribute('aria-label'), 'Dive');
    let first = await snap(g);
    assert.equal(first.phase, 'home', 'a new dive opens on the title screen');
    assert.equal(first.family, 'kind', 'the first prompt names a kind of thing');
    assert.equal(first.promptIds.length, 7);
    assert.ok(first.promptIds.every((id) => OPEN_KINDS.includes(id.split(':')[0] as string)), `the daily has open prompts only: ${first.promptIds.join(' ')}`);
    for (const kind of ['syn', 'kind']) assert.ok(first.promptIds.some((id) => id.startsWith(`${kind}:`)), `the daily has a ${kind} prompt`);
    // the daily plan (v3): exactly one word-puzzle card, a filter card or a shape card, never the first
    const puzzles = first.promptIds.filter((id) => id.startsWith('flt:') || id.startsWith('shape:'));
    assert.equal(puzzles.length, 1, `one filter or shape card: ${first.promptIds.join(' ')}`);
    assert.ok(!puzzles.includes(first.promptIds[0] as string), 'the puzzle card is not the first');
    const seen = new Set<string>();
    for (let i = 0; i < 7; i++) {
      const s = await start(g);
      assert.equal(s.index, i);
      assert.ok(s.timed && s.leftMs > 0 && s.leftMs <= 45000, 'level 2 has a 45 s clock');
      assert.ok(s.promptId && !seen.has(s.promptId), 'seven different prompts');
      seen.add(s.promptId as string);
      // no transliterated copy: the depth unit is योजनानि
      assert.match(await g.page.locator('[data-testid="depth"]').innerText(), /^↓ [\d,]+ योजनानि/);
      // the card is one sentence that begins "Name"
      assert.match(await g.page.locator('[data-testid="title"]').innerText(), /^Name \S/);
      const after = await answer(g, s.jewel as string);
      assert.equal(after.last, 'accepted');
      assert.equal(after.tiers[i], 5);
      assert.equal(await g.page.locator('[data-testid="reveal"]').getAttribute('data-tier'), '5');
      assert.equal((await g.page.locator('[data-testid="reveal-points"]').innerText()).trim(), '+100');
      // every jewel is two worlds (2.7.2): the reveal says which one was reached until the fourth reaches पातालम्, and the
      // gauge is at the new depth
      assert.equal(await g.page.locator('[data-testid="crossed"]').count(), i < 4 ? 1 : 0, `jewel ${i + 1}: the new world is announced only when there is one`);
      assert.equal(await g.page.locator('[data-testid="gauge"]').getAttribute('data-depth'), String(after.depth));
      assert.equal((await g.page.locator('[data-testid="continue"]').textContent())?.trim(), i < 6 ? 'अग्रिमम्' : 'फलम्');
      await cont(g);
    }
    first = await snap(g);
    assert.equal(first.phase, 'log');
    assert.equal(first.points, 700);
    assert.equal(first.depth, 140000);
    assert.match(await g.page.locator('[data-testid="final-depth"]').innerText(), /140,000 योजनानि/);
    assert.equal((await g.page.locator('[data-testid="finish"]').textContent())?.trim(), 'समापय');
    // the dive log opens at its top: the depth is on screen, not scrolled away
    const depthBox = await g.page.locator('[data-testid="final-depth"]').boundingBox();
    assert.ok(depthBox && depthBox.y >= 56 && depthBox.y < 400, `final depth at y=${depthBox?.y}`);
    assert.equal(await g.page.locator('[data-testid^="log-"]').count(), 7);
    assert.equal(await g.page.locator('[data-testid="jewel-0"]').getAttribute('data-found'), 'true', 'the row says the jewel was found');
    assert.equal(await g.page.locator('[data-testid^="show-jewel-"]').count(), 0, 'nothing to reveal when every jewel was found');
    // how the card's answers split over the six tiers is behind the row's button, closed until asked for
    assert.equal(await g.page.locator('[data-testid="samples-0"]').count(), 0);
    await g.tap('more-0');
    assert.ok((await g.page.locator('[data-testid="samples-0"] li').count()) === 6, 'sample answers for all six tiers');
    const counts = await g.page.locator('[data-testid^="count-0-"]').allInnerTexts();
    assert.equal(counts.length, 6, 'the row shows how many answers each tier holds');
    assert.ok(counts.every((c) => /^\d+$/.test(c.trim())) && Number(counts[5]) >= 1, `tier counts ${counts.join(' ')}`);
    assert.ok(await g.page.locator('[data-testid="share"]').isVisible());
    // Krillion's "Copy result": the card goes to the clipboard, never to a share sheet (a framed page may not open one);
    // one number everywhere: the card numbers the dive as the title screen did
    assert.equal((await g.page.locator('[data-testid="share"]').textContent())?.trim(), 'Copy result');
    // stubs as page-side source text: the test runner's transform names functions written inline here (__name)
    await g.page.evaluate(`(() => {
      navigator.share = async () => { window.__sheet = (window.__sheet || 0) + 1; };
      const clip = {};
      clip.writeText = async (t) => { window.__shared = t; };
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clip });
    })()`);
    await g.tap('share');
    await g.page.waitForFunction(() => typeof (window as unknown as { __shared?: string }).__shared === 'string');
    const shared = await g.page.evaluate(() => (window as unknown as { __shared: string }).__shared);
    const lines = shared.split('\n');
    assert.equal(lines[0], `${lines[0]?.split(' ')[0]} #${diveNo} 🌊 700`, `title screen Dive #${diveNo}, card "${lines[0]}"`);
    assert.equal(lines[1], JEWEL.repeat(7), 'one emoji per prompt on the second line');
    assert.match(lines[2] ?? '', /\/#\/play\/shabda-sagara$/, 'the card ends with the link to the game');
    assert.equal(lines.length, 3);
    assert.equal(await g.page.evaluate(() => (window as unknown as { __sheet?: number }).__sheet ?? 0), 0, 'no share sheet');
    await g.page.waitForFunction(() => document.querySelector('[data-testid="share"]')?.textContent?.trim() === 'Copied!');
    // neither the Clipboard API nor the copy command works: the card is shown for copying by hand
    await g.page.evaluate(`(() => {
      const clip = {};
      clip.writeText = async () => { throw new DOMException('no', 'NotAllowedError'); };
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clip });
      document.execCommand = () => false;
    })()`);
    await g.tap('share');
    await g.page.locator('[data-testid="copy-box"]').waitFor();
    assert.equal(await g.page.locator('[data-testid="copy-text"]').inputValue(), shared);
    await g.tap('copy-done');
    assert.equal(await g.page.locator('[data-testid="copy-box"]').count(), 0);
    await expectNoOverflow(g);
    await g.tap('finish');
    const rec = await g.expectResult();
    assert.equal(rec.result.outcome, 'won');
    assert.equal(rec.result.score, 700);
    assert.equal(rec.result.correct, 7);
    assert.equal(rec.stars, 3);
    assert.equal(rec.result.share, JEWEL.repeat(7), 'seven emoji and no level: the daily is the same at every level');
    await expectNoOverflow(g);
    g.expectClean();
    await g.close();
  });

  test('refusals cost nothing: unknown word, known word that does not fit, reuse; a slip earns a question; hint and pass', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42 });
    let s = await start(g);
    const status = g.page.locator('[data-testid="status"]');

    // a word the packs do not have
    await typeWord(g, 'ककक');
    await g.tap('key-enter');
    await g.waitForState("s => s.last === 'refused'");
    s = await snap(g);
    assert.equal(s.reason, 'unknown');
    assert.equal(s.phase, 'answer');
    assert.equal(s.points, 0);
    assert.match(await status.innerText(), /^Not on the list\.$/);
    assert.equal(s.text, 'ककक', 'the refused word stays in the entry to be fixed');
    assert.equal(s.stale, true);
    // ⌫ edits the refused word; any other key starts a new one; ✕ clears
    await g.tap('key-backspace');
    await g.waitForState("s => s.text === 'कक' && s.stale === false");
    await g.tap('key-enter');
    await g.waitForState("s => s.last === 'refused' && s.stale === true");
    await g.tap('key-ग');
    await g.waitForState("s => s.text === 'ग' && s.stale === false");
    await g.tap('clear');
    await g.waitForState("s => s.text === ''");

    // a real pack word that is not an answer to this prompt
    assert.ok(s.elsewhere, 'the snapshot offers a known word that does not fit');
    await typeWord(g, s.elsewhere as string);
    await g.tap('key-enter');
    await g.waitForState("s => s.last === 'refused' && s.reason === 'elsewhere'");
    assert.match(await status.innerText(), /^(Filed under .+[.…]|Not on this card\.)$/);
    await clearEntry(g);

    // hint (PRD → Hints, v4): a word's skeleton — its first akṣara, typed into the empty entry, and a blank for each
    // hidden one — then, free and when the word is long enough, about half of it; only the first tap costs a hint
    assert.equal(s.hintsLeft, 2);
    const skeleton = g.page.locator('[data-testid="hint-skeleton"]');
    await g.tap('hint');
    await g.waitForState("s => s.hintStage === 1 && s.hintsLeft === 1 && s.text !== ''");
    assert.equal(await g.page.locator('[data-testid="hint-text"]').getAttribute('data-stage'), '1');
    const typed1 = (await snap(g)).text;
    const hidden1 = Number(await skeleton.getAttribute('data-hidden'));
    assert.ok(hidden1 >= 1, 'a hint never shows the whole word');
    assert.match(await skeleton.innerText(), new RegExp(`^${typed1}\\s*_( _)*$`), 'the skeleton: the letters typed, then a blank for each hidden akṣara');
    if (await g.page.locator('[data-testid="hint"]').isEnabled()) {
      await g.tap('hint');
      await g.waitForState(`s => s.hintStage === 2 && s.hintsLeft === 1 && s.text.length > ${typed1.length}`);
      const hidden2 = Number(await skeleton.getAttribute('data-hidden'));
      assert.ok(hidden2 >= 1 && hidden2 < hidden1, `the second stage shows more (${hidden1} → ${hidden2} hidden)`);
      assert.ok((await snap(g)).text.startsWith(typed1));
    }
    assert.ok(await g.page.locator('[data-testid="hint"]').isDisabled());
    await clearEntry(g);

    // a misspelling one slip from an answer is not accepted: the game asks, and a yes counts one tier lower
    s = await snap(g);
    assert.ok(s.typo, 'the snapshot offers a slip that earns a suggestion');
    const typo = s.typo as { typed: string; answer: string };
    await typeWord(g, typo.typed);
    await g.tap('key-enter');
    await g.waitForState(`s => s.suggest === ${JSON.stringify(typo.answer)}`);
    s = await snap(g);
    assert.equal(s.phase, 'answer', 'a suggestion does not end the round');
    assert.equal(s.points, 0);
    assert.match(await status.innerText(), /^Did you mean .+\?\s*Yes$/i);
    // typing on withdraws the question
    await g.tap('key-क');
    await g.waitForState('s => s.suggest === null');
    await g.tap('key-backspace');
    await g.tap('key-enter');
    await g.waitForState(`s => s.suggest === ${JSON.stringify(typo.answer)}`);
    await g.tap('suggest-yes');
    await g.waitForState("s => s.phase === 'reveal'");
    const fixed = await snap(g);
    assert.equal(fixed.corrected, true);
    assert.ok(fixed.points > 0);
    assert.equal(fixed.tiers[0], Math.max(0, (fixed.wordTiers[0] as number) - 1), 'one tier lower for the spelling');
    assert.ok((await g.page.locator('[data-testid="reveal-fix"]').innerText()).includes(typo.answer));
    await cont(g);

    // the same word again on the next prompt is refused as used (when it fits there) or as not fitting
    s = await start(g);
    await typeWord(g, typo.answer);
    await g.tap('key-enter');
    await g.waitForState("s => s.last === 'refused' || s.phase === 'reveal'");
    s = await snap(g);
    assert.equal(s.phase, 'answer', 'a word scores once per dive');
    assert.ok(s.reason === 'used' || s.reason === 'elsewhere', `reason ${s.reason}`);
    await clearEntry(g);

    // pass takes two taps: nothing scored, and the reveal says so
    const before = s.points;
    await g.tap('pass');
    await g.page.waitForTimeout(150);
    assert.equal((await snap(g)).phase, 'answer', 'one tap on Pass only asks');
    await g.tap('pass');
    await g.waitForState("s => s.phase === 'reveal'");
    s = await snap(g);
    assert.equal(s.points, before);
    assert.equal(s.tiers[1], null);
    assert.equal(await g.page.locator('[data-testid="reveal"]').getAttribute('data-tier'), 'miss');
    assert.equal(await g.page.locator('[data-testid="reveal-points"]').count(), 0);
    assert.match(await g.page.locator('[data-testid="reveal"]').innerText(), /Passed/);
    await cont(g);

    // finish the dive with the easiest answers
    for (let i = 2; i < 7; i++) {
      s = await start(g);
      await answer(g, s.foam as string);
      await cont(g);
    }
    s = await snap(g);
    assert.equal(s.phase, 'log');
    assert.equal(s.accepted, 6);
    // the jewel of a prompt is shown only on request
    assert.equal(await g.page.locator('[data-testid="jewel-1"]').getAttribute('data-found'), 'false');
    assert.equal(await g.page.locator('[data-testid="jewel-word-1"]').count(), 0, 'the jewel is not spoiled');
    await g.tap('show-jewel-1');
    assert.match(await g.page.locator('[data-testid="jewel-word-1"]').innerText(), /[ऀ-ॿ]/, 'the jewel is shown on request');
    assert.equal(await g.page.locator('[data-testid="show-jewel-1"]').count(), 0);
    await g.tap('finish');
    const rec = await g.expectResult();
    assert.equal(rec.result.correct, 6);
    assert.equal(rec.result.total, 7);
    const share = rec.result.share as string;
    assert.ok(share.includes(MISS) && share.includes(FOAM));
    assert.equal(share.split(MISS).length - 1, 1, 'exactly one miss in the share line');
    g.expectClean();
    await g.close();
  });

  test('time up: whatever is in the entry is submitted when the clock runs out (level 5, 25 s)', async () => {
    const g = await open({ mode: 'daily', level: 5, seed: 7 });
    const s = await start(g);
    assert.ok(s.leftMs <= 25000);
    assert.equal(s.hintsLeft, 0, 'no hints at level 5');
    assert.ok(await g.page.locator('[data-testid="hint"]').isDisabled());
    await typeWord(g, s.foam as string);
    await g.waitForState("s => s.phase === 'reveal'", 32000);
    const after = await snap(g);
    assert.equal(after.last, 'accepted');
    assert.ok(after.points > 0, 'the typed word counted at the bell');
    await cont(g);
    // and an empty entry at the bell scores nothing
    await start(g);
    await g.waitForState("s => s.phase === 'reveal'", 32000);
    const empty = await snap(g);
    assert.equal(empty.last, 'timeout');
    assert.equal(empty.tiers[1], null);
    assert.equal(await g.page.locator('[data-testid="reveal"]').getAttribute('data-tier'), 'miss');
    g.expectClean();
    await g.close();
  });

  test('daily: a reload resumes the same prompt with the clock that was left; a finished dive shows its log again', async () => {
    const g = await open({ mode: 'daily', level: 3, seed: 9 });
    let s = await start(g);
    await answer(g, s.foam as string);
    await cont(g);
    s = await start(g);
    const promptId = s.promptId;
    await g.page.waitForTimeout(2300);
    const left = (await snap(g)).leftMs;
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="game-host"][data-game="shabda-sagara"]');
    await g.waitForState("s => s.phase === 'answer'");
    s = await snap(g);
    assert.equal(s.index, 1);
    assert.equal(s.promptId, promptId);
    assert.equal(s.accepted, 1);
    assert.ok(s.leftMs <= left + 1500 && s.leftMs > 5000, `clock resumed near ${left}, got ${s.leftMs}`);
    for (let i = 1; i < 7; i++) {
      s = await start(g);
      await answer(g, s.foam as string);
      await cont(g);
    }
    assert.equal((await snap(g)).phase, 'log');
    await g.tap('finish');
    const rec = await g.expectResult();
    assert.equal(rec.result.correct, 7);
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="game-host"][data-game="shabda-sagara"]');
    await g.waitForState("s => s.phase === 'log'");
    s = await snap(g);
    assert.equal(s.recorded, true);
    assert.equal(s.accepted, 7);
    assert.equal(await g.page.locator('[data-testid^="log-"]').count(), 7);
    // a recorded dive is read-only: its Back goes to the title screen, it is not submitted a second time
    const plays = (): Promise<number> => g.page.evaluate(() => JSON.stringify(window.localStorage).split('"plays').length);
    const before = await plays();
    await g.tap('finish');
    await g.waitForState("s => s.phase === 'home'");
    assert.equal(await g.page.locator('[data-testid="result"]').count(), 0);
    assert.equal(await plays(), before);
    // and Dive from there shows today's log again
    await g.tap('begin');
    await g.waitForState("s => s.phase === 'log' && s.recorded");
    g.expectClean();
    await g.close();
  });

  test('daily: everyone gets the same seven prompts today, at every level', async () => {
    const a = await open({ mode: 'daily', level: 2 });
    const b = await open({ mode: 'daily', level: 2 });
    await a.waitForState("s => s.phase === 'home'");
    await b.waitForState("s => s.phase === 'home'");
    const sa = await snap(a);
    const sb = await snap(b);
    assert.equal(sa.promptIds.length, 7);
    assert.deepEqual(sa.promptIds, sb.promptIds);
    await a.close();
    await b.close();
    // level 1 and level 5 differ in clock and hints only
    const low = await open({ mode: 'daily', level: 1, seed: 21 });
    const high = await open({ mode: 'daily', level: 5, seed: 21 });
    await low.waitForState("s => s.phase === 'home'");
    await high.waitForState("s => s.phase === 'home'");
    const s1 = await snap(low);
    const s5 = await snap(high);
    assert.equal(s1.promptIds.length, 7);
    assert.deepEqual(s1.promptIds, s5.promptIds, 'the seven prompt ids are the same at level 1 and level 5');
    assert.match(await low.page.locator('[data-testid="rule"]').innerText(), /· 60 s each ·/);
    assert.match(await high.page.locator('[data-testid="rule"]').innerText(), /· 25 s each ·/);
    assert.equal((await start(low)).hintsLeft, 3);
    assert.equal((await start(high)).hintsLeft, 0);
    await low.close();
    await high.close();
  });

  test('a kośa word: a rare attested word that fits is accepted, and the reveal says where it comes from', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42 });
    const s = await start(g);
    assert.ok(s.tailWord, 'the snapshot offers a rare kośa-only answer');
    const after = await answer(g, s.tailWord as string);
    assert.equal(after.last, 'accepted');
    assert.equal(after.corrected, false);
    assert.ok((after.tiers[0] as number) >= 2 && (after.tiers[0] as number) <= 4, `a rare word that is not the jewel scores fish, coral or pearl: ${after.tiers[0]}`);
    const reason = g.page.locator('[data-testid="reveal-reason"]');
    assert.equal(await reason.count(), 1, 'the reveal has the kośa line');
    const line = (await reason.innerText()).trim();
    // the source is named only when a reader can look it up (a numbered locus or an epic), never "dictionary" or "corpus"
    assert.match(line, /^कोशात्( · \S.*)?$/, `the kośa mark in Devanagari, then a locus if any: ${line}`);
    assert.doesNotMatch(line, /[āīūṛṃḥṅñṭḍṇśṣ]/, `the locus in Devanagari, not transliterated: ${line}`);
    assert.doesNotMatch(line, /dictionary|corpus|curated|course/i, `no boilerplate source: ${line}`);
    assert.match((await reason.getAttribute('aria-label')) ?? '', /^From the kośa(: \S.*)?$/);
    const word = (await g.page.locator('[data-testid="reveal-word"]').innerText()).replace(/\s+/g, ' ').trim();
    assert.ok(word.includes(s.tailWord as string), `the word: ${word}`);
    // a meaning that only repeats the prompt is left out
    if (after.promptGloss) assert.notEqual(word, `${s.tailWord} ${after.promptGloss}`, `the reveal repeats the prompt: ${word}`);
    await cont(g);
    // a well-known word has no such line
    const next = await start(g);
    await answer(g, next.foam as string);
    assert.equal(await g.page.locator('[data-testid="reveal-reason"]').count(), 0);
    await expectNoOverflow(g);
    g.expectClean();
    await g.close();
  });

  test('practice: seven packs, no clock, and the chosen pack decides the prompts (grammar)', async () => {
    const g = await open({ mode: 'practice', level: 3, seed: 5 });
    await g.waitForState("s => s.phase === 'home'");
    let s = await snap(g);
    assert.deepEqual(s.packs, ['all', 'syn', 'kind', 'lore', 'shape', 'verb', 'grammar']);
    assert.match(await g.page.locator('[data-testid="rule"]').innerText(), /^7 prompts · no clock · rarer words sink deeper$/);
    await g.tap('pack-grammar');
    assert.equal(await g.page.locator('[data-testid="pack-grammar"]').getAttribute('aria-checked'), 'true');
    await expectNoOverflow(g);
    await dive(g);
    s = await snap(g);
    assert.equal(s.pack, 'grammar');
    assert.equal(s.timed, false);
    assert.equal(await g.page.locator('[data-testid="hud-time"]').count(), 0, 'no clock in practice');
    for (let i = 0; i < 7; i++) {
      s = await start(g);
      assert.ok(GRAMMAR_FAMILIES.includes(s.family as string) && !s.kosha, `the grammar pack gave ${s.promptId}`);
      assert.match(await g.page.locator('[data-testid="title"]').innerText(), /^Name \S/);
      await answer(g, s.foam as string);
      assert.equal(await g.page.locator('[data-testid="reveal-reason"]').count(), 0, 'a form from the tables is not a kośa word');
      await cont(g);
    }
    await g.tap('finish');
    const rec = await g.expectResult();
    assert.equal(rec.result.correct, 7);
    g.expectClean();
    await g.close();
  });

  test('packs by level: no grammar pack at level 1; a pack of one kind gives only that kind', async () => {
    const g = await open({ mode: 'endless', level: 1, seed: 3 });
    await g.waitForState("s => s.phase === 'home'");
    let s = await snap(g);
    assert.ok(s.packs.includes('all') && s.packs.includes('syn') && s.packs.includes('kind'), `packs ${s.packs.join(' ')}`);
    assert.ok(!s.packs.includes('grammar'), 'the grammar pack starts at level 2');
    assert.equal(await g.page.locator('[data-testid="level-down"]').count(), 0, 'level 1 is the lowest');
    await g.tap('pack-syn');
    await dive(g);
    s = await snap(g);
    assert.equal(s.timed, true);
    assert.equal(s.pack, 'syn');
    assert.ok(s.promptIds.length === 7 && s.promptIds.every((id) => id.startsWith('syn:')), `the synonyms pack gave ${s.promptIds.join(' ')}`);
    await g.close();
  });

  test('physical keyboard: Roman letters become Devanagari, Enter submits and continues', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42, viewport: { width: 1280, height: 800 } });
    // the title screen's button has the focus: Enter dives
    await g.waitForState("s => s.phase === 'home'");
    await g.page.keyboard.press('Enter');
    await g.waitForState("s => s.phase === 'preview'");
    // typing starts the clock and keeps the key
    await g.page.keyboard.type('gaj');
    await g.waitForState("s => s.phase === 'answer'");
    await g.page.keyboard.type('aH');
    await g.waitForState("s => s.text === 'गजः'");
    await g.page.keyboard.press('Backspace');
    await g.waitForState("s => s.text === 'गज'");
    for (let i = 0; i < 3; i++) await g.page.keyboard.press('Backspace');
    await g.waitForState("s => s.text === ''");
    await g.page.keyboard.type('shabdaH');
    await g.waitForState("s => s.text === 'शब्दः'");
    await clearEntry(g);
    const s = await snap(g);
    // a physical Devanagari layout sends Devanagari characters as key events
    await g.page.evaluate((word) => {
      for (const ch of word) window.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
    }, s.foam as string);
    await g.waitForState(`s => s.text === ${JSON.stringify(s.foam)}`);
    await clearEntry(g);
    // paste replaces the entry (Roman or Devanagari)
    await g.page.evaluate((word) => {
      const data = new DataTransfer();
      data.setData('text', ` ${word} `);
      window.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    }, s.jewel as string);
    await g.waitForState(`s => s.text === ${JSON.stringify(s.jewel)}`);
    // Enter sends the word even when a tool button has the focus
    await g.page.locator('[data-testid="pass"]').focus();
    await g.page.keyboard.press('Enter');
    await g.waitForState("s => s.phase === 'reveal'");
    assert.equal((await snap(g)).last, 'accepted');
    // a held Enter does not run on through the reveal
    await g.page.keyboard.down('Enter');
    await g.page.keyboard.down('Enter');
    await g.page.keyboard.up('Enter');
    await g.page.waitForTimeout(600);
    assert.equal((await snap(g)).phase, 'reveal');
    // once Next is armed (a moment after the verdict), Enter goes on; Start arms the same way after Next
    await g.page.locator('[data-testid="continue"][aria-disabled="false"]').waitFor();
    await g.page.keyboard.press('Enter');
    await g.waitForState("s => s.phase === 'preview' && s.index === 1");
    await g.page.locator('[data-testid="start"][aria-disabled="false"]').waitFor();
    await g.page.keyboard.press('Enter');
    await g.waitForState("s => s.phase === 'answer'");
    await expectNoOverflow(g);
    g.expectClean();
    await g.close();
  });

  test('IAST script: prompts and answers are romanised, the keyboard stays Devanagari', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42, script: 'iast' });
    await g.waitForState("s => s.phase === 'home'");
    const title = await g.page.locator('[data-testid="home"] h1').innerText();
    assert.ok(title.trim() !== '' && !/[ऀ-ॿ]/.test(title), `the title should be romanised, got ${title}`);
    const s = await start(g);
    const card = await g.page.locator('[data-testid="prompt"]').innerText();
    assert.ok(card.trim() !== '' && !DEVANAGARI.test(card), `the prompt's sentence and chip should be romanised, got ${card}`);
    assert.equal(await g.page.locator('[data-testid="key-क"]').innerText(), 'क');
    await typeWord(g, s.foam as string);
    const entry = await g.page.locator('[data-testid="entry"]').innerText();
    assert.ok(entry.trim() !== '' && !/[ऀ-ॿ]/.test(entry), `entry should be romanised, got ${entry}`);
    await g.tap('key-enter');
    await g.waitForState("s => s.phase === 'reveal'");
    const word = await g.page.locator('[data-testid="reveal-word"]').innerText();
    assert.ok(!/[ऀ-ॿ]/.test(word), `reveal should be romanised, got ${word}`);
    await expectNoOverflow(g);
    g.expectClean();
    await g.close();
  });

  test('title screen: one line of rules, the dive number, and mode and level links that keep the test query', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42 });
    await g.waitForState("s => s.phase === 'home'");
    const rule = g.page.locator('[data-testid="rule"]');
    assert.match(await rule.innerText(), /^7 prompts · 45 s each · rarer words sink deeper$/);
    assert.match(await g.page.locator('[data-testid="dive-no"]').innerText(), /^Dive #[1-9]\d*$/);
    assert.equal(await g.page.locator('[data-testid="hud-time"]').count(), 0, 'no clock in the bar before the dive');
    assert.equal(await g.page.locator('[data-testid^="pack-"]').count(), 0, 'the daily has no packs');
    // a level up: same mode, the level's own clock, still the title screen, and the test hooks survive
    await g.tap('level-up');
    await g.waitForState("s => s.phase === 'home' && s.level === 3 && s.mode === 'daily'");
    assert.match(await rule.innerText(), /· 35 s each ·/);
    let hash = await g.page.evaluate(() => window.location.hash);
    assert.ok(hash.startsWith('#/play/shabda-sagara?') && /[?&]mode=daily(&|$)/.test(hash) && /[?&]level=3(&|$)/.test(hash) && /[?&]e2e=1(&|$)/.test(hash) && /[?&]seed=42(&|$)/.test(hash), `route ${hash}`);
    await g.tap('level-down');
    await g.waitForState("s => s.phase === 'home' && s.level === 2");
    // another mode: practice has no clock and offers the packs
    await g.tap('mode-practice');
    await g.waitForState("s => s.phase === 'home' && s.mode === 'practice' && s.level === 2");
    assert.match(await rule.innerText(), /· no clock ·/);
    assert.equal(await g.page.locator('[data-testid="mode-practice"]').getAttribute('aria-current'), 'page');
    const offered = (await snap(g)).packs;
    assert.ok(offered.length >= 2, 'practice offers packs');
    assert.equal(await g.page.locator('[data-testid^="pack-"]').count(), offered.length);
    hash = await g.page.evaluate(() => window.location.hash);
    assert.ok(/[?&]mode=practice(&|$)/.test(hash) && /[?&]seed=42(&|$)/.test(hash), `route ${hash}`);
    await dive(g);
    const s = await snap(g);
    assert.equal(s.timed, false);
    assert.equal(s.index, 0);
    await expectNoOverflow(g);
    g.expectClean();
    await g.close();
  });

  test('360 × 640: prompt, entry and all five keyboard rows fit without scrolling sideways', async () => {
    for (const level of [2, 4]) {
      const g = await open({ mode: 'daily', level, seed: 11, viewport: { width: 360, height: 640 } });
      await g.waitForState("s => s.phase === 'home'");
      await expectNoOverflow(g);
      const stepper = await g.page.locator('[data-testid="level"]').boundingBox();
      assert.ok(stepper && stepper.y + stepper.height <= 640, 'the whole title screen fits: the level stepper is on screen');
      for (let i = 0; i < 3; i++) {
        const s = await start(g);
        await expectNoOverflow(g);
        // measure the settled layout, not the frame in which the keyboard mounts
        await g.page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
        const box = await g.page.locator('[data-testid="key-enter"]').boundingBox();
        assert.ok(box && box.y + box.height <= 640 + 0.5, `level ${level} prompt ${s.promptId}: the ⏎ key ends at ${box ? box.y + box.height : '?'} px`);
        const top = await g.page.locator('[data-testid="prompt"]').boundingBox();
        assert.ok(top && top.y >= 56, 'the prompt is not pushed under the top bar');
        const depth = await g.page.locator('[data-testid="depth"]').boundingBox();
        assert.ok(depth && depth.x + depth.width <= 360, 'the depth read-out stays inside the strip');
        if (i === 0) {
          // the worst case for height: a hint and a refusal on screen together
          if (await g.page.locator('[data-testid="hint"]').isEnabled()) await g.tap('hint');
          await clearEntry(g); // the hint typed its letters
          await typeWord(g, 'ककक');
          await g.tap('key-enter');
          await g.waitForState("s => s.last === 'refused'");
          const low = await g.page.locator('[data-testid="key-enter"]').boundingBox();
          assert.ok(low && low.y + low.height <= 640 + 0.5, `level ${level} ${s.promptId}: with a hint and a refusal the ⏎ key ends at ${low ? low.y + low.height : '?'} px`);
          await g.tap('clear');
        }
        await answer(g, s.jewel as string);
        const btn = await g.page.locator('[data-testid="continue"]').boundingBox();
        assert.ok(btn && btn.y + btn.height <= 640 + 0.5, `the Next button is on screen after ${s.promptId}`);
        await cont(g);
      }
      g.expectClean();
      await g.close();
    }
  });

  test('swipe typing: a word drawn over the keys with a finger lands in the entry; taps still type; the strip offers words', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42, viewport: { width: 360, height: 640 } });
    await start(g);
    const board = g.page.locator('[data-testid="glide-keyboard"]');
    await g.page.waitForSelector('[data-testid="glide-keyboard"][data-glide="ready"]', { timeout: 30000 });
    assert.equal(await g.page.locator('[data-testid="glide-strip"]').count(), 1);
    const word = 'पुस्तकम्';
    await swipeWord(g, word);
    await g.waitForState(`s => s.text === ${JSON.stringify(word)}`);
    assert.equal(await g.page.locator('[data-testid="glide-word-0"]').getAttribute('aria-pressed'), 'true', 'the strip marks the word that was entered');
    assert.equal((await snap(g)).phase, 'answer', 'a swipe only fills the entry: nothing is submitted');
    // the keyboard's five rows and ⏎ are still on screen with the strip showing
    const enter = await g.page.locator('[data-testid="key-enter"]').boundingBox();
    assert.ok(enter && enter.y + enter.height <= 640 + 0.5, `the ⏎ key ends at ${enter ? enter.y + enter.height : '?'} px`);
    await expectNoOverflow(g);
    // ⌫ straight after a swipe takes the whole word back; then taps type as before
    await g.tap('key-backspace');
    await g.waitForState("s => s.text === ''");
    // v4: a swipe adds to the entry (a word can be built a piece at a time); ⌫ straight after takes back that piece only
    await swipeWord(g, 'पुस्');
    await g.waitForState("s => s.text === 'पुस्'");
    await swipeWord(g, 'तकम्');
    await g.waitForState("s => s.text === 'पुस्तकम्'");
    await g.tap('key-backspace');
    await g.waitForState("s => s.text === 'पुस्'");
    await clearEntry(g);
    await typeWord(g, 'गजः');
    assert.equal(await board.getAttribute('data-glide'), 'ready');
    g.expectClean();
    await g.close();
  });

  test('the swipe helper: the first time the akṣara keys are up, a fingertip draws a word over them; a touch ends it; once ever', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42, viewport: { width: 360, height: 640 } });
    await g.waitForState("s => s.phase === 'home'");
    assert.equal(await g.page.locator('[data-testid="glide-toggle"], [data-testid="roman-toggle"]').count(), 0, 'no keyboard switches on the title screen: swipe typing is always on');
    await start(g);
    await g.waitForState('s => s.tip === true');
    const demo = g.page.locator('[data-testid="swipe-demo"]');
    await g.page.waitForSelector('[data-testid="swipe-demo"][data-drawn="true"]');
    assert.equal(await demo.getAttribute('data-mode'), 'still', 'under reduced motion the path stands still');
    assert.ok((await g.page.locator('.g-shabda-sagara__demo-dot').count()) >= 8, 'a dotted path');
    assert.equal(await demo.evaluate((e) => getComputedStyle(e).pointerEvents), 'none', 'the helper never takes a touch');
    // its path runs over जलम्'s keys: the first dot is on ज, the last on ्
    const dots = await g.page.locator('.g-shabda-sagara__demo-dot').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
    for (const [key, dot] of [['ज', dots[0]], ['्', dots[dots.length - 1]]] as const) {
      const b = await g.page.locator(`[data-testid="key-${key}"]`).boundingBox();
      assert.ok(b && dot && dot.x > b.x && dot.x < b.x + b.width && dot.y > b.y && dot.y < b.y + b.height, `a dot on ${key}`);
    }
    // a key under the helper still types; the first touch ends the helper and the tip
    await g.tap('key-ज');
    await g.waitForState("s => s.tip === false && s.text === 'ज'");
    assert.equal(await demo.count(), 0);
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="game-host"][data-game="shabda-sagara"]');
    await g.waitForState("s => s.phase === 'answer' || s.phase === 'home' || s.phase === 'preview'");
    await start(g);
    await g.page.waitForTimeout(200);
    assert.equal(await demo.count(), 0, 'once ever');
    g.expectClean();
    await g.close();
  });

  test('typing in English, the default: the device keyboard types, the chips offer Devanagari, Enter sends; the reveal has no field and Next brings it back; सं | En switches', async () => {
    const g = await open({ english: true, mode: 'daily', level: 2, seed: 42, viewport: { width: 360, height: 640 } });
    await g.waitForState("s => s.phase === 'home'");
    assert.equal((await snap(g)).roman, true, 'English letters by default');
    await dive(g);
    const field = g.page.locator('[data-testid="roman-field"]');
    const focused = (): Promise<string | null | undefined> => g.page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
    await g.page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'roman-field');
    await g.page.locator('[data-testid="start"][aria-disabled="false"]').click();
    await g.waitForState("s => s.phase === 'answer'");
    let s = await snap(g);
    assert.equal(await g.page.locator('[data-testid="glide-keyboard"]').count(), 0, 'no akṣara keyboard');
    assert.equal(await g.page.locator('[data-testid="kbd-mode"]').getAttribute('data-mode'), 'en');
    assert.equal(await g.page.locator('[data-testid="kbd-en"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await g.page.locator('[data-testid="kbd-sa"]').getAttribute('aria-label'), 'Sanskrit keyboard');
    assert.equal(await focused(), 'roman-field', 'Start leaves the focus in the field');
    for (const [attr, want] of [['autocapitalize', 'none'], ['autocorrect', 'off'], ['autocomplete', 'off'], ['spellcheck', 'false'], ['enterkeyhint', 'go']] as const) assert.equal(await field.getAttribute(attr), want, attr);
    // the field sits under the card, in the top part of the screen (a phone's keyboard covers the bottom 40 % or so)
    const fb = await field.boundingBox();
    assert.ok(fb && fb.y + fb.height <= 640 * 0.62, `the field ends at ${fb ? fb.y + fb.height : '?'} px of 640`);
    // a careful spelling of the jewel: its chip is offered (and chosen when it is the best match)
    const jewel = s.jewel as string;
    await field.pressSequentially(romanSpelling(jewel), { delay: 20 });
    const chip = g.page.locator('[data-testid="roman-chip"]', { hasText: jewel });
    await chip.first().waitFor();
    if ((await snap(g)).text !== jewel) await chip.first().click();
    await g.waitForState(`s => s.text === ${JSON.stringify(jewel)}`);
    assert.equal(await focused(), 'roman-field', 'a chip keeps the focus in the field');
    await expectNoOverflow(g);
    await field.press('Enter');
    await g.waitForState("s => s.phase === 'reveal'");
    assert.equal((await snap(g)).last, 'accepted');
    // the reveal has no field (the phone's keyboard goes down and the result is seen whole); Next has the focus
    await g.page.waitForTimeout(150);
    assert.equal(await field.count(), 0, 'no field in the reveal');
    await g.page.locator('[data-testid="continue"][aria-disabled="false"]').waitFor();
    await g.page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'continue');
    // Next brings the field back with the focus, inside the tap (so a phone raises its keyboard), and Enter starts
    await g.page.locator('[data-testid="continue"]').click();
    await g.waitForState("s => s.phase === 'preview' && s.index === 1");
    assert.equal(await focused(), 'roman-field', 'the field is back with the focus');
    await g.page.locator('[data-testid="start"][aria-disabled="false"]').waitFor();
    await field.press('Enter');
    await g.waitForState("s => s.phase === 'answer'");
    s = await snap(g);
    assert.equal(s.romanText, '', 'a new prompt starts with an empty field');
    // typed fast, the field keeps exactly the letters typed (the game never writes its own spelling over them)
    await field.pressSequentially('hanumaan', { delay: 0 });
    await g.page.waitForTimeout(300);
    assert.equal(await field.inputValue(), 'hanumaan');
    await g.tap('clear');
    await g.waitForState("s => s.text === '' && s.romanText === ''");
    // letters typed with the focus elsewhere (a desktop) go to the field, not to the akṣara transliteration
    await g.page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await g.page.keyboard.type('gaja', { delay: 20 });
    await g.waitForState("s => s.text !== ''");
    assert.equal(await field.inputValue(), 'gaja');
    // सं: the akṣara keyboard, the entry kept; En: the field again, with the focus and the entry's spelling
    const word = (await snap(g)).text;
    await g.tap('kbd-sa');
    await g.waitForState('s => s.roman === false');
    assert.equal(await field.count(), 0);
    await g.page.locator('[data-testid="glide-keyboard"]').waitFor();
    assert.equal((await snap(g)).text, word, 'the word stays in the entry');
    await g.tap('kbd-en');
    await g.waitForState('s => s.roman === true');
    await g.page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'roman-field');
    assert.equal((await snap(g)).text, word, 'and back: the entry is kept');
    assert.notEqual(await field.inputValue(), '', 'the field holds the word in letters');
    await g.tap('clear');
    await g.waitForState("s => s.text === '' && s.romanText === ''");
    await g.tap('hint');
    await g.page.waitForTimeout(300);
    const after = await snap(g);
    if (after.text !== '') assert.equal(after.romanText, romanSpelling(after.text), 'the hint is in the field as typed letters');
    // the choice is the player's: the akṣara keyboard is still there after a reload
    await g.tap('kbd-sa');
    await g.waitForState('s => s.roman === false');
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="game-host"][data-game="shabda-sagara"]');
    await g.waitForState("s => s.phase === 'answer' || s.phase === 'home' || s.phase === 'preview'");
    assert.equal((await snap(g)).roman, false);
    g.expectClean();
    await g.close();
  });

  test('first visit: the title screen opens with Dive in view and no help sheet; ✕ there leaves without asking', async () => {
    const g = await openRoute('#/play/shabda-sagara?mode=daily&level=2', { width: 390, height: 844 });
    await g.page.waitForSelector('[data-testid="home"]');
    await g.page.waitForTimeout(400);
    assert.equal(await g.page.locator('[data-testid="help-sheet"]').isVisible(), false, 'no help sheet over a game that has its own title screen');
    const dive = g.page.locator('[data-testid="begin"]');
    assert.ok(await dive.isVisible(), 'Dive is drawn');
    assert.equal(await dive.evaluate((e) => getComputedStyle(e).opacity), '1');
    const title = await g.page.locator('.g-shabda-sagara__home-title').evaluate((e) => getComputedStyle(e).opacity);
    assert.equal(title, '1', 'the title is drawn');
    // nothing can be lost on the title screen: ✕ leaves at once, with no "Leave this game?"
    await g.tap('game-close');
    await g.page.waitForFunction(() => window.location.hash.startsWith('#/games'));
    g.expectClean();
    await g.close();
  });

  test('single-game build: the first visit opens on the title screen, no help sheet and no ✕ back to Samskuru', async () => {
    const g = await openRoute('#/play/shabda-sagara', { width: 390, height: 844 });
    // what tools/vercel-build.mjs puts in index.html when SAMSKURU_GAME is set; then a first visit (nothing stored)
    await g.page.addInitScript(() => {
      (window as unknown as { __SAMSKURU_GAME__: string }).__SAMSKURU_GAME__ = 'shabda-sagara';
    });
    await g.page.evaluate(() => {
      for (const k of Object.keys(window.localStorage)) if (!k.endsWith('onboarded')) window.localStorage.removeItem(k);
    });
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="home"]');
    await g.page.waitForTimeout(400);
    assert.equal(await g.page.locator('[data-testid="help-sheet"]').isVisible(), false, 'no help sheet');
    assert.ok(await g.page.locator('[data-testid="begin"]').isVisible(), 'Dive is in view');
    assert.equal(await g.page.locator('[data-testid="game-close"]').count(), 0, 'no ✕: the site is the game');
    assert.ok(await g.page.locator('[data-testid="game-help"]').isVisible(), 'help is still one tap away');
    g.expectClean();
    await g.close();
  });

  test('phones held sideways (640 × 360, 844 × 390): title screen, all five keyboard rows, ⏎ and the reveal are on screen', async () => {
    for (const viewport of [
      { width: 640, height: 360 },
      { width: 844, height: 390 },
    ]) {
      const g = await open({ mode: 'daily', level: 2, seed: 13, viewport });
      const onScreen = async (sel: string): Promise<void> => {
        const b = await g.page.locator(sel).first().boundingBox();
        assert.ok(b && b.y >= 0 && b.x >= 0 && b.y + b.height <= viewport.height + 0.5 && b.x + b.width <= viewport.width + 0.5, `${sel} on screen at ${viewport.width} × ${viewport.height}: ${JSON.stringify(b)}`);
      };
      await g.waitForState("s => s.phase === 'home'");
      for (const id of ['begin', 'mode-practice', 'level-up', 'level-down']) await onScreen(`[data-testid="${id}"]`);
      const s = await start(g);
      await g.page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
      for (const id of ['prompt', 'entry', 'kbd-mode', 'hint', 'pass', 'key-अ', 'key-क', 'key-ट', 'key-प', 'key-श', 'key-backspace', 'key-enter']) await onScreen(`[data-testid="${id}"]`);
      await expectNoOverflow(g);
      await answer(g, s.foam as string);
      for (const id of ['reveal', 'continue']) await onScreen(`[data-testid="${id}"]`);
      g.expectClean();
      await g.close();
    }
  });

  test('360 × 640: a hint under a prompt title that wraps to two lines is shown whole', async () => {
    // practice, not the daily: a daily's prompts follow the date, and some days have no two-line title at 360 px
    const g = await open({ mode: 'practice', level: 2, seed: 11, viewport: { width: 360, height: 640 } });
    let checked = 0;
    for (let i = 0; i < 7 && checked === 0; i++) {
      await start(g);
      const title = await g.page.locator('[data-testid="title"]').boundingBox();
      if (title && title.height > 30 && (await g.page.locator('[data-testid="hint"]').isEnabled())) {
        await g.tap('hint');
        await g.waitForState('s => s.hintStage === 1');
        if (await g.page.locator('[data-testid="hint"]').isEnabled()) {
          await g.tap('hint');
          await g.waitForState('s => s.hintStage === 2');
        }
        await g.page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
        const card = await g.page.locator('[data-testid="prompt"]').boundingBox();
        const hint = await g.page.locator('[data-testid="hint-text"]').boundingBox();
        const top = await g.page.locator('[data-testid="title"]').boundingBox();
        assert.ok(card && hint && top, 'card, hint and title are drawn');
        assert.ok(hint.y >= card.y && hint.y + hint.height <= card.y + card.height + 0.5, `the hint (${hint.y}–${hint.y + hint.height}) is inside the card (${card.y}–${card.y + card.height})`);
        assert.ok(top.y >= card.y - 0.5, 'the title is still in view above it');
        checked += 1;
      }
      await g.tap('pass');
      await g.tap('pass');
      await g.waitForState("s => s.phase === 'reveal'");
      await cont(g);
    }
    assert.ok(checked > 0, 'a dive with a two-line title and a hint was found');
    g.expectClean();
    await g.close();
  });

  test('a double tap cannot skip the reveal (second ⏎ lands on Next) or the next preview (second Next lands on Start)', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 12 });
    const s = await start(g);
    await typeWord(g, s.foam as string);
    await g.tap('key-enter');
    await g.waitForState("s => s.phase === 'reveal'");
    // force: a finger does not wait for the button to look enabled (Playwright would)
    await g.page.locator('[data-testid="continue"]').click({ force: true });
    await g.page.keyboard.press('Enter');
    await g.page.waitForTimeout(250);
    assert.equal((await snap(g)).phase, 'reveal', 'the reveal stays up');
    await cont(g);
    await g.waitForState("s => s.phase === 'preview'");
    await g.page.locator('[data-testid="start"]').click({ force: true });
    await g.page.waitForTimeout(150);
    assert.equal((await snap(g)).phase, 'preview', 'the preview stays up');
    await g.page.locator('[data-testid="start"][aria-disabled="false"]').click();
    await g.waitForState("s => s.phase === 'answer'");
    g.expectClean();
    await g.close();
  });

  test('swipe tip: one dismissable line on the first prompt, gone once a word is entered, never shown again', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42, viewport: { width: 360, height: 640 } });
    await start(g);
    await g.waitForState('s => s.tip === true');
    assert.match(await g.page.locator('[data-testid="swipe-tip"]').innerText(), /^Swipe across letters to type a word/);
    const enter = await g.page.locator('[data-testid="key-enter"]').boundingBox();
    assert.ok(enter && enter.y + enter.height <= 640 + 0.5, 'the tip takes no height');
    await typeWord(g, 'गजः');
    await g.waitForState('s => s.tip === false');
    await clearEntry(g);
    await g.page.waitForTimeout(100);
    assert.equal(await g.page.locator('[data-testid="swipe-tip"]').count(), 0, 'it does not come back');
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="game-host"][data-game="shabda-sagara"]');
    await start(g);
    await g.page.waitForTimeout(200);
    assert.equal(await g.page.locator('[data-testid="swipe-tip"]').count(), 0, 'once ever');
    g.expectClean();
    await g.close();
  });

  test('word lists that do not load: the title screen says so with Reload, also when a daily was being resumed', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42 });
    const s = await start(g);
    await answer(g, s.foam as string);
    await cont(g);
    // a pack chunk that cannot be had (the same path as a pack that fails the loader's checks: loadKosha rejects)
    await g.page.route(/\/chunks\/(pack|catalog)(\.columns)?-[^/]+\.js$/, (r) => r.abort());
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="load-failed"]', { timeout: 15000 });
    assert.ok(await g.page.locator('[data-testid="home"]').isVisible(), 'the title screen, not an empty sea');
    assert.ok(await g.page.locator('[data-testid="reload"]').isVisible(), 'a Reload button');
    assert.ok(await g.page.locator('[data-testid="begin"]').isDisabled(), 'Dive is off');
    assert.equal(await g.page.locator('[data-testid="game-error"]').count(), 0, 'no crash screen');
    // once the lists can be had again, Reload resumes the stored dive where it was
    await g.page.unroute(/\/chunks\/(pack|catalog)(\.columns)?-[^/]+\.js$/);
    await g.tap('reload');
    await g.waitForState("s => s.phase === 'preview' || s.phase === 'answer'");
    assert.equal((await snap(g)).index, 1, 'the daily resumes at its second prompt');
    await g.close();
  });

  test('Dive pressed before the word lists are in: the title stays, the button waits, and the dive starts when they arrive', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42 });
    await g.waitForState("s => s.phase === 'home'");
    let release: () => void = () => undefined;
    const gate = new Promise<void>((done) => (release = done));
    await g.page.route(/\/chunks\/(engine|pack|catalog)-[^/]+\.js$/, async (r) => {
      await gate;
      await r.continue();
    });
    await g.page.reload();
    await g.page.waitForSelector('[data-testid="begin"]');
    await g.tap('begin');
    await g.page.waitForSelector('[data-testid="begin"][aria-busy="true"]');
    assert.ok(await g.page.locator('[data-testid="home"]').isVisible(), 'the title screen stays while waiting');
    assert.ok(await g.page.locator('.g-shabda-sagara__wait').isVisible(), 'the button shows that it waits');
    release();
    await g.waitForState("s => s.phase === 'preview'", 15000);
    await g.page.unroute(/\/chunks\/(engine|pack|catalog)-[^/]+\.js$/);
    g.expectClean();
    await g.close();
  });
});
