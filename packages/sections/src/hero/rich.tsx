import type { ReactNode } from 'react';
import { isSafeHref } from '@portfolioforge/schema';

const TOKEN = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * A bio paragraph in the safe Markdown subset: **bold**, *italic* and [link](https://...).
 * Everything else stays plain text. A link that is not safe keeps its words and loses the link.
 */
export function rich(text: string, strongClass?: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    if (m[1])
      out.push(
        <strong key={m.index} className={strongClass}>
          {m[1]}
        </strong>
      );
    else if (m[2]) out.push(<em key={m.index}>{m[2]}</em>);
    else if (isSafeHref(m[4]!))
      out.push(
        <a key={m.index} className="link" href={m[4]} target="_blank" rel="noopener noreferrer">
          {m[3]}
        </a>
      );
    else out.push(m[3]!);
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}
