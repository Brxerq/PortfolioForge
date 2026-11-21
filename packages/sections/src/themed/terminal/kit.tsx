// Terminal's section kit, for Tier 1 and Tier 2 layouts alike: a section is a command, then its output.
// Styles: packages/themes/src/terminal/terminal.css ("The section kit").
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/terminal';
import { isHttps } from '@portfolioforge/schema/marks';

/**
 * The section's block (`data-slot="panel"`: the entrance and the gutter number its direct children). Each direct
 * child is one line block.
 */
export function Screen({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="panel" className={className ? `term-panel ${className}` : 'term-panel'} {...props} />;
}

/**
 * A command line, `$ cmd args`. Fixed latin, left to right, never translated and not read aloud: it is the joke,
 * not the content. `cmd` is the command word (look.style.title highlight marks it). `--n`, its length, paces the
 * typing on first view (the shell's useTyping, terminal.css).
 */
export function Command({
  cmd,
  args,
  title,
  sign = '$'
}: {
  cmd: string;
  args?: string;
  title?: boolean;
  sign?: string;
}) {
  return (
    <bdi
      dir="ltr"
      className="term-cmd"
      aria-hidden
      style={{ '--n': 2 + cmd.length + (args ? args.length + 1 : 0) } as CSSProperties}
      // A section's own command line is its title part (look.style.title): Terminal draws the title options on it.
      data-slot={title ? 'panel-title' : undefined}
    >
      <b>{sign}</b> <span className="term-cmd-word">{cmd}</span>
      {args ? ` ${args}` : ''}
    </bdi>
  );
}

/** A title as a file name: `Live sites` is `live-sites`. Letters of any script stay. */
const fileName = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'section';

/**
 * The section heading, one quiet line: `$ cat <title as a file name>`, as the author's page heads each section. The
 * person's own title is the heading's text for screen readers; the command is drawn from it, so a renamed section
 * shows its new name.
 */
export function Head({
  ctx,
  cmd = 'cat',
  file = (name) => name
}: {
  ctx: SectionContext;
  /** The command, `cat` by default (projects list a folder: `ls`). */
  cmd?: string;
  /** The file from the title's file name, as the target names it: `experience.log`, `~/live-sites`. */
  file?: (name: string) => string;
}) {
  // The engine always names a section (its own title, else the kind's name in the page's language).
  const title = ctx.title ?? '';
  return (
    <h2 id={ctx.headingId} className="term-head">
      <Command cmd={cmd} args={file(fileName(title))} title />
      <span className="sr-only">{title}</span>
    </h2>
  );
}

/** Text in the muted colour, for meta: dates, sizes, hashes. */
export const Dim = ({ children }: { children: ReactNode }) => <span className="term-dim">{children}</span>;

/** A `label: ` before a value, in the page's language (`words`). */
export const Key = ({ name }: { name: string }) => <span className="term-key">{name}: </span>;

/** Terminal's own words in the page's language (packages/themes/src/terminal/strings.ts). */
export const wordsOf = (ctx: SectionContext) => ctx.words as Words;

/** A link out of the page opens in a new tab; an in-page, mail or phone link does not. */
export const ext = (href: string) =>
  isHttps(href) ? { target: '_blank', rel: 'noopener noreferrer' } : ({} as Record<string, never>);

/** A skill as a command-line flag: `React Native` is `--react-native`. */
export const flag = (skill: string) =>
  `--${
    skill
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || skill
  }`;
