import type { NextConfig } from 'next';
import { basePath } from './lib/base-path';

const nextConfig: NextConfig = {
  // A plain static site in out/: no server, no runtime API.
  output: 'export',
  // Empty unless PAGES_BASE_PATH is set: then pages, scripts, styles and fonts load from under that path.
  ...(basePath && { basePath, assetPrefix: basePath }),
  images: { unoptimized: true },
  poweredByHeader: false,
  transpilePackages: [
    '@portfolioforge/decor',
    '@portfolioforge/engine',
    '@portfolioforge/schema',
    '@portfolioforge/sections',
    '@portfolioforge/themes'
  ]
};

export default nextConfig;
