/**
 * The result card, as Krillion copies it: "‹name› #‹dive› 🌊 ‹points›", then one emoji per prompt, then a link a friend
 * can open (only where there is one). Copied with "Copy result"; no share sheet, as in Krillion.
 */
import { APP_URL, standaloneGame } from '@sdk';

/** The game's signature on the card, as Krillion's 🦐. */
export const SIGN = '🌊';

/** The card's text. `dive` is the daily's number, or null for an endless or practice dive (Krillion writes ∞). */
export function resultCard(name: string, dive: number | null, points: number, emoji: string, link: string | null): string {
  const lines = [`${name} ${dive === null ? '∞' : `#${dive}`} ${SIGN} ${points}`, emoji];
  if (link) lines.push(link);
  return lines.join('\n');
}

/**
 * The link the card ends with: in a single-game build, this site itself, but only when the page is the whole window (a
 * page shown inside a frame, such as a claude.ai test build, has no address a friend could open, so the card carries no
 * link); in the Samskuru app, the game there.
 */
export function cardLink(id: string): string | null {
  const g = globalThis as { location?: { protocol?: string; origin?: string; pathname?: string }; self?: unknown; top?: unknown };
  if (standaloneGame() !== id) return `${APP_URL}/#/play/${id}`;
  let framed = true;
  try {
    framed = g.top !== undefined && g.self !== g.top;
  } catch {
    framed = true;
  }
  const loc = g.location;
  if (framed || !loc || !/^https?:$/.test(loc.protocol ?? '') || !loc.origin) return null;
  return `${loc.origin}${loc.pathname || '/'}`;
}

/**
 * Puts text on the clipboard; true when it got there. Call it straight from the tap. Tries the Clipboard API, then the
 * older copy command on a hidden text box; false means neither worked and the text should be shown for copying by hand.
 */
export async function copyText(text: string): Promise<boolean> {
  const nav = globalThis.navigator as Navigator | undefined;
  try {
    if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
      await nav.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* refused: try the copy command */
  }
  const doc = globalThis.document as Document | undefined;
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
