import type { SectionContext } from '@portfolioforge/engine';

/**
 * A scene's pixel heading: the person's section title, a link to its own section. The first word sits apart, so
 * look.style.title "highlight" can light it.
 */
export function Heading({ ctx }: { ctx: SectionContext }) {
  const title = ctx.title ?? '';
  const space = title.indexOf(' ');
  return (
    <h2 id={ctx.headingId} data-slot="panel-title" className="forge-heading">
      <a href={`#${ctx.headingId.replace(/-title$/, '')}`}>
        <span className="forge-first">{space > 0 ? title.slice(0, space) : title}</span>
        {space > 0 ? title.slice(space) : null}
      </a>
    </h2>
  );
}

/** Skills as ember tags. */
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
