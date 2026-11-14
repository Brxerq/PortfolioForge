import type { PortfolioConfig } from '@portfolioforge/schema';

/** Every `{ asset }` picture in the config but the asset list itself, with its path: `sections[3].content.items[0].cover`. */
export function pictureRefs(config: PortfolioConfig): { asset: string; path: string }[] {
  const out: { asset: string; path: string }[] = [];
  const walk = (value: unknown, path: string) => {
    if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${path}[${i}]`));
    else if (value && typeof value === 'object') {
      const asset = (value as { asset?: unknown }).asset;
      if (typeof asset === 'string') out.push({ asset, path });
      else for (const [k, v] of Object.entries(value)) walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk({ ...config, assets: undefined }, '');
  return out;
}

/** The visible sections, each with its index in `config.sections` for its path. */
export const visibleSections = (config: PortfolioConfig) =>
  (config.sections ?? []).map((s, i) => ({ s, i })).filter(({ s }) => s.enabled);

/** A plain object, or null: section content is not checked by the config schema. */
export const record = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

export const blank = (v: unknown) => typeof v !== 'string' || !v.trim();
