import type { NextConfig } from 'next';

// No usage reports from Next.js to Vercel. Next reads this after it loads the config (`next build`, and the
// `next dev` worker); the start files set it for the whole `next dev` too.
process.env.NEXT_TELEMETRY_DISABLED = '1';

// No other site may show the builder in a frame (clickjacking); its own preview frame is the same origin.
const FRAME_HEADERS = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: '/:path*', headers: FRAME_HEADERS }],
  poweredByHeader: false,
  // pdf.js loads its worker file from beside itself at run time: bundled, it does not find it.
  // Playwright starts a browser from its own files ("Get screenshot"), so it is loaded from node_modules too.
  serverExternalPackages: ['pdfjs-dist', '@playwright/test', 'playwright', 'playwright-core'],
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
