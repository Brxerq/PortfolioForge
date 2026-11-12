import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { rich } from './rich';

const html = (text: string) => renderToStaticMarkup(createElement(Fragment, null, ...rich(text, 'b')));

it('turns the safe Markdown subset into markup and leaves the rest as text', () => {
  expect(html('A **b** and *c* <i>')).toBe('A <strong class="b">b</strong> and <em>c</em> &lt;i&gt;');
  expect(html('[x](https://example.com)')).toContain('href="https://example.com"');
  expect(html('[x](javascript:alert)')).toBe('x');
});
