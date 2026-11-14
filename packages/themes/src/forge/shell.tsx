'use client';
import { useRef } from 'react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { StringsContext, socialLabel, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, apply, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { StripeSeparator } from '../classic/separator';
import { socialIcon } from '../classic/social-icons';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { FORGE_PALETTES } from './palettes';

/** Panels without a visible heading: not listed in the nav or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
const OPTIONS = FORGE_PALETTES.map(paletteOption);

const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger:
    'inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 text-xs text-muted-foreground hover:text-foreground',
  kbd: 'ms-1 hidden rounded border border-line px-1 text-[0.625rem] md:inline',
  panel:
    'relative mx-auto mt-16 w-[min(32rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line bg-popover text-popover-foreground shadow-2xl',
  item: 'flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none data-[selected=true]:bg-muted data-[selected=true]:text-[var(--link-color)]'
};

function ModeToggle() {
  const dark = useDark();
  const s = useStrings();
  return (
    <button
      type="button"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        // Instant unless look.style.modeSwitch picks an effect.
        void modeSwitch(
          () => setMode(dark ? 'light' : 'dark'),
          { x: box.left + box.width / 2, y: box.top + box.height / 2 },
          'instant'
        );
      }}
      data-mode-toggle
      // The name starts with the visible word (WCAG 2.5.3), then says where a press goes.
      aria-label={dark ? `${s.day}: ${s.toLight}` : `${s.night}: ${s.toDark}`}
      className="h-9 rounded-full border border-line px-3 text-xs text-muted-foreground hover:text-foreground"
    >
      {dark ? s.day : s.night}
    </button>
  );
}

/** The colour dock: one swatch per palette, in the corner. Hidden with own colours. */
function ForgeDock() {
  const active = useActivePalette();
  const s = useStrings();
  if (active === 'custom') return null;
  const current = OPTIONS.some((o) => o.id === active) ? active : OPTIONS[0]?.id;
  return (
    <nav className="forge-dock" aria-label={s.colours}>
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-label={o.name}
          title={o.name}
          aria-pressed={current === o.id}
          style={{ ['--swatch' as string]: o.darkAccent }}
          onClick={() => apply(o.id)}
        />
      ))}
    </nav>
  );
}

/** The Forge page: a dark film frame, a pixel name for a top bar, the shared framed column and sparks. */
export function ForgeShell({ name, socials, sections, rails, footer, dock, strings, children }: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  useReveal(root, '[data-slot="panel"] > *', key);
  useReveal(root, '[data-heat]', key, 0.3);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div
          data-classic
          data-forge
          className="group/layout relative isolate min-h-screen bg-background text-foreground"
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <div className="forge-frame" aria-hidden />
          <div className="forge-grain" aria-hidden />
          <header className="sticky top-0 z-50 max-w-[100vw] border-b border-line bg-background/80 px-2 backdrop-blur-md">
            <div className="site-frame mx-auto flex h-[var(--header-height)] items-center gap-4 px-2 md:max-w-[max(var(--content-width,48rem),48rem)]">
              <a href="#main" aria-label={strings.home} className="forge-mark shrink-0 text-foreground no-underline">
                {name}
              </a>
              <nav
                aria-label={strings.sections}
                className="forge-nav hidden min-w-0 flex-1 items-center gap-x-4 md:flex"
              >
                {titled.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="whitespace-nowrap text-xs text-muted-foreground no-underline hover:text-foreground"
                  >
                    {s.title}
                  </a>
                ))}
              </nav>
              <div className="ms-auto flex shrink-0 items-center gap-2">
                <CommandMenu
                  skin={MENU_SKIN}
                  socials={socials}
                  sections={titled.map((s) => ({ title: s.title, href: `#${s.id}`, kind: s.kind }))}
                />
                <ModeToggle />
                <ThemeSwitch className="h-9 rounded-full border border-line px-3 text-xs text-muted-foreground hover:text-foreground" />
                <LanguageSwitch
                  className="h-9 rounded-full border border-line px-3 text-xs text-muted-foreground hover:text-foreground"
                  menuClassName="rounded-lg"
                />
              </div>
            </div>
          </header>
          <main id="main" tabIndex={-1} className="max-w-[100vw] overflow-x-clip px-2 outline-none">
            <div ref={root} className="relative [--separator-height:2.5rem]">
              {rails ? (
                <>
                  <div className="guide-rails" aria-hidden />
                  <div className="guide-rails guide-rails-top" aria-hidden />
                </>
              ) : null}
              <div className="site-frame mx-auto md:max-w-[var(--content-width,48rem)]">{children}</div>
            </div>
          </main>
          {footer ? (
            <footer className="max-w-[100vw] px-2">
              <div className="site-frame mx-auto flex flex-wrap items-center justify-between gap-3 border-t border-line px-2 py-5 text-xs text-muted-foreground md:max-w-[max(var(--content-width,48rem),48rem)]">
                <p>
                  © {new Date().getFullYear()} {name}
                </p>
                <ul className="flex items-center gap-1">
                  {socials.map((sc) => (
                    <li key={sc.href}>
                      <a
                        href={sc.href}
                        target={sc.kind === 'email' ? undefined : '_blank'}
                        rel={sc.kind === 'email' ? undefined : 'noopener noreferrer'}
                        aria-label={socialLabel(strings, sc.kind)}
                        className="inline-flex size-9 items-center justify-center rounded-full text-base text-muted-foreground no-underline hover:text-foreground"
                      >
                        {socialIcon(sc.kind)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </footer>
          ) : null}
          {dock ? <ForgeDock /> : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The forge's divider: Classic's stripe, drawn as a seam by forge.css. */
export const SeamDivider = StripeSeparator;
