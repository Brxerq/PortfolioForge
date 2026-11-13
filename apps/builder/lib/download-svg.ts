import { resolvePalette } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';

/** The colours the config shows now: its palette, light or dark as picked ("Follow the device" asks the device). */
export function colorsNow(config: PortfolioConfig) {
  const { mode } = config.look;
  const dark = mode === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : mode === 'dark';
  return resolvePalette(config)[dark ? 'dark' : 'light'];
}

/** Saves SVG text as `<name>.svg`. The file is made in the browser: nothing is sent anywhere. */
export function downloadSvg(name: string, svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  Object.assign(document.createElement('a'), { href: url, download: `${name}.svg` }).click();
  // Not at once: some browsers start the download after this function returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
