// Plain text helpers for Terminal's layouts: a bar of block glyphs and content dates.

/**
 * How many of `cells` cells a value fills: its share of the largest value. When the values differ by more than
 * 100 times, by their logarithms, so a small number still shows. A value above zero fills at least one cell.
 */
export function barCells(value: number, values: number[], cells = 10): number {
  const max = Math.max(0, ...values);
  if (value <= 0 || max <= 0) return 0;
  const min = Math.min(...values.filter((v) => v > 0));
  const share = max / min > 100 ? Math.log10(value + 1) / Math.log10(max + 1) : value / max;
  return Math.max(1, Math.round(share * cells));
}

/**
 * A date of the content (`03.2024`, `2024-03` or `2024`) in the page's language: `Mar 2024`, `مارس ٢٠٢٤`. Any other
 * text (a free-form date) stays as written.
 */
export function period(value: string, language: string) {
  const m = /^(?:(\d{2})\.(\d{4})|(\d{4})-(\d{2})|(\d{4}))$/.exec(value.trim());
  if (!m) return value;
  const year = Number(m[2] ?? m[3] ?? m[5]);
  const month = m[1] ?? m[4];
  // A calendar month, so UTC on both sides: no time zone moves it.
  const options: Intl.DateTimeFormatOptions = month
    ? { month: 'short', year: 'numeric', timeZone: 'UTC' }
    : { year: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(language, options).format(Date.UTC(year, month ? Number(month) - 1 : 0, 1));
}
