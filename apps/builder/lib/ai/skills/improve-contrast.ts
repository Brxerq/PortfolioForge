import type { PortfolioConfig } from '@portfolioforge/schema';
import { contrast } from '../../score/checks/contrast';
import type { Skill } from './types';

const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const long = (c: string) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c).toLowerCase();
/** `a` moved toward `b` by `t` (0 to 1). */
const mix = (a: string, b: string, t: number) => {
  const [x, y] = [rgb(long(a)), rgb(long(b))];
  return '#' + x.map((v, i) => hex(v + (y[i]! - v) * t)).join('');
};

/** Each colour the pick can move to, with how far: toward black and toward white, in steps of 5%. */
const steps = (c: string) =>
  Array.from({ length: 21 }, (_, i) => i / 20).flatMap((t) =>
    t ? [mix(c, '#000000', t), mix(c, '#ffffff', t)].map((color) => ({ color, t })) : [{ color: c, t }]
  );

/**
 * No AI. Own colours whose text is hard to read: the nearest colours that pass the contrast rules (WCAG AA,
 * docs/tokens.md) in light and dark mode, judged as the `contrast` score check judges them. Pairs are tried by how
 * far both colours move in all, so the nearest passing pair wins; on a tie, the one that moves the base less.
 */
export const improveContrast: Skill = {
  id: 'improve-contrast',
  label: 'Pick readable colours',
  scope: 'look',
  needsAi: false,
  run: async (config) => {
    const { palette } = config.look;
    if (typeof palette === 'string') throw new Error('Your palette is a built-in one: its text is readable already.');
    const withColors = (base: string, accent: string): PortfolioConfig => ({
      ...config,
      look: { ...config.look, palette: { ...palette, base, accent } }
    });
    const passes = (c: PortfolioConfig) => contrast.run(c).length === 0;
    if (passes(config)) throw new Error('Your colours are readable already.');
    const pairs = steps(palette.base)
      .flatMap((base) => steps(palette.accent).map((accent) => ({ base, accent })))
      // A stable sort keeps the order of steps (black before white) on a tie.
      .sort((a, b) => a.base.t + a.accent.t - (b.base.t + b.accent.t) || a.base.t - b.base.t);
    for (const { base, accent } of pairs) {
      const next = withColors(base.color, accent.color);
      if (passes(next)) return next;
    }
    throw new Error('No nearby colours pass. Pick another accent.');
  }
};
