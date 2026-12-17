#!/usr/bin/env node
/**
 * Renders a game's share image: `src/games/<id>/site/og.html` → `src/games/<id>/site/og.jpg` (1200 × 630, the size
 * Open Graph and large link previews expect; a JPEG well under 300 kB, the most WhatsApp will show), filling `{{TAGLINE}}`, `{{LINE}}` and `{{DOMAIN}}` from the game's
 * `site/site.json`. tools/vercel-build.mjs copies it into a standalone build as `og.jpg`.
 *
 *   node tools/og-image.mjs shabda-sagara
 */
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fillOg } from './site-head.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const game = process.argv[2];
if (!game || !/^[a-z0-9-]+$/.test(game)) {
  console.error('usage: node tools/og-image.mjs <game-id>');
  process.exit(2);
}
const dir = join(root, 'src', 'games', game, 'site');
const template = join(dir, 'og.html');
if (!existsSync(template)) {
  console.error(`no ${template}`);
  process.exit(1);
}
const site = JSON.parse(readFileSync(join(dir, 'site.json'), 'utf8'));
const html = fillOg(readFileSync(template, 'utf8'), site);
// rendered from a file beside the template, so the template's relative font paths resolve
const page = join(dir, '.og-render.html');
writeFileSync(page, html);
let browser;
try {
  browser = await chromium.launch({ args: ['--no-sandbox'] });
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await tab.goto(pathToFileURL(page).href);
  await tab.evaluate(() => document.fonts.ready);
  const missing = await tab.evaluate(() => ['Tiro Sa', 'Noto Sa'].filter((f) => !document.fonts.check(`40px "${f}"`)));
  if (missing.length > 0) throw new Error(`fonts did not load: ${missing.join(', ')}`);
  const out = join(dir, 'og.jpg');
  await tab.screenshot({ path: out, type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  const kb = Math.round(statSync(out).size / 1024);
  if (kb > 280) throw new Error(`og.jpg is ${kb} kB: WhatsApp drops share images over about 300 kB`);
  // the stamp: which filled template this image shows (tests/contract/site.test.ts compares it with the current copy)
  writeFileSync(join(dir, 'og.sha256'), `${createHash('sha256').update(html).digest('hex')}\n`);
  console.log(`wrote ${join('src', 'games', game, 'site', 'og.jpg')} (${kb} kB)`);
} finally {
  await browser?.close();
  rmSync(page, { force: true });
}
