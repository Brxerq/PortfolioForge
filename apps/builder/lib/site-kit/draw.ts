'use client';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { colorsNow } from '../download-svg';
import { uploadImage } from '../site-api';
import type { Store } from '../store';
import type { Colors, PhotoSlot } from './templates';

/** The current palette's colours, light or dark as the preview shows them. */
export function colors(config: PortfolioConfig): Colors {
  const t = colorsNow(config);
  return { bg: t.bg, fg: t.fg, muted: t['fg-muted'], accent: t.accent, accentFg: t['accent-fg'] };
}

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

/**
 * Draws SVG text to a PNG (or JPEG) of `width` by `height`, through an `<img>`: an SVG drawn that way runs no
 * script and loads no file. With `photo`, the picture at that address is drawn into the slot as a circle.
 */
export async function svgToImage(
  svg: string,
  width: number,
  height: number,
  { photo, type = 'image/png' }: { photo?: { src: string; slot: PhotoSlot }; type?: 'image/png' | 'image/jpeg' } = {}
): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot draw pictures');
    try {
      ctx.drawImage(await load(url), 0, 0, width, height);
    } catch {
      throw new Error('The design could not be drawn');
    }
    if (photo) {
      const img = await load(photo.src).catch(() => null);
      if (img) {
        const { cx, cy, r } = photo.slot;
        // Cover the circle: the shorter side fills the diameter.
        const scale = (2 * r) / Math.min(img.naturalWidth || 1, img.naturalHeight || 1);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
        ctx.restore();
      }
    }
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.9));
    if (!blob) throw new Error('The picture could not be saved');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Uploads the picture like the Site form does and sets it as the favicon or share image, with the asset in
 * the same step (one Undo).
 */
export async function savePicture(
  store: Store,
  config: PortfolioConfig,
  field: 'favicon' | 'ogImage',
  blob: Blob,
  alt: string
): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  const sent = await uploadImage(blob);
  if (!sent.ok) return sent;
  const { path, width, height, bytes } = sent.upload;
  const id = path.replace(/^uploads\//, '').replace(/\.\w+$/, '');
  // Meta for the field being set: a favicon has no words to read, a share image says what it is. Words already
  // written for the same file are kept, so it stays described wherever else it is used.
  const old = config.assets[id];
  store.stage(
    id,
    field === 'favicon'
      ? (old ?? { path, width, height, bytes, alt: '', decorative: true })
      : { path, width, height, bytes, ...old, alt: old?.alt.trim() ? old.alt : alt, decorative: false }
  );
  store.change(`site-kit-${field}`, (c) => ({ ...c, site: { ...c.site, [field]: { asset: id } } }));
  return { ok: true, id };
}
