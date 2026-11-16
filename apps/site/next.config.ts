import { readFileSync } from 'node:fs';
import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { basePath } from './lib/base-path';

/**
 * A production build ships the CSS of look.theme and look.visitorThemes only: every rule of the other themes is
 * scoped to their own `html[data-theme]`, so it would never apply. `next dev` keeps all, so a theme change in the
 * config shows at once. Classic's CSS always ships: the section kit and every look.style part key on it.
 * The config is the one lib/config.ts imports, beside this file.
 */
function unusedThemeCss(): Record<string, string> {
  let look: { theme?: string; visitorThemes?: string[] };
  try {
    look = JSON.parse(readFileSync(new URL('./portfolio.config.json', import.meta.url), 'utf8')).look ?? {};
  } catch {
    // A broken config: ship every theme, and let lib/config.ts fail the build with its readable problems.
    return {};
  }
  const used = new Set<string>([look.theme ?? 'classic', ...(look.visitorThemes ?? [])]);
  const alias: Record<string, string> = {};
  for (const id of ['terminal', 'forge', 'paper', 'studio'])
    if (!used.has(id)) alias[`@portfolioforge/themes/${id}.css`] = './lib/empty.css';
  return alias;
}

export default function config(phase: string): NextConfig {
  return {
    // A plain static site in out/: no server, no runtime API.
    output: 'export',
    trailingSlash: true,
    // Empty unless PAGES_BASE_PATH is set: then pages, scripts, styles and fonts load from under that path.
    ...(basePath && { basePath, assetPrefix: basePath }),
    images: { unoptimized: true },
    poweredByHeader: false,
    experimental: { globalNotFound: true },
    ...(phase === PHASE_PRODUCTION_BUILD && { turbopack: { resolveAlias: unusedThemeCss() } }),
    transpilePackages: [
      '@portfolioforge/decor',
      '@portfolioforge/engine',
      '@portfolioforge/schema',
      '@portfolioforge/sections',
      '@portfolioforge/themes'
    ]
  };
}
