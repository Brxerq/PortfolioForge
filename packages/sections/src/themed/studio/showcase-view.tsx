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
      <ul className="sb-items" role="list">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((demo, i) => (
          <li key={i} data-pf-item={i} data-tile="m" className="sb-demo" data-tone={tones[i]}>
            <Sticker className="sb-corner">
              {demo.kind === 'model' ? <BoxesIcon aria-hidden /> : <SparklesIcon aria-hidden />}
              {kinds[demo.kind]}
            </Sticker>
            <h3 className="st-title sb-big">
              <a href={demo.href} className="st-cover-link" target="_blank" rel="noopener noreferrer">
                <bdi>{demo.name}</bdi>
                <span className="sr-only">{newTab}</span>
              </a>
            </h3>
            {demo.meta ? (
              <p className="sb-meta" dir="auto">
                {demo.meta}
              </p>
            ) : null}
            {demo.description ? (
              <p className="sb-clamp" dir="auto">
                {demo.description}
              </p>
            ) : null}
            {demo.tags.length ? (
              <ul className="st-stickers sb-row">
                {demo.tags.map((tag) => (
                  <li key={tag}>
                    <Sticker>
                      <bdi>{tag}</bdi>
                    </Sticker>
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
          data-tile="s"
          className="pf-btn sb-more"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? more.showLess : more.showMore}
        </button>
      ) : null}
    </>
  );
}
