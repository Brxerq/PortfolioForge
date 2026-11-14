// Small helpers for Terminal's Tier 2 layouts, on top of the theme's section kit (./kit.tsx).
import type { ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import type { Words } from '@portfolioforge/themes/words/terminal';
import { Head, Screen } from './kit';

/** The section's own id (its heading id without `-title`). */
export const sectionId = (ctx: SectionContext) => ctx.headingId.replace(/-title$/, '');

/** A link to another site opens in a new tab. */
export const external = (href: string | undefined) =>
  href?.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {};

/**
 * One section as `$ <command>`, the `# Title` line, then the output (each child one line block). `quiet` keeps the
 * title for screen readers only, for a kind with no visible heading.
 */
export function Output({
  ctx,
  kind,
  command,
  quiet,
  children
}: {
  ctx: SectionContext;
  kind: SectionKind;
  command: string;
  quiet?: boolean;
  children: ReactNode;
}) {
  const [cmd = '', ...args] = command.split(' ');
  return (
    <Screen className="term2">
      <Head ctx={ctx} cmd={cmd} args={args.join(' ')} fallback={ctx.strings.sections[kind] ?? kind} quiet={quiet} />
      {children}
    </Screen>
  );
}

/** A `#tag` token (the `tag` part); put a list of them in `.term-tags`. */
export function HashTag({ children }: { children: string }) {
  return (
    <span data-slot="tag">
      <span aria-hidden>#</span>
      {children}
    </span>
  );
}

/** Terminal's words in the page's language. */
export const wordsOf = (ctx: SectionContext) => ctx.words as Words;

/** A label such as `From:` or `PRICE:`, in the page's language and direction. */
export function Key({ children, hidden = false }: { children: string; hidden?: boolean }) {
  return (
    <span className="term2-key" aria-hidden={hidden || undefined}>
      {children}
    </span>
  );
}
