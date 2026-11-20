import { gifProblem, isGif } from './image-bytes';
import { outSize, type Crop } from './image-crop';
import { SVG_SIDE, svgSize } from './svg-size';

export const LIMITS: Limits = { maxSide: 2000, type: 'image/webp' };
const QUALITY = 0.85;

export type Limits = { maxSide: number; type: 'image/webp' | 'image/png' | 'image/jpeg' };

/**
 * The bytes to upload for a picked file. A GIF goes as it is, so an animation keeps its frames;
 * one that is too big is refused, never flattened. With `limits` (site icon, social image) every
 * file is drawn again, because those need a PNG or a JPEG. `crop` keeps only that part (a GIF is never cropped).
 */
export async function forUpload(file: File, limits?: Limits, crop?: Crop): Promise<Blob> {
  if (limits) return reencode(file, limits, crop);
  const head = await headOf(file);
  if (!isGif(head)) return reencode(file, LIMITS, crop);
  const problem = gifProblem(head, file.size);
  if (problem) throw new Error(problem);
  return file.slice(0, file.size, 'image/gif');
}

// The type comes from the bytes: a file's own type can be empty or wrong.
const headOf = async (file: File) => new Uint8Array(await file.slice(0, 10).arrayBuffer());

/** False for a GIF, which goes byte for byte so an animation keeps its frames. */
export const canCrop = async (file: File) => !isGif(await headOf(file));

/**
 * Draws the picture on a canvas and saves it again. That drops camera data such as GPS,
 * turns an SVG into pixels (so no script can ride along) and keeps the page light.
 */

export async function reencode(file: File, { maxSide, type }: Limits = LIMITS, crop?: Crop): Promise<Blob> {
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
    // An SVG with no size of its own has no pixels to crop by: it is drawn whole.
    const src = crop && img.naturalWidth ? crop : { x: 0, y: 0, w, h };
    // An uncropped SVG is drawn at its own shape, at least SVG_SIDE on its long side, so a 16 px icon stays sharp.
    const vector = !crop && file.type === 'image/svg+xml' ? svgSize(await file.text()) : null;
    const long = vector ? Math.max(vector.width, vector.height) : 0;
    const scale = vector ? Math.min(maxSide, Math.max(SVG_SIDE, long)) / long : 1;
    const size = vector
      ? { w: Math.max(1, Math.round(vector.width * scale)), h: Math.max(1, Math.round(vector.height * scale)) }
      : outSize(src, maxSide);
    const canvas = document.createElement('canvas');
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot read pictures');
    if (type === 'image/jpeg') {
      // JPEG has no transparency; paint white first so clear areas do not turn black.
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    // A vector is drawn whole into the canvas, which renders it at that size, not stretched from a small one.
    if (vector) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    else ctx.drawImage(img, src.x, src.y, src.w, src.h, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, QUALITY));
    if (!blob) throw new Error('The picture could not be saved');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
