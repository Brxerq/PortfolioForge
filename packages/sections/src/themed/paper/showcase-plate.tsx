'use client';
import { useState } from 'react';
import { ShowMore } from '@portfolioforge/themes/classic';
import { plain } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { ShowcaseContent } from '../../showcase/schema';
import { firstSentence, host, RunIn } from './kit';
import { outside } from './tier2-kit';

// As in Classic: three entries and a "Show more" button.
const MAX = 3;

/** Classified ads in narrow columns: the name in capitals, the meta line in italic, the first sentence, a link out. */
export function ShowcasePlate({
  items,
  kinds,
  newTab
}: ShowcaseContent & { kinds: Record<ShowcaseContent['items'][number]['kind'], string>; newTab: string }) {
  const [open, setOpen] = useState(false);
  const visible = open ? items : items.slice(0, MAX);
  return (
    <>
      <ul className="pp-ads">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((demo, index) => (
          <li key={index} data-pf-item={index} className="pp-ad">
            <h3 className="pp-ad-name">
              <bdi>{marks(demo.name)}</bdi>
            </h3>
            {/* The meta line names the kind already ("Demo app · image to text"); the kind alone only without one. */}
            <p className="pp-ad-meta" dir="auto">
              {demo.meta || kinds[demo.kind]}
            </p>
            {demo.description ? <p dir="auto">{marks(firstSentence(demo.description))}</p> : null}
            <RunIn items={demo.tags} />
            <a href={demo.href} className="pp-more" {...outside(demo.href)}>
              <span className="sr-only">{plain(demo.name)}: </span>
              <bdi dir="ltr">{host(demo.href)}</bdi>
              {outside(demo.href).target ? <span className="sr-only">{newTab}</span> : null}
              <span className="pp-arrow" aria-hidden>
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
      {items.length > MAX ? <ShowMore open={open} onToggle={() => setOpen((v) => !v)} /> : null}
    </>
  );
}
