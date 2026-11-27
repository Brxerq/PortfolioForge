import { renderIssues } from '@portfolioforge/engine';
import { parseConfig, type Issue, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';

/** Every problem the site build would report, so the builder, the save route and the build agree. */
export function check(raw: unknown): { config: PortfolioConfig | null; issues: Issue[] } {
  const full = checkAll(raw);
  const assets = (raw as { assets?: unknown } | null)?.assets;
  // Uploads nothing uses (a picture replaced in a field) are dropped as Save drops them: one without alt text
  // must not stop the draft saving. Only then, so unused uploads that pass stay offered in the picture picker.
  return full.config || !assets || typeof assets !== 'object' ? full : checkAll(pruneAssets(raw as PortfolioConfig));
}

function checkAll(raw: unknown): { config: PortfolioConfig | null; issues: Issue[] } {
  const parsed = parseConfig(raw);
  if (!parsed.ok) return { config: null, issues: parsed.issues };
  const issues = renderIssues(parsed.config, registry);
  return { config: issues.length ? null : parsed.config, issues };
}

/** Collects every `{ asset: id }` reference anywhere in a value. */
function refs(value: unknown, into: Set<string>) {
  if (Array.isArray(value)) value.forEach((v) => refs(v, into));
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      if (k === 'asset' && typeof v === 'string') into.add(v);
      else refs(v, into);
    }
}

/** Drops uploads that nothing uses any more, so the saved file lists only what the site shows. */
export function pruneAssets(config: PortfolioConfig): PortfolioConfig {
  const used = new Set<string>();
  refs({ ...config, assets: undefined }, used);
  // A video's poster is a picture of its own, used by the video.
  for (const id of [...used]) {
    const poster = config.assets[id]?.poster;
    if (poster) used.add(poster);
  }
  const assets = Object.fromEntries(Object.entries(config.assets).filter(([id]) => used.has(id)));
  return Object.keys(assets).length === Object.keys(config.assets).length ? config : { ...config, assets };
}
