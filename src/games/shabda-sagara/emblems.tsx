/**
 * The game's own drawings: one emblem per tier, the miss mark and the diver. Flat vector shapes in the
 * manner of miniature-painting water creatures; every fill and stroke is a class coloured from design
 * tokens in style.css (no colours here). All of it is decoration: the caller hides it from screen readers.
 */
import type { ReactElement } from 'react';
import { cx } from '@ui';
import type { TierId } from './content';

const P = 'g-shabda-sagara__';
/** Fills. */
const C = { foam: `${P}c-foam`, gold: `${P}c-gold`, gold2: `${P}c-gold2`, pearl: `${P}c-pearl`, sea: `${P}c-sea` } as const;
/** Lines. */
const L = { foam: `${P}l-foam`, gold: `${P}l-gold`, gold2: `${P}l-gold2`, sea: `${P}l-sea`, rose: `${P}l-rose` } as const;

function Foam(): ReactElement {
  return (
    <>
      <circle cx="19" cy="29" r="10" className={L.foam} strokeWidth="2.5" />
      <path d="M13 27a6.5 6.5 0 0 1 5-5" className={L.foam} strokeWidth="2" strokeLinecap="round" />
      <circle cx="33" cy="17" r="6.5" className={L.foam} strokeWidth="2.5" />
      <circle cx="35.5" cy="34" r="4" className={L.foam} strokeWidth="2" />
      <circle cx="23" cy="9" r="2.2" className={C.foam} />
    </>
  );
}

function Shell(): ReactElement {
  return (
    <>
      <path d="M24 41 7 25A18 18 0 0 1 41 25Z" className={C.pearl} />
      <path d="M24 40 12.5 18M24 40 18 14.5M24 40V13M24 40l6-25.5M24 40l11.5-22" className={L.sea} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M19 40h10l-2 4.5h-6Z" className={C.gold} />
    </>
  );
}

function Fish(): ReactElement {
  return (
    <>
      <path d="M33 24 44 14c-1.6 6-1.6 14 0 20Z" className={C.gold} />
      <path d="M17 15.5c3-4.2 7-4.6 10-3l-3 4.6Z" className={C.gold} />
      <path d="M6 24C12 13 27 12 35 24 27 36 12 35 6 24Z" className={C.foam} />
      <circle cx="13" cy="22.5" r="1.8" className={C.sea} />
      <path d="M18 18.5c2 3.5 2 7.5 0 11" className={L.sea} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22.5 21a3 3 0 0 0 0 6M27 21a3 3 0 0 0 0 6" className={L.sea} strokeWidth="1.3" strokeLinecap="round" />
    </>
  );
}

function Coral(): ReactElement {
  return (
    <>
      <path d="M13 44c3-4.5 19-4.5 22 0Z" className={C.gold2} />
      <path d="M24 42V10M24 34l-9-8v-8M24 30l9-7v-9M15 22l-5-4M33 19l5-4M24 17l-4.5-4" className={L.rose} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="15" cy="17" r="1.5" className={C.foam} />
      <circle cx="33" cy="13" r="1.5" className={C.foam} />
      <circle cx="24" cy="9.5" r="1.5" className={C.foam} />
    </>
  );
}

function Pearl(): ReactElement {
  return (
    <>
      <path d="M8 23A16.5 14 0 0 1 40 23Z" className={C.gold2} />
      <circle cx="24" cy="24" r="7.5" className={C.pearl} />
      <path d="M20 22.5a4.5 4.5 0 0 1 3.5-3" className={L.gold} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5 27h38c-2 9-9.5 14-19 14S7 36 5 27Z" className={C.gold} />
      <path d="M14 29c1 4.5 3 8 5.5 10.5M24 29v12M34 29c-1 4.5-3 8-5.5 10.5" className={L.gold2} strokeWidth="1.4" strokeLinecap="round" />
    </>
  );
}

function Jewel(): ReactElement {
  return (
    <>
      <path d="M15 9h18l8 10-17 22L7 19Z" className={C.gold} />
      <path d="M15 9 7 19h10ZM33 9l8 10H31Z" className={C.gold2} />
      <path d="M17 19h14L24 41Z" className={C.pearl} opacity="0.55" />
      <path d="M15 9h18l-2 10H17Z" className={C.pearl} opacity="0.28" />
      <path d="M15 9h18l8 10-17 22L7 19ZM7 19h34M15 9l2 10 7 22 7-22 2-10" className={L.sea} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M41 5v6M38 8h6M8 33v4M6 35h4" className={L.gold} strokeWidth="1.5" strokeLinecap="round" />
    </>
  );
}

function Miss(): ReactElement {
  return (
    <>
      <circle cx="24" cy="24" r="15" className={L.foam} strokeWidth="2" strokeDasharray="5 6" opacity="0.75" />
      <circle cx="24" cy="24" r="7" className={L.foam} strokeWidth="2" opacity="0.5" />
    </>
  );
}

const DRAW: readonly (() => ReactElement)[] = [Foam, Shell, Fish, Coral, Pearl, Jewel];

/** The drawing for a tier (`null`: nothing found). */
export function Emblem({ tier, className }: { tier: TierId | null; className?: string }): ReactElement {
  const Draw = tier === null ? Miss : (DRAW[tier] ?? Miss);
  return (
    <svg className={cx(`${P}emblem`, className)} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <Draw />
    </svg>
  );
}

/** An emblem on a round sea-coloured disc with a gold rim, so it reads on a card and on the water alike. */
export function Medal({ tier, className }: { tier: TierId | null; className?: string }): ReactElement {
  return (
    <span className={cx(`${P}medal`, tier === null ? 'is-miss' : `is-t${tier}`, className)} aria-hidden="true">
      <Emblem tier={tier} />
    </span>
  );
}

/** The diver, head first: the "you" marker of the depth gauge. */
export function Diver({ className }: { className?: string }): ReactElement {
  return (
    <svg className={cx(`${P}diver`, className)} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M10.4 5 8 2M13.6 5 16 2" className={L.foam} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 16c-2.6-3-3-7-1.6-11h3.2c1.4 4 1 8-1.6 11Z" className={C.foam} />
      <path d="M8.5 15 12 22l3.5-7" className={L.gold} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="18" r="3.2" className={C.gold} />
    </svg>
  );
}
