import {
  defaultChrome,
  STYLE_OPTIONS,
  STYLE_PARTS,
  themeOptionValues,
  type Decor,
  type Look,
  type PortfolioConfig
} from '@portfolioforge/schema';
import { decorColor } from '@portfolioforge/decor';
import { dirFor } from './strings';
import {
  COLOR_TOKENS,
  getTheme,
  partColorCss,
  sectionAccentCss,
  switchedThemeOptions,
  themes,
  type ColorTokens,
  type Palette,
  type Theme
} from '@portfolioforge/themes';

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

/** The other themes a visitor may switch to (look.visitorThemes): built, with a shell, and not the page's own. */
export function visitorThemes(config: PortfolioConfig): Theme[] {
  return [...new Set(config.look.visitorThemes)].flatMap((id) => {
    const theme = themes[id];
    return theme?.Shell && id !== config.look.theme ? [theme] : [];
  });
}

/**
 * The page as a visitor sees it after a switch to `theme`: the theme's defaults, first palette and first font
 * pair, its texture, frame and rulers or none, its nav place or the default, as when the builder picks a theme. Own colours (look.palette kind "custom") stay on the page's own theme.
 */
export function visitorConfig(config: PortfolioConfig, theme: Theme): PortfolioConfig {
  return {
    ...config,
    look: {
      ...config.look,
      ...theme.defaults.look,
      themeOptions: switchedThemeOptions(config.look.themeOptions, theme),
      theme: theme.id,
      palette: theme.palettes[0].id,
      fonts: theme.fonts[0].id
    },
    // Texture, frame, rulers and nav place are the theme's own, or none (the default nav), as the builder does.
    decor: {
      ...config.decor,
      texture: { ...config.decor.texture, variant: 'none' },
      frame: { ...config.decor.frame, variant: 'none' },
      rulers: { ...config.decor.rulers, variant: 'none' },
      ...theme.defaults.decor
    },
    chrome: { ...config.chrome, nav: defaultChrome.nav, ...theme.defaults.chrome }
  };
}

const shapeOf = (look: Look) => {
  const [sm, md, lg] = RADIUS[look.radius];
  return `--radius-sm:${sm};--radius-md:${md};--radius-lg:${lg};--section-gap:${GAP[look.density]};--content-width:${WIDTH[look.width]}${look.textSize ? `;--text-scale:${look.textSize / 16}` : ''}`;
};

/**
 * The decor values the shells' own drawings read (Classic's rails, Terminal's window and ruler, the cursor effects):
 * colour and strength (0 to 1) of the frame and the rulers, and the cursor's strength.
 */
const decorOf = (d: Decor) =>
  `;--frame-c:${decorColor(d.frame.color)};--frame-i:${d.frame.intensity / 100}` +
  `;--rulers-c:${decorColor(d.rulers.color)};--rulers-i:${d.rulers.intensity / 100}` +
  `;--pointer-i:${d.pointer.intensity / 100}`;

/** `accent-50`: the colour kind and intensity a theme's own drawing was made for keeps that drawing exactly. */
const tintOf = (part: { color: Decor['frame']['color']; intensity: number }) =>
  `${part.color.startsWith('#') ? 'own' : part.color}-${part.intensity}`;

/** A palette's contract colours under `root`: light, dark with data-mode, and dark when the system asks for it. */
const modeBlocks = (root: string, head: string, p: Palette) =>
  `${root}{${head ? `${head};` : ''}${colorBlock(p.light)};color-scheme:light}` +
  `${root}[data-mode='dark']{${colorBlock(p.dark)};color-scheme:dark}` +
  `@media (prefers-color-scheme:dark){${root}:not([data-mode]){${colorBlock(p.dark)};color-scheme:dark}}`;

/**
 * The contract colours of each palette a visitor can pick, keyed on data-theme and data-palette, so a palette
 * switch changes them too (decor, built-in pictures and games read only these). One step more specific than
 * the theme's own blocks, so they win.
 */
const paletteBlocks = (t: Theme) =>
  t.palettes.map((p) => modeBlocks(`:root[data-theme='${t.id}'][data-palette='${p.id}']`, '', p)).join('');

/**
 * The page's token CSS. Light values sit on :root; dark values apply with data-mode="dark", or with
 * mode "system" when the OS asks for dark (no JS needed, since no data-mode is set then).
 * Every value comes from a curated palette or the schema's validated enums and hex colours.
 */
