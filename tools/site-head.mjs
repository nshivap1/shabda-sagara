/**
 * A standalone game site's own head tags (search result, link previews, site name), written by tools/vercel-build.mjs
 * from the game's src/games/<id>/site/site.json, and the share image's template fill (tools/og-image.mjs). Pure
 * functions, tested without a build in tests/contract/site.test.ts.
 */

/**
 * The share image's template with the site copy filled in. tools/og-image.mjs renders this and stamps its sha256 in
 * site/og.sha256, so a test can tell when og.jpg is older than the copy or the template.
 */
export function fillOg(template, site) {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return template
    .replace(/\{\{TAGLINE\}\}/g, () => esc(site.tagline))
    .replace(/\{\{LINE\}\}/g, () => esc(site.line))
    .replace(/\{\{DOMAIN\}\}/g, () => esc(site.domain));
}

/** The site's own address, no trailing slash: SAMSKURU_SITE_URL, else the Vercel production domain, else site.json's domain. */
export function siteUrl(site, env) {
  const given = (env.SAMSKURU_SITE_URL ?? '').trim().replace(/\/+$/, '');
  const vercel = (env.VERCEL_PROJECT_PRODUCTION_URL ?? '').trim();
  const url = given || (vercel ? `https://${vercel}` : site.domain ? `https://${site.domain}` : '');
  if (url && !/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(url)) throw new Error(`site address must be https://host with no path, got "${url}"`);
  return url;
}

/**
 * The head tags of a game's own site, from its site/site.json: `title` (tab and search result), `description` (search
 * result), `shareTitle` and `shareDescription` (link previews), `imageAlt`, and the site name in structured data.
 * `imageVersion` (a few hex digits of the image's hash) goes on the image address, so a re-rendered image is fetched
 * afresh by apps that cache previews by URL.
 */
export function siteHead(html, site, url, hasImage, imageVersion = '') {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  for (const k of ['title', 'description', 'shareTitle', 'shareDescription']) {
    if (typeof site[k] !== 'string' || !site[k].trim()) throw new Error(`site.json: "${k}" is required`);
  }
  // drop what the generic step wrote (og:*, twitter:*, canonical, structured data), then write the site's own
  let out = html
    .replace(/\s*<meta (?:property="og:[^"]+"|name="twitter:[^"]+") content="[^"]*"\s*\/>/g, '')
    .replace(/\s*<link rel="canonical"[^>]*\/>/g, '')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(site.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, () => `<meta name="description" content="${esc(site.description)}" />`);
  const tags = [];
  if (url) tags.push(`<link rel="canonical" href="${esc(url)}/" />`);
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.siteName ?? site.shareTitle.split(' · ')[0])}" />`,
    `<meta property="og:title" content="${esc(site.shareTitle)}" />`,
    `<meta property="og:description" content="${esc(site.shareDescription)}" />`,
  );
  if (url) tags.push(`<meta property="og:url" content="${esc(url)}/" />`);
  if (imageVersion && !/^[0-9a-f]{1,16}$/.test(imageVersion)) throw new Error(`image version must be hex, got "${imageVersion}"`);
  const image = `${url}/og.jpg${imageVersion ? `?v=${imageVersion}` : ''}`;
  if (url && hasImage) {
    tags.push(
      `<meta property="og:image" content="${esc(image)}" />`,
      `<meta property="og:image:type" content="image/jpeg" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${esc(site.imageAlt ?? site.shareTitle)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:image" content="${esc(image)}" />`,
      `<meta name="twitter:image:alt" content="${esc(site.imageAlt ?? site.shareTitle)}" />`,
    );
  } else tags.push(`<meta name="twitter:card" content="summary" />`);
  tags.push(`<meta name="twitter:title" content="${esc(site.shareTitle)}" />`, `<meta name="twitter:description" content="${esc(site.shareDescription)}" />`);
  if (url) {
    // the site name Google shows above the result (WebSite structured data); < is escaped so the JSON cannot end the script
    const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: site.siteName ?? site.shareTitle.split(' · ')[0], url: `${url}/` };
    if (Array.isArray(site.alternateNames) && site.alternateNames.length > 0) ld.alternateName = site.alternateNames;
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  }
  if (!out.includes('</title>')) throw new Error('index.html: no <title> to anchor the site tags');
  return out.replace('</title>', () => `</title>\n    ${tags.join('\n    ')}`);
}
