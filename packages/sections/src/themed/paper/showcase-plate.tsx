'use client';
import { useState } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import type { ShowcaseContent } from '../../showcase/schema';
import { RunIn } from './kit';

// As in Classic: the plate starts with three entries and a "Show more" button.
const MAX = 3;

export function ShowcasePlate({
  items,
  kinds,
  newTab
}: ShowcaseContent & { kinds: Record<ShowcaseContent['items'][number]['kind'], string>; newTab: string }) {
  const [open, setOpen] = useState(false);
  const visible = open ? items : items.slice(0, MAX);
  return (
    <>
      <ul className="p2-plates">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((demo, index) => (
          <li key={index} data-pf-item={index} className="p2-exhibit">
            <p className="pp-kicker">{kinds[demo.kind]}</p>
            <h3 className="pp-title">
              <a href={demo.href} className="pp-plain" target="_blank" rel="noopener noreferrer">
                {demo.name}
                <span className="sr-only">{newTab}</span>
              </a>
            </h3>
            {demo.meta ? <p className="pp-label">{demo.meta}</p> : null}
            {demo.description ? <p>{demo.description}</p> : null}
            <RunIn items={demo.tags} />
          </li>
        ))}
      </ul>
      {items.length > MAX ? <ShowMore className="p2-more" open={open} onToggle={() => setOpen((v) => !v)} /> : null}
    </>
  );
}
