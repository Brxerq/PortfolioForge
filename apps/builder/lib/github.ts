import { GITHUB_USER } from '@portfolioforge/sections';

// "Get from GitHub": a person's public contribution year, read from github.com's own graph page. Only the user name
// goes there, to one fixed address; the result is kept in the config, so the built site fetches nothing.

export type Contributions = { end: string; counts: number[]; levels: string; total: number };
export type GithubResult = { ok: true; data: Contributions } | { ok: false; status: number; message: string };

/** Gets one URL; passed in so tests use a local fake (unit tests have no network). */
export type GetPage = (url: string, signal: AbortSignal) => Promise<{ status: number; text: string }>;

export const GITHUB_TIMEOUT_MS = 10_000;
const PAGE_MAX = 2_000_000;

const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

/**
 * The days of GitHub's contribution graph page, oldest first. Each cell has its date and shade; its count is in the
 * tooltip that points at the cell's id. The cells come a weekday row at a time, so they are sorted by date. Null when
 * a cell has no count or a day is missing: then nothing is kept rather than a wrong year.
 */
export function parseContributions(html: string): Contributions | null {
  const tips = new Map<string, number>();
  for (const [, id, text] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const m = /^\s*(No|[\d,]+) contributions? on /.exec(text!);
    if (m) tips.set(id!, m[1] === 'No' ? 0 : Number(m[1]!.replace(/,/g, '')));
  }
  const days: { date: string; count: number; level: string }[] = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const date = attr(tag, 'data-date');
    const level = attr(tag, 'data-level');
    const count = tips.get(attr(tag, 'id') ?? '');
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !level || !/^[0-4]$/.test(level) || count === undefined)
      return null;
    days.push({ date, count, level });
  }
  if (!days.length || days.length > 371) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));
  for (let i = 1; i < days.length; i++)
    if (Date.parse(`${days[i]!.date}T00:00:00Z`) - Date.parse(`${days[i - 1]!.date}T00:00:00Z`) !== 86_400_000)
      return null;
  const counts = days.map((d) => d.count);
  return {
    end: days.at(-1)!.date,
    counts,
    levels: days.map((d) => d.level).join(''),
    total: counts.reduce((a, b) => a + b, 0)
  };
}

/** The real fetch: github.com only, no redirects followed, at most 2 MB read. */
export const getPage: GetPage = async (url, signal) => {
  const res = await fetch(url, { signal, redirect: 'manual', headers: { accept: 'text/html' } });
  const reader = res.body?.getReader();
  let text = '';
  let size = 0;
  const decoder = new TextDecoder();
  if (reader)
    for (let r = await reader.read(); !r.done; r = await reader.read()) {
      size += r.value.length;
      if (size > PAGE_MAX) {
        await reader.cancel();
        throw new Error('too big');
      }
      text += decoder.decode(r.value, { stream: true });
    }
  return { status: res.status, text: text + decoder.decode() };
};

/** The public contribution year of `input` (a user name, with or without @). */
export async function getContributions(
  input: string,
  get: GetPage = getPage,
  cancel?: AbortSignal,
  timeoutMs = GITHUB_TIMEOUT_MS
): Promise<GithubResult> {
  const user = input.trim().replace(/^@/, '');
  if (!GITHUB_USER.test(user)) return { ok: false, status: 400, message: 'Type a GitHub user name, like example' };
  const signal = AbortSignal.any([AbortSignal.timeout(timeoutMs), ...(cancel ? [cancel] : [])]);
  let page: { status: number; text: string };
  try {
    page = await get(`https://github.com/users/${user}/contributions`, signal);
  } catch {
    return { ok: false, status: 502, message: 'GitHub did not answer. Check the connection and try again.' };
  }
  if (page.status === 404) return { ok: false, status: 404, message: `GitHub has no user named ${user}` };
  if (page.status !== 200)
    return { ok: false, status: 502, message: 'GitHub did not send the graph. Try again later.' };
  const data = parseContributions(page.text);
  if (!data)
    return { ok: false, status: 502, message: 'The graph from GitHub could not be read. Nothing was changed.' };
  return { ok: true, data };
}
