import type { SectionContext } from '@portfolioforge/engine';

/**
 * A link to the owner's CV file (`site.cv`); nothing when none is set. The path is under the site, so the base
 * path goes in front. `className` is the button class of the layout it sits in, `boxClassName` the row around it; `asLink` draws a plain arrow link.
 */
export function CvButton({
  ctx,
  className = 'pf-button',
  boxClassName = 'pf-cv',
  asLink
}: {
  ctx: Pick<SectionContext, 'cv' | 'basePath' | 'strings'>;
  className?: string;
  boxClassName?: string;
  asLink?: boolean;
}) {
  if (!ctx.cv) return null;
  return (
    <div className={boxClassName}>
      <a className={asLink ? 'pf-hero-link' : className} href={`${ctx.basePath}/${ctx.cv}`} download>
        {ctx.strings.section.cv}
        {asLink && <span aria-hidden="true"> ↓</span>}
      </a>
    </div>
  );
}
