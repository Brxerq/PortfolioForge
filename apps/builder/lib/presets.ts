import {
  defaultChrome,
  THEME_OPTION_DEFAULTS,
  type PortfolioConfig,
  type ThemeId,
  type ThemeOptions
} from '@portfolioforge/schema';
import { switchedThemeOptions, themes, type Theme } from '@portfolioforge/themes';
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
  /** The page texture; without one the preset leaves it as it is. */
  texture?: PortfolioConfig['decor']['texture'];
};

/**
 * A theme's reference look, from its own defaults (themes/<id>/theme.ts): its first palette and font pair, its
 * corners, spacing, width, choices and parts, subtle motion, its texture. The mode stays the person's.
 */
function reference(id: ThemeId, presetId: string, label: string): Preset {
  const theme = themes[id]!;
  const look = { ...theme.defaults.look };
  delete look.mode;
  return {
    id: presetId,
    label,
    theme: id,
    look: { ...look, palette: theme.palettes[0].id, fonts: theme.fonts[0].id, motion: 'subtle' },
    grid: { variant: 'none' },
    chrome: { ...theme.defaults.chrome },
    ...(theme.defaults.decor?.texture && { texture: theme.defaults.decor.texture })
  };
}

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
  },
  reference('studio', 'poster', 'Poster wall'),
  reference('paper', 'broadsheet', 'Broadsheet')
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
      pointer: { ...c.decor.pointer, variant: p.pointer ?? 'none' },
      ...(p.texture && { texture: { ...p.texture } })
    },
    chrome: { ...c.chrome, separator: 'hatch', ...p.chrome }
  };
}

/**
 * Picks another theme. Its defaults apply; a palette or font it does not have falls back to its first.
 * Sections, profile, pictures and part choices are kept. The new theme leaves the list visitors can switch to.
 * The new theme's part defaults (look.style) fill only the parts the person has not picked; a part still at the
 * old theme's default is not their pick, so it does not follow them to the next theme. The same holds for
 * decor.texture, decor.frame, decor.rulers and chrome.nav: one still at the old theme's own goes back to none (the
 * default nav), one the person picked stays; the new theme's own wins over both. look.mode takes the new theme's
 * own; one still at the old theme's own goes back to system when the new theme has none. `pickedMode` is the mode the
 * person set themselves (the builder keeps it next to the draft): while the page has it, it stays, over both.
 */
export function switchTheme(c: PortfolioConfig, theme: Theme, pickedMode?: Look['mode']): PortfolioConfig {
  const { visitorThemes, style: had, ...look } = c.look;
  const { palette, fonts } = look;
  const keepPalette =
    typeof palette === 'string' ? theme.palettes.some((p) => p.id === palette) : Boolean(theme.customPalette);
  const others = visitorThemes?.filter((id) => id !== theme.id);
  const oldDefaults: Record<string, unknown> = themes[c.look.theme]?.defaults.look.style ?? {};
  // A part the person picked stays, unless the new theme leaves that option out (theme.hide): then its own default.
  const hidden: Record<string, readonly string[] | undefined> = theme.hide ?? {};
  const own = Object.fromEntries(
    Object.entries(had ?? {}).filter(([part, v]) => oldDefaults[part] !== v && !hidden[part]?.includes(v as string))
  );
  const style = { ...theme.defaults.look.style, ...own };
  const oldMode = themes[c.look.theme]?.defaults.look.mode;
  const picked = pickedMode !== undefined && pickedMode === look.mode;
  const was = themes[c.look.theme]?.defaults;
  return {
    ...c,
    look: {
      ...look,
      ...(oldMode && look.mode === oldMode && { mode: 'system' as const }),
      ...theme.defaults.look,
      ...(picked && { mode: pickedMode }),
      ...(Object.keys(style).length ? { style } : {}),
      themeOptions: switchedThemeOptions(look.themeOptions, theme),
      theme: theme.id,
      palette: keepPalette ? palette : theme.palettes[0].id,
      fonts: theme.fonts.some((f) => f.id === fonts) ? fonts : theme.fonts[0].id,
      ...(others?.length && { visitorThemes: others })
    },
    // A texture, a frame, rulers and a nav place still at the old theme's own (Terminal's scan lines, Paper's grain,
    // Classic's rails, Forge's nav) do not follow the page to a theme without one. One the person picked does.
    decor: {
      ...c.decor,
      ...(c.decor.texture.variant === was?.decor?.texture?.variant && {
        texture: { ...c.decor.texture, variant: 'none' as const }
      }),
      ...(c.decor.frame.variant === was?.decor?.frame?.variant && {
        frame: { ...c.decor.frame, variant: 'none' as const }
      }),
      ...(c.decor.rulers.variant === was?.decor?.rulers?.variant && {
        rulers: { ...c.decor.rulers, variant: 'none' as const }
      }),
      ...theme.defaults.decor
    },
    chrome: {
      ...c.chrome,
      ...(c.chrome.nav === was?.chrome?.nav && { nav: defaultChrome.nav }),
      ...theme.defaults.chrome
    }
  };
}

/**
 * Sets one of a theme's own choices (look.themeOptions). A value equal to the default, or an empty text, removes
 * the key, and an empty block with it, so a page left at the defaults has no block.
 */
/** The theme choices with one set; a default or empty value removes it, and an empty list removes the key. */
export function withThemeOption(
  options: ThemeOptions | undefined,
  theme: keyof typeof THEME_OPTION_DEFAULTS,
  key: string,
  value: string | boolean
): ThemeOptions | undefined {
  const own: Record<string, unknown> = { ...options?.[theme], [key]: value };
  // A value is left out only when it is both the schema's default and the theme's own start (its defaults.look), so
  // turning off what a theme switch turns on (Studio's marquee) is kept.
  const start = themes[theme]?.defaults.look.themeOptions?.[theme] as Record<string, unknown> | undefined;
  const plain = (THEME_OPTION_DEFAULTS[theme] as Record<string, unknown>)[key];
  if (value === '' || (value === plain && (start?.[key] ?? plain) === plain)) delete own[key];
  const all: Record<string, unknown> = { ...options, [theme]: own };
  if (!Object.keys(own).length) delete all[theme];
  return Object.keys(all).length ? (all as ThemeOptions) : undefined;
}

export function setThemeOption(
  c: PortfolioConfig,
  theme: keyof typeof THEME_OPTION_DEFAULTS,
  key: string,
  value: string | boolean
): PortfolioConfig {
  const look = { ...c.look, themeOptions: withThemeOption(c.look.themeOptions, theme, key, value) };
  if (!look.themeOptions) delete look.themeOptions;
  return { ...c, look };
}
