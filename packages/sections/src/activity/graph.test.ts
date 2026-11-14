import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { stringsFor } from '@portfolioforge/engine';
import { makeActivity } from './data';
import { ActivityGraph, graphFormats } from './graph';

const days = makeActivity(1, '2026-01-31');
const draw = (language: string) =>
  renderToStaticMarkup(
    createElement(ActivityGraph, { days, label: 'Activity', t: stringsFor(language).section, language })
  );

describe('the activity graph in the page language', () => {
  it('English keeps its own day month year and en-US numbers', () => {
    const f = graphFormats('en');
    expect(f.date('2026-01-31')).toBe('31 Jan 2026');
    expect(f.number(1234)).toBe('1,234');
    expect(f.months).toBeUndefined();
    expect(draw('en')).toContain('Jan');
  });

  it.each(['ar', 'zh-Hant'])('%s: months, dates and numbers come from Intl', (language) => {
    const f = graphFormats(language);
    const date = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric' });
    expect(f.date('2026-01-31')).toBe(date.format(new Date(2026, 0, 31)));
    expect(f.number(1234)).toBe(new Intl.NumberFormat(language).format(1234));
    expect(f.months).toHaveLength(12);
    expect(f.months![0]).toBe(new Intl.DateTimeFormat(language, { month: 'short' }).format(new Date(2026, 0, 15)));
    const html = draw(language);
    expect(html).toContain(f.months![1]);
    expect(html).toContain(f.date(days[0]!.date));
    expect(html).toContain(f.date('2026-01-31'));
    expect(html).not.toContain('Feb');
  });
});
