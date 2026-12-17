/**
 * A standalone game site's own copy (src/games/<id>/site/site.json) and share image (site/og.jpg): what search
 * results and link previews show. Static checks (no build): the copy fits where it is shown, every Sanskrit word in
 * it is valid and sourced, the image is a 1200 × 630 JPEG small enough for WhatsApp, and tools/site-head.mjs writes
 * the head tags correctly (one of each, absolute image address, everything escaped).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateDeva } from '../../src/sanskrit/index';
import { createHash } from 'node:crypto';
import { fillOg, siteHead, siteUrl, type SiteCopy } from '../../tools/site-head.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const onlyGame = process.env['SAMSKURU_GAME'];
const games = readdirSync(join(root, 'src', 'games'))
  .filter((id) => !onlyGame || id === onlyGame)
  .filter((id) => existsSync(join(root, 'src', 'games', id, 'site', 'site.json')));

type Site = SiteCopy & { sources?: Record<string, string> };
const load = (id: string): Site => JSON.parse(readFileSync(join(root, 'src', 'games', id, 'site', 'site.json'), 'utf8')) as Site;
const DEVA_WORD = /[\u0900-\u097F]+/g;

/** Width and height from a JPEG's start-of-frame segment. */
function jpegSize(buf: Buffer): { w: number; h: number } | undefined {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return undefined;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return undefined;
    const marker = buf[i + 1] ?? 0;
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return undefined;
}

test('site copy: every field fits where it is shown', () => {
  for (const id of games) {
    const s = load(id);
    for (const k of ['title', 'description', 'shareTitle', 'shareDescription'] as const) assert.ok(s[k]?.trim(), `${id}: site.json needs "${k}"`);
    // Google cuts titles at about 60 characters and descriptions at about 155–160
    assert.ok(s.title.length <= 60, `${id}: title is ${s.title.length} characters (search results show about 60)`);
    assert.ok(s.description.length >= 70 && s.description.length <= 158, `${id}: description is ${s.description.length} characters (aim for 70–158)`);
    assert.ok(s.shareTitle.length <= 60, `${id}: shareTitle is ${s.shareTitle.length} characters`);
    assert.ok(s.shareDescription.length <= 200, `${id}: shareDescription is ${s.shareDescription.length} characters`);
    if (s.domain) assert.match(s.domain, /^[a-z0-9-]+(\.[a-z0-9-]+)+$/, `${id}: domain "${s.domain}" is a bare host name`);
  }
});

test('site copy: every Sanskrit word is valid Devanagari and has a source', () => {
  for (const id of games) {
    const s = load(id);
    const manifest = readFileSync(join(root, 'src', 'games', id, 'manifest.ts'), 'utf8');
    const name = manifest.match(/title:\s*\{\s*sa:\s*'([^']+)'/)?.[1];
    const { sources: _sources, about: _about, ...shown } = s as Site & { about?: string };
    const template = join(root, 'src', 'games', id, 'site', 'og.html');
    // the template's own words too (the image shows them), comments left out
    const drawn = existsSync(template) ? readFileSync(template, 'utf8').replace(/<!--[\s\S]*?-->/g, '') : '';
    const words = new Set([...(JSON.stringify(shown).match(DEVA_WORD) ?? []), ...(drawn.match(DEVA_WORD) ?? [])]);
    for (const w of words) {
      assert.ok(validateDeva(w).ok, `${id}: "${w}" is not valid Devanagari (${validateDeva(w).errors.join('; ')})`);
      assert.equal(w, w.normalize('NFC'), `${id}: "${w}" is not NFC`);
      assert.ok(w === name || s.sources?.[w], `${id}: "${w}" needs a source in site.json "sources" (dictionary reference or the form it is of)`);
    }
    for (const w of Object.keys(s.sources ?? {})) assert.ok(words.has(w), `${id}: sources lists "${w}", which the copy no longer uses`);
  }
});

