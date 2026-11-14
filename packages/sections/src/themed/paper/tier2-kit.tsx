// Small pieces Paper's Tier 2 layouts share: the numbered heading, the section number and link props.
// Server-safe: no hooks, no client code.
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { PanelTitle } from '@portfolioforge/themes/classic';
import type { Words } from '@portfolioforge/themes/words/paper';

/** Kinds without a visible heading: not numbered and not in the nav row. */
const UNNUMBERED = new Set<SectionKind>(['hero', 'socials', 'about', 'activity']);

export const sectionId = (ctx: SectionContext) => ctx.headingId.replace(/-title$/, '');

/** `01`, `02`… in page order among the titled sections; null for a section that is not on the page list. */
export function sectionNumber(ctx: SectionContext): string | null {
  const id = sectionId(ctx);
  const at = ctx.sections.filter((s) => !UNNUMBERED.has(s.kind)).findIndex((s) => s.id === id);
  return at < 0 ? null : String(at + 1).padStart(2, '0');
}

export const titleOf = (ctx: SectionContext, kind: SectionKind) => ctx.title ?? ctx.strings.sections[kind] ?? kind;

export const words = (ctx: SectionContext) => ctx.words as Words;

/** The section heading: the number in small sans above the serif title, which links to its own section. */
export function PaperHeading({ ctx, kind }: { ctx: SectionContext; kind: SectionKind }) {
  const n = sectionNumber(ctx);
  return (
    <header className="p2-head">
      {n ? (
        <bdi dir="ltr" className="p2-num" aria-hidden>
          {n}
        </bdi>
      ) : null}
      <PanelTitle id={ctx.headingId} className="p2-title">
        <a href={`#${sectionId(ctx)}`}>{titleOf(ctx, kind)}</a>
      </PanelTitle>
    </header>
  );
}

/** A link that leaves the page opens in a new tab, and says so to a screen reader. */
export const outside = (href: string) =>
  href.startsWith('https://') ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : {};

export function NewTab({ href, ctx }: { href: string; ctx: SectionContext }) {
  return href.startsWith('https://') ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null;
}
