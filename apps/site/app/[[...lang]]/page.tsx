import { Page } from '@portfolioforge/engine';
import { registry } from '@portfolioforge/sections';
import { basePath } from '../../lib/base-path';
import { config } from '../../lib/config';
import { configFor } from '../../lib/languages';

export default async function Home({ params }: { params: Promise<{ lang?: string[] }> }) {
  const lang = (await params).lang?.[0];
  return <Page config={lang ? configFor(lang) : config} registry={registry} basePath={basePath} />;
}
