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

/** The scene's heading: the person's own section title, labelling the section (`id` is `ctx.headingId`). */
export function SceneTitle({ id, title }: { id: string; title: string }) {
  // The first word gets its own span for look.style.title "highlight"; pixel capitals fit latin text only.
  const [, first = '', rest = ''] = /^(\S*)(.*)$/su.exec(title) ?? [];
  return (
    <h2 id={id} data-slot="panel-title" className="forge-heading" data-script={latin(title) ? undefined : 'other'}>
      <a href={`#${id.replace(/-title$/, '')}`}>
        <span className="forge-first">{first}</span>
        {rest}
      </a>
    </h2>
  );
}

/** The section's title: the person's own, else the kind's name in the page's language (the engine always sets one). */
export const titleOf = (ctx: SectionContext, kind: SectionKind) => ctx.title ?? ctx.strings.sections[kind] ?? '';
