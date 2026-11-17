'use client';
import { useEffect, useRef, useState } from 'react';
import { cn, Panel, PanelHeading, useInView } from '@portfolioforge/themes/classic';
import type { SectionStrings } from '@portfolioforge/themes';
import { marks } from '../hero/rich';
import type { TestimonialsContent } from './schema';

export function TestimonialsView({
  id,
  title,
  items,
  t
}: TestimonialsContent & { id: string; title: string; t: SectionStrings }) {
  const [active, setActive] = useState(0);
  // The quotes turn by themselves until a tap or a key picks one. A mouse only holds them while it is over them.
  const [auto, setAuto] = useState(true);
  const body = useRef<HTMLDivElement>(null);
  const inView = useInView(body, { amount: 0.5 });
  const list = useRef<HTMLOListElement>(null);

  // On a phone the names scroll sideways: bring the picked one into the row. scrollLeft, so the page does not move.
  useEffect(() => {
    const ol = list.current;
    const li = ol?.children[active] as HTMLElement | undefined;
    if (!ol || !li || ol.scrollWidth <= ol.clientWidth) return;
    const left = li.offsetLeft - ol.offsetLeft;
    if (left < ol.scrollLeft || left + li.offsetWidth > ol.scrollLeft + ol.clientWidth) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ol.scrollTo({ left: left - 16, behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [active]);

  return (
    <Panel>
      <PanelHeading id={id} title={title} sup={items.length} />

      <div ref={body} className="grid sm:grid-cols-[16rem_1fr]" data-quotes>
        {/*
          On a phone the names are one row that scrolls sideways, so the quote stays in view under them.
          From sm the rows share the height of the quote column, so the list ends where the quote does.
        */}
        <ol
          ref={list}
          className="no-scrollbar scroll-fade-x flex overflow-x-auto sm:![-webkit-mask-image:none] sm:![mask-image:none] border-b border-line sm:grid sm:auto-rows-fr sm:overflow-visible sm:border-r sm:border-b-0"
          aria-label={t.whoSaidIt}
        >
          {items.map((t, i) => (
            <li
              key={t.name}
              data-pf-item={i}
              className="shrink-0 border-e border-line last:border-e-0 sm:border-e-0 sm:border-b sm:last:border-b-0"
            >
              <button
                type="button"
                aria-pressed={active === i}
                // a mouse picks on hover; a tap or a key picks on click
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setActive(i);
                }}
                onClick={(e) => {
                  setActive(i);
                  if (e.detail === 0 || !window.matchMedia('(hover: hover)').matches) setAuto(false);
                }}
                className={cn(
                  'relative flex h-full w-full flex-col justify-center gap-0.5 px-4 py-2.5 text-start text-sm transition-[background-color] duration-150 hover:bg-accent-muted',
                  // The picked row carries the accent edge: on top on a phone, on the left from sm.
                  'before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:origin-left rtl:before:origin-right before:scale-x-0 before:bg-[var(--link-color)] before:transition-transform before:duration-200 before:ease-out sm:before:inset-x-auto sm:before:inset-y-0 sm:before:start-0 sm:before:h-auto sm:before:w-0.5 sm:before:origin-top sm:before:scale-x-100 sm:before:scale-y-0 motion-reduce:before:transition-none',
                  active === i && 'bg-muted before:scale-x-100 sm:before:scale-y-100'
                )}
              >
                <span className="font-medium">{t.name}</span>
                <span className="text-xs text-muted-foreground">{t.company}</span>
                {/* The line fills in 5 seconds; its end turns to the next one. */}
                {auto && inView && active === i ? (
                  <span
                    aria-hidden
                    className="quote-timer absolute inset-x-0 bottom-0 h-0.5 bg-[var(--link-color)]"
                    style={{ animationDuration: '5s' }}
                    onAnimationEnd={() => setActive((i + 1) % items.length)}
                  />
                ) : null}
              </button>
            </li>
          ))}
        </ol>

        {/* Every quote sits in the same grid cell, so the box keeps the height of the longest one. */}
        <div className="grid items-start p-4 sm:items-center sm:p-6" aria-live={auto ? 'off' : 'polite'}>
          {items.map((t, i) => (
            <figure
              key={t.name}
              data-pf-item={i}
              className="quote [grid-area:1/1]"
              data-on={active === i ? '' : undefined}
              aria-hidden={active !== i}
              inert={active !== i}
            >
              <span className="block font-serif text-5xl leading-none text-[var(--link-color)]" aria-hidden>
                “
              </span>
              <blockquote className="-mt-2 text-sm leading-relaxed text-pretty sm:text-base sm:leading-relaxed">
                {/* bdi: a Latin sentence on a right-to-left page keeps its full stop at its end. */}
                <bdi>{marks(t.quote)}</bdi>
              </blockquote>
              <figcaption className="sr-only">
                {t.name}, {t.company}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </Panel>
  );
}
