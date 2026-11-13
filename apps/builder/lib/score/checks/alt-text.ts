import type { Check } from '../types';
import { pictureRefs } from '../walk';

/** Uploaded pictures with no alt text that are not marked decorative. Built-in pictures carry their own. */
export const altText: Check = {
  id: 'alt-text',
  category: 'accessibility',
  run: (config) => {
    const seen = new Set<string>();
    return pictureRefs(config).flatMap(({ asset, path }) => {
      const meta = config.assets[asset];
      if (!meta || meta.decorative || meta.alt.trim() || seen.has(asset)) return [];
      seen.add(asset);
      return [
        {
          id: `alt-text:${asset}`,
          message: 'Describe this picture (alt text), or mark it decorative.',
          weight: 3,
          path,
          skill: 'fill-alt-text' as const
        }
      ];
    });
  }
};
