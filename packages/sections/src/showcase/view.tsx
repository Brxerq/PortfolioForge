'use client';
import { useState } from 'react';
import { BoxesIcon, SparklesIcon } from 'lucide-react';
import { plain } from '@portfolioforge/schema/marks';
import { marks } from '../hero/rich';
import { LinkRow, Panel, PanelHeading, ShowMore } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import type { ShowcaseContent } from './schema';

const MAX = 3;

export function ShowcaseView({
  id,
  title,
  items,
  t,
  fold
}: ShowcaseContent & { id: string; title: string; t: SectionStrings; fold: boolean }) {
  const [open, setOpen] = useState(false);
  const max = fold ? MAX : Infinity;
  const visible = open ? items : items.slice(0, max);

  return (
    <Panel>
      <PanelHeading id={id} title={title} sup={items.length} />

      <ul>
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((demo, index) => (
          <li key={index} data-pf-item={index} className="border-b border-line last:border-b-0">
            <LinkRow
              icon={demo.kind === 'model' ? <BoxesIcon /> : <SparklesIcon />}
              title={marks(demo.name)}
              label={plain(demo.name)}
              meta={demo.meta}
              href={demo.href}
              page={demo.href}
              description={marks(demo.description)}
              tags={demo.tags}
              t={t}
            />
          </li>
        ))}
      </ul>

      {items.length > max ? (
        <ShowMore className="screen-line-top" open={open} onToggle={() => setOpen((value) => !value)} />
      ) : null}
    </Panel>
  );
}
