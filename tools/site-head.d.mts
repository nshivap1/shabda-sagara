/** Types for tools/site-head.mjs (a plain ES module that the Vercel build runs without a compile step). */
export interface SiteCopy {
  domain?: string;
  title: string;
  description: string;
  shareTitle: string;
  shareDescription: string;
  siteName?: string;
  alternateNames?: string[];
  tagline?: string;
  line?: string;
  imageAlt?: string;
}
export function siteUrl(site: SiteCopy, env: Record<string, string | undefined>): string;
export function siteHead(html: string, site: SiteCopy, url: string, hasImage: boolean, imageVersion?: string): string;
export function fillOg(template: string, site: SiteCopy): string;
