'use client';
import { useState } from 'react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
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
  newTab
}: ShowcaseContent & { id: string; title: string; kinds: Record<'model' | 'app', string>; newTab: string }) {
  const [open, setOpen] = useState(false);
  const visible = open ? items : items.slice(0, MAX);
  return (
    <Scene layout="showcase">
      <SceneTitle id={id} title={title} />
      <ul className="forge-rows">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((item, index) => (
          <li key={index} data-pf-item={index} className="forge-row">
            <p className="forge-label forge-when">
              <span>
                {kinds[item.kind]}
                {item.meta ? (
                  <>
                    <br />
                    <bdi>{item.meta}</bdi>
                  </>
                ) : null}
              </span>
            </p>
            <h3 className="forge-title">
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                <bdi>{item.name}</bdi>
                <span className="sr-only">{newTab}</span>
              </a>
            </h3>
            <p className="forge-body" dir="auto">
              {item.description}
            </p>
            {item.tags.length ? (
              <ul className="forge-tags">
                {item.tags.map((tag) => (
                  <li key={tag}>
                    <Tag>{tag}</Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
      {items.length > MAX ? <ShowMore open={open} onToggle={() => setOpen((v) => !v)} /> : null}
    </Scene>
  );
}
