import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { zipFiles } from './index';

describe('zipFiles', () => {
  const files = {
    'index.html': '<h1>Hassaan</h1>',
    'assets/site.css': 'body{margin:0}',
    'uploads/dot.bin': new Uint8Array([0, 1, 2, 255])
  };

  it('round trip: every file comes back byte for byte', () => {
    const out = unzipSync(zipFiles(files));
    expect(Object.keys(out).sort()).toEqual(Object.keys(files).sort());
    expect(strFromU8(out['index.html']!)).toBe(files['index.html']);
    expect(strFromU8(out['assets/site.css']!)).toBe(files['assets/site.css']);
    expect([...out['uploads/dot.bin']!]).toEqual([0, 1, 2, 255]);
  });

  it('a big file is stored as it is and still comes back byte for byte', () => {
    const big = new Uint8Array(1_500_000).fill(7);
    const zip = zipFiles({ 'uploads/clip.mp4': big });
    // Stored, not deflated: the zip is at least as large as the file.
    expect(zip.length).toBeGreaterThan(big.length);
    expect(unzipSync(zip)['uploads/clip.mp4']).toEqual(big);
  });

  it('the same files give the same bytes', () => {
    expect(zipFiles(files)).toEqual(zipFiles(files));
  });

  it('refuses a path that leaves the zip', () => {
    for (const bad of ['../x', '/x', 'a/../../x', 'a\\b', '']) expect(() => zipFiles({ [bad]: 'x' })).toThrow();
  });
});
