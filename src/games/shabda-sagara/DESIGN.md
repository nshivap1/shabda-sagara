# Śabdasāgaraḥ — look, motion and copy

How the game looks and moves, and the rules its words follow. The rules of play are in `PRD.md`; this file
covers `Game.tsx` (screens), `Home.tsx` (title screen), `Scene.tsx` (the painted world), `emblems.tsx` (drawings)
and `style.css`.

## Art direction

The ocean of the Purāṇas, drawn the way water is drawn in Indian miniature painting: flat shapes, no outlines
around forms, pattern instead of shading.

- **Water** is rows of half-circle scallops with one inner arc each, four rows deep, each row a shade darker and
  sliding at its own speed. Below them the sea is a plain gradient that an overlay darkens with depth.
- **Sky**: a sun disc with a ring and short rays that sits on the horizon, and three clouds built from circles
  on a flat base with two curl lines.
- **Emblems**, one per tier, each a few flat shapes: three bubbles (foam), a ribbed fan (shell), a fish with a
  gold tail, a branching coral, a pearl in an open gold shell, a faceted jewel. Nothing found is two broken
  rings. On cards an emblem sits on a round sea-coloured **medallion** with a gold rim, so the same drawing reads
  on white paper and on dark water.
- **The diver** is a small head-first figure, gold head and arms, pale body: the "you" marker of the gauge and
  the arrival mark of the dive log.
- **The lower worlds**: the deeper the dive, the darker the water (indigo to near-black). From the sixth world
  down the drifting emblems are jewels that glow and fade, after the texts' picture of Pātāla lit by the jewels
  of the nāgas. The worlds are only ever named by their own names and "lower world".
- Emoji stay where the share card uses them (the seven progress marks, the dive-log rows), so what a player
  shares matches what the game showed.

### Colour

Only design tokens. `style.css` mixes a small scene palette from them on the game root (`--g-*`): the game's
accent family (indigo) for water, gold for the sun, rims, the Dive button and the diver, rose for coral.
Tokens flip between themes, so the palette is defined twice: a day sea for the light theme and a night sea for
the dark theme (`:root[data-theme='dark'] .g-shabda-sagara`). Text on water uses `--g-on-sea`, which is light in
both themes. Cards keep `--surface` and `--ink`.

The drawings carry no colours: every SVG shape has a class (`…__c-gold`, `…__l-foam`, …) that `style.css` fills.

### Type

The title uses the platform's verse face (`<SaText shloka>`), so it is romanised in IAST mode like every other
Sanskrit string. Sanskrit comes only from `content.ts` (`TITLE_SA`, `TIERS`, `ZONES`) and the packs.

## Screens

| Screen | What is on it |
|---|---|
| Title | sky, sun, waves; the title, "Ocean of Words", one line of rules with the level's real clock; **Dive**; under it the daily's "Dive #N" (N counts from the manifest's `firstDay`, 2026-12-15 = #1, the same number as the share card) and the best depth, nothing else (the mode is named once, in the mode switch); the six medallions with their points; mode switch; "‹ Level 2 ›"; packs (endless and practice) |
| Play | depth and world top left, seven marks top right; the prompt card (one sentence, its chip running on after the last word; `?` opens the note; a hint appears as one faint line); the depth gauge on the right edge; status line with the keyboard switch (सं | En), the hint and pass buttons (the first time the akṣara keyboard is up, the status line holds "Swipe across letters to type a word ✕" and a see-through fingertip draws जलम् over the keys until they are touched); countdown ring and entry; the English field with its chips (the default; no field in a reveal) or the akṣara keyboard |
| Reveal | medallion, tier name large with its English word small, the word with its own meaning (a meaning that only repeats the prompt is left out), "+60 · 6,000 yojanas", for a kośa-only word a small "KOŚA" mark and, when there is one, a locus a reader can look up ("Amarakośa 2.5.1", "Rāmāyaṇa"), a gold banner when a new world is reached; **Next** (armed after 900 ms). No tier remarks. |
| Dive log | the diver arriving, total depth large, the world, eight dots for the worlds, the seven emoji; seven rows (emoji · word · its own meaning · points); each row's 💎 shows the jewel and ▾ shows the prompt and how its answers split over the tiers; **Share**, **Finish** on a backing of their own at the bottom (a finished daily: **Back**, to the title screen) |

The title screen is a UI phase (`home` in `Game.tsx`), not a state of `logic.ts`. It is shown for a dive that
has not begun; a daily with any logged event, or a finished one, goes straight in; the log's Back of a finished
daily returns to it. The manifest's `titleScreen` tells the shell that this screen carries the rules: no help
sheet opens by itself, ✕ here leaves without asking, and the game's own site has no ✕ at all. The pack picker that
`logic.ts` calls `pick` is part of it. Mode and level are routes: the links carry
`#/play/shabda-sagara?mode=…&level=…` (plus `e2e`, `seed`, `script`, `labs` when present) and the shell's router
follows them; `Game.tsx` keys the session on mode, level and seed so the game remounts even when the seed
stays the same.

Points are not repeated in the play area: the shell's top bar shows them, right above the depth.

### Layout rules

- 360 × 640: all five keyboard rows and ⏎ on screen in every state (worst ⏎ bottom 622 px). The column is: top
  (36 px), the middle (flexible; the prompt card can shrink and scroll inside it), status row (44 px), entry row
  (48 px), swipe strip (38 px), keyboard.
- Height ≤ 700 px: the title is 18 px with a 1.2 line height and the chip runs on after its last word, so a
  two-line title, chip and two-line hint fit the card (at 360 × 640 the card is at most 113 px); a new hint is
  also scrolled into view inside the card.
- Landscape phones (`orientation: landscape` and height ≤ 500 px): play is a two-column grid (`.g-shabda-sagara__mid`
  and `__main` become `display: contents`): depth, card, status, entry left; the keyboard right, keys 40 px high
  at height ≤ 400; the reveal and Next right; the gauge and drifters hidden. The title screen gets a 112 px sky,
  a smaller sun to the right, Dive, number and medallions in the left column and the mode switch, level, swipe
  switch and packs in the right. Checked at 640 × 360 and 844 × 390, light and dark.
- The gauge is 22 px wide with ticks only below 380 × 700; from there up it is 82 px wide and names all eight
  worlds. The current world is always named top left.
- The drifting emblems live in a layer that fills only the column left of the gauge, behind the opaque cards,
  with `pointer-events: none`: never under text, never in the way of a tap.

## Motion

Transform and opacity only. The 48 px countdown ring changes `stroke-dashoffset` once a second with no
transition (one repaint of one small layer a second, no main-thread animation). All loops are CSS animations.

- **Paused** (`usePaused()`: help or leave sheet): the root gets `.is-paused`, which sets
  `animation-play-state: paused` on everything except the title screen's one-shot entrance (sun, title, rule,
  Dive, number, medallions, controls): under a sheet the title is still drawn, never held at its empty first
  frame. The clocks already stop through the platform hooks.