export function buildTokenCss(config: PortfolioConfig): string {
  const { look } = config;
  const p = resolvePalette(config);
  const theme = getTheme(look.theme);
  const extras = visitorThemes(config);
  // The person's own moving background colour (a validated #rrggbb), the same in light and dark.
  const canvas = look.colors?.canvas ? `;--canvas-color:${look.colors.canvas}` : '';
  return (
    modeBlocks(':root', `${STATIC_TOKENS};${shapeOf(look)}${decorOf(config.decor)}${canvas}`, p) +
    (typeof look.palette === 'string' ? paletteBlocks(theme) : '') +
    (theme.css ?? '') +
    (customPalette(config)?.css ?? '') +
    // Each theme a visitor may switch to: its shape and colours keyed on data-theme, and its palettes' rules.
    // They come after the page's own blocks, which they tie with, so they win while that theme is on.
    extras
      .map(
        (t) =>
          modeBlocks(
            `:root[data-theme='${t.id}']`,
            shapeOf(visitorConfig(config, t).look) + decorOf(visitorConfig(config, t).decor),
            t.palettes[0]
          ) +
          paletteBlocks(t) +
          (t.css ?? '')
      )
      .join('') +
    // While the pre-paint script has put on a saved theme the server did not draw, the page waits for that theme's
    // shell (useActiveTheme drops data-pf-pending; the script itself after 4 s, should the page's code never run).
    (extras.length > 0 ? 'html[data-pf-pending] body{visibility:hidden}' : '') +
    // Own part colours, checked against every palette the visitor can switch to (only the own one with own
    // colours), in every theme the visitor can switch to.
    (look.colors
      ? partColorCss(look.colors, [
          ...(typeof look.palette === 'string' ? theme.palettes : [resolvePalette(config)]),
          ...extras.flatMap((t) => t.palettes)
        ] as [Palette, ...Palette[]])
      : '') +
    // A section's own accent (sections[].style.accent), readable on every palette the visitor can switch to.
    config.sections
      .filter((s) => s.enabled && s.style?.accent)
      .map((s) =>
        sectionAccentCss(s.id, s.style!.accent!, [
          resolvePalette(config),
          ...(typeof look.palette === 'string' ? theme.palettes : []),
          ...extras.flatMap((t) => t.palettes)
        ] as [Palette, ...Palette[]])
      )
      .join('')
  );
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The attributes of <html> that a theme switch changes: all but the language. */
function lookAttributes(config: PortfolioConfig): Record<string, string> {
  const { look } = config;
  return {
    'data-theme': look.theme,
    'data-palette': resolvePalette(config).id,
    'data-fonts': look.fonts,
    'data-motion': look.motion,
    'data-radius': look.radius,
    'data-density': look.density,
    'data-pointer': config.decor.pointer.variant,
    'data-pointer-strength': String(config.decor.pointer.intensity),
    // The decor layers each theme draws in its own CSS (packages/decor, the themes' tier2.css).
    'data-decor-frame': config.decor.frame.variant,
    'data-decor-frame-tint': tintOf(config.decor.frame),
    'data-decor-rulers': config.decor.rulers.variant,
    'data-decor-rulers-unit': config.decor.rulers.unit,
    'data-decor-rulers-tint': tintOf(config.decor.rulers),
    'data-decor-texture': config.decor.texture.variant,
    // Every part is always set (default = first option), so a preview that reuses <html> never keeps a stale one.
    // modeSwitch is the exception: left out when unset, so each theme keeps its own switch (Classic: lens, Terminal
    // and Forge: instant) and an explicit 'lens' is the lens everywhere.
    ...Object.fromEntries(
      STYLE_PARTS.filter((part) => part !== 'modeSwitch' || look.style?.modeSwitch).map((part) => [
        // HTML lowercases attribute names, so avatarRing becomes data-avatar-ring.
        `data-${kebab(part)}`,
        look.style?.[part] ?? STYLE_OPTIONS[part][0]
      ])
    ),
    // The theme's own choices (look.themeOptions), defaults filled in: data-opt-<key>, for this theme only.
    ...Object.fromEntries(
      Object.entries(themeOptionValues(look.themeOptions, look.theme)).map(([key, value]) => [
        `data-opt-${kebab(key)}`,
        String(value)
      ])
    ),
    ...(look.mode === 'system' ? {} : { 'data-mode': look.mode })
  };
}

/**
 * Attributes for <html>. Mode "system" sets no data-mode, so the media query decides. When a visitor may switch
 * theme, data-visitor-looks holds each theme's attributes (enums, palette ids and the theme's own choices), for the pre-paint script
 * and the switch.
 */
export function htmlAttributes(config: PortfolioConfig) {
  const own = lookAttributes(config);
  const looks = visitorThemes(config).map((t) => [t.id, lookAttributes(visitorConfig(config, t))]);
  return {
    lang: config.site.language,
    dir: dirFor(config.site.language),
    // The Classic dark variables key on .dark: set it here so the page is right without JS (the pre-paint script
    // corrects it for a visitor's saved mode or theme).
    ...(config.look.mode === 'dark' && { className: 'dark' }),
    ...own,
    ...(looks.length > 0 && {
      'data-visitor-looks': JSON.stringify(Object.fromEntries([[config.look.theme, own], ...looks]))
    })
  };
}

/**
 * Runs in <head> before the first paint. A visitor's saved theme (`pf-theme`, when it is one of data-visitor-looks)
 * goes on first, with data-pf-pending when it is not the theme the server drew. Then a visitor's saved mode (from the optional visitor switcher)
 * wins over the config, except over the owner's own colours. Each theme keeps its own saved palette. Each storage
 * read has its own try, so blocked storage still sets the `dark` class. It is a fixed string with no user data, so it is safe to inline.
 */
export const PREPAINT_SCRIPT = `(function(){var d=document.documentElement,g=function(k){try{return localStorage.getItem(k)}catch(e){return null}};try{var v=d.getAttribute('data-visitor-looks'),s=g('pf-theme'),l=v&&s&&JSON.parse(v),k;if(l&&Object.prototype.hasOwnProperty.call(l,s)){if(s!==d.getAttribute('data-theme')){d.setAttribute('data-pf-pending','');setTimeout(function(){d.removeAttribute('data-pf-pending')},4000)}l=l[s];d.removeAttribute('data-mode');for(var a=d.getAttributeNames(),i=0;i<a.length;i++)if(a[i].indexOf('data-opt-')===0)d.removeAttribute(a[i]);for(k in l)d.setAttribute(k,l[k])}var m=g('pf-mode');if(m==='light'||m==='dark')d.setAttribute('data-mode',m);var t=d.getAttribute('data-theme'),p=g(t==='classic'?'pf-palette':'pf-palette-'+t);if(p&&d.getAttribute('data-palette')!=='custom'&&/^[a-z][a-z0-9-]*$/.test(p))d.setAttribute('data-palette',p)}catch(e){}m=d.getAttribute('data-mode');d.classList.toggle('dark',m?m==='dark':matchMedia('(prefers-color-scheme: dark)').matches)})()`;
