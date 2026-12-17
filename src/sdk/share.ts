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

/**
 * Uses the Web Share API when present, else the clipboard. A share sheet the person cancels resolves to "failed" and
 * copies nothing; a share sheet the page is not allowed to open (a sandboxed frame such as a claude.ai artifact, where
 * `navigator.share` exists but always throws NotAllowedError) falls through to the clipboard.
 */
export async function share(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav && typeof nav.share === 'function') {
      try {
        await nav.share({ text });
        return 'shared';
      } catch (e) {
        if ((e as { name?: unknown } | null)?.name === 'AbortError') return 'failed';
        /* refused or broken: try the clipboard */
      }
    }
    if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
      try {
        await nav.clipboard.writeText(text);
        return 'copied';
      } catch {
        /* refused (a frame's permissions policy): try the copy command */
      }
    }
    if (copyCommand(text)) return 'copied';
  } catch {
    /* anything else */
  }
  return 'failed';
}

/** The older copy command on a hidden text box (works in frames where the Clipboard API is refused). */
function copyCommand(text: string): boolean {
  const doc = (globalThis as { document?: Document }).document;
  if (!doc?.body || typeof doc.execCommand !== 'function') return false;
  const box = doc.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;';
  const before = doc.activeElement as HTMLElement | null;
  doc.body.appendChild(box);
  try {
    box.select();
    box.setSelectionRange(0, text.length);
    return doc.execCommand('copy');
  } catch {
    return false;
  } finally {
    box.remove();
    before?.focus?.();
  }
}
