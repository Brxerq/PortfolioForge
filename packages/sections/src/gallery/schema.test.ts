import { describe, expect, it } from 'vitest';
import { gallerySchema } from './schema';

const items = (n: number) => Array.from({ length: n }, () => ({ image: { asset: 'builtin:pixel-scene-alpine-lake' } }));

describe('gallery', () => {
  it('takes up to 100 pictures', () => {
    expect(gallerySchema.safeParse({ layout: 'grid', items: items(100) }).success).toBe(true);
    expect(gallerySchema.safeParse({ layout: 'grid', items: items(101) }).success).toBe(false);
  });
});
