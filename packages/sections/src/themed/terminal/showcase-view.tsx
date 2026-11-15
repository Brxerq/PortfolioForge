'use client';
import { useState } from 'react';
import type { SectionStrings } from '@portfolioforge/themes';
import type { Words } from '@portfolioforge/themes/words/terminal';
import type { ShowcaseContent } from '../../showcase/schema';
import { fill } from '../../fill';

/** As many as Classic shows before its "Show more". */
const MAX = 3;
const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'item';

/**
 * `curl -sI` per item: a status line that is the item's link, its fields as response headers, a blank line, then the
 * description as the body. One column. The rest sit behind a `| more` button.
 */
export function ShowcaseResponses({
  items,
  t,
  more,
  less,
  w
}: ShowcaseContent & { t: SectionStrings; more: string; less: string; w: Words }) {
  const [open, setOpen] = useState(false);
  const visible = open ? items : items.slice(0, MAX);
  return (
    <>
      <ul className="term2-list">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((item, index) => (
          <li key={index} data-pf-item={index} data-slot="panel" className="term-block">
            <p className="term-dim" aria-hidden>
              <bdi dir="ltr">$ curl -sI showcase/{slug(item.name)}</bdi>
            </p>
            <p>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={fill(t.openProject, { title: item.name })}
              >
                <bdi dir="ltr">HTTP/1.1 200 OK</bdi>
              </a>
            </p>
            <dl className="term2-headers">
              <dt>{w.t2HeaderName}</dt>
              <dd>
                <h3 className="term2-name">
                  <bdi>{item.name}</bdi>
                </h3>
              </dd>
              <dt>{w.t2HeaderKind}</dt>
              <dd>{item.kind === 'model' ? w.t2KindModel : w.t2KindApp}</dd>
              {item.meta ? (
                <>
                  <dt>{w.t2HeaderMeta}</dt>
                  <dd>
                    <bdi>{item.meta}</bdi>
                  </dd>
                </>
              ) : null}
              {item.tags.length ? (
                <>
                  <dt>{w.t2HeaderTags}</dt>
                  <dd className="term-tags">
                    {item.tags.map((tag) => (
                      <span key={tag} data-slot="tag">
                        {tag}
                      </span>
                    ))}
                  </dd>
                </>
              ) : null}
            </dl>
            {item.description ? (
              <p className="term2-body" dir="auto">
                {item.description}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      {items.length > MAX ? (
        <button type="button" className="pf-btn term2-more" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <bdi dir="ltr" aria-hidden>
            $ ls | more{' '}
          </bdi>
          <span>{open ? less : more}</span>
        </button>
      ) : null}
    </>
  );
}
