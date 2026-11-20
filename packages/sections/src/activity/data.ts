import type { ActivityContent } from './schema';

export type Day = { date: string; count: number; level: number };

/**
 * A year of made-up activity ending on `end` (YYYY-MM-DD). The same seed always gives the same year,
 * so the server and the browser draw the same graph. Nothing is fetched.
 */
export function makeActivity(seed: number, end: string): Day[] {
  let s = seed >>> 0;
  // mulberry32
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const last = Date.parse(`${end}T00:00:00Z`);
  return Array.from({ length: 365 }, (_, i) => {
    const day = new Date(last - (364 - i) * 86_400_000);
    const weekend = day.getUTCDay() % 6 === 0;
    const count = rand() < (weekend ? 0.55 : 0.2) ? 0 : Math.ceil(rand() ** 2 * 14);
    return { date: day.toISOString().slice(0, 10), count, level: Math.min(4, Math.ceil(count / 3.5)) };
  });
}

/** The days the section draws: the person's real GitHub days when the builder copied them, else the seed's. */
export function activityDays(content: Pick<ActivityContent, 'seed' | 'end' | 'github'>): Day[] {
  const g = content.github;
  if (!g) return makeActivity(content.seed, content.end);
  const last = Date.parse(`${content.end}T00:00:00Z`);
  const n = g.counts.length;
  return g.counts.map((count, i) => ({
    date: new Date(last - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10),
    count,
    level: Number(g.levels[i])
  }));
}
