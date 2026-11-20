import { readFileSync } from 'node:fs';
import path from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { CvFileError, docxText, fileText, PDF_PAGES_MAX, pdfText, withLinks } from './read';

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

describe('withLinks (links behind PDF words)', () => {
  // pdf.js shapes: a text piece's place is transform[4..5]; a link's area is rect [x1, y1, x2, y2].
  const piece = (str: string, x: number, y: number, hasEOL = false) => ({
    str,
    hasEOL,
    transform: [12, 0, 0, 12, x, y],
    width: str.length * 6,
    height: 12
  });
  const link = (url: string, rect: number[]) => ({ subtype: 'Link', url, rect });

  it('writes the address after linked words, once, and not after words that already show it', () => {
    const items = [
      piece('Pulse Board ', 72, 700),
      piece('Live demo', 150, 700, true),
      piece('example.com/me', 72, 680)
    ];
    const notes = [
      link('https://pulse.example.com/demo', [148, 695, 210, 715]),
      link('https://example.com/me', [70, 675, 160, 695])
    ];
    expect(withLinks(items, notes)).toBe('Pulse Board Live demo https://pulse.example.com/demo\nexample.com/me');
  });

  it('adds only https addresses of a sane length; other notes and mail links change nothing', () => {
    const items = [piece('Mail me', 72, 700, true), piece('Old site', 72, 680)];
    const notes = [
      link('mailto:hassaan@example.com', [70, 695, 120, 715]),
      link('http://example.com', [70, 675, 140, 695]),
      { subtype: 'Text', url: 'https://example.com', rect: [0, 0, 999, 999] },
      link(`https://example.com/${'x'.repeat(300)}`, [0, 0, 999, 999])
    ];
    expect(withLinks(items, notes)).toBe('Mail me\nOld site');
  });
});

describe('fileText (the /api/cv route)', () => {
  it('tells a PDF and a .docx apart by their bytes, not their name', async () => {
    expect(await fileText(fixture('cv.pdf'))).toEqual({ text: LINES.join('\n') });
    expect(await fileText(fixture('cv.docx'))).toMatchObject({ text: expect.stringContaining('Acme Labs') });
  });

  it('a PDF with no text says to paste the text', async () => {
    expect(await fileText(fixture('cv-scan.pdf'))).toEqual({
      error: expect.stringMatching(/no text.*Paste/),
      status: 422
    });
  });

  it('refuses other files and broken ones without throwing', async () => {
    expect(await fileText(new TextEncoder().encode('plain text'))).toMatchObject({ status: 415 });
    expect(await fileText(new TextEncoder().encode('%PDF-1.4 broken'))).toMatchObject({ status: 415 });
    expect(await fileText(new TextEncoder().encode('PK broken'))).toMatchObject({ status: 415 });
  });
});

/** A PDF of `count` blank pages, written by hand like the fixtures. */
function blankPages(count: number): Uint8Array {
  const kids = Array.from({ length: count }, (_, i) => `${i + 3} 0 R`).join(' ');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${kids}] /Count ${count} >>`,
    ...Array.from({ length: count }, () => '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>')
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return at;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}

describe('a PDF that would hold the route', () => {
  it('more pages than a CV has is refused with a clear message', async () => {
    expect(await pdfText(blankPages(PDF_PAGES_MAX))).toBe('');
    await expect(pdfText(blankPages(PDF_PAGES_MAX + 1))).rejects.toThrow(CvFileError);
    expect(await fileText(blankPages(PDF_PAGES_MAX + 1))).toEqual({
      error: expect.stringMatching(/more than 200 pages\. Paste/),
      status: 422
    });
  });

  it('reading stops at the deadline', async () => {
    await expect(pdfText(fixture('cv.pdf'), Date.now() - 1)).rejects.toThrow(/too long to read/);
  });
});