test('share image: a 1200 × 630 JPEG under 280 kB, rendered from the current template and site copy', () => {
  for (const id of games) {
    const dir = join(root, 'src', 'games', id, 'site');
    if (!existsSync(join(dir, 'og.html'))) continue;
    assert.ok(existsSync(join(dir, 'og.jpg')), `${id}: site/og.html has no og.jpg (node tools/og-image.mjs ${id})`);
    const jpg = readFileSync(join(dir, 'og.jpg'));
    assert.deepEqual(jpegSize(jpg), { w: 1200, h: 630 }, `${id}: og.jpg must be 1200 × 630`);
    assert.ok(statSync(join(dir, 'og.jpg')).size < 280 * 1024, `${id}: og.jpg is over 280 kB (WhatsApp drops share images over about 300 kB)`);
    const template = readFileSync(join(dir, 'og.html'), 'utf8');
    for (const slot of ['{{TAGLINE}}', '{{LINE}}', '{{DOMAIN}}']) assert.ok(template.includes(slot), `${id}: og.html lost its ${slot} slot`);
    assert.doesNotMatch(template, /(?:src|href)\s*=\s*["']?https?:|url\(\s*["']?https?:|@import/i, `${id}: og.html must not load anything from the network`);
    // the stamp og-image.mjs writes: the image shows the current template and copy
    const stamp = join(dir, 'og.sha256');
    assert.ok(existsSync(stamp), `${id}: no site/og.sha256 (node tools/og-image.mjs ${id})`);
    const want = createHash('sha256').update(fillOg(template, load(id))).digest('hex');
    assert.equal(readFileSync(stamp, 'utf8').trim(), want, `${id}: og.jpg is older than og.html or site.json (node tools/og-image.mjs ${id})`);
  }
});

const SAMPLE = `<html><head>
    <meta name="description" content="old" />
    <title>old</title>
    <meta property="og:title" content="old" />
    <meta property="og:description" content="old" />
    <meta property="og:type" content="website" />
  </head><body></body></html>`;
const COPY: SiteCopy = {
  title: 'शब्दसागरः · a "quoted" <b>title</b> & more',
  description: 'Seven prompts a day.',
  shareTitle: 'शब्दसागरः · the daily dive',
  shareDescription: 'Share </script> text',
  alternateNames: ['Śabdasāgaraḥ', '</script><script>alert(1)</script>'],
};

test('site head: one of each tag, absolute image address, everything escaped', () => {
  const html = siteHead(SAMPLE, COPY, 'https://example.org', true);
  const count = (re: RegExp): number => (html.match(re) ?? []).length;
  assert.equal(count(/<title>/g), 1);
  assert.equal(count(/name="description"/g), 1);
  for (const p of ['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:site_name']) assert.equal(count(new RegExp(`property="${p}"`, 'g')), 1, p);
  assert.match(html, /<title>शब्दसागरः · a &quot;quoted&quot; &lt;b&gt;title&lt;\/b&gt; &amp; more<\/title>/);
  assert.match(html, /<meta property="og:image" content="https:\/\/example\.org\/og\.jpg" \/>/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image" \/>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/example\.org\/" \/>/);
  assert.match(html, /<meta property="og:site_name" content="शब्दसागरः" \/>/);
  assert.doesNotMatch(html, /<\/script><script>alert/, 'structured data cannot close its script element');
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(ld, 'structured data');
  const data = JSON.parse(ld) as { name: string; url: string; alternateName: string[] };
  assert.equal(data.name, 'शब्दसागरः');
  assert.equal(data.url, 'https://example.org/');
  assert.equal(data.alternateName[0], 'Śabdasāgaraḥ');
  // without an image or an address: no image tags, no absolute links, a small card
  const bare = siteHead(SAMPLE, COPY, '', false);
  assert.doesNotMatch(bare, /og:image|og:url|canonical|ld\+json/);
  assert.match(bare, /twitter:card" content="summary"/);
  // run twice, the tags do not pile up
  assert.equal(siteHead(html, COPY, 'https://example.org', true), html);
  // replacement patterns in the copy are text, not instructions to String.replace
  const dollars = siteHead(SAMPLE, { ...COPY, title: "Win $' now $&", description: 'A $` B $$' }, 'https://example.org', true);
  assert.match(dollars, /<title>Win \$' now \$&amp;<\/title>/);
  assert.match(dollars, /name="description" content="A \$` B \$\$"/);
  assert.equal((dollars.match(/<title>/g) ?? []).length, 1);
  // a version on the image address, so a re-rendered image is fetched afresh
  const versioned = siteHead(SAMPLE, COPY, 'https://example.org', true, '0a1b2c3d');
  assert.match(versioned, /og:image" content="https:\/\/example\.org\/og\.jpg\?v=0a1b2c3d"/);
  assert.match(versioned, /twitter:image" content="https:\/\/example\.org\/og\.jpg\?v=0a1b2c3d"/);
  assert.throws(() => siteHead(SAMPLE, COPY, 'https://example.org', true, 'x"><b>'), /hex/);
  // the image template: copy filled in as text
  assert.equal(fillOg('{{TAGLINE}}|{{LINE}}|{{DOMAIN}}', { ...COPY, tagline: "<a>$'", line: 'x & y', domain: 'e.org' }), "&lt;a>$'|x &amp; y|e.org");
});

test('site head: the address comes from SAMSKURU_SITE_URL, then the Vercel production domain, then site.json', () => {
  const site = { ...COPY, domain: 'example.com' };
  assert.equal(siteUrl(site, { SAMSKURU_SITE_URL: 'https://given.example', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' }), 'https://given.example');
  assert.equal(siteUrl(site, { VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' }), 'https://x.vercel.app');
  assert.equal(siteUrl(site, {}), 'https://example.com');
  assert.equal(siteUrl(COPY, {}), '');
  assert.equal(siteUrl(site, { SAMSKURU_SITE_URL: 'https://given.example/' }), 'https://given.example', 'a trailing slash is dropped');
  assert.throws(() => siteUrl(site, { SAMSKURU_SITE_URL: 'http://plain.example' }), /https:\/\/host/);
  assert.throws(() => siteUrl(site, { SAMSKURU_SITE_URL: 'https://a.example/path' }), /no path/);
  assert.throws(() => siteUrl(site, { SAMSKURU_SITE_URL: 'https://a.example/"><script>' }), /https:\/\/host/);
});
