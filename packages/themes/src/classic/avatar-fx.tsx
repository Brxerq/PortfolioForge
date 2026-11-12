'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import PixelAvatar from './pixel-avatar';

/**
 * The avatar with the pixel intro and hover effect. `src` is an uploaded picture. A built-in picture
 * (`children`) is an inline SVG in palette colours, so it is turned into an image the effect can read.
 * shortcut: the image keeps the colours it was made with; a palette change shows after a reload.
 */
export function AvatarFx({ src, alt, children }: { src?: string; alt: string; children: ReactNode }) {
  const holder = useRef<HTMLSpanElement>(null);
  const [drawn, setDrawn] = useState<string>();

  useEffect(() => {
    const svg = holder.current?.querySelector('svg');
    if (src || !svg) return;
    const copy = svg.cloneNode(true) as SVGSVGElement;
    const shapes = svg.querySelectorAll<SVGElement>('*');
    // An image cannot read the page's CSS variables, so each shape gets its colour as it is now.
    copy.querySelectorAll<SVGElement>('*').forEach((shape, i) => {
      shape.style.fill = getComputedStyle(shapes[i]!).fill;
    });
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', '320');
    copy.setAttribute('height', '320');
    setDrawn(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
  }, [src]);

  const image = src ?? drawn;
  return image ? (
    <PixelAvatar src={image} alt={alt} replayOnPress={false} />
  ) : (
    <span ref={holder} className="block size-full overflow-hidden rounded-[inherit] [&>*]:size-full">
      {children}
    </span>
  );
}
