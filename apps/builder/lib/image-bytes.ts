export type ImageInfo = { ext: 'png' | 'jpg' | 'webp' | 'gif'; width: number; height: number };

/** The largest upload the assets route takes. */
export const MAX_BYTES = 5_000_000;
/** An animated GIF is stored as it is, so nothing makes it smaller: it must be small already. */
export const GIF_MAX_SIDE = 4000;
export const GIF_TOO_BIG = 'GIF too big: max 5 MB and 4000 px a side';

const MAX_SIDE = 8000;
const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));
const be32 = (b: Uint8Array, at: number) =>
  ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
const le16 = (b: Uint8Array, at: number) => b[at]! | (b[at + 1]! << 8);
const le24 = (b: Uint8Array, at: number) => b[at]! | (b[at + 1]! << 8) | (b[at + 2]! << 16);

function png(b: Uint8Array): ImageInfo | null {
  if (b.length < 33 || ascii(b, 1, 3) !== 'PNG' || ascii(b, 12, 4) !== 'IHDR') return null;
  // Camera data lives in an eXIf chunk; the builder never keeps it.
  for (let at = 8; at + 8 <= b.length; at += 12 + be32(b, at)) if (ascii(b, at + 4, 4) === 'eXIf') return null;
  return { ext: 'png', width: be32(b, 16), height: be32(b, 20) };
}

function jpeg(b: Uint8Array): ImageInfo | null {
  let at = 2;
  while (at + 4 <= b.length && b[at] === 0xff) {
    const marker = b[at + 1]!;
    const size = (b[at + 2]! << 8) | b[at + 3]!;
    if (marker === 0xe1 && ascii(b, at + 4, 4) === 'Exif') return null;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { ext: 'jpg', height: (b[at + 5]! << 8) | b[at + 6]!, width: (b[at + 7]! << 8) | b[at + 8]! };
    if (marker === 0xda) return null;
    at += 2 + size;
  }
  return null;
}

function webp(b: Uint8Array): ImageInfo | null {
  if (b.length < 25 || ascii(b, 8, 4) !== 'WEBP') return null;
  for (let at = 12; at + 8 <= b.length; at += 8 + le24(b, at + 4) + (b[at + 4]! & 1))
    if (ascii(b, at, 4) === 'EXIF') return null;
  const kind = ascii(b, 12, 4);
  if (b.length < 30 && kind !== 'VP8L') return null;
  if (kind === 'VP8X') return { ext: 'webp', width: 1 + le24(b, 24), height: 1 + le24(b, 27) };
  if (kind === 'VP8L' && b[20] === 0x2f) {
    const bits = b[21]! | (b[22]! << 8) | (b[23]! << 16) | (b[24]! << 24);
    return { ext: 'webp', width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
  }
  if (kind === 'VP8 ' && b[23] === 0x9d && b[24] === 0x01 && b[25] === 0x2a)
    return { ext: 'webp', width: le16(b, 26) & 0x3fff, height: le16(b, 28) & 0x3fff };
  return null;
}

/** True for a GIF file, from its first six bytes. */
export const isGif = (b: Uint8Array) => ['GIF87a', 'GIF89a'].includes(ascii(b, 0, 6));

function gif(b: Uint8Array): ImageInfo | null {
  if (b.length < 10 || !isGif(b)) return null;
  const info: ImageInfo = { ext: 'gif', width: le16(b, 6), height: le16(b, 8) };
  return Math.max(info.width, info.height) > GIF_MAX_SIDE ? null : info;
}

/**
 * Says why a GIF cannot be stored as it is, or null when it can. `head` is the first 10 bytes or more.
 * A size of zero is refused too: the size cannot be checked.
 */
export function gifProblem(head: Uint8Array, bytes: number): string | null {
  return bytes <= MAX_BYTES && gif(head)?.width && gif(head)?.height ? null : GIF_TOO_BIG;
}

/** Decides the file type from the bytes alone, never from a name. Returns null for anything else, or for files that carry camera data. */
export function inspectImage(b: Uint8Array): ImageInfo | null {
  let info: ImageInfo | null = null;
  if (b[0] === 0x89) info = png(b);
  else if (b[0] === 0xff && b[1] === 0xd8) info = jpeg(b);
  else if (ascii(b, 0, 4) === 'RIFF') info = webp(b);
  else if (ascii(b, 0, 3) === 'GIF') info = gif(b);
  if (!info || !info.width || !info.height || info.width > MAX_SIDE || info.height > MAX_SIDE) return null;
  return info;
}

/**
 * A GIF without its comment blocks and without application blocks other than the loop count, which is what
 * keeps an animation moving. Frames and timing stay byte for byte. Returns null for a GIF that does not parse.
 */
export function stripGifMeta(b: Uint8Array): Uint8Array | null {
  if (b.length < 13 || !isGif(b)) return null;
  const tableSize = (packed: number) => (packed & 0x80 ? 3 * 2 ** ((packed & 7) + 1) : 0);
  const keep: Uint8Array[] = [];
  let at = 13 + tableSize(b[10]!);
  keep.push(b.subarray(0, at));
  /** The end of a run of sub-blocks that starts at `from`. */
  const subBlocks = (from: number) => {
    let i = from;
    while (i < b.length && b[i] !== 0) i += 1 + b[i]!;
    return i < b.length ? i + 1 : -1;
  };
  while (at < b.length) {
    const start = at;
    const kind = b[at]!;
    if (kind === 0x3b) {
      keep.push(b.subarray(at, at + 1));
      return concat(keep);
    }
    if (kind === 0x2c) {
      if (at + 10 > b.length) return null;
      at = subBlocks(at + 10 + tableSize(b[at + 9]!) + 1);
      if (at < 0) return null;
      keep.push(b.subarray(start, at));
    } else if (kind === 0x21) {
      const label = b[at + 1];
      at = subBlocks(at + 2);
      if (at < 0) return null;
      const app = label === 0xff ? ascii(b, start + 3, 11) : '';
      const drop = label === 0xfe || (label === 0xff && app !== 'NETSCAPE2.0' && app !== 'ANIMEXTS1.0');
      if (!drop) keep.push(b.subarray(start, at));
    } else return null;
  }
  return null;
}

function concat(parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
