import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { plain } from '@portfolioforge/schema';
import { marks, rich } from './rich';

const html = (text: string) => renderToStaticMarkup(createElement(Fragment, null, ...rich(text, 'b')));

it('turns the safe Markdown subset into markup and leaves the rest as text', () => {
  expect(html('A **b** and *c* <i>')).toBe('A <strong class="b">b</strong> and <em>c</em> &lt;i&gt;');
  expect(html('[x](https://example.com)')).toContain('href="https://example.com"');
  expect(html('[x](javascript:alert)')).toBe('x');
});

it('opens only an https link in a new tab', () => {
  expect(html('[x](HTTPS://example.com)')).toContain('target="_blank" rel="noopener noreferrer"');
  expect(html('[x](mailto:hassaan@example.com)')).toBe('<a class="link" href="mailto:hassaan@example.com">x</a>');
  expect(html('[x](#about)')).toBe('<a class="link" href="#about">x</a>');
});

it('draws the accent mark, nests marks, and leaves spaced signs as text', () => {
  expect(html('**==fast==, friendly** apps')).toBe(
    '<strong class="b"><span class="pf-mark">fast</span>, friendly</strong> apps'
  );
  expect(html('2 * 3 * 4, a == b == c, ** x **')).toBe('2 * 3 * 4, a == b == c, ** x **');
  expect(html('*a* and ==b==')).toBe('<em>a</em> and <span class="pf-mark">b</span>');
});

it('a section text takes the marks but no link', () => {
  const text = '**Acme Labs** [x](https://example.com)';
  expect(renderToStaticMarkup(createElement(Fragment, null, ...marks(text)))).toBe(
    '<strong>Acme Labs</strong> [x](https://example.com)'
  );
});

it('plain gives the words without the marks', () => {
  expect(plain('**==fast==, friendly** *apps* [x](https://example.com)')).toBe(
    'fast, friendly apps [x](https://example.com)'
  );
  expect(plain('**a** [x](https://example.com)', true)).toBe('a x');
  expect(plain('2 * 3 * 4')).toBe('2 * 3 * 4');
});
