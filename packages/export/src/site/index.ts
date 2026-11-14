import type { PortfolioConfig } from '@portfolioforge/schema';
import type { ExportFile } from '../types';

/**
 * The text files the export adds beside the built site (`apps/site/out`): `DEPLOY.md` first, then the files
 * hosts read (for example `.nojekyll`). No network, no build: the same config always gives the same files.
 * A placeholder: the Export workstream writes it.
 */
export function siteExtras(config: PortfolioConfig): ExportFile[] {
  return [{ path: 'DEPLOY.md', content: `# Deploy ${config.profile.name}'s portfolio\n` }];
}
