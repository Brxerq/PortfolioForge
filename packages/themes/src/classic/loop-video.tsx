'use client';
import { useEffect, useRef } from 'react';

/**
 * A short video in place of a picture: muted, looping, inline on a phone. It plays only while it is on screen, and
 * never for a visitor who asks for reduced motion or with look.motion "none": then it stands still on its poster. It
 * has no controls of its own, as it often sits inside a button (a gallery picture that opens the lightbox).
 */
export function LoopVideo({
  src,
  poster,
  width,
  height,
  label,
  className,
  style
}: {
  src: string;
  poster?: string;
  width: number;
  height: number;
  /** The video's alt text; empty for a decorative one. */
  label: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const still = () => reduce.matches || document.documentElement.dataset.motion === 'none';
    let seen = false;
    const update = () => {
      if (seen && !still()) void video.play().catch(() => undefined);
      else video.pause();
    };
    // The last entry of a call is the current state.
    const watch = new IntersectionObserver((entries) => {
      seen = !!entries[entries.length - 1]?.isIntersecting;
      if (!seen) video.pause();
      else update();
    });
    watch.observe(video);
    reduce.addEventListener('change', update);
    update();
    return () => {
      watch.disconnect();
      reduce.removeEventListener('change', update);
    };
  }, []);
  return (
    <video
      ref={ref}
      className={className}
      style={style}
      src={src}
      poster={poster}
      width={width}
      height={height}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    />
  );
}
