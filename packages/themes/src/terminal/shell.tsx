'use client';
import { useRef } from 'react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { StringsContext, socialLabel, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, paletteOption } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { StripeSeparator } from '../classic/separator';
import { socialIcon } from '../classic/social-icons';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { TERMINAL_PALETTES } from './palettes';
import { TerminalDock } from './dock';

/** Panels without a visible heading: not listed in the nav or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
const OPTIONS = TERMINAL_PALETTES.map(paletteOption);

/** The command menu in the terminal's own colours: square corners, mono type, a prompt row. */
const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger:
    'inline-flex h-8 items-center gap-2 rounded-none border border-line px-2 text-xs text-muted-foreground hover:text-foreground',
  kbd: 'ms-1 hidden border border-line px-1 text-[0.625rem] md:inline',
  panel:
    'relative mx-auto mt-16 w-[min(32rem,calc(100vw-1.5rem))] overflow-hidden rounded-none border border-line bg-popover text-popover-foreground shadow-2xl',
  item: 'flex cursor-pointer items-center gap-2 px-2 py-2 text-sm outline-none data-[selected=true]:bg-muted data-[selected=true]:text-[var(--link-color)]'
};

/** A slug for the prompt: lower case letters, digits and dashes. */
const handle = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'home';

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
      aria-label={dark ? s.toLight : s.toDark}
      className="h-8 border border-line px-2 text-xs text-muted-foreground hover:text-foreground"
    >
      {(dark ? s.light : s.dark).toLowerCase()}
    </button>
  );
}

/** The Terminal page: a prompt for a top bar, the shared framed column, a plain footer and a colour dock. */
export function TerminalShell({ name, socials, sections, rails, footer, dock, strings, children }: ShellProps) {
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
          data-terminal
          className="group/layout relative isolate min-h-screen bg-background text-foreground"
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <div className="term-tube" aria-hidden />
          <header className="sticky top-0 z-50 max-w-[100vw] border-b border-line bg-background/90 px-2 backdrop-blur-md">
            <div className="site-frame mx-auto flex h-[var(--header-height)] items-center gap-3 px-2 md:max-w-[max(var(--content-width,48rem),48rem)]">
              <a
                href="#main"
                aria-label={strings.home}
                className="term-prompt shrink-0 text-sm font-semibold no-underline"
              >
                <span className="text-muted-foreground" aria-hidden>
                  ~/
                </span>
                {handle(name)}
                <span className="text-muted-foreground" aria-hidden>
                  {' $'}
                </span>
                <span className="term-cursor" aria-hidden />
              </a>
              <nav
                aria-label={strings.sections}
                className="term-nav hidden min-w-0 flex-1 items-center gap-x-4 md:flex"
              >
                {titled.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="whitespace-nowrap text-xs text-muted-foreground no-underline hover:text-foreground"
                  >
                    <span className="term-accent" aria-hidden>
                      ./
                    </span>
                    {s.title.toLowerCase()}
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
                <ThemeSwitch className="h-8 border border-line px-2 text-xs lowercase text-muted-foreground hover:text-foreground" />
                <LanguageSwitch className="h-8 border border-line px-2 text-xs text-muted-foreground hover:text-foreground" />
              </div>
            </div>
          </header>
          <main id="main" tabIndex={-1} className="max-w-[100vw] overflow-x-clip px-2 outline-none">
            <div ref={root} className="relative [--separator-height:2rem]">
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
              <div className="site-frame mx-auto flex flex-wrap items-center justify-between gap-3 border-t border-line px-2 py-4 text-xs text-muted-foreground md:max-w-[max(var(--content-width,48rem),48rem)]">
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
                        className="inline-flex size-9 items-center justify-center text-base text-muted-foreground no-underline hover:text-foreground"
                      >
                        {socialIcon(sc.kind)}
                      </a>
                    </li>
                  ))}
                </ul>
                <a href="#main" className="text-muted-foreground no-underline hover:text-foreground">
                  top ↑
                </a>
              </div>
            </footer>
          ) : null}
          {dock ? <TerminalDock options={OPTIONS} /> : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The terminal's divider: Classic's stripe, drawn as a dashed rule by terminal.css. */
export const PromptDivider = StripeSeparator;
