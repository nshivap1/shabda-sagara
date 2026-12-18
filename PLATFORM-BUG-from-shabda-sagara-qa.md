# Platform notes found while building and reviewing `shabda-sagara` (15 Dec 2026)

None of these blocks the game; each has a game-side workaround where one was needed. Platform folders were not
touched.

## 1. `GameHost` recomputes the daily's `dateKey` on every render

**Where:** `src/app/GameHost.tsx` (the `dateKey` / `seed` derivation near the top of the component, and the
`ctx` memo that depends on it).

**What happens:** a game that updates the hud ten times a second re-renders the host; when the wall clock
crosses local midnight during a daily, `dateKey` changes, the seed changes, and the running game is remounted
with tomorrow's seed. Repro in a browser test: shift `Date` by 24 h in the middle of a prompt — within 1.5 s the
round index goes back to 0 with a new prompt.

**Suggested fix:** freeze `dateKey` (and the seed) when the game is launched (`useState(() => todayKey())` or a
ref), so a daily that was started on one day finishes as that day's daily.

**Game-side:** `shabda-sagara` stores its daily under `daily:<level>` together with the day's seed and refuses
to restore a record of another day, so nothing is corrupted; the dive in progress is still lost at midnight.

## 2. `Sheet` has no focus trap

Four Tabs from the open help sheet land on `game-close` behind it; Enter there leaves the game. A focus trap
(or `inert` on the stage while a sheet is open) would fix it for every game.

**Game-side:** `shabda-sagara` ignores its own key handlers while `ctx.isPaused()`.

## 3. `AksharaKeyboard`: a vowel after a consonant joins it, and nothing on screen says so

First-time players at 360 px did not discover that क then आ gives का (the vowel row keeps showing independent
vowels). A one-time coach mark, or switching the vowel row to mātrā glyphs on a dotted circle while the entry
ends in a consonant, would help every typing game.

**Game-side:** the rule is step 2 of the game's how-to-play.

## 4. Leaving a daily

The shell's "leave the game?" dialog says progress will be lost. For games that persist a daily in progress
(this one, and others) the text is wrong; a manifest flag or a `ctx` call that lets a game say "I resume" would
let the shell word it correctly.

## 5. Layout measurement in e2e

Right after a phase change that mounts `AksharaKeyboard`, one frame is laid out with the previous phase's
metrics (seen as a 29 px taller card for a single frame at 360 × 640, reduced motion on). The spec for this game
waits two animation frames before measuring. `varna-gola`'s known flake in STATUS.md ("a layout measurement
taken before the field had settled") looks like the same thing; a `settled()` helper in `tests/e2e/harness.ts`
would remove the need for per-game waits.

## 6. Platform edits made for `shabda-sagara` v2.1 (code round 3, 16 Dec 2026)

Decision D7 of the fix list allows minimal platform edits guarded so that the multi-game app behaves exactly as
before unless a game opts in through its manifest, or the build is a single-game build. Every edit below is one
of those two. Verified after the edits: `node tools/test.mjs contract` 366/366, `node tools/test.mjs unit sdk/`
242/242, `node tools/test.mjs e2e akshara-paricaya` 4/4, `… smrti-yugala` 3/3, `… shabda-sagara` 20/20.

| File | Edit | Guard | Why (fix list / UX review) |
|---|---|---|---|
| `src/sdk/types.ts` | `GameManifest.titleScreen?: boolean` and `GameManifest.firstDay?: string` (both optional, documented) | absent = old behaviour | P0-1 help sheet over the title screen; P1-6 two dive numbers |
| `src/sdk/testing.ts` | `validateManifest`: a `firstDay` that is present must be `YYYY-MM-DD` | only when present | keeps the new field honest |
| `src/sdk/share.ts` | `standaloneGame()` (reads `window.__SAMSKURU_GAME__`, null in the app); `dailyNumber(manifest, dateKey)` (counts from `firstDay` when present, else `puzzleNumber`); `shareText` uses `dailyNumber` and ends with the page's own address when `standaloneGame()` is the game, else the old `APP_URL/#/play/<id>` link | `firstDay` opt-in; single-game build only | P1-6 one number; P1-7 share link of the standalone site |
| `src/app/GameHost.tsx` | (a) no automatic How to play on first launch when `manifest.titleScreen`; (b) the Help sheet omits the level / mode pills and the "already played today" line when `titleScreen`; (c) ✕ asks "Leave this game?" only while the game reports `hud.progress` when `titleScreen` (a title screen has nothing to lose); (d) single-game build: `exit` restarts the game at its own route (new session) instead of opening the catalogue, the result screen's exit button says "Back"; (e) single-game build of a `titleScreen` game: no ✕ in the bar | `titleScreen` opt-in; single-game build | P0-1; P1-7 (✕ → Samskuru onboarding, "Leave this game?" on a title screen); review copy list (pills, already-played line) |
| `tools/vercel-build.mjs` | single-game branch only: the inline start script also sets `window.__SAMSKURU_GAME__`; tab title is "<sa> · <iast>" without "— Samskuru", description the tagline; `dist/manifest.webmanifest` gets the game's `name`, `short_name`, `description` | `SAMSKURU_GAME` set | P1-7 web manifest installs as संस्कुरु; tab title |

