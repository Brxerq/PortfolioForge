import { README_CARDS, type PortfolioConfig } from '@portfolioforge/schema';

export type ReadmeBlock = NonNullable<PortfolioConfig['readme']>['blocks'][number];

/**
 * The README's blocks in order. Without `readme`, every card is on, in the order of README_CARDS. A card the list
 * does not name (one added in a later version) is added off, after the card before it in README_CARDS, so the
 * editor can offer it in a sensible place and the person's choices (such as "Header only") stay as they are.
 * Its own file, so the builder's editor can read it without loading the cards and their scenes.
 */
export function readmeBlocks(config: PortfolioConfig): ReadmeBlock[] {
  const blocks = config.readme?.blocks;
  if (!blocks) return README_CARDS.map((card) => ({ type: 'card', card, on: true }));
  const out = [...blocks];
  README_CARDS.forEach((card, i) => {
    if (out.some((b) => b.type === 'card' && b.card === card)) return;
    // Right after the card that comes before it in README_CARDS, so it sits where a reader expects it.
    const before = README_CARDS.slice(0, i);
    const at = out.findLastIndex((b) => b.type === 'card' && before.includes(b.card));
    out.splice(at + 1, 0, { type: 'card', card, on: false });
  });
  return out;
}
