'use client';
import { useState } from 'react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
import { marks } from '../../hero/rich';
import type { ShowcaseContent } from '../../showcase/schema';
import { Scene, SceneTitle } from './tier2-scene';

// As many as the kind's own layout shows before "Show more", so the first view marks the same items.
const MAX = 3;

/** Each demo a row: its kind and details at the start, the name, what it does and its tags beside them. */
export function ShowcaseRows({
  id,
  title,
  items,
  kinds,
  newTab,
  fold
}: ShowcaseContent & {
  id: string;
  title: string;
  kinds: Record<'model' | 'app', string>;
  newTab: string;
  fold: boolean;
}) {
  const [open, setOpen] = useState(false);
  const max = fold ? MAX : Infinity;
  const visible = open ? items : items.slice(0, max);
  return (
    <Scene layout="showcase">
      <SceneTitle id={id} title={title} />
      <ul className="forge-rows">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((item, index) => (
          <li key={index} data-pf-item={index} className="forge-row">
            <p className="forge-label forge-when">
              {/* The kind, then the details on one line; details that start with the kind ("Demo app · search") drop it. */}
              <span>
                {kinds[item.kind]}
                {detail(item.meta, kinds[item.kind]) ? (
                  <>
                    {' · '}
                    <bdi>{detail(item.meta, kinds[item.kind])}</bdi>
                  </>
                ) : null}
              </span>
            </p>
            <h3 className="forge-title">
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                <bdi>{marks(item.name)}</bdi>
                <span className="sr-only">{newTab}</span>
              </a>
            </h3>
            <p className="forge-body" dir="auto">
              {marks(item.description)}
            </p>
            {item.tags.length ? (
              <ul className="forge-tags">
                {item.tags.map((tag, j) => (
                  <li key={j}>
                    <Tag>{tag}</Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      {items.length > max ? (
        <ShowMore className="forge-showmore" open={open} onToggle={() => setOpen((v) => !v)} />
      ) : null}
    </Scene>
  );
}

function detail(meta: string | undefined, kind: string) {
  if (!meta) return '';
  return meta.startsWith(kind) ? meta.slice(kind.length).replace(/^\s*·\s*/, '') : meta;
}
