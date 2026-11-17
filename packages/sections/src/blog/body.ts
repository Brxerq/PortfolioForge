// The body of a post: a list of blocks, each a short text in a small Markdown-like form. No zod and no React here,
// so the builder's editor reads the same rules. Nothing in a block is ever HTML: every sign that is not one of the
// forms below is drawn as the text it is.

/** One block of a post, read from its text. */
export type Block =
  | { type: 'p' | 'h2' | 'h3' | 'quote'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'code'; code: string };

/** What the body field's description, the builder's hint and the AI read. */
export const BODY_FORMS =
  'One block each: a paragraph, "## Heading", "### Smaller heading", a list ("- item" or "1. item" on each line), a quote ("> text") or code between two lines of ```. Text allows **bold**, *italic*, ==accent colour== and [link](https://…). No HTML.';

const FENCE = '```';
const every = (lines: string[], form: RegExp) => lines.every((line) => form.test(line));
const strip = (lines: string[], form: RegExp) => lines.map((line) => line.replace(form, '').trim());

/** A block's text as what it draws. Anything that fits no other form is a paragraph. */
export function parseBlock(source: string): Block {
  const text = source.trim();
  // Code keeps every character: no marks, no forms. The word after the opening fence (a language) is not shown.
  if (text.startsWith(FENCE)) return { type: 'code', code: text.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '') };
  const lines = text.split('\n').map((line) => line.trim());
  if (lines.length === 1 && /^###\s+\S/.test(text)) return { type: 'h3', text: text.replace(/^###\s+/, '') };
  if (lines.length === 1 && /^##\s+\S/.test(text)) return { type: 'h2', text: text.replace(/^##\s+/, '') };
  if (every(lines, /^[-*]\s+\S/)) return { type: 'ul', items: strip(lines, /^[-*]\s+/) };
  if (every(lines, /^\d{1,3}[.)]\s+\S/)) return { type: 'ol', items: strip(lines, /^\d{1,3}[.)]\s+/) };
  if (every(lines, /^>/)) return { type: 'quote', text: strip(lines, /^>\s?/).join(' ') };
  return { type: 'p', text: lines.join(' ') };
}

/**
 * The text of the editor's box as blocks: a blank line ends a block, but code between two fences is one block
 * with its blank lines. Fences that never close take the rest of the text.
 */
export function splitBlocks(text: string): string[] {
  const blocks: string[] = [];
  let lines: string[] = [];
  let code = false;
  const end = () => {
    const block = lines.join('\n').trim();
    if (block) blocks.push(block);
    lines = [];
  };
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const fence = line.trimStart().startsWith(FENCE);
    if (code) {
      lines.push(line);
      if (fence) {
        code = false;
        end();
      }
    } else if (fence) {
      end();
      lines.push(line.trimStart());
      code = true;
    } else if (line.trim() === '') end();
    else lines.push(line);
  }
  end();
  return blocks;
}

/** The blocks as the text of the editor's box. `splitBlocks` reads it back to the same blocks. */
export const joinBlocks = (blocks: readonly string[]) => blocks.join('\n\n');
