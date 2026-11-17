import { marks, rich } from '../hero/rich';
import { parseBlock } from './body';

/**
 * The body of a post, block by block (`parseBlock`). Text is drawn through `rich` and `marks`, which make React
 * text and a few fixed tags, so nothing a block holds is ever read as HTML. The post page and the builder's
 * preview both draw this.
 */
export function Blocks({ blocks }: { blocks: readonly string[] }) {
  return (
    <>
      {blocks.map((source, i) => {
        const block = parseBlock(source);
        switch (block.type) {
          case 'h2':
            return (
              <h2 key={i} dir="auto" className="text-xl leading-snug font-semibold text-balance">
                {marks(block.text)}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} dir="auto" className="text-lg leading-snug font-medium text-balance">
                {marks(block.text)}
              </h3>
            );
          case 'ul':
          case 'ol': {
            const List = block.type;
            return (
              // One direction for the whole list, from its first words, and its text at that side: the markers stay
              // beside their items.
              <List
                key={i}
                dir="auto"
                className="grid gap-2"
                style={{
                  listStyle: block.type === 'ul' ? 'disc' : 'decimal',
                  paddingInlineStart: '1.5rem',
                  textAlign: 'start'
                }}
              >
                {block.items.map((item, j) => (
                  <li key={j}>{rich(item)}</li>
                ))}
              </List>
            );
          }
          case 'quote':
            return (
              // The rule sits at the page's start side; the words inside take their own direction.
              <blockquote
                key={i}
                className="border-line ps-4 text-pretty text-muted-foreground italic"
                style={{ borderInlineStartWidth: '2px', borderInlineStartStyle: 'solid' }}
              >
                <p dir="auto">{rich(block.text)}</p>
              </blockquote>
            );
          case 'code':
            return (
              // Code reads left to right in every language, and scrolls sideways instead of widening the page.
              // tabIndex: the keyboard can scroll it.
              <pre
                key={i}
                dir="ltr"
                tabIndex={0}
                className="overflow-x-auto rounded-lg border border-line bg-muted p-4 font-mono text-sm"
              >
                <code>{block.code}</code>
              </pre>
            );
          default:
            return (
              <p key={i} dir="auto" className="leading-relaxed text-pretty">
                {rich(block.text)}
              </p>
            );
        }
      })}
    </>
  );
}
