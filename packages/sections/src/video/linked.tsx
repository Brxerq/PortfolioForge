'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * A YouTube or Vimeo video that loads nothing from there until the visitor presses Play: until then it is a link to
 * the video (it works without JavaScript too), over the person's own still picture. Play swaps in the player and
 * moves focus to it.
 */
export function LinkedVideo({
  href,
  src,
  title,
  play,
  className,
  children
}: {
  href: string;
  /** The player's address, made from the video's id only (`videoEmbed`). */
  src: string;
  title: string;
  /** The Play link's name, which says where the video plays from. */
  play: string;
  className: string;
  children?: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);
  if (playing)
    return (
      <iframe
        ref={frame}
        className={className}
        src={src}
        title={title}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} pf-video-play relative grid place-items-center no-underline`}
      aria-label={play}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        setPlaying(true);
      }}
    >
      {children && <span className="absolute inset-0">{children}</span>}
      <span
        aria-hidden="true"
        className="relative grid size-16 place-items-center rounded-full border border-line bg-background text-foreground shadow"
      >
        <svg viewBox="0 0 24 24" width="28" height="28">
          <path fill="currentColor" d="M8 5v14l11-7Z" />
        </svg>
      </span>
    </a>
  );
}
