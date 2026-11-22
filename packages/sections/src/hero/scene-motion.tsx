'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { SceneWeather } from '@portfolioforge/engine';

/** Only this overlay moves. CSS clips it to the scene and turns it off with reduced motion. */
export function SceneMotion({ weather, pause, resume }: { weather: SceneWeather; pause: string; resume: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = root.current!;
    let visible = false;
    const sync = () => {
      el.dataset.active = String(visible && document.visibilityState === 'visible');
    };
    // The last entry of a call is the current state.
    const observer = new IntersectionObserver((entries) => {
      visible = !!entries[entries.length - 1]?.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const label = paused ? resume : pause;
  return (
    <div
      ref={root}
      className="pf-scene-motion"
      data-effect={weather.effect}
      data-active="false"
      data-paused={paused}
      style={{ '--pf-scene-ink': weather.ink } as CSSProperties}
    >
      <div className="pf-scene-weather" aria-hidden="true">
        {Array.from({ length: weather.effect === 'mist' ? 3 : 28 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37 + 3) % 100}%`, animationDelay: `${-i * 1.37}s` }} />
        ))}
      </div>
      <button
        type="button"
        className="pf-scene-toggle"
        aria-label={label}
        title={label}
        aria-pressed={paused}
        onClick={() => setPaused(!paused)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
          <path fill="currentColor" d={paused ? 'M8 5v14l11-7Z' : 'M6 5h4v14H6Zm8 0h4v14h-4Z'} />
        </svg>
      </button>
    </div>
  );
}
