import React from 'react';
import { cn } from './cn';

function Panel({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="panel"
      className={cn('screen-line-top screen-line-bottom border-x border-line screen-line-bottom-border', className)}
      {...props}
    />
  );
}

function PanelHeader({ className, ...props }: React.ComponentProps<'header'>) {
  return <header data-slot="panel-header" className={cn('screen-line-bottom px-4 py-1', className)} {...props} />;
}

function PanelTitle({ as: Comp = 'h2', className, ...props }: React.ComponentProps<'h2'> & { as?: 'h2' | 'div' }) {
  return (
    <Comp
      data-slot="panel-title"
      className={cn(
        // The title is a link to its own section, and links are set to weight 500.
        'text-[1.375rem] leading-tight font-semibold tracking-tight text-balance sm:text-[1.75rem] [&_a]:font-semibold',
        className
      )}
      {...props}
    />
  );
}

function PanelTitleSup({ className, ...props }: React.ComponentProps<'sup'>) {
  return (
    <sup
      className={cn(
        'top-[-0.4em] ml-1 text-sm sm:top-[-0.75em] font-medium tracking-normal text-muted-foreground',
        className
      )}
      {...props}
    />
  );
}

function PanelContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="panel-body" className={cn('p-4', className)} {...props} />;
}

/** A panel's header: the title links to its own section, with an optional count beside it. */
function PanelHeading({ id, title, sup }: { id: string; title: string; sup?: React.ReactNode }) {
  return (
    <PanelHeader>
      <PanelTitle id={`${id}-title`}>
        <a href={`#${id}`} className="text-foreground no-underline">
          {title}
        </a>
        {sup != null ? <PanelTitleSup>({sup})</PanelTitleSup> : null}
      </PanelTitle>
    </PanelHeader>
  );
}

export { Panel, PanelContent, PanelHeader, PanelHeading, PanelTitle, PanelTitleSup };
