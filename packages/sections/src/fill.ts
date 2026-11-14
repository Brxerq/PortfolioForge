/** Fills `{name}` marks in a site string: fill('Picture {n}', { n: 2 }). An unknown mark stays. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
