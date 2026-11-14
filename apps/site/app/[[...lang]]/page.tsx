import { Page } from '@portfolioforge/engine';
import { registry } from '@portfolioforge/sections';
import { basePath } from '../../lib/base-path';
import { config } from '../../lib/config';

export default async function Home({ params }: { params: Promise<{ lang?: string[] }> }) {
  return <Page config={config} registry={registry} basePath={basePath} language={(await params).lang?.[0]} />;
}
