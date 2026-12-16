/**
 * The painted world behind the game: a sky with a sun disc and scalloped clouds, rows of scalloped waves,
 * and the sea below them. One element stays mounted for the whole session; the "camera" is a transform on
 * the world layer (home: sky in view; dive: under the surface). Everything moves by transform or opacity
 * only, is frozen by `.is-paused` on the game root, and has a still version under reduced motion (style.css).
 */
import { type ReactElement, memo } from 'react';
import type { TierId } from './content';
import { Emblem } from './emblems';

const P = 'g-shabda-sagara__';
/** Width of one wave scallop, px. The rows slide by exactly this much per loop. */
const BUMP = 40;
const ROW_W = 680;
const BUMPS = ROW_W / BUMP;

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
/** A band whose top edge is a row of half-circles. */
const WAVE_FILL = `M0 20${range(BUMPS)
  .map(() => 'a20 20 0 0 1 40 0')
  .join('')}V40H0Z`;
/** The inner arc painted inside every scallop. */
const WAVE_LINE = range(BUMPS)
  .map((k) => `M${k * BUMP + 8} 20a12 12 0 0 1 24 0`)
  .join('');
const RAYS = range(16)
  .map((k) => {
    const a = (k / 16) * Math.PI * 2;
    const x = (r: number): string => (Math.cos(a) * r).toFixed(1);
    const y = (r: number): string => (Math.sin(a) * r).toFixed(1);
    return `M${x(44)} ${y(44)}L${x(k % 2 === 0 ? 57 : 51)} ${y(k % 2 === 0 ? 57 : 51)}`;
  })
  .join('');

function Cloud({ n }: { n: number }): ReactElement {
  return (
    <div className={`${P}cloud-lane is-${n}`}>
      <svg className={`${P}cloud`} viewBox="0 0 120 48" focusable="false">
        <path d="M14 42a12 12 0 0 1 2-23.8A17 17 0 0 1 48 11a15 15 0 0 1 27 3 13 13 0 0 1 22 7.5A10.5 10.5 0 0 1 104 42Z" className={`${P}c-cloud`} />
        <path d="M30 28a8 8 0 0 1 14-4.5M60 24a8 8 0 0 1 14-3.5" className={`${P}l-sky`} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/**
 * @param rush  changes when the diver sinks: a short burst of streaks rushes upward (null: none).
 */
export const Scene = memo(function Scene({ rush }: { rush: number | null }): ReactElement {
  return (
    <div className={`${P}scene`} aria-hidden="true">
      <div className={`${P}world`}>
        <div className={`${P}sky`}>
          <Cloud n={0} />
          <Cloud n={1} />
          <Cloud n={2} />
          <div className={`${P}sun`}>
            <svg className={`${P}sun-rays`} viewBox="-60 -60 120 120" focusable="false">
              <path d={RAYS} className={`${P}l-sun`} strokeWidth="3" strokeLinecap="round" />
            </svg>
            <svg className={`${P}sun-disc`} viewBox="-60 -60 120 120" focusable="false">
              <circle r="36" className={`${P}c-sun`} />
              <circle r="27" className={`${P}l-sun2`} strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className={`${P}sea`}>
          <div className={`${P}bubbles`}>
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className={`${P}waves`}>
          {range(4).map((i) => (
            <svg key={i} className={`${P}wave is-${i}`} width={ROW_W} height="40" viewBox={`0 0 ${ROW_W} 40`} focusable="false">
              <path d={WAVE_FILL} className={`${P}wave-fill`} />
              <path d={WAVE_LINE} className={`${P}wave-line`} strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          ))}
        </div>
      </div>
      <div className={`${P}shafts`}>
        <i />
        <i />
      </div>
      <div className={`${P}abyss`} />
      {rush !== null ? (
        <div key={rush} className={`${P}rush`}>
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      ) : null}
    </div>
  );
});

/** What drifts at each depth: the sea, the upper worlds, the middle worlds, and the jewel-lit lowest ones. */
const DRIFT: readonly (readonly [TierId, TierId, TierId])[] = [
  [0, 2, 1],
  [2, 1, 3],
  [2, 3, 4],
  [5, 4, 5],
];

/**
 * A few emblems adrift behind the cards of the play screen. It fills its parent (the column left of the
 * gauge), sits under the opaque cards and takes no pointer events, so it is never under text or a tap.
 * @param zone  index of the world the diver is in (0 = the sea … 7 = the lowest).
 */
export const Drift = memo(function Drift({ zone }: { zone: number }): ReactElement {
  const set = DRIFT[zone >= 6 ? 3 : zone >= 3 ? 2 : zone >= 1 ? 1 : 0] ?? [0, 2, 1];
  return (
    <div className={`${P}drift`} aria-hidden="true">
      {set.map((tier, i) => (
        <span key={`${i}-${tier}`} className={`${P}drifter is-${i} ${tier === 2 ? 'is-swim' : tier === 5 ? 'is-glow' : 'is-bob'}`}>
          <Emblem tier={tier} />
        </span>
      ))}
    </div>
  );
});
