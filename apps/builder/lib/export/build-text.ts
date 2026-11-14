import { en, type Messages } from '../i18n/en';

const B = en.exporter.build;

/**
 * A site build message from the export route (English, lib/export/build.ts) in the builder's language, with the
 * part that stays English as `detail`: the file name, or the build's own last lines. Null for any other text.
 */
export function buildText(text: string, m: Messages): { text: string; detail: string } | null {
  for (const [key, source] of Object.entries(B) as [keyof typeof B, string][]) {
    const [head = '', rest] = source.split('{name}');
    if (rest === undefined) {
      if (text === source || text.startsWith(`${source}\n`))
        return { text: m.exporter.build[key], detail: text.slice(source.length + 1) };
    } else if (text.startsWith(head) && text.endsWith(rest) && text.length > head.length + rest.length) {
      const detail = text.slice(head.length, text.length - rest.length);
      return { text: m.exporter.build[key].replace('{name}', detail), detail };
    }
  }
  return null;
}
