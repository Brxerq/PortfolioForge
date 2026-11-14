'use client';
import { useState } from 'react';
import { BoxesIcon, SparklesIcon } from 'lucide-react';
import { ShowMore, Tag } from '@portfolioforge/themes/classic';
import type { ShowcaseContent } from '../../showcase/schema';
import { Scene, SceneTitle } from './tier2-scene';

// As many as the kind's own layout shows before "Show more", so the first view marks the same items.
const MAX = 3;

export function ShowcaseWall({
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
      <ul className="fg-wall">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((item, index) => (
          <li key={item.href} data-pf-item={index} className="fg-hung">
            <p className="fg-label">
              <span aria-hidden className="fg-kind-icon">
                {item.kind === 'model' ? <BoxesIcon /> : <SparklesIcon />}
              </span>
              {kinds[item.kind]}
            </p>
            <h3 className="fg-item-title">
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {item.name}
                <span className="sr-only">{newTab}</span>
              </a>
            </h3>
            {item.meta ? <p className="fg-label fg-dim">{item.meta}</p> : null}
            <p className="fg-body">{item.description}</p>
            {item.tags.length ? (
              <ul className="fg-tags">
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
