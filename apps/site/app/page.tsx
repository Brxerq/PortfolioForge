import { Page } from '@portfolioforge/engine';
import { registry } from '@portfolioforge/sections';
import { basePath } from '../lib/base-path';
import { config } from '../lib/config';

export default function Home() {
  return <Page config={config} registry={registry} basePath={basePath} />;
}
