import type { PortfolioConfig } from '@portfolioforge/schema';
import type { ExportFile } from '../types';

/**
 * The files of a GitHub profile README for this config: `README.md` first, then the SVG cards it shows
 * (for example `cards/about.svg`). No network, no build: the same config always gives the same files.
 * A placeholder: the README workstream writes it.
 */
export function profileReadme(config: PortfolioConfig): ExportFile[] {
  return [{ path: 'README.md', content: `# ${config.profile.name}\n` }];
}
