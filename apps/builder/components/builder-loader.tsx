'use client';
import dynamic from 'next/dynamic';

// The builder reads browser storage on start, so it renders in the browser only.
export const BuilderLoader = dynamic(() => import('./builder').then((m) => m.Builder), {
  ssr: false,
  loading: () => <p className="pf-loading">Loading…</p>
});
