import type { SectionContext } from '@portfolioforge/engine';

/**
 * A section's heading: the person's title, a link to its own section, in two tones. The words before the last are
 * soft (.forge-first, which look.style.title "highlight" lights), the last word full ink.
 */
export function Heading({ ctx }: { ctx: SectionContext }) {
  const title = ctx.title ?? '';
  const space = title.lastIndexOf(' ');
  return (
    <h2 id={ctx.headingId} data-slot="panel-title" className="forge-heading">
      <a href={`#${ctx.headingId.replace(/-title$/, '')}`}>
        {space > 0 ? <span className="forge-first">{title.slice(0, space + 1)}</span> : null}
        <span className="forge-last">{space > 0 ? title.slice(space + 1) : title}</span>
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
