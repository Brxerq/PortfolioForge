import type { SectionContext } from '@portfolioforge/engine';

/**
 * A section's heading: the person's title, a link to its own section, in ink. A title of exactly two words is
 * written in two weights, the first soft ("Live **sites**"). The first word has its own span (.forge-first), which
 * look.style.title "highlight" lights.
 */
export function Heading({ ctx }: { ctx: SectionContext }) {
  const title = ctx.title ?? '';
  const space = title.indexOf(' ');
  return (
    <h2
      id={ctx.headingId}
      data-slot="panel-title"
      className="forge-heading"
      data-two={title.trim().split(/\s+/).length === 2 ? '' : undefined}
    >
      <a href={`#${ctx.headingId.replace(/-title$/, '')}`}>
        <span className="forge-first">{space > 0 ? title.slice(0, space + 1) : title}</span>
        {space > 0 ? <span className="forge-last">{title.slice(space + 1)}</span> : null}
      </a>
    </h2>
  );
}

/** Skills as raised chips. */
export function Tags({ items }: { items: readonly string[] }) {
  if (!items.length) return null;
  return (
    <ul className="forge-tags">
      {items.map((item) => (
        <li key={item}>
          <span data-slot="tag">{item}</span>
        </li>
      ))}
    </ul>
  );
}