Effect on other standalone deployments (e.g. `ramayana-yatra` with `SAMSKURU_GAME`): their tab title and web
manifest now carry the game's name, the share link points at their own site, and ✕ / "Back to games" restart the
game instead of opening the Samskuru catalogue (they keep ✕, since they do not set `titleScreen`). Not tested in a
browser for those games.

Still open, not done (would change shell behaviour for every game): the shell's timer pill duplicates the
game's own ring during play (UX P2-5); the result screen (XP, streak, badges) still follows the game's own dive
log in the standalone site; the leave sheet's "Your progress in this round will be lost." is wrong for a daily
that resumes (§4); a focus trap for `Sheet` (§2).

## 7. Platform edits for `shabda-sagara` performance (code round 4, 16 Dec 2026)

| File | Edit | Guard / effect on other games | Why (review-perf-v2.md) |
|---|---|---|---|
| `tools/build.mjs` | esbuild `charset: 'utf8'`: Devanagari stays UTF-8 in the output instead of `\uXXXX` | build-wide. Module scripts are always decoded as UTF-8 and `public/index.html` declares utf-8. Contract 366/366 and both reference e2e green after it | P2-9: every chunk with Sanskrit about half the raw bytes (word pack 2.09 → 1.28 MB), less to scan and compile |
| `src/app/audio.ts` | new `primeAudio()` (creates the AudioContext; it starts suspended and the first sound inside a tap resumes it, as before) | additive | P1-4: the context was created inside the first tap (≈ 200 ms at 4× CPU) |
| `src/app/App.tsx` | calls `primeAudio()` in an idle callback (fallback 2 s timeout) while the sound setting is on | every game: the context exists before the first tap instead of being made in it. Chrome may log a console *warning* (not an error) that a context made before a gesture starts suspended | P1-4 |
| `tools/vercel-build.mjs` | single-game branch only: `<link rel="modulepreload">` for the game's chunk and the chunks it imports statically; the body-font `<link rel="preload">` is removed from that build's `index.html` | `SAMSKURU_GAME` set only | P1-2: no html → app.js → Game waterfall; the 352 KB font no longer competes with the title's script |

Fonts were not subset: the transfer budget is met without it (see `notes/code-round4.md`), and subsetting the shared
TTFs would need a shaping pixel-diff over all games.

## 8. `share()` gave up when the share sheet was refused (16 Dec 2026, v3)

Found when the owner pressed Share in the claude.ai test build: that page runs in a sandboxed frame where
`navigator.share` exists but always throws `NotAllowedError`, and `share()` returned `'failed'` without trying the
clipboard. Every game whose result screen shares through `@sdk` had the same failure inside such a frame.

| File | Edit | Effect on other games |
|---|---|---|
| `src/sdk/share.ts` | a share sheet that throws anything but `AbortError` now falls through to `navigator.clipboard.writeText` | a cancelled sheet still copies nothing (unchanged); a refused or broken one now copies. Same return values. |
| `src/sdk/share.test.ts` | one test: refused sheet → `'copied'` | — |

`shabda-sagara` itself no longer calls `share()`: as Krillion, its dive log has **Copy result** (clipboard, then the
copy command, then a box to copy by hand; `src/games/shabda-sagara/card.ts`).

## 9. Platform edits for typing in English as the default (17 Dec 2026, v2.5)

| File | Edit | Effect on other games |
|---|---|---|
| `src/ui/RomanInput.tsx` | `autoFocus` focuses in a layout effect (was a passive effect) | none outside this game (its only user). React runs it within the tap that mounted the field, so iOS raises its keyboard. |
| `tests/e2e/harness.ts` | `OpenOptions.storage`: localStorage entries written before the first load (once per tab, so a test's own reload keeps the game's changes) | additive; unused by other suites |

The shell itself still sizes `.app` with `100dvh`, which a phone keyboard does not shrink; a game with a text field
keeps it in the top half of the screen (as this one does) or reads `window.visualViewport`.
