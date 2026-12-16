/** Share-card text for daily puzzles (Wordle-style). */
import type { GameManifest, SessionResult } from './types';
import { daysBetween, puzzleNumber } from './rng';

export const APP_URL = 'https://samskuru.vercel.app';

/**
 * The game id of a single-game build (tools/vercel-build.mjs with SAMSKURU_GAME sets `window.__SAMSKURU_GAME__`),
 * or null in the Samskuru app.
 */
export function standaloneGame(): string | null {
  const id = (globalThis as { __SAMSKURU_GAME__?: unknown }).__SAMSKURU_GAME__;
  return typeof id === 'string' && /^[a-z0-9-]+$/.test(id) ? id : null;
}

/** The link a share card ends with: this site itself in a single-game build of the game, else the game in the Samskuru app. */
function linkFor(id: string): string {
  const loc = (globalThis as { location?: { protocol?: string; origin?: string; pathname?: string } }).location;
  if (standaloneGame() === id && loc && /^https?:$/.test(loc.protocol ?? '') && loc.origin) return `${loc.origin}${loc.pathname ?? '/'}`;
  return `${APP_URL}/#/play/${id}`;
}

/** The number of a daily: counted from the game's own `firstDay` when it has one, else from the platform's epoch. */
export function dailyNumber(manifest: Pick<GameManifest, 'firstDay'>, dateKey: string): number {
  return manifest.firstDay ? Math.max(1, daysBetween(manifest.firstDay, dateKey) + 1) : puzzleNumber(dateKey);
}

export function shareText(manifest: Pick<GameManifest, 'title' | 'id' | 'firstDay'>, result: Pick<SessionResult, 'share' | 'summary' | 'score'>, dateKey: string, daily: boolean, streak: number): string {
  const lines: string[] = [];
  const head = daily ? `${manifest.title.sa} #${dailyNumber(manifest, dateKey)}` : manifest.title.sa;
  lines.push(result.summary ? `${head} · ${result.summary}` : `${head} · ${result.score}`);
  if (result.share) lines.push(result.share.trim());
  if (streak > 1) lines.push(`🔥 ${streak}`);
  lines.push(linkFor(manifest.id));
  return lines.join('\n');
}

/** Uses the Web Share API when present, else clipboard. Resolves to how it was delivered. */
export async function share(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav && typeof nav.share === 'function') {
      await nav.share({ text });
      return 'shared';
    }
    if (nav?.clipboard) {
      await nav.clipboard.writeText(text);
      return 'copied';
    }
  } catch {
    /* user cancelled or permission denied */
  }
  return 'failed';
}
