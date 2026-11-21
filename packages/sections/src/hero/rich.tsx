import type { ReactNode } from 'react';
import { isHttps, isSafeHref, RICH_TOKEN } from '@portfolioforge/schema/marks';

function draw(text: string, links: boolean, strongClass: string | undefined, path: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(RICH_TOKEN)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const key = `${path}${m.index}`;
    const inner = (s: string) => draw(s, links, strongClass, `${key}.`);
    if (m[1] !== undefined)
      out.push(
        <strong key={key} className={strongClass}>
          {inner(m[1])}
        </strong>
      );
    else if (m[2] !== undefined) out.push(<em key={key}>{inner(m[2])}</em>);
    else if (m[5] !== undefined)
      out.push(
        <span key={key} className="pf-mark">
          {inner(m[5])}
        </span>
      );
    else if (!links) out.push(m[0]);
    else if (isSafeHref(m[4]!))
      out.push(
        <a
          key={key}
          className="link"
          href={m[4]}
          {...(isHttps(m[4]) && { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {m[3]}
        </a>
      );
    else out.push(m[3]!);
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

/**
 * A bio paragraph in the safe Markdown subset: **bold**, *italic*, ==accent colour== and [link](https://...).
 * Marks nest. Everything else stays plain text. A link that is not safe keeps its words and loses the link.
 */
export const rich = (text: string, strongClass?: string): ReactNode[] => draw(text, true, strongClass, '');

/**
 * A section's own text (a field described with `MARKS`): **bold**, *italic* and ==accent colour==, no link, since
 * the text may sit inside a link. `[words](link)` stays as it is written.
 */
export const marks = (text: string, strongClass?: string): ReactNode[] => draw(text, false, strongClass, '');
