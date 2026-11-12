import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // A plain static site in out/: no server, no runtime API.
  output: 'export',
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
