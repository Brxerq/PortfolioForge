import { defaultChrome, THEME_OPTION_DEFAULTS, type PortfolioConfig, type ThemeId } from '@portfolioforge/schema';
import { themes, type Theme } from '@portfolioforge/themes';
import { messagesNow } from './i18n';

type Look = PortfolioConfig['look'];
type Grid = PortfolioConfig['decor']['grid'];
type Chrome = PortfolioConfig['chrome'];

/** A ready-made look: sets every part at once. Content is never touched. */
export type Preset = {
  id: string;
  label: string;
  /** The theme whose palettes and fonts the preset names. Shown only on that theme. */
  theme: ThemeId;
  look: Partial<Omit<Look, 'theme'>>;
  grid: Partial<Grid>;
  chrome: Partial<Chrome>;
  pointer?: PortfolioConfig['decor']['pointer']['variant'];
};

export const PRESETS: Preset[] = [
  {
    id: 'original',
    label: 'Original',
    theme: 'classic',
    look: {
      palette: 'default',
      fonts: 'default',
      style: {}
    },
    grid: { variant: 'none' },
    chrome: { separator: 'hatch' }
  },
  {
    id: 'blueprint',
    label: 'Blueprint',
    theme: 'classic',
    look: {
      palette: 'nord',
      fonts: 'mono',
      style: {
        avatar: 'square',
        avatarRing: 'dashed',
        button: 'outline',
        buttonHover: 'glow',
        iconHover: 'spin',
        card: 'bordered',
        tag: 'outline',
        title: 'bar',
        entrance: 'slide',
        canvas: 'particles'
      }
    },
    grid: { variant: 'lines', size: 24, intensity: 40 },
    chrome: { separator: 'ruler' }
  },
  {
    id: 'soft',
    label: 'Soft',
    theme: 'classic',
    look: {
      palette: 'rosepine',
      fonts: 'grotesk',
      style: {
        avatar: 'blob',
        avatarRing: 'glow',
        button: 'soft',
        buttonHover: 'grow',
        iconHover: 'pop',
        card: 'shadow',
        tag: 'pill',
        title: 'plain',
        entrance: 'zoom',
        canvas: 'waves'
      }
    },
    grid: { variant: 'none' },
    chrome: { separator: 'none' }
  },
  {
    id: 'bold',
    label: 'Bold',
    theme: 'classic',
    look: {
      palette: 'flexoki',
      fonts: 'grotesk',
      style: {
        avatar: 'square',
        avatarRing: 'solid',
        button: 'brutal',
        buttonHover: 'lift',
        iconHover: 'wiggle',
        card: 'bordered',
        tag: 'solid',
        title: 'highlight',
        entrance: 'none'
      }
    },
    grid: { variant: 'dots', size: 32, intensity: 50 },
    chrome: { separator: 'line' }
  },
  {
    id: 'paper',
    label: 'Paper',
    theme: 'classic',
    look: {
      palette: 'catppuccin',
      fonts: 'serif',
      style: {
        avatar: 'rounded',
        avatarRing: 'none',
        button: 'solid',
        buttonHover: 'none',
        iconHover: 'bounce',
        card: 'plain',
        tag: 'plain',
        title: 'underline',
        entrance: 'blur'
      }
    },
    grid: { variant: 'none' },
    chrome: { separator: 'dotted' }
  }
];

// Each name is read when used, so it follows the builder's language (`lib/i18n`, `presets`).
for (const p of PRESETS) {
  const own = p.label;
  Object.defineProperty(p, 'label', { enumerable: true, get: () => messagesNow().presets[p.id] ?? own });
}

/**
 * Every part a preset owns starts from the Original look, so nothing from the last preset or a hand edit stays.
 * Mode, width, content and pictures are the user's and are kept.
 */
export function applyPreset(c: PortfolioConfig, p: Preset): PortfolioConfig {
  return {
    ...c,
    look: { ...c.look, radius: 'soft', density: 'comfortable', motion: 'subtle', ...p.look, style: p.look.style ?? {} },
    decor: {
      ...c.decor,
      grid: { ...c.decor.grid, variant: 'none', ...p.grid },
      pointer: { ...c.decor.pointer, variant: p.pointer ?? 'none' }
    },
    chrome: { ...c.chrome, separator: 'hatch', ...p.chrome }
  };
}

/**
 * Picks another theme. Its defaults apply; a palette or font it does not have falls back to its first.
 * Sections, profile, pictures and part choices are kept. The new theme leaves the list visitors can switch to.
 * The new theme's part defaults (look.style) fill only the parts the person has not picked; a part still at the
 * old theme's default is not their pick, so it does not follow them to the next theme. decor.texture,
 * decor.frame and decor.rulers take the new theme's own, or none; chrome.nav the new theme's own, or the default. look.mode takes the new theme's own; one still at the old theme's
 * own goes back to system when the new theme has none.
 */
export function switchTheme(c: PortfolioConfig, theme: Theme): PortfolioConfig {
  const { visitorThemes, style: had, ...look } = c.look;
  const { palette, fonts } = look;
  const keepPalette =
    typeof palette === 'string' ? theme.palettes.some((p) => p.id === palette) : Boolean(theme.customPalette);
  const others = visitorThemes?.filter((id) => id !== theme.id);
  const oldDefaults: Record<string, unknown> = themes[c.look.theme]?.defaults.look.style ?? {};
  const own = Object.fromEntries(Object.entries(had ?? {}).filter(([part, v]) => oldDefaults[part] !== v));
  const style = { ...theme.defaults.look.style, ...own };
  const oldMode = themes[c.look.theme]?.defaults.look.mode;
  return {
    ...c,
    look: {
      ...look,
      ...(oldMode && look.mode === oldMode && { mode: 'system' as const }),
      ...theme.defaults.look,
      ...(Object.keys(style).length ? { style } : {}),
      theme: theme.id,
      palette: keepPalette ? palette : theme.palettes[0].id,
      fonts: theme.fonts.some((f) => f.id === fonts) ? fonts : theme.fonts[0].id,
      ...(others?.length && { visitorThemes: others })
    },
    // A texture, a frame, rulers and a nav place are a theme's own (Terminal's scan lines, Paper's grain, Classic's
    // rails, Forge's nav): they do not follow the page to a theme without one.
    decor: {
      ...c.decor,
      texture: { ...c.decor.texture, variant: 'none' },
      frame: { ...c.decor.frame, variant: 'none' },
      rulers: { ...c.decor.rulers, variant: 'none' },
      ...theme.defaults.decor
    },
    chrome: { ...c.chrome, nav: defaultChrome.nav, ...theme.defaults.chrome }
  };
}

/**
 * Sets one of a theme's own choices (look.themeOptions). A value equal to the default, or an empty text, removes
 * the key, and an empty block with it, so a page left at the defaults has no block.
 */
export function setThemeOption(
  c: PortfolioConfig,
  theme: keyof typeof THEME_OPTION_DEFAULTS,
  key: string,
  value: string | boolean
): PortfolioConfig {
  const own: Record<string, unknown> = { ...c.look.themeOptions?.[theme], [key]: value };
  if (value === '' || value === (THEME_OPTION_DEFAULTS[theme] as Record<string, unknown>)[key]) delete own[key];
  const all: Record<string, unknown> = { ...c.look.themeOptions, [theme]: own };
  if (!Object.keys(own).length) delete all[theme];
  const look = { ...c.look, themeOptions: all as PortfolioConfig['look']['themeOptions'] };
  if (!Object.keys(all).length) delete look.themeOptions;
  return { ...c, look };
}
