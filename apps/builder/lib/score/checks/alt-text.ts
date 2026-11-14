import { messagesNow } from '../../i18n';
import type { Check } from '../types';
import { pictureRefs } from '../walk';

/** Uploaded pictures with no alt text that are not marked decorative. Built-in pictures carry their own. */
export const altText: Check = {
  id: 'alt-text',
  category: 'accessibility',
  run: (config) => {
    const seen = new Set<string>();
    // A picture used in a shown section and a hidden one jumps to the shown one.
    const hidden = (path: string) =>
      config.sections[Number(/^sections\[(\d+)\]/.exec(path)?.[1] ?? -1)]?.enabled === false;
    const refs = pictureRefs(config).sort((a, b) => Number(hidden(a.path)) - Number(hidden(b.path)));
    return refs.flatMap(({ asset, path }) => {
      const meta = config.assets[asset];
      if (!meta || meta.decorative || meta.alt.trim() || seen.has(asset)) return [];
      seen.add(asset);
      return [
        {
          id: `alt-text:${asset}`,
          message: messagesNow().score.altText,
          weight: 3,
          path,
          skill: 'fill-alt-text' as const
        }
      ];
    });
  }
};
