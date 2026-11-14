'use client';
import { useState } from 'react';
import { BoxesIcon, SparklesIcon } from 'lucide-react';
import type { ShowcaseContent } from '../../showcase/schema';
import { Sticker } from './tier2-board';

const MAX = 3;

/** The showcase tiles, the first three until "Show more" (as in Classic), which is itself a small tile. */
export function ShowcaseTiles({
  items,
  tones,
  kinds,
  more,
  newTab
}: ShowcaseContent & {
  tones: number[];
  kinds: Record<'model' | 'app', string>;
  more: { showMore: string; showLess: string };
  newTab: string;
}) {
  const [open, setOpen] = useState(false);
  const visible = open ? items : items.slice(0, MAX);
  return (
    <>
      <ul className="sb-items">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((demo, i) => (
          <li key={demo.href} data-pf-item={i} className="sb-tile sb-m sb-demo" data-tone={tones[i]}>
            <Sticker className="sb-corner">
              {demo.kind === 'model' ? <BoxesIcon aria-hidden /> : <SparklesIcon aria-hidden />}
              {kinds[demo.kind]}
            </Sticker>
            <h3 className="sb-tile-title sb-big">
              <a href={demo.href} className="sb-stretch" target="_blank" rel="noopener noreferrer">
                {demo.name}
                <span className="sr-only">{newTab}</span>
              </a>
            </h3>
            {demo.meta ? <p className="sb-meta">{demo.meta}</p> : null}
            {demo.description ? <p className="sb-clamp">{demo.description}</p> : null}
            {demo.tags.length ? (
              <ul className="sb-row">
                {demo.tags.map((tag) => (
                  <li key={tag}>
                    <Sticker>{tag}</Sticker>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      {items.length > MAX ? (
        <button
          type="button"
          className="pf-btn sb-tile sb-s sb-more"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? more.showLess : more.showMore}
        </button>
      ) : null}
    </>
  );
}
