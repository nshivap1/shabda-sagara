# CSS for glide typing (to merge into `style.css`)

`GlideKeyboard.tsx` sets the layout its gestures depend on inline (`position: relative` and
`touch-action: none` on the pad while it is live; the trail overlay's absolute box and
`pointer-events: none`), so it works before this is merged. Everything visible is here: design
tokens only, every selector under `.g-shabda-sagara`. Reduced motion needs nothing extra: the one
transition is shortened by the platform's global reduced-motion rule in `ui.css`.

Markup: `.g-shabda-sagara__glide` (wrapper, replaces the bare `.sk-kbd` as the flex item) →
`.g-shabda-sagara__glide-strip` (always present while glide is on, so the keys never move) →
`.g-shabda-sagara__glide-word` buttons (`.is-picked` = the candidate in the entry) ·
`.g-shabda-sagara__glide-pad` → `.sk-kbd` + `svg.g-shabda-sagara__glide-trail > polyline`.

Since v4 (swipes add to the entry) each button shows the whole entry its candidate would make. After a swipe
that continued an entry, a result longer than six akṣaras is shown as a plain "…" text node followed by the
`SaText` of its last five akṣaras (the button's `aria-label` is the whole word): the candidates differ at the
end, which `text-overflow: ellipsis` would clip. No rule below changes for this; the "…" takes the button's
colour and font size.

v4.1: the keyboard measures the buttons and asks `stripLabels` for shorter labels until none overflows (so the
"…" may lead any label, in either script). A word *beginning* ends in a trailing "…" and carries
`data-part="true"`; a new word offered as a replacement starts with "↺ " and carries `data-replace="true"` (style
them later if wanted; text alone carries the meaning). A swipe that matched nothing leaves
`<span role="status" data-testid="glide-miss">no word on that path</span>` in the strip (inline tokens:
`--ink-3`, `--fs-sm`, italic) and turns the trail's stroke `var(--bad)` until it fades.

```css
/* Glide typing (GlideKeyboard.tsx): suggestion strip and trail. */
.g-shabda-sagara .g-shabda-sagara__glide { flex: none; display: grid; gap: var(--s-1); min-width: 0; }
.g-shabda-sagara .g-shabda-sagara__glide-strip { display: flex; justify-content: center; gap: var(--s-2); height: 34px; min-width: 0; }
.g-shabda-sagara .g-shabda-sagara__glide-word { flex: 0 1 auto; min-width: 64px; max-width: 46%; height: 34px; padding: 0 var(--s-3); border: 2px solid var(--line-strong); border-radius: var(--r-pill); background: var(--surface); color: var(--ink-2); font-size: var(--fs-md); font-weight: 700; line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
.g-shabda-sagara .g-shabda-sagara__glide-word .sk-sa { line-height: 1.4; }
.g-shabda-sagara .g-shabda-sagara__glide-word.is-picked { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-ink); }
.g-shabda-sagara .g-shabda-sagara__glide-strip.is-ambiguous .g-shabda-sagara__glide-word:not(.is-picked) { border-color: var(--accent); }
.g-shabda-sagara .g-shabda-sagara__glide-word:disabled { opacity: 0.4; cursor: default; }
.g-shabda-sagara .g-shabda-sagara__glide-trail polyline { stroke: var(--accent); stroke-width: 7px; stroke-linecap: round; stroke-linejoin: round; opacity: 0.5; }
.g-shabda-sagara .g-shabda-sagara__glide-trail[data-fading='true'] { opacity: 0; transition: opacity var(--t-med) var(--ease); }
```

The strip reserves 34 px + a 4 px gap above the keys at all times. If the 360 × 640 layout cannot
spare 38 px, use this instead of the second rule: the strip then takes no room until a swipe, at
the cost of the keys moving down by 38 px the first time it appears (and back when it goes):

```css
.g-shabda-sagara .g-shabda-sagara__glide-strip { display: flex; justify-content: center; gap: var(--s-2); height: 0; min-width: 0; overflow: hidden; }
.g-shabda-sagara .g-shabda-sagara__glide-strip.is-shown { height: 34px; }
.g-shabda-sagara .g-shabda-sagara__glide:not(:has(.is-shown)) { gap: 0; }
```

The same rules, as used by the lab page that produced the screenshots: `.e2e/glide-lab/glide.css`.
