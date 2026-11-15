// Plain text helpers for Terminal's layouts: content dates.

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
