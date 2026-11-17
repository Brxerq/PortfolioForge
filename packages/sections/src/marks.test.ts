import { describe, expect, it } from 'vitest';
import { THEME_IDS, type SectionKind, type ThemeId } from '@portfolioforge/schema';
import { layoutsFor } from '@portfolioforge/engine';
import { themes } from '@portfolioforge/themes';
import { registry } from './index';
import { mapMarked } from './marked';
import { demoContent, renderSection } from './themed/testing';

// Every text a schema describes with MARKS draws its marks in every layout of every theme, and no mark reaches
// the page as written: not in the text, not in a label, an alt text or an initial.

const built = THEME_IDS.filter((id) => themes[id]);
const cases = built.flatMap((theme) =>
  (Object.keys(registry) as SectionKind[]).flatMap((kind) =>
    Object.keys(layoutsFor(registry[kind]!, theme)).map((variant) => [theme, kind, variant] as const)
  )
);
const DRAWN = /<strong[^>]*><span class="pf-mark">([^<]*)<\/span><\/strong>/g;

describe('marks in section text', () => {
  it.each(cases)('%s %s %s draws the marks and shows none as written', (theme: ThemeId, kind, variant) => {
    const content = demoContent(kind);
    let marked = 0;
    const withMarks = mapMarked(registry[kind]!.schema, content, (text) => (marked++, `**==${text}==**`));
    const plain = renderSection(theme, kind, variant, content).section;
    const drawn = renderSection(theme, kind, variant, withMarks).section;
    expect(drawn.includes('**') || drawn.includes('=='), 'a mark shows as written').toBe(false);
    // Without the marks' own tags the section is the same as with plain text.
    expect(drawn.replace(DRAWN, '$1')).toBe(plain);
    // Classic's gallery shows a caption only in the opened lightbox, which is not in the page until a click.
    if (marked && !(theme === 'classic' && kind === 'gallery')) expect(drawn).toContain('pf-mark');
  });
});
