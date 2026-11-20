import { siteAddress, type PortfolioConfig } from '@portfolioforge/schema';
import { listPages, postPath, posts } from '@portfolioforge/sections';

// Checks a built site before it is exported: the files search engines and link previews read are there, and
// every local address in the page (pictures, icons, the share image, scripts) points at a file of the build
// under the base path. A sub-path build with a wrong base path fails here, not after it is online.

/** The site address with no slash at the end, or ''. */
const siteUrl = (config: PortfolioConfig) => siteAddress(config.site.url);

/** The sub-path of the site address, as `PAGES_BASE_PATH` takes it: '' or '/name'. */
export function basePathOf(config: PortfolioConfig): string {
  try {
    const name = new URL(siteUrl(config)).pathname.replace(/^\/+|\/+$/g, '');
    return name ? `/${name}` : '';
  } catch {
    return '';
  }
}

/** Each page of the build: the main language's, then one per translation, each with its list pages and the pages of its blog posts. */
const pages = (config: PortfolioConfig) =>
  ['', ...(config.translations ?? []).map((t) => `${t.language}/`)].flatMap((home) => [
    `${home}index.html`,
    ...listPages(config).map(({ path }) => `${home}${path}index.html`),
    ...posts(config).map(({ post }) => `${home}${postPath(post.slug)}index.html`)
  ]);

/** The files a build must hold for this config: each page and every search and share file. */
export const seoFiles = (config: PortfolioConfig) => [
  ...pages(config),
  'robots.txt',
  'site.webmanifest',
  ...(siteUrl(config) ? ['sitemap.xml'] : [])
];

const ATTR = /\s(src|href|content)="([^"]*)"/g;
const decode = (s: string) => s.replace(/&amp;/g, '&');

/** Local addresses in `html` that are not a file of the build when it is served under `basePath`. */
export function brokenLinks(html: string, files: Set<string>, config: PortfolioConfig): string[] {
  const base = basePathOf(config);
  const url = siteUrl(config);
  const broken = new Set<string>();
  // A preconnect names a host to warm up, not a file (Next writes `<link rel="preconnect" href="/">`).
  const page = html.replace(/<link[^>]*\srel="(?:preconnect|dns-prefetch)"[^>]*>/g, '');
  for (const [, attr, raw] of page.matchAll(ATTR)) {
    const link = decode(raw!);
    let rel: string;
    // A full address in a link may be another page the person hosts; in a picture or a meta tag it is this site.
    if (url && attr !== 'href' && (link === url || link.startsWith(`${url}/`))) rel = link.slice(url.length + 1);
    else if (link.startsWith('/') && !link.startsWith('//')) {
      if (base && link !== base && !link.startsWith(`${base}/`)) {
        broken.add(link);
        continue;
      }
      rel = link.slice(base.length + 1);
    } else continue;
    rel = rel.replace(/[?#].*$/, '');
    try {
      rel = decodeURIComponent(rel);
    } catch {
      // Left as written.
    }
    const found = ['', '.html', 'index.html', '/index.html'].some((end) => files.has(rel + end));
    if (!found) broken.add(link);
  }
  return [...broken];
}

/** Why the build cannot be exported, or null. */
export function buildProblem(files: Record<string, Uint8Array>, config: PortfolioConfig): string | null {
  const names = new Set(Object.keys(files));
  const missing = seoFiles(config).filter((f) => !names.has(f));
  if (missing.length) return `The build has no ${missing.join(', ')}. Run pnpm build:site in a terminal to see why.`;
  const broken = [
    ...new Set(pages(config).flatMap((p) => brokenLinks(new TextDecoder().decode(files[p]), names, config)))
  ];
  if (broken.length) return `The built page links to files the build does not have: ${broken.slice(0, 5).join(', ')}.`;
  return null;
}
