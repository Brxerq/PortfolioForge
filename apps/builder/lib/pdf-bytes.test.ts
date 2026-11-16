import { describe, expect, it } from 'vitest';
import { isPdf, PDF_MAX_BYTES } from './pdf-bytes';

const bytes = (text: string, size = text.length) =>
  Uint8Array.from({ length: size }, (_, i) => text.charCodeAt(i) || 0);

describe('isPdf', () => {
  it('takes a PDF by its magic bytes', () => expect(isPdf(bytes('%PDF-1.7\n%%EOF'))).toBe(true));
  it('refuses a PNG, whatever its name', () => expect(isPdf(bytes('\x89PNG\r\n\x1a\n0000'))).toBe(false));
  it('refuses a file over 5 MB', () => expect(isPdf(bytes('%PDF-1.7', PDF_MAX_BYTES + 1))).toBe(false));
  it('refuses an empty or short file', () => expect([isPdf(bytes('')), isPdf(bytes('%PDF'))]).toEqual([false, false]));
});
