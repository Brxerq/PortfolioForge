import { strFromU8, unzipSync } from 'fflate';

// Text out of a CV file. Server only: the PDF reader runs in Node. Nothing here calls the network.

/** The largest `word/document.xml` that is unpacked, so a small zip cannot fill the memory. */
const DOCX_XML_MAX = 5_000_000;

/** A CV has a few pages: past this many, or this much time, a PDF is not read (a crafted one could hold the route). */
export const PDF_PAGES_MAX = 200;
export const PDF_TIME_MS = 10_000;

/** A file that is refused for a reason the person should read. */
export class CvFileError extends Error {}
const TOO_SLOW = 'This PDF takes too long to read. Paste the text instead.';

/**
 * The text of a PDF, one line per text line, pages in order. A scanned PDF (pictures only) gives ''.
 * Throws a `CvFileError` for more than `PDF_PAGES_MAX` pages or when `deadline` (ms since 1970) passes.
 */
export async function pdfText(bytes: Uint8Array, deadline = Date.now() + PDF_TIME_MS): Promise<string> {
  // pdf.js makes one DOMMatrix when it loads, for drawing. Node has none and text needs none, so an empty
  // class stands in; the canvas package that would supply it is left out (pnpm-workspace.yaml).
  (globalThis as { DOMMatrix?: unknown }).DOMMatrix ??= class {};
  // The legacy build is the one that runs in Node.
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  // pdf.js takes over the buffer it is given: hand it a copy.
  const task = getDocument({ data: bytes.slice(), isEvalSupported: false, disableFontFace: true });
  let late = false;
  // Stops pdf.js even inside one slow page: destroying the task rejects what it is waiting on.
  const timer = setTimeout(
    () => {
      late = true;
      void task.destroy();
    },
    Math.max(0, deadline - Date.now())
  );
  try {
    const doc = await task.promise;
    if (doc.numPages > PDF_PAGES_MAX)
      throw new CvFileError(`This PDF has more than ${PDF_PAGES_MAX} pages. Paste the text of your CV instead.`);
    const pages: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      if (late || Date.now() > deadline) throw new CvFileError(TOO_SLOW);
      const page = await doc.getPage(n);
      const [{ items }, notes] = await Promise.all([page.getTextContent(), page.getAnnotations()]);
      pages.push(withLinks(items as TextPiece[], notes));
    }
    return pages.join('\n').trim();
  } catch (error) {
    throw late && !(error instanceof CvFileError) ? new CvFileError(TOO_SLOW) : error;
  } finally {
    clearTimeout(timer);
    await task.destroy();
  }
}
type TextPiece = { str?: string; hasEOL?: boolean; transform?: number[]; width?: number; height?: number };
type Note = { subtype?: string; url?: unknown; rect?: number[] };

/** A link's address without its scheme, `www.` and end slash, to see if the linked words already show it. */
const bare = (s: string) =>
  s
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/+$/, '');

/**
 * A page's text, one line per text line. Words a PDF links (its link annotations) are followed by the link's
 * address, so a "Live demo" link keeps where it goes; words that already show the address get nothing more.
 * Only https addresses up to 300 characters are added.
 */
export function withLinks(items: TextPiece[], notes: Note[]): string {
  const links = notes.flatMap((a) =>
    a.subtype === 'Link' && typeof a.url === 'string' && /^https:\/\/\S{1,292}$/i.test(a.url) && a.rect?.length === 4
      ? [{ url: a.url, rect: a.rect }]
      : []
  );
  const linkOf = (i: TextPiece) => {
    const [, , , , x = 0, y = 0] = i.transform ?? [];
    const cx = x + (i.width ?? 0) / 2;
    const cy = y + (i.height ?? 0) / 2;
    return links.find(({ rect: [x1, y1, x2, y2] }) => cx >= x1! && cx <= x2! && cy >= y1! && cy <= y2!);
  };
  let out = '';
  let open: { url: string; words: string } | null = null;
  const close = () => {
    if (open && !bare(open.words).includes(bare(open.url))) out += ` ${open.url}`;
    open = null;
  };
  for (const i of items) {
    if (typeof i.str !== 'string') continue;
    const link = linkOf(i);
    if (open && open.url !== link?.url) close();
    if (link) open ??= { url: link.url, words: '' };
    if (open) open.words += i.str;
    out += i.str;
    if (i.hasEOL) {
      close();
      out += '\n';
    }
  }
  close();
  return out;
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
  } catch (error) {
    if (error instanceof CvFileError) return { error: error.message, status: 422 };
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
