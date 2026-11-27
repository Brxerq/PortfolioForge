import type { SectionContext } from '@portfolioforge/engine';

/**
 * Whether a list may fold its later items behind "Show more". Not on a section's own page, which draws that section
 * alone and must hold every item, and not on a home page that shows the first few items and a View all link: the
 * engine hands that one a cut copy of the content, so it is not the content in `ctx.sections`.
 */
export const folds = (ctx: SectionContext, content: unknown) =>
  ctx.sections.length > 1 && ctx.sections.some((s) => s.content === content);
