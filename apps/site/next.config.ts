import { readFileSync } from 'node:fs';
import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { basePath } from './lib/base-path';
import { unusedThemeAlias } from './lib/theme-alias';

/**
 * A production build ships look.theme and look.visitorThemes only: CSS, shells and section layouts
 * (lib/theme-alias.ts). `next dev` keeps all, so a theme change in the config shows at once. Classic always ships.
 * The config is the one lib/config.ts imports, beside this file.
 */
function unusedThemes(): Record<string, string> {
  try {
    return unusedThemeAlias(
      JSON.parse(readFileSync(new URL('./portfolio.config.json', import.meta.url), 'utf8')).look ?? {}
    );
  } catch {
    // A broken config: ship every theme, and let lib/config.ts fail the build with its readable problems.
    return {};
  }
}

// No usage reports from Next.js to Vercel. Next reads this after it loads the config (`next build`, and the
// `next dev` worker); the start files set it for the whole `next dev` too.
process.env.NEXT_TELEMETRY_DISABLED = '1';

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
    ...(phase === PHASE_PRODUCTION_BUILD && { turbopack: { resolveAlias: unusedThemes() } }),
    transpilePackages: [
      '@portfolioforge/decor',
      '@portfolioforge/engine',
      '@portfolioforge/schema',
      '@portfolioforge/sections',
      '@portfolioforge/themes'
    ]
  };
}
