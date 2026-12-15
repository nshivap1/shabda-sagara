import { test } from 'node:test';
import assert from 'node:assert/strict';
import { type GameSession, expectNoOverflow, gameSuite } from '../../../tests/e2e/harness';

interface Snap {
  phase: 'pick' | 'preview' | 'answer' | 'reveal' | 'log';
  mode: string;
  level: number;
  pack: string;
  packs: string[];
  index: number;
  promptId: string | null;
  family: string | null;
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
  jewel: string | null;
  foam: string | null;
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
const MISS = '✖️';

async function typeWord(g: GameSession, word: string): Promise<void> {
  for (const k of keysOf(word)) await g.tap(`key-${k}`);
  await g.waitForState(`s => s.text === ${JSON.stringify(word)}`);
}
async function clearEntry(g: GameSession): Promise<void> {
  for (let i = 0; i < 40 && (await snap(g)).text !== ''; i++) await g.tap('key-backspace');
}
/** Preview → answering. */
async function start(g: GameSession): Promise<Snap> {
  await g.waitForState("s => s.phase === 'preview' || s.phase === 'answer'");
  if ((await snap(g)).phase === 'preview') await g.tap('start');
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

gameSuite('shabda-sagara', ({ open }) => {
  test('daily: seven jewels typed on the akṣara keyboard reach the dive log, 3 stars and a seven-emoji share', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42 });
    let first = await snap(g);
    assert.equal(first.phase, 'preview');
    assert.equal(first.family, 'cat', 'the first prompt is a vocabulary topic');
    const seen = new Set<string>();
    for (let i = 0; i < 7; i++) {
      const s = await start(g);
      assert.equal(s.index, i);
      assert.ok(s.timed && s.leftMs > 0 && s.leftMs <= 45000, 'level 2 has a 45 s clock');
      assert.ok(s.promptId && !seen.has(s.promptId), 'seven different prompts');
      seen.add(s.promptId as string);
      const after = await answer(g, s.jewel as string);
      assert.equal(after.last, 'accepted');
      assert.equal(after.tiers[i], 5);
      assert.equal(await g.page.locator('[data-testid="reveal"]').getAttribute('data-tier'), '5');
      assert.equal((await g.page.locator('[data-testid="reveal-points"]').innerText()).trim(), '+100');
      const cells = await g.page.locator('[data-testid="bank"] [data-testid^="bank-"]').count();
      assert.equal(cells, 6, 'the reveal shows how many answers each tier holds');
      await cont(g);
    }
    first = await snap(g);
    assert.equal(first.phase, 'log');
    assert.equal(first.points, 700);
    assert.equal(first.depth, 70000);
    assert.match(await g.page.locator('[data-testid="final-depth"]').innerText(), /70,000/);
    // the dive log opens at its top: the depth is on screen, not scrolled away
    const depthBox = await g.page.locator('[data-testid="final-depth"]').boundingBox();
    assert.ok(depthBox && depthBox.y >= 56 && depthBox.y < 400, `final depth at y=${depthBox?.y}`);
    assert.equal(await g.page.locator('[data-testid^="log-"]').count(), 7);
    assert.match(await g.page.locator('[data-testid="jewel-0"]').innerText(), /You found/);
    assert.equal(await g.page.locator('[data-testid^="show-jewel-"]').count(), 0, 'nothing to reveal when every jewel was found');
    await g.tap('more-0');
    assert.ok((await g.page.locator('[data-testid="samples-0"] li').count()) === 6, 'sample answers for all six tiers');
    await expectNoOverflow(g);
    await g.tap('finish');
    const rec = await g.expectResult();
    assert.equal(rec.result.outcome, 'won');
    assert.equal(rec.result.score, 700);
    assert.equal(rec.result.correct, 7);
    assert.equal(rec.stars, 3);
    assert.equal(rec.result.share, `${JEWEL.repeat(7)} · L2`);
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
    assert.match(await status.innerText(), /not in our lists/);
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
    assert.match(await status.innerText(), /does not score on this card|not on this card|cannot count it/);
    await clearEntry(g);

    // hint: meaning first, then first akṣara and length; only the first tap costs a hint
    assert.equal(s.hintsLeft, 2);
    await g.tap('hint');
    await g.waitForState('s => s.hintStage === 1 && s.hintsLeft === 1');
    assert.equal(await g.page.locator('[data-testid="hint-text"]').getAttribute('data-stage'), '1');
    await g.tap('hint');
    await g.waitForState('s => s.hintStage === 2 && s.hintsLeft === 1');
    assert.match(await g.page.locator('[data-testid="hint-text"]').innerText(), /begins with/);
    assert.ok(await g.page.locator('[data-testid="hint"]').isDisabled());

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
    assert.match(await status.innerText(), /Did you mean/);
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

    // pass takes two taps: nothing scored, the reveal says so and still shows the bank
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
    assert.equal(await g.page.locator('[data-testid="bank"] [data-testid^="bank-"]').count(), 6);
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
    const jewelRow = g.page.locator('[data-testid="jewel-1"]');
    assert.ok(!/The jewel|A jewel \(/.test(await jewelRow.innerText()), 'the jewel is not spoiled');
    await g.tap('show-jewel-1');
    assert.match(await jewelRow.innerText(), /jewel/i);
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
    // a recorded dive is read-only: its button leaves, it is not submitted a second time
    const plays = (): Promise<number> => g.page.evaluate(() => JSON.stringify(window.localStorage).split('"plays').length);
    const before = await plays();
    await g.tap('finish');
    await g.page.waitForSelector('[data-testid="game-host"]', { state: 'detached' });
    assert.equal(await g.page.locator('[data-testid="result"]').count(), 0);
    assert.equal(await plays(), before);
    g.expectClean();
    await g.close();
  });

  test('daily: everyone at a level gets the same seven prompts today', async () => {
    const a = await open({ mode: 'daily', level: 2 });
    const b = await open({ mode: 'daily', level: 2 });
    const sa = await snap(a);
    const sb = await snap(b);
    assert.ok(sa.promptId);
    assert.equal(sa.promptId, sb.promptId);
    assert.equal(sa.jewel, sb.jewel);
    await a.close();
    await b.close();
  });

  test('practice: pack picker, no clock, and the chosen pack decides the prompts', async () => {
    const g = await open({ mode: 'practice', level: 3, seed: 5 });
    let s = await snap(g);
    assert.equal(s.phase, 'pick');
    assert.deepEqual(s.packs, ['all', 'words', 'nouns', 'verbs']);
    await g.tap('pack-verbs');
    assert.equal(await g.page.locator('[data-testid="pack-verbs"]').getAttribute('aria-checked'), 'true');
    await g.tap('dive');
    await g.waitForState("s => s.phase === 'preview'");
    s = await snap(g);
    assert.equal(s.pack, 'verbs');
    assert.equal(s.timed, false);
    assert.equal(await g.page.locator('[data-testid="hud-time"]').count(), 0, 'no clock in practice');
    for (let i = 0; i < 7; i++) {
      s = await start(g);
      assert.ok(['lakara', 'dhatu', 'krt', 'upasarga'].includes(s.family as string), `verbs pack gave ${s.family}`);
      await answer(g, s.foam as string);
      await cont(g);
    }
    await g.tap('finish');
    const rec = await g.expectResult();
    assert.equal(rec.result.correct, 7);
    g.expectClean();
    await g.close();
  });

  test('level 1 offers only the mixed and the words pack', async () => {
    const g = await open({ mode: 'endless', level: 1, seed: 3 });
    const s = await snap(g);
    assert.equal(s.phase, 'pick');
    assert.deepEqual(s.packs, ['all', 'words']);
    await g.tap('dive');
    await g.waitForState("s => s.phase === 'preview'");
    assert.equal((await snap(g)).timed, true);
    await g.close();
  });

  test('physical keyboard: Roman letters become Devanagari, Enter submits and continues', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42, viewport: { width: 1280, height: 800 } });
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
    await g.page.keyboard.press('Enter');
    await g.waitForState("s => s.phase === 'preview' && s.index === 1");
    await g.page.keyboard.press('Enter');
    await g.waitForState("s => s.phase === 'answer'");
    await expectNoOverflow(g);
    g.expectClean();
    await g.close();
  });

  test('IAST script: prompts and answers are romanised, the keyboard stays Devanagari', async () => {
    const g = await open({ mode: 'daily', level: 2, seed: 42, script: 'iast' });
    const s = await start(g);
    const chip = await g.page.locator('[data-testid="prompt"] .g-shabda-sagara__chip').first().innerText();
    assert.ok(!/[ऀ-ॿ]/.test(chip), `prompt chip should be romanised, got ${chip}`);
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

  test('360 × 640: prompt, entry and all five keyboard rows fit without scrolling sideways', async () => {
    for (const level of [2, 4]) {
      const g = await open({ mode: 'daily', level, seed: 11, viewport: { width: 360, height: 640 } });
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
          await g.tap('hint');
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
});
