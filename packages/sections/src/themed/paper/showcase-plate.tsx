'use client';
import { useState } from 'react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
import type { ShowcaseContent } from '../../showcase/schema';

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
          <li key={index} data-pf-item={index} className="p2-entry p2-exhibit">
            <p className="p2-kicker">{kinds[demo.kind]}</p>
            <h3 className="p2-item-title">
              <a href={demo.href} target="_blank" rel="noopener noreferrer">
                {demo.name}
                <span className="sr-only">{newTab}</span>
              </a>
            </h3>
            {demo.meta ? <p className="p2-label">{demo.meta}</p> : null}
            {demo.description ? <p className="p2-body">{demo.description}</p> : null}
            {demo.tags.length ? (
              <ul className="p2-tags">
                {demo.tags.map((tag) => (
                  <li key={tag}>
                    <Tag className="p2-tag">{tag}</Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      {items.length > MAX ? (
        <ShowMore className="p2-show-more" open={open} onToggle={() => setOpen((v) => !v)} />
      ) : null}
    </>
  );
}