- **Off screen**: once the dive has begun the sky, sun, clouds and waves are above the view; their loops stop
  (`animation: none` outside `--home`) and start again on the title screen. While answering 11 animations run
  (bubbles, shafts, drifters, the diver), none off screen.
- **Arming**: Next ignores input for 900 ms after a verdict and Start for 900 ms after Next (`aria-disabled`
  meanwhile), so a double tap cannot skip the reveal or the preview.
- **Reduced motion** (the setting or the OS preference): the design system cuts every animation and transition
  to 1 ms, so one-shot animations land on their last frame. `style.css` additionally stops every loop on a
  composed still frame, removes bubbles, streaks and rings, and zeroes every delay. In script, the descent from
  the title screen and the count-ups are skipped.

| What | When | How long | Reduced motion |
|---|---|---|---|
| Sun rises, title, rule, button, medallions, controls come in | title screen opens | 1.4 s sun; 0.5–0.7 s each, staggered to 0.56 s | all in place at once |
| Wave rows slide, the wave band swells | title screen (and the first part of the descent) | loops of 7, 10, 13, 17 s; swell 5 s | still |
| Clouds drift, sun rays turn | title screen | 100–140 s per crossing; 90 s per turn | still, clouds placed |
| Descent: controls fade up and out, the camera moves from the sky to under the surface, streaks rush up | Dive pressed | 820 ms, then the first prompt | instant |
| Three dots wait in the Dive button | Dive pressed before the word lists are in | 0.9 s fade loop, until the dive is set up | still |
| Bubbles rise, light shafts sway | under water | 11–16 s; 9–12 s | bubbles removed, shafts still |
| Drifters: a fish swims across, shells and coral bob, jewels glow | play, behind the cards | 34 s; 5–7 s; 2.6 s | still |
| Prompt card, hint line, status line slide in | new prompt, hint, refusal | 220 ms | instant |
| Refused entry shakes | refusal | 420 ms | instant |
| Countdown ring steps down once a second, with the number (no transition: one small repaint a second); pulses in red | answering; last 10 s | per second | no pulse |
| Diver treads water on the gauge | play | 2.4 s loop | still |
| Reveal: card drops in, medallion spins and settles, lines rise one by one | answer accepted | card 420 ms, medallion 380 ms, lines to 0.7 s | instant |
| Pearl and jewel: two rings ping out from the medallion | tiers 4 and 5 | 2 × 1.2 s | removed |
| Sink: the diver slides down the gauge, the depth counts up, the water darkens, streaks rush up | 450 ms after the reveal opens | 900 ms | instant |
| World banner pops | after the sink (1.3 s) | 420 ms | instant |
| A finished mark pops | each prompt | 220 ms | instant |
| Arrival: the diver drops in, two rings ping, depth counts up, rows rise in turn | dive log opens | 0.7 s; 2 × 1.2 s; 0.9 s; rows to 1.1 s | instant |

## Copy

- The play screen shows the prompt sentence and nothing else until something happens.
- A refusal is four words or fewer: "Not on the list." "Already used." "Another ending." "Filed under Animals."
  "Not on this card." "Check the spelling." "Not a whole word."
- A suggestion is "Did you mean X?" and one **Yes** button.
- No sentence longer than nine words; no rule is explained during play, except the once-only swipe tip. The
  prompt's own small print is behind the card's `?`; the rules are in the shell's How to play (description and
  three steps, 27 words, no level or mode pills), opened only by the bar's `?`.
- No tier remarks on the reveal (the tier's name says it); an unanswered prompt in the result list is
  "<label> · missed".
- The live region (`ctx.announce`) and `aria-label`s stay informative: they say what the short text leaves out
  (why a word was refused, that a yes costs one tier, the depth and world reached).
- The play and reveal screens show only `title`, `head` and `note` of a prompt (the dive log adds its tier
  counts and sample answers), so a new content model changes little here.
