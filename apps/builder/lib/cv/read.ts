import { strFromU8, unzipSync } from 'fflate';

// Text out of a CV file. Server only: the PDF reader runs in Node. Nothing here calls the network.

/** The largest `word/document.xml` that is unpacked, so a small zip cannot fill the memory. */
const DOCX_XML_MAX = 5_000_000;

/** The text of a PDF, one line per text line, pages in order. A scanned PDF (pictures only) gives ''. */
export async function pdfText(bytes: Uint8Array): Promise<string> {
  // pdf.js makes one DOMMatrix when it loads, for drawing. Node has none and text needs none, so an empty
  // class stands in; the canvas package that would supply it is left out (pnpm-workspace.yaml).
  (globalThis as { DOMMatrix?: unknown }).DOMMatrix ??= class {};
  // The legacy build is the one that runs in Node.
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  // pdf.js takes over the buffer it is given: hand it a copy.
  const doc = await getDocument({ data: bytes.slice(), isEvalSupported: false, disableFontFace: true }).promise;
  try {
    const pages: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const { items } = await (await doc.getPage(n)).getTextContent();
      pages.push(items.map((i) => ('str' in i ? i.str + (i.hasEOL ? '\n' : '') : '')).join(''));
    }
    return pages.join('\n').trim();
  } finally {
    await doc.destroy();
  }
}

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (all, e: string) => {
    if (e[0] !== '#') return ENTITY[e] ?? all;
    const code = e[1]!.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    // A number past the last code point is not a character: keep it as written.
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

const starts = (bytes: Uint8Array, magic: string) => [...magic].every((c, i) => bytes[i] === c.charCodeAt(0));

/**
 * The text of a PDF or .docx CV, told apart by its first bytes (never by its name), or why there is none.
 * A PDF with no text (a scan) is an error that says to paste the text.
 */
export async function fileText(bytes: Uint8Array): Promise<{ text: string } | { error: string; status: number }> {
  const pdf = starts(bytes, '%PDF-');
  if (!pdf && !starts(bytes, 'PK')) return { error: 'Use a PDF or Word (.docx) file, or paste the text.', status: 415 };
  let text: string;
  try {
    text = pdf ? await pdfText(bytes) : docxText(bytes);
  } catch {
    return { error: `This ${pdf ? 'PDF' : 'Word file'} could not be read. Paste the text instead.`, status: 415 };
  }
  if (!text.trim())
    return {
      error: `This ${pdf ? 'PDF' : 'Word file'} has no text in it${pdf ? ' (a scan is pictures only)' : ''}. Paste the text instead.`,
      status: 422
    };
  return { text };
}

/** The text of a Word .docx file, one line per paragraph. Throws when the file is not a .docx. */
export function docxText(bytes: Uint8Array): string {
  const files = unzipSync(bytes, {
    filter: (f) => f.name === 'word/document.xml' && f.originalSize <= DOCX_XML_MAX
  });
  const xml = files['word/document.xml'];
  if (!xml) throw new Error('Not a .docx file');
  return strFromU8(xml)
    .split('</w:p>')
    .map((p) =>
      [...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(tab|br|cr)\b[^>]*\/>/g)]
        .map((m) => (m[2] ? (m[2] === 'tab' ? '\t' : '\n') : decode(m[1]!)))
        .join('')
    )
    .join('\n')
    .trim();
}
