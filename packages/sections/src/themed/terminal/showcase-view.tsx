'use client';
import { useState } from 'react';
import type { SectionStrings } from '@portfolioforge/themes';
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
  less
}: ShowcaseContent & { t: SectionStrings; more: string; less: string }) {
  const [open, setOpen] = useState(false);
  const visible = open ? items : items.slice(0, MAX);
  return (
    <>
      <ul className="term2-list">
        {/* `visible` is a start of `items`, so its index is the item's index. */}
        {visible.map((item, index) => (
          <li key={index} data-pf-item={index} className="term2-item">
            <p className="term2-dim" aria-hidden>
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
              <dt>
                <bdi dir="ltr">name:</bdi>
              </dt>
              <dd>
                <h3 className="term2-name">{item.name}</h3>
              </dd>
              <dt>
                <bdi dir="ltr">kind:</bdi>
              </dt>
              <dd>
                <bdi dir="ltr">{item.kind}</bdi>
              </dd>
              {item.meta ? (
                <>
                  <dt>
                    <bdi dir="ltr">meta:</bdi>
                  </dt>
                  <dd>{item.meta}</dd>
                </>
              ) : null}
              {item.tags.length ? (
                <>
                  <dt>
                    <bdi dir="ltr">x-tags:</bdi>
                  </dt>
                  <dd className="term2-tags">
                    {item.tags.map((tag) => (
                      <span key={tag} data-slot="tag" className="term2-tag">
                        {tag}
                      </span>
                    ))}
                  </dd>
                </>
              ) : null}
            </dl>
            {item.description ? <p className="term2-body">{item.description}</p> : null}
          </li>
        ))}
      </ul>
      {items.length > MAX ? (
        <button
          type="button"
          className="pf-btn term2-btn term2-more"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <bdi dir="ltr" aria-hidden>
            $ ls | more{' '}
          </bdi>
          <span>[ {open ? less : more} ]</span>
        </button>
      ) : null}
    </>
  );
}
