import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { homeOf, Page, renderIssues, texts, translateConfig } from '@portfolioforge/engine';
import { THEME_IDS, type PortfolioConfig } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { listPages, PostPage, posts, registry } from '../index';
import { renderSection } from '../themed/testing';
import { Blocks } from './blocks';
import { joinBlocks, parseBlock, splitBlocks } from './body';
import { cards } from './posts';
import { BLOG_LIMITS, blogDefaults, blogSchema, type BlogContent } from './schema';

const post = (slug: string, more: Partial<BlogContent['items'][number]> = {}) => ({
  title: `Post ${slug}`,
  slug,
  date: '2026-01-01',
  tags: [],
  body: ['Text.'],
  ...more
});
const draw = (...blocks: string[]) => renderToStaticMarkup(createElement(Blocks, { blocks }));
const blogSection = (id: string, items: unknown[], enabled = true) => ({
  id,
  kind: 'blog' as const,
  variant: 'classic',
  enabled,
  content: { items }
});
const withBlog = (...sections: ReturnType<typeof blogSection>[]): PortfolioConfig => ({ ...demoConfig, sections });

describe('the body of a post', () => {
  it('reads each form of block', () => {
    expect(parseBlock('Plain words.')).toEqual({ type: 'p', text: 'Plain words.' });
    expect(parseBlock('Two\nlines')).toEqual({ type: 'p', text: 'Two lines' });
    expect(parseBlock('## A heading')).toEqual({ type: 'h2', text: 'A heading' });
    expect(parseBlock('### A smaller one')).toEqual({ type: 'h3', text: 'A smaller one' });
    expect(parseBlock('- one\n- two\n* three')).toEqual({ type: 'ul', items: ['one', 'two', 'three'] });
    expect(parseBlock('1. one\n2) two')).toEqual({ type: 'ol', items: ['one', 'two'] });
    expect(parseBlock('> said\n> twice')).toEqual({ type: 'quote', text: 'said twice' });
    expect(parseBlock('```ts\nconst a = 1;\n\n## not a heading\n```')).toEqual({
      type: 'code',
      code: 'const a = 1;\n\n## not a heading'
    });
  });

  it('keeps a sign that is no form as text', () => {
    // No space after the sign, a fourth level, a list with a line that is no item: all paragraphs.
    for (const text of ['##No space', '#### Too deep', '- item\nnot an item', '#hashtag', '2026 was good'])
      expect(parseBlock(text).type, text).toBe('p');
  });

  it('never lets HTML through: tags are drawn as the text they are', () => {
    const html = draw(
      '<script>alert(1)</script> and <img src=x onerror=alert(1)>',
      '## <b>bold?</b>',
      '- <i>item</i>',
      '> <u>quote</u>',
      '```\n<script>alert(2)</script>\n```',
      '[click](javascript:alert(3)) [ok](https://example.com/a)'
    );
    expect(html).not.toMatch(/<(script|img|b|i|u)[\s>]/);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;script&gt;alert(2)&lt;/script&gt;');
    // A link that is not safe keeps its words and loses the link.
    expect(html).not.toContain('javascript:');
    expect(html).toContain('href="https://example.com/a"');
  });

  it('draws the marks in text, and none inside code', () => {
    const html = draw(
      '**bold** *soft* ==lit== [link](https://example.com)',
      '## ==Lit== heading',
      '```\n**not bold**\n```'
    );
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>soft</em>');
    expect(html).toContain('<span class="pf-mark">lit</span>');
    expect(html).toContain(
      '<h2 dir="auto" class="text-xl leading-snug font-semibold text-balance"><span class="pf-mark">Lit</span> heading</h2>'
    );
    expect(html).toContain('<code>**not bold**</code>');
  });

  it("splits the editor's text at empty lines, keeps code whole, and reads its own text back", () => {
    const text = 'One.\n\n\n## Two\n- a\n- b\n\n```\nline\n\nafter a gap\n```\nThree.\r\n\r\nFour.';
    const blocks = splitBlocks(text);
    expect(blocks).toEqual(['One.', '## Two\n- a\n- b', '```\nline\n\nafter a gap\n```', 'Three.', 'Four.']);
    expect(splitBlocks(joinBlocks(blocks))).toEqual(blocks);
    expect(splitBlocks(joinBlocks(blogDefaults.items[0]!.body))).toEqual(blogDefaults.items[0]!.body);
    expect(splitBlocks('  \n\n ')).toEqual([]);
    // A fence that never closes takes the rest.
    expect(splitBlocks('a\n\n```\nb\n\nc')).toEqual(['a', '```\nb\n\nc']);
  });
});

