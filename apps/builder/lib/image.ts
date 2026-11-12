import { gifProblem, isGif } from './image-bytes';

const LIMITS: Limits = { maxSide: 2000, type: 'image/webp' };
const QUALITY = 0.85;

export type Limits = { maxSide: number; type: 'image/webp' | 'image/png' | 'image/jpeg' };

/**
 * The bytes to upload for a picked file. A GIF goes as it is, so an animation keeps its frames;
 * one that is too big is refused, never flattened. With `limits` (site icon, social image) every
 * file is drawn again, because those need a PNG or a JPEG.
 */
export async function forUpload(file: File, limits?: Limits): Promise<Blob> {
  if (limits) return reencode(file, limits);
  // The type comes from the bytes: a file's own type can be empty or wrong.
  const head = new Uint8Array(await file.slice(0, 10).arrayBuffer());
  if (!isGif(head)) return reencode(file);
  const problem = gifProblem(head, file.size);
  if (problem) throw new Error(problem);
  return file.slice(0, file.size, 'image/gif');
}

/**
 * Draws the picture on a canvas and saves it again. That drops camera data such as GPS,
 * turns an SVG into pixels (so no script can ride along) and keeps the page light.
 */

export async function reencode(file: File, { maxSide, type }: Limits = LIMITS): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      throw new Error('This file is not a picture the browser can read');
    }
    const w = img.naturalWidth || 512;
    const h = img.naturalHeight || 512;
    const scale = Math.min(1, maxSide / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot read pictures');
    if (type === 'image/jpeg') {
      // JPEG has no transparency; paint white first so clear areas do not turn black.
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, QUALITY));
    if (!blob) throw new Error('The picture could not be saved');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
