import { crc32, deflateSync } from 'node:zlib';

/**
 * An ICO file holding one PNG (Windows Vista and every current browser read a PNG inside an ICO): a 6-byte header
 * and one 16-byte entry, little-endian, then the PNG as it is. Its size comes from the PNG header; 256 px or more
 * is written as 0, as the format says.
 */
export function icoFromPng(png: Uint8Array): Buffer {
  const view = Buffer.from(png);
  const side = (at: number) => {
    const n = view.readUInt32BE(at);
    return n >= 256 ? 0 : n;
  };
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); // reserved
  head.writeUInt16LE(1, 2); // 1 = icon
  head.writeUInt16LE(1, 4); // one picture
  head.writeUInt8(side(16), 6); // width, from IHDR
  head.writeUInt8(side(20), 7); // height
  head.writeUInt8(0, 8); // no colour table
  head.writeUInt8(0, 9); // reserved
  head.writeUInt16LE(1, 10); // planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(view.length, 14);
  head.writeUInt32LE(22, 18); // the PNG starts after this header
  return Buffer.concat([head, view]);
}

const chunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};

/** A 32 px PNG of a filled circle in `hex` (#rrggbb; anything else draws black), with soft edges. */
export function dotPng(hex: string): Buffer {
  const SIZE = 32;
  const rgb = /^#[0-9a-f]{6}$/i.test(hex) ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) : [0, 0, 0];
  const rows = Buffer.alloc(SIZE * (SIZE * 4 + 1));
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const d = Math.hypot(x + 0.5 - SIZE / 2, y + 0.5 - SIZE / 2);
      const alpha = Math.max(0, Math.min(1, SIZE / 2 - d + 0.5));
      // Each row starts with filter byte 0 (none).
      const at = y * (SIZE * 4 + 1) + 1 + x * 4;
      rows.set([...rgb, Math.round(alpha * 255)], at);
    }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SIZE, 0);
  ihdr.writeUInt32BE(SIZE, 4);
  ihdr.set([8, 6, 0, 0, 0], 8); // 8 bits, RGBA, deflate, no filter, no interlace
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}
