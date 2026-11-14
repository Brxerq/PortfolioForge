// Writes the tiny CV fixtures beside this file: `node apps/builder/lib/cv/fixtures/make.mjs`.
// Invented data only (the demo person).
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const lines = ['Hassaan', 'Full-stack developer', 'hassaan@example.com', 'Acme Labs, Developer, 03.2024 to now'];

// A one-page PDF, written by hand: Helvetica, one line of text per CV line.
const pdfWith = (text) => {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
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
  return pdf;
};
const text = lines.map((l, i) => `BT /F1 12 Tf 72 ${720 - i * 18} Td (${l}) Tj ET`).join('\n');
writeFileSync(path.join(here, 'cv.pdf'), pdfWith(text), 'latin1');
// A scan has pictures only: here, a page that draws one grey box and no text.
writeFileSync(path.join(here, 'cv-scan.pdf'), pdfWith('0.5 g 72 600 200 100 re f'), 'latin1');

// A .docx is a zip; the text is in word/document.xml.
const { zipSync, strToU8 } = createRequire(path.join(here, '..', '..', '..', 'package.json'))('fflate');
const body = lines
  .map((l) => `<w:p><w:r><w:t xml:space="preserve">${l.replace('&', '&amp;')}</w:t></w:r></w:p>`)
  .join('');
const xml = `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:p><w:r><w:t>Tools:</w:t><w:tab/><w:t>React &amp; TypeScript</w:t></w:r></w:p></w:body></w:document>`;
writeFileSync(
  path.join(here, 'cv.docx'),
  zipSync({ 'word/document.xml': strToU8(xml) }, { mtime: new Date(2026, 0, 1) })
);
