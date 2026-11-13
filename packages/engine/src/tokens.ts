import { STYLE_OPTIONS, STYLE_PARTS, type Look, type PortfolioConfig } from '@portfolioforge/schema';
import { COLOR_TOKENS, getTheme, partColorCss, type ColorTokens, type Palette } from '@portfolioforge/themes';

const RADIUS: Record<Look['radius'], [string, string, string]> = {
  sharp: ['0', '0', '0'],
  soft: ['0.25rem', '0.5rem', '0.75rem'],
  round: ['0.5rem', '0.875rem', '1.25rem'],
  pill: ['999px', '999px', '1.75rem']
};
const GAP: Record<Look['density'], string> = { compact: '2.5rem', comfortable: '4rem', airy: '6.5rem' };
const WIDTH: Record<Look['width'], string> = { narrow: '40rem', standard: '48rem', wide: '64rem' };

/** Values that do not depend on the palette: type, space, shape and motion. */
const STATIC_TOKENS = `--font-heading:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--font-body:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--font-mono:ui-monospace,'Cascadia Code',Menlo,Consolas,monospace;--step--1:clamp(0.8rem,0.78rem + 0.1vw,0.875rem);--step-0:clamp(1rem,0.96rem + 0.2vw,1.0625rem);--step-1:clamp(1.2rem,1.12rem + 0.4vw,1.375rem);--step-2:clamp(1.44rem,1.3rem + 0.7vw,1.75rem);--step-3:clamp(1.73rem,1.5rem + 1.15vw,2.375rem);--step-4:clamp(2.07rem,1.7rem + 1.9vw,3.25rem);--step-5:clamp(2.49rem,1.9rem + 3vw,4.5rem);--leading-tight:1.15;--leading-normal:1.6;--leading-loose:1.8;--tracking-tight:-0.025em;--tracking-normal:0;--tracking-wide:0.06em;--space-1:0.25rem;--space-2:0.5rem;--space-3:0.75rem;--space-4:1rem;--space-5:1.25rem;--space-6:1.5rem;--space-7:2rem;--space-8:2.5rem;--space-9:3rem;--space-10:4rem;--space-11:5rem;--space-12:6rem;--border-width:1px;--ease-out:cubic-bezier(0.23,1,0.32,1);--dur-fast:120ms;--dur-base:220ms;--dur-slow:480ms`;

const colorBlock = (t: ColorTokens) => COLOR_TOKENS.map((k) => `--${k}:${t[k]}`).join(';');

/** The theme's palette built from the user's own colours, when the config asks for one and the theme can. */
function customPalette(config: PortfolioConfig) {
  const { palette } = config.look;
  if (typeof palette === 'string') return undefined;
  return getTheme(config.look.theme).customPalette?.(palette.base, palette.accent);
}

/** The palette a config names, or the theme's default for an unknown one. */
export function resolvePalette(config: PortfolioConfig): Palette {
  const theme = getTheme(config.look.theme);
  const { palette } = config.look;
  if (typeof palette !== 'string') return customPalette(config)?.palette ?? theme.palettes[0];
  return theme.palettes.find((p) => p.id === palette) || theme.palettes[0];
}

/**
 * The page's token CSS. Light values sit on :root; dark values apply with data-mode="dark", or with
 * mode "system" when the OS asks for dark (no JS needed, since no data-mode is set then).
 * Every value comes from a curated palette or the schema's validated enums and hex colours.
 */
export function buildTokenCss(config: PortfolioConfig): string {
  const { look } = config;
  const p = resolvePalette(config);
  const theme = getTheme(look.theme);
  const [sm, md, lg] = RADIUS[look.radius];
  const shape = `--radius-sm:${sm};--radius-md:${md};--radius-lg:${lg};--section-gap:${GAP[look.density]};--content-width:${WIDTH[look.width]}`;
  // The person's own moving background colour (a validated #rrggbb), the same in light and dark.
  const canvas = look.colors?.canvas ? `;--canvas-color:${look.colors.canvas}` : '';
  return (
    `:root{${STATIC_TOKENS};${shape}${canvas};${colorBlock(p.light)};color-scheme:light}` +
    `:root[data-mode='dark']{${colorBlock(p.dark)};color-scheme:dark}` +
    `@media (prefers-color-scheme:dark){:root:not([data-mode]){${colorBlock(p.dark)};color-scheme:dark}}` +
    (theme.css ?? '') +
    (customPalette(config)?.css ?? '') +
    // Own part colours, checked against every palette the visitor can switch to (only the own one with own colours).
    (look.colors
      ? partColorCss(look.colors, typeof look.palette === 'string' ? theme.palettes : [resolvePalette(config)])
      : '')
  );
}

/** Attributes for <html>. Mode "system" sets no data-mode, so the media query decides. */
export function htmlAttributes(config: PortfolioConfig) {
  const { look } = config;
  return {
    lang: config.site.language,
    'data-theme': look.theme,
    'data-palette': resolvePalette(config).id,
    'data-fonts': look.fonts,
    'data-motion': look.motion,
    'data-radius': look.radius,
    'data-density': look.density,
    'data-pointer': config.decor.pointer.variant,
    // Every part is always set (default = first option), so a preview that reuses <html> never keeps a stale one.
    ...Object.fromEntries(
      STYLE_PARTS.map((part) => [
        // HTML lowercases attribute names, so avatarRing becomes data-avatar-ring.
        `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
        look.style?.[part] ?? STYLE_OPTIONS[part][0]
      ])
    ),
    ...(look.mode === 'system' ? {} : { 'data-mode': look.mode })
  };
}

/**
 * Runs in <head> before the first paint. A visitor's saved mode (from the optional visitor switcher)
 * wins over the config, except over the owner's own colours. Each theme keeps its own saved palette. It is a fixed string with no user data, so it is safe to inline.
 */
export const PREPAINT_SCRIPT = `try{var d=document.documentElement,m=localStorage.getItem('pf-mode');if(m==='light'||m==='dark')d.setAttribute('data-mode',m);var t=d.getAttribute('data-theme'),p=localStorage.getItem(t==='classic'?'pf-palette':'pf-palette-'+t);if(p&&d.getAttribute('data-palette')!=='custom'&&/^[a-z][a-z0-9-]*$/.test(p))d.setAttribute('data-palette',p);m=d.getAttribute('data-mode');if(m?m==='dark':matchMedia('(prefers-color-scheme: dark)').matches)d.classList.add('dark')}catch(e){}`;
