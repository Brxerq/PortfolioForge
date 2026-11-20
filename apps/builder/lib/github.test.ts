import { describe, expect, it } from 'vitest';
import { getContributions, parseContributions, type GetPage } from './github';

// The shape of github.com/users/<name>/contributions: cells a weekday row at a time, counts in tooltips.
const cell = (i: number, date: string, level: number) =>
  `<td tabindex="0" data-ix="${i}" style="width: 11px" data-date="${date}" id="contribution-day-component-${i}" data-level="${level}" role="gridcell" class="ContributionCalendar-day"></td>`;
const tip = (i: number, text: string) =>
  `<tool-tip id="tooltip-${i}" for="contribution-day-component-${i}" popover="manual" class="sr-only">${text}</tool-tip>`;
// Three days, out of order as GitHub sends them: Sunday's row first.
const page = [
  cell(0, '2026-01-04', 0),
  cell(1, '2026-01-02', 4),
  cell(2, '2026-01-03', 1),
  tip(0, 'No contributions on January 4th.'),
  tip(1, '1,204 contributions on January 2nd.'),
  tip(2, '1 contribution on January 3rd.')
].join('\n');

describe('parseContributions', () => {
  it('reads the days in date order, with GitHub’s own shades and counts', () => {
    expect(parseContributions(page)).toEqual({
      end: '2026-01-04',
      counts: [1204, 1, 0],
      levels: '410',
      total: 1205
    });
  });

  it('keeps nothing when a count or a day is missing', () => {
    expect(
      parseContributions(page.replace(/<tool-tip[^>]*for="contribution-day-component-2"[^]*?<\/tool-tip>/, ''))
    ).toBeNull();
    expect(parseContributions(page.replace('2026-01-03', '2026-01-01'))).toBeNull();
    expect(parseContributions('<p>Not a graph</p>')).toBeNull();
  });
});

describe('getContributions', () => {
  const fake =
    (status: number, text = page): GetPage =>
    async () => ({ status, text });

  it('asks github.com for the user’s graph page only', async () => {
    const urls: string[] = [];
    const get: GetPage = async (url) => (urls.push(url), { status: 200, text: page });
    const r = await getContributions('@example', get);
    expect(r).toMatchObject({ ok: true, data: { end: '2026-01-04', total: 1205 } });
    expect(urls).toEqual(['https://github.com/users/example/contributions']);
  });

  it('refuses a name that is not a GitHub user name, without asking anyone', async () => {
    const urls: string[] = [];
    const get: GetPage = async (url) => (urls.push(url), { status: 200, text: page });
    for (const bad of ['', 'a/b', '../x', 'x--y', '-x', 'a'.repeat(40), 'example.com'])
      expect(await getContributions(bad, get)).toMatchObject({ ok: false, status: 400 });
    expect(urls).toEqual([]);
  });

  it('says so for an unknown user, a failed answer, an unreadable page or no connection', async () => {
    expect(await getContributions('example', fake(404))).toMatchObject({ ok: false, status: 404 });
    expect(await getContributions('example', fake(500))).toMatchObject({ ok: false, status: 502 });
    expect(await getContributions('example', fake(200, '<p>x</p>'))).toMatchObject({ ok: false, status: 502 });
    const down: GetPage = async () => {
      throw new Error('offline');
    };
    expect(await getContributions('example', down)).toMatchObject({ ok: false, status: 502 });
  });

  it('gives up after its time limit', async () => {
    const stuck: GetPage = (_url, signal) =>
      new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
    expect(await getContributions('example', stuck, undefined, 20)).toMatchObject({ ok: false, status: 502 });
  });
});
