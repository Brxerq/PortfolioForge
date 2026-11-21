import { strFromU8, unzipSync } from 'fflate';

// Text out of a CV file. Server only: the PDF reader runs in Node. Nothing here calls the network.

/** The largest `word/document.xml` (or its links file) that is unpacked, so a small zip cannot fill the memory. */
const DOCX_XML_MAX = 5_000_000;

/** A CV has a few pages: past this many, or this much time, a PDF is not read (a crafted one could hold the route). */
export const PDF_PAGES_MAX = 200;
export const PDF_TIME_MS = 10_000;

/** A file that is refused for a reason the person should read. */
export class CvFileError extends Error {}
const TOO_SLOW = 'This PDF takes too long to read. Paste the text instead.';

/** A link the file has behind its words (a PDF link or a Word hyperlink). `top`: in the CV's first lines. */
type FileLink = { href: string; words: string; top: boolean };

/** How many of a CV's first lines are its header, where it has the person's own links (as `cvLinks` reads the phone). */
const HEAD_LINES = 15;

/**
 * The text with the links the file has behind its words, which are not in the text itself, at its end, so they
 * show in the box the person checks and `cvLinks` reads them like any link written in a CV. A header link is
 * written "Words: link", so "Portfolio: https://example.com" is the person's site as if the CV said so; any other
 * one "link (words)", which is not a label, so a project's "Live site" is not taken as the person's site.
 * Only https:// and mailto: links are kept.
 */
function withLinks(text: string, links: FileLink[]): string {
  const bare = (s: string) =>
    s
      .toLowerCase()
      .replace(/^(https:\/\/(www\.)?|mailto:)/, '')
      .replace(/\/+$/, '');
  const have = new Set<string>();
  const lines: string[] = [];
  for (const { href, words, top } of links) {
    if (!/^(https:\/\/|mailto:)\S+$/i.test(href)) continue;
    const key = bare(href);
    if (!key || have.has(key) || text.toLowerCase().includes(key)) continue;
    have.add(key);
    const target = href.replace(/^mailto:/i, '');
    const label = words.replace(/\s+/g, ' ').replace(/:+$/, '').trim().slice(0, 60);
    lines.push(!label || bare(label) === key ? target : top ? `${label}: ${target}` : `${target} (${label})`);
  }
  return lines.length ? `${text}\n\nLinks in the file:\n${lines.join('\n')}` : text;
}

/**
 * The text of a PDF, one line per text line, pages in order, then its links (`withLinks`). A scanned PDF
 * (pictures only) gives ''. Throws a `CvFileError` for more than `PDF_PAGES_MAX` pages or when `deadline`
 * (ms since 1970) passes.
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
    const links: FileLink[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      if (late || Date.now() > deadline) throw new CvFileError(TOO_SLOW);
      const page = await doc.getPage(n);
      const { items } = await page.getTextContent();
      pages.push(items.map((i) => ('str' in i ? i.str + (i.hasEOL ? '\n' : '') : '')).join(''));
      const height = page.view[3]! - page.view[1]!;
      for (const a of (await page.getAnnotations()) as { subtype?: string; url?: unknown; rect?: number[] }[]) {
        if (a.subtype !== 'Link' || typeof a.url !== 'string' || a.rect?.length !== 4) continue;
        // Each link scans every text item, and the timer cannot fire inside this loop: check the time here too.
        if (Date.now() > deadline) throw new CvFileError(TOO_SLOW);
        const [x1, y1, x2, y2] = a.rect as [number, number, number, number];
        // The link's words are the text drawn inside its box (x and y of a text item are its start and baseline).
        const words = items
          .filter((i) => 'str' in i && i.transform[4] + i.width / 2 >= x1 && i.transform[4] + i.width / 2 <= x2)
          .filter((i) => 'str' in i && i.transform[5] + i.height / 2 >= y1 && i.transform[5] <= y2)
          .map((i) => ('str' in i ? i.str : ''))
          .join(' ');
        // The header: the top fifth of the first page.
        links.push({ href: a.url, words, top: n === 1 && y2 >= page.view[1]! + height * 0.8 });
      }
    }
    const text = pages.join('\n').trim();
    return text && withLinks(text, links);
  } catch (error) {
    throw late && !(error instanceof CvFileError) ? new CvFileError(TOO_SLOW) : error;
  } finally {
    clearTimeout(timer);
    await task.destroy();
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

const RELS = 'word/_rels/document.xml.rels';
const attr = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
// Every tag pattern here stops at the next `<`: `[^>]*` alone would scan to the end of the file from each opener
// that never closes, and a crafted file would freeze the builder.
const runs = (xml: string) =>
  [...xml.matchAll(/<w:t(?:\s[^<>]*)?>([^<]*)<\/w:t>|<w:(tab|br|cr)\b[^<>]*\/>/g)]
    .map((m) => (m[2] ? (m[2] === 'tab' ? '\t' : '\n') : decode(m[1]!)))
    .join('');

/** The text of a Word .docx file, one line per paragraph, then its links (`withLinks`). Throws when the file is not a .docx. */
export function docxText(bytes: Uint8Array): string {
  const files = unzipSync(bytes, {
    filter: (f) => (f.name === 'word/document.xml' || f.name === RELS) && f.originalSize <= DOCX_XML_MAX
  });
  const xml = files['word/document.xml'];
  if (!xml) throw new Error('Not a .docx file');
  // A hyperlink's address is in the links file, under the id the paragraph names.
  const targets = new Map<string, string>();
  for (const [tag] of strFromU8(files[RELS] ?? new Uint8Array()).matchAll(/<Relationship\b[^<>]*>/g)) {
    const id = attr(tag, 'Id');
    const target = attr(tag, 'Target');
    if (id && target && attr(tag, 'TargetMode') === 'External' && /\/hyperlink$/.test(attr(tag, 'Type') ?? ''))
      targets.set(id, decode(target));
  }
  const links: FileLink[] = [];
  const paragraphs = strFromU8(xml).split('</w:p>');
  paragraphs.forEach((p, n) => {
    const top = n < HEAD_LINES;
    // Split on the closers and take the last opener before each one: a lazy regex from every opener would scan
    // to the end of the paragraph for each opener that never closes, and freeze the builder.
    const pieces = p.split('</w:hyperlink>');
    pieces.pop();
    for (const piece of pieces) {
      const m = /^<w:hyperlink\b([^>]*)>([\s\S]*)$/.exec(piece.slice(piece.lastIndexOf('<w:hyperlink')));
      const href = m && targets.get(attr(m[1]!, 'r:id') ?? '');
      if (href) links.push({ href, words: runs(m[2]!), top });
    }
    // A link Word wrote as a field: HYPERLINK "https://…" (its words are not tied to it here).
    for (const m of p.matchAll(
      /<w:instrText\b[^<>]*>\s*HYPERLINK\s+&quot;([^&]*)&quot;|<w:instrText\b[^<>]*>\s*HYPERLINK\s+"([^"]*)"/g
    ))
      links.push({ href: decode(m[1] ?? m[2]!), words: '', top });
  });
  return withLinks(paragraphs.map(runs).join('\n').trim(), links);
}
