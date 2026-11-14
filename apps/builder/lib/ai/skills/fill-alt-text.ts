import type { PortfolioConfig } from '@portfolioforge/schema';
import { pictureRefs } from '../../score/walk';

// shortcut: no provider in lib/ai/providers sends pictures (AskRequest is text only), and `assets` is outside
// every scope, so this is not a `Skill` run by `runSkill`: it lists the pictures for the person to describe and
// the Score screen proposes what they typed (`proposalFrom`). Upgrade when a provider takes images and a scope
// may write `assets`.

export const FILL_ALT_TEXT = 'fill-alt-text';

/** Uploads that are used, not decorative and have no alt text, each with where it is first used. */
export function missingAlt(
  config: PortfolioConfig
): { asset: string; path: string; meta: PortfolioConfig['assets'][string] }[] {
  const seen = new Set<string>();
  return pictureRefs(config).flatMap(({ asset, path }) => {
    const meta = config.assets[asset];
    if (!meta || meta.decorative || meta.alt.trim() || seen.has(asset)) return [];
    seen.add(asset);
    return [{ asset, path, meta }];
  });
}

/** The config with the typed alt texts (by asset id) put in; blank ones are left out. */
export function withAlt(config: PortfolioConfig, texts: Record<string, string>): PortfolioConfig {
  const assets = { ...config.assets };
  for (const [id, alt] of Object.entries(texts))
    if (assets[id] && alt.trim()) assets[id] = { ...assets[id], alt: alt.trim() };
  return { ...config, assets };
}
