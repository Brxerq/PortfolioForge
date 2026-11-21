// Small pieces Paper's Tier 2 layouts share besides ./kit.tsx: the kind's name and links that leave the page.
// Server-safe: no hooks, no client code.
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { isHttps } from '@portfolioforge/schema/marks';

/** The kind's name in the page's language, for a section without its own title. */
export const kindName = (ctx: SectionContext, kind: SectionKind) => ctx.strings.sections[kind] ?? kind;

/** A link that leaves the page opens in a new tab. */
export const outside = (href: string) =>
  isHttps(href) ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : {};

/** Says "opens in a new tab" to a screen reader, for a link that leaves the page. */
export function NewTab({ href, ctx }: { href: string; ctx: SectionContext }) {
  return isHttps(href) ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null;
}

/** The arrow after a link; it turns round in a right-to-left page. */
export const Arrow = () => (
  <span aria-hidden className="pp-arrow p2-arrow">
    →
  </span>
);
