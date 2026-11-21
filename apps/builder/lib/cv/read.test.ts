import { readFileSync } from 'node:fs';
import path from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { CvFileError, docxText, fileText, PDF_PAGES_MAX, pdfText } from './read';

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

/** A one-page PDF with a line of text at each `y`, and a link annotation over the line when it has `href`. */
function pdfWithLinks(lines: { text: string; y: number; href?: string }[]): Uint8Array {
  const stream = lines.map((l) => `BT /F1 12 Tf 72 ${l.y} Td (${l.text}) Tj ET`).join('\n');
  const linked = lines.filter((l) => l.href);
  const annots = linked.map((_, i) => `${i + 6} 0 R`).join(' ');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> /Annots [${annots}] >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ...linked.map(
      (l) => `<< /Type /Annot /Subtype /Link /Rect [70 ${l.y - 3} 400 ${l.y + 12}] /A << /S /URI /URI (${l.href}) >> >>`
    )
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

/** A .docx whose paragraphs are text or a hyperlink (`[words, href]`), with the links file Word writes. */
function docxWithLinks(paragraphs: (string | [string, string])[]): Uint8Array {
  const rels: string[] = [];
  const body = paragraphs
    .map((p) => {
      if (typeof p === 'string') return `<w:p><w:r><w:t>${p}</w:t></w:r></w:p>`;
      const id = `rId${rels.length + 1}`;
      rels.push(
        `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${p[1]}" TargetMode="External"/>`
      );
      return `<w:p><w:hyperlink r:id="${id}"><w:r><w:t>${p[0]}</w:t></w:r></w:hyperlink></w:p>`;
    })
    .join('');
  return zipSync({
    'word/document.xml': strToU8(`<w:document><w:body>${body}</w:body></w:document>`),
    'word/_rels/document.xml.rels': strToU8(`<Relationships>${rels.join('')}</Relationships>`)
  });
}

describe('links behind the words of a CV file', () => {
  it('a PDF gives its link annotations: a header link as a label, any other one beside its words', async () => {
    const text = await pdfText(
      pdfWithLinks([
        { text: 'Hassaan', y: 740 },
        { text: 'GitHub', y: 720, href: 'https://github.com/example' },
        { text: 'Portfolio', y: 700, href: 'https://example.com' },
        { text: 'Acme Labs, Developer', y: 400 },
        { text: 'Live site', y: 380, href: 'https://shop.example.com' },
        { text: 'Mail', y: 360, href: 'mailto:hassaan@example.com' },
        { text: 'Old', y: 340, href: 'http://old.example.com' }
      ])
    );
    expect(text.split('\n')).toEqual([
      'Hassaan',
      'GitHub',
      'Portfolio',
      'Acme Labs, Developer',
      'Live site',
      'Mail',
      'Old',
      '',
      'Links in the file:',
      'GitHub: https://github.com/example',
      // pdf.js writes a site's address with its last slash.
      'Portfolio: https://example.com/',
      'https://shop.example.com/ (Live site)',
      'hassaan@example.com (Mail)'
    ]);
  });

  it('a .docx gives its hyperlinks, once each, and not the ones its text already has', () => {
    const text = docxText(
      docxWithLinks([
        'Hassaan',
        ['LinkedIn', 'https://www.linkedin.com/in/example'],
        ['github.com/example', 'https://github.com/example/'],
        ['LinkedIn', 'https://linkedin.com/in/example'],
        ...Array.from({ length: 15 }, (_, i) => `Line ${i}`),
        ['Website', 'https://shop.example.com']
      ])
    );
    expect(text.split('\n').slice(-3)).toEqual([
      'Links in the file:',
      'LinkedIn: https://www.linkedin.com/in/example',
      'https://shop.example.com (Website)'
    ]);
  });

  // Each is an opener that never closes, repeated: a pattern that scans to the end from each one freezes the builder.
  it.each([
    ['hyperlinks', '<w:hyperlink r:id="x">'.repeat(200_000), ''],
    ['text runs', '<w:t '.repeat(900_000), ''],
    ['breaks', '<w:br '.repeat(800_000), ''],
    ['link fields', '<w:instrText '.repeat(300_000), ''],
    ['link file entries', '', '<Relationship '.repeat(300_000)]
  ])('a .docx with many %s that never close is read at once', (_name, open, rels) => {
    const rel = `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.com" TargetMode="External"/>`;
    const xml = `<w:document><w:body><w:p><w:r><w:t>Hassaan</w:t></w:r>${open}</w:p><w:p><w:hyperlink r:id="rId1"><w:r><w:t>Site</w:t></w:r></w:hyperlink></w:p></w:body></w:document>`;
    const docx = zipSync({
      'word/document.xml': strToU8(xml),
      'word/_rels/document.xml.rels': strToU8(`<Relationships>${rel}${rels}</Relationships>`)
    });
    const started = Date.now();
    expect(docxText(docx)).toContain('Site: https://example.com');
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it('a file without links gives its text alone', async () => {
    expect(await pdfText(pdfWithLinks([{ text: 'Hassaan', y: 740 }]))).toBe('Hassaan');
    expect(docxText(docxWithLinks(['Hassaan']))).toBe('Hassaan');
  });
});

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
