import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: [
    '@portfolioforge/decor',
    '@portfolioforge/demo-data',
    '@portfolioforge/engine',
    '@portfolioforge/schema',
    '@portfolioforge/sections',
    '@portfolioforge/themes',
    '@portfolioforge/ui'
  ]
};

export default nextConfig;
