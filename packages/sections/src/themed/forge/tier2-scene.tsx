import type { ComponentProps } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { cn } from '@portfolioforge/themes/classic';
import { latin } from './latin';

/**
 * A Midnight scene for the Tier 2 layouts: the section's block (`data-slot="panel"`: the card part and the shell's
 * entrance key on it) with no box of its own. `data-fg` names the layout for tier2.css.
 */
export function Scene({ layout, className, ...props }: ComponentProps<'div'> & { layout: string }) {
  return <div data-slot="panel" data-fg={layout} className={cn('forge-scene', className)} {...props} />;
}

/**
 * The scene's heading: the person's own section title, labelling the section (`id` is `ctx.headingId`), in ink. A
 * title of exactly two words is written in two weights, the first soft; the first word has its own span for
 * look.style.title "highlight".
 */
export function SceneTitle({ id, title }: { id: string; title: string }) {
  const space = title.indexOf(' ');
  return (
    <h2
      id={id}
      data-slot="panel-title"
      className="forge-heading"
      data-script={latin(title) ? undefined : 'other'}
      data-two={title.trim().split(/\s+/).length === 2 ? '' : undefined}
    >
      <a href={`#${id.replace(/-title$/, '')}`}>
        <span className="forge-first">{space > 0 ? title.slice(0, space + 1) : title}</span>
        {space > 0 ? <span className="forge-last">{title.slice(space + 1)}</span> : null}
      </a>
    </h2>
  );
}

/** The section's title: the person's own, else the kind's name in the page's language (the engine always sets one). */
export const titleOf = (ctx: SectionContext, kind: SectionKind) => ctx.title ?? ctx.strings.sections[kind] ?? '';
