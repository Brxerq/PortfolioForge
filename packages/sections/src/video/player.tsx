'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * An uploaded MP4 with the browser's own controls. With JavaScript, a large Play button sits over the poster until the
 * video first plays, and comes back when it ends; the controls stay the way to play for the keyboard and screen readers,
 * so the button is for the pointer only. Without JavaScript it is the plain player.
 */
export function OwnVideo({
  src,
  poster,
  width,
  height,
  label,
  className
}: {
  src: string;
  poster: string | undefined;
  width: number;
  height: number;
  label: string;
  className: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [cover, setCover] = useState(false);
  // Shown only once the page runs, so a page without JavaScript never has a button that does nothing.
  useEffect(() => setCover(true), []);
  return (
    <div className="relative">
      <video
        ref={video}
        className={`${className} block`}
        src={src}
        poster={poster}
        width={width}
        height={height}
        controls
        playsInline
        preload="metadata"
        aria-label={label}
        onPlay={() => setCover(false)}
        onEnded={() => setCover(true)}
      />
      {cover && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          // Leaves the browser's control bar at the bottom free: volume, captions and full screen work before Play.
          className="pf-video-play group absolute inset-x-0 bottom-12 top-0 grid cursor-pointer place-items-center bg-transparent"
          onClick={() => {
            const v = video.current;
            if (!v) return;
            setCover(false);
            void v.play().catch(() => setCover(true));
          }}
        >
          <PlayMark />
        </button>
      )}
    </div>
  );
}

/** The round Play mark over a video's still picture. */
export function PlayMark() {
  return (
    <span
      aria-hidden="true"
      className="relative grid size-16 place-items-center rounded-full border border-line bg-background text-foreground shadow motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:scale-110 sm:size-20"
    >
      <svg viewBox="0 0 24 24" width="28" height="28">
        <path fill="currentColor" d="M8 5v14l11-7Z" />
      </svg>
    </span>
  );
}
