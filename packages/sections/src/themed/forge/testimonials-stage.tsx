'use client';
import { useState } from 'react';
import type { TestimonialsContent } from '../../testimonials/schema';
import { Scene, SceneTitle } from './tier2-scene';

export function QuoteStage({
  id,
  title,
  items,
  whoSaidIt
}: TestimonialsContent & { id: string; title: string; whoSaidIt: string }) {
  const [active, setActive] = useState(0);
  // The quotes turn by themselves (tier2.css runs the timer with lively motion only, paused on hover and focus)
  // until a lamp is pressed.
  const [auto, setAuto] = useState(true);

  return (
    <Scene layout="testimonials">
      <SceneTitle id={id} title={title} />
      {/* Every quote sits in the same grid cell, so the stage keeps the height of the longest one. */}
      <div className="fg-quotes" aria-live={auto ? 'off' : 'polite'}>
        {items.map((q, i) => (
          <figure
            key={q.name}
            data-pf-item={i}
            data-on={active === i ? '' : undefined}
            aria-hidden={active !== i}
            inert={active !== i}
          >
            <blockquote>{q.quote}</blockquote>
            <figcaption>
              <span className="fg-item-title">{q.name}</span>
              {q.company ? <span className="forge-label">{q.company}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
      {items.length > 1 ? (
        <ol className="fg-lamps" aria-label={whoSaidIt}>
          {items.map((q, i) => (
            <li key={q.name} data-pf-item={i}>
              <button
                type="button"
                aria-pressed={active === i}
                aria-label={q.company ? `${q.name}, ${q.company}` : q.name}
                onClick={() => {
                  setActive(i);
                  setAuto(false);
                }}
              >
                {auto && active === i ? (
                  <span aria-hidden className="fg-timer" onAnimationEnd={() => setActive((i + 1) % items.length)} />
                ) : null}
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </Scene>
  );
}