describe('the blog schema', () => {
  const parse = (items: unknown[]) => blogSchema.safeParse({ items });
  const paths = (items: unknown[]) => {
    const r = parse(items);
    return r.success ? [] : r.error.issues.map((i) => i.path.join('.'));
  };

  it('checks the slug like a section id, and one post only may have it', () => {
    expect(parse([post('first-post'), post('second')]).success).toBe(true);
    for (const slug of ['', 'Upper', '1st', 'a b', 'a/b', 'a.b', 'x'.repeat(65)])
      expect(paths([post(slug)]), slug).toEqual(['items.0.slug']);
    expect(paths([post('same'), post('other'), post('same')])).toEqual(['items.2.slug']);
  });

  it('holds its limits', () => {
    const { posts: max, blocks, block, body } = BLOG_LIMITS;
    expect(parse(Array.from({ length: max }, (_, i) => post(`p${i}`))).success).toBe(true);
    expect(paths(Array.from({ length: max + 1 }, (_, i) => post(`p${i}`)))).toEqual(['items']);
    expect(paths([post('a', { body: ['x'.repeat(block + 1)] })])).toEqual(['items.0.body.0']);
    expect(paths([post('a', { body: [''] })])).toEqual(['items.0.body.0']);
    expect(paths([post('a', { body: Array.from({ length: blocks + 1 }, () => 'x') })])).toEqual(['items.0.body']);
    // Every block within its own limit, the post over the whole.
    const full = Array.from({ length: body / block }, () => 'x'.repeat(block));
    expect(parse([post('a', { body: full })]).success).toBe(true);
    expect(paths([post('a', { body: [...full, 'x'] })])).toEqual(['items.0.body']);
    expect(paths([post('a', { date: '2026-02-30' })])).toEqual(['items.0.date']);
  });
});

