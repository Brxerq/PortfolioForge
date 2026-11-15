'use client';
import { useState } from 'react';
import { ArrowUpRightIcon } from 'lucide-react';
import { Tag } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { fill } from '../../fill';
import type { OpenSourceContent } from '../../open-source/schema';
import { latin } from './latin';
import { Scene, SceneTitle } from './tier2-scene';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;

export function Shelf({ id, title, items, t }: OpenSourceContent & { id: string; title: string; t: SectionStrings }) {
  // The lifted spine: the last one hovered or focused.
  const [picked, setOn] = useState(0);
  const on = Math.min(picked, items.length - 1);
  const repo = items[on];
  return (
    <Scene layout="open-source">
      <SceneTitle id={id} title={title} />
      <ul className="fg-shelf" aria-label={title}>
        {items.map((r, i) => (
          <li
            key={i}
            data-pf-item={i}
            data-on={on === i ? '' : undefined}
            data-script={latin(r.name) ? undefined : 'other'}
          >
            <a
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="fg-spine"
              aria-describedby={`${id}-d${i}`}
              onFocus={() => setOn(i)}
              onPointerEnter={() => setOn(i)}
            >
              <span className="fg-spine-name">{r.name}</span>
              <span className="sr-only">{t.newTab}</span>
              <Tag>{r.language}</Tag>
            </a>
            <span id={`${id}-d${i}`} hidden>
              {r.description}
            </span>
          </li>
        ))}
      </ul>
      {repo ? (
        <div className="fg-readout">
          <p className="fg-item-title">{repo.name}</p>
          <p className="fg-meta">{repoPath(repo.href)}</p>
          {repo.description ? <p className="fg-body">{repo.description}</p> : null}
          {repo.page ? (
            <a
              className="fg-arrow"
              href={repo.page}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={fill(t.openPageOf, { title: repo.name })}
            >
              <ArrowUpRightIcon aria-hidden />
            </a>
          ) : null}
        </div>
      ) : null}
    </Scene>
  );
}
