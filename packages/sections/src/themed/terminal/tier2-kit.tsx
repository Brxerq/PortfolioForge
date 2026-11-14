import type { ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';

/** The section's own id (its heading id without `-title`). */
export const sectionId = (ctx: SectionContext) => ctx.headingId.replace(/-title$/, '');

/** A link to another site opens in a new tab and says so to a screen reader. */
export const external = (href: string | undefined) =>
  href?.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {};

/**
 * One Tier 2 section as a terminal command and its output: `$ <command>` (fixed latin, decoration), then the
 * section's heading as a markdown `# Title` line, then the output. The block is the `card` part's panel and the
 * heading the `title` part's; the shells' entrance reveals each child in turn.
 */
export function Output({
  ctx,
  kind,
  command,
  children
}: {
  ctx: SectionContext;
  kind: SectionKind;
  command: string;
  children: ReactNode;
}) {
  return (
    <div data-slot="panel" className="term2-out">
      <h2 id={ctx.headingId} data-slot="panel-title" className="term2-cmd">
        <span className="term2-prompt" aria-hidden>
          <bdi dir="ltr">
            <span className="term2-ps">$</span> {command}
          </bdi>
        </span>
        <span className="term2-h">
          <span aria-hidden># </span>
          {ctx.title ?? ctx.strings.sections[kind] ?? kind}
        </span>
      </h2>
      {children}
    </div>
  );
}

/** A `#tag` token (the `tag` part). */
export function HashTag({ children }: { children: string }) {
  return (
    <span data-slot="tag" className="term2-tag">
      <span aria-hidden>#</span>
      {children}
    </span>
  );
}

/** A fixed latin key such as `From:` or `pub`, read left to right in every language. */
export function Key({ children, hidden = false }: { children: string; hidden?: boolean }) {
  return (
    <bdi dir="ltr" className="term2-key" aria-hidden={hidden || undefined}>
      {children}
    </bdi>
  );
}