describe('the blog section', () => {
  const items = [
    post('draft-first', { draft: true, date: '2027-01-01' }),
    post('older', { date: '2025-05' }),
    post('newer')
  ];

  it('lists no draft, newest first, each post with its index in the content and a link under the page', () => {
    const listed = cards({ items }, '/repo/ar/');
    expect(listed.map((c) => [c.index, c.post.link])).toEqual([
      [2, '/repo/ar/blog/newer/'],
      [1, '/repo/ar/blog/older/']
    ]);
  });

  // The builder picks a post by its mark: a draft before it must not move the mark to another post.
  it.each(THEME_IDS.filter((id) => themes[id]))(
    '%s marks each card with its index, a draft at index 0 or not',
    (theme) => {
      const { section } = renderSection(theme, 'blog', 'classic', { items });
      const marks = section.split('data-pf-item="').slice(1);
      expect(marks.map((m) => Number(/^\d+/.exec(m)![0]))).toEqual([2, 1]);
      expect(marks[0]).toContain('Post newer');
      expect(marks[1]).toContain('Post older');
      expect(section).not.toContain('draft-first');
      expect(section).toContain('href="/blog/newer/"');
    }
  );

  it('gives every post a page but a draft and those of a section that is off', () => {
    const config = withBlog(
      blogSection('blog', items),
      blogSection('notes', [post('note')]),
      blogSection('off', [post('hidden')], false)
    );
    expect(posts(config).map((p) => [p.section.id, p.post.slug])).toEqual([
      ['blog', 'older'],
      ['blog', 'newer'],
      ['notes', 'note']
    ]);
    expect(renderIssues(config, registry)).toEqual([]);
  });

  it('gives the blog list page only the sections with a post that is not a draft', () => {
    const blogPage = (config: PortfolioConfig) => listPages(config).find((p) => p.path === 'blog/');
    const drafts = blogSection('drafts', [post('wip', { draft: true })]);
    expect(blogPage(withBlog(drafts, blogSection('empty', [])))).toBeUndefined();
    expect(blogPage(withBlog(drafts, blogSection('notes', [post('note')])))?.ids).toEqual(['notes']);
  });

  it('refuses one slug in two blog sections', () => {
    const config = withBlog(blogSection('blog', [post('same')]), blogSection('notes', [post('fine'), post('same')]));
    expect(renderIssues(config, registry)).toEqual([
      { path: 'sections[1].content.items[1].slug', message: 'A post in another blog section has this slug' }
    ]);
  });

  it('translates the texts of a post, and never its slug, date or code', () => {
    const body = ['Hello there.', '```\nconst hello = 1;\n```'];
    const config: PortfolioConfig = {
      ...withBlog(blogSection('blog', [post('hello', { title: 'A title', tags: ['Notes'], body })])),
      translations: [
        { language: 'ar', texts: { 'A title': 'عنوان', 'Hello there.': 'مرحبا.', Notes: 'ملاحظات', hello: 'x' } }
      ]
    };
    const found = texts(config, registry).flatMap((p) => p.entries.map((e) => e.text));
    expect(found).toEqual(expect.arrayContaining(['A title', 'Hello there.', 'Notes']));
    expect(found).not.toContain('hello');
    expect(found).not.toContain('2026-01-01');
    expect(found).not.toContain(body[1]);
    const [ar] = posts(translateConfig(config, 'ar', registry));
    expect(ar!.post).toMatchObject({ title: 'عنوان', slug: 'hello', tags: ['ملاحظات'], body: ['مرحبا.', body[1]] });
    expect(renderIssues(config, registry)).toEqual([]);
  });
});

describe('a post page', () => {
  const config = withBlog(blogSection('blog', blogDefaults.items));
  const [found] = posts(config);

  it.each(THEME_IDS.filter((id) => themes[id]))(
    '%s draws the post in its shell, with a way back and no section link',
    (id) => {
      const themedConfig = {
        ...config,
        look: { ...config.look, theme: id, palette: themes[id]!.palettes[0]!.id, fonts: themes[id]!.fonts[0]!.id }
      };
      const html = renderToStaticMarkup(
        createElement(
          Page,
          { config: themedConfig, registry, basePath: '/repo', path: 'blog/before-i-ship/' },
          createElement(PostPage, {
            config: themedConfig,
            found: found!,
            basePath: '/repo',
            home: homeOf(themedConfig, 'en', '/repo')
          })
        )
      );
      expect(html).toContain('data-classic');
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
      expect(html).toContain('What I check before I ship');
      expect(html).toContain('href="/repo/blog/"');
      expect(html).toContain('<time dateTime="2026-04-02">April 2, 2026</time>');
      expect(html).toContain('pnpm lint &amp;&amp; pnpm test &amp;&amp; pnpm build');
      // The sections are not on this page, so nothing links to one of them.
      expect(html).not.toContain('id="blog-title"');
      expect(html).not.toContain('href="#blog"');
    }
  );

  it('links each language to the same post', () => {
    const langs: PortfolioConfig = { ...config, translations: [{ language: 'ar', texts: {} }] };
    const html = renderToStaticMarkup(
      createElement(
        Page,
        { config: langs, registry, basePath: '/repo', language: 'ar', path: 'blog/small-pages/' },
        createElement(PostPage, {
          config: langs,
          found: posts(langs)[1]!,
          basePath: '/repo',
          home: homeOf(langs, 'ar', '/repo')
        })
      )
    );
    expect(html).toContain('href="/repo/blog/small-pages/"');
    expect(html).toContain('href="/repo/ar/blog/small-pages/"');
    expect(html).toContain('href="/repo/ar/blog/"');
  });
});
