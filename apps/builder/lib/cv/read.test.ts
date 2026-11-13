import { readFileSync } from 'node:fs';
import path from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { docxText, pdfText } from './read';

const fixture = (name: string) => new Uint8Array(readFileSync(path.join(import.meta.dirname, 'fixtures', name)));
const LINES = ['Hassaan', 'Full-stack developer', 'hassaan@example.com', 'Acme Labs, Developer, 03.2024 to now'];

describe('CV file text', () => {
  it('reads the lines of a PDF', async () => {
    const bytes = fixture('cv.pdf');
    expect((await pdfText(bytes)).split('\n')).toEqual(LINES);
    // The caller's bytes are left as they were.
    expect(bytes.length).toBeGreaterThan(0);
  });

  it('refuses bytes that are not a PDF', async () => {
    await expect(pdfText(new TextEncoder().encode('not a pdf'))).rejects.toThrow();
  });

  it('reads the paragraphs of a .docx, with tabs and entities', () => {
    expect(docxText(fixture('cv.docx')).split('\n')).toEqual([...LINES, 'Tools:\tReact & TypeScript']);
  });

  it('keeps a character reference past the last code point as written, without throwing', () => {
    const xml = '<w:document><w:p><w:t>A&#x110000;B&#99999999;C&#65;</w:t></w:p></w:document>';
    const docx = zipSync({ 'word/document.xml': strToU8(xml) });
    expect(docxText(docx)).toBe('A&#x110000;B&#99999999;CA');
  });

  it('refuses bytes that are not a .docx', () => {
    expect(() => docxText(new TextEncoder().encode('not a zip'))).toThrow();
  });
});
