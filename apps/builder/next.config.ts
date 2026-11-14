import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // pdf.js loads its worker file from beside itself at run time: bundled, it does not find it.
  serverExternalPackages: ['pdfjs-dist'],
  transpilePackages: [
    '@portfolioforge/decor',
    '@portfolioforge/demo-data',
    '@portfolioforge/engine',
    '@portfolioforge/export',
    '@portfolioforge/schema',
    '@portfolioforge/sections',
    '@portfolioforge/themes',
    '@portfolioforge/ui'
  ]
};

export default nextConfig;
