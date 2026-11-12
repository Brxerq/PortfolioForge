/**
 * The text of a number that counts up. `progress` goes from 0 to 1 and the count slows near the end.
 * It keeps the decimal places of `value`, so 4.9 counts 0.0, 0.1 … 4.9.
 */
export function countAt(value: number, progress: number): string {
  const decimals = (String(value).split('.')[1] ?? '').length;
  const p = Math.min(1, Math.max(0, progress));
  return (value * (1 - (1 - p) ** 3)).toFixed(decimals);
}
