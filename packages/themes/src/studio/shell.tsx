'use client';
import { useEffect, useRef, useState } from 'react';
import { MenuIcon, XIcon } from 'lucide-react';
import { themeOptionValues, type SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { StringsContext, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { lensSwitch, modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, PaletteSwitch, paletteOption } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { STUDIO_PALETTES } from './palettes';
import type { Words } from './strings';

/** themeOptions.studio.tiles as a count (the layouts' kit has the same map). */
const TILE_COUNT = { three: 3, four: 4, five: 5, six: 6 } as const;

/** Panels without a visible heading: not listed in the nav or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
const OPTIONS = STUDIO_PALETTES.map(paletteOption);
/** Section links in the pill; the rest are in the command menu. */
const IN_PILL = 6;

/** The command menu as the pill's last item, and a board-like panel. */
const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger: 'st-pill-link inline-flex items-center gap-1.5',
  kbd: 'hidden',
  panel:
    'st-menu relative mx-auto mt-16 w-[min(32rem,calc(100vw-1.5rem))] overflow-hidden bg-popover text-popover-foreground',
  item: 'flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold outline-none data-[selected=true]:bg-muted'
};
const CONTROL = 'st-control inline-flex items-center gap-1.5';

function ModeToggle() {
  const dark = useDark();
  const s = useStrings();
  return (
    <button
      type="button"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const at = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        const apply = () => setMode(dark ? 'light' : 'dark');
        // Studio's own switch is a circle; look.style.modeSwitch, when set, picks another.
        if (document.documentElement.hasAttribute('data-mode-switch')) void modeSwitch(apply, at);
        else void lensSwitch(apply, at, 'circle');
      }}
      data-mode-toggle
      // The name starts with the visible word (WCAG 2.5.3), then says where a press goes.
      aria-label={dark ? `${s.light}: ${s.toLight}` : `${s.dark}: ${s.toDark}`}
      className={CONTROL}
    >
      {dark ? s.light : s.dark}
    </button>
  );
}

/** The id of the section in the middle of the screen, for the nav's filled link. */
function useCurrent(ids: string[]) {
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join(' ');
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    for (const id of key.split(' ')) {
      const el = id && document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [key]);
  return current;
}

/** The Studio page: a sticky pill nav over a board of tile bands. The contact tile closes the page. */
export function StudioShell({
  name,
  avatar,
  logo,
  socials,
  sections,
  footer,
  strings,
  words,
  themeOptions,
  children
}: ShellProps) {
  const w = words as Words;
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  // Each tile of each band pops in on its own.
  useReveal(root, '[data-slot="panel"] > *', key);
  useReveal(root, '[data-heat]', key, 0.3);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  const current = useCurrent(titled.map((s) => s.id));
  const initial = [...name.trim()][0]?.toUpperCase() ?? '•';
  const close = () => sheet.current?.close();
  // The sheet's tiles cycle through as many colours as the board does (themeOptions.studio.tiles).
  const count = TILE_COUNT[themeOptionValues(themeOptions, 'studio').tiles as keyof typeof TILE_COUNT] ?? 4;

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div data-classic data-studio className="relative isolate min-h-screen bg-background text-foreground">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <header className="st-header">
            <nav aria-label={strings.sections} className="st-pill">
              <a href="#main" className="st-mark" aria-label={`${strings.home}: ${name}`}>
                {logo && avatar ? avatar : <span aria-hidden>{initial}</span>}
              </a>
              <ul className="st-links">
                {titled.slice(0, IN_PILL).map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="st-pill-link"
                      aria-current={current === s.id ? 'location' : undefined}
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
              <span className="st-more">
                <CommandMenu
                  skin={MENU_SKIN}
                  socials={socials}
                  sections={titled.map((s) => ({ title: s.title, href: `#${s.id}`, kind: s.kind }))}
                />
              </span>
              <button
                type="button"
                className="st-pill-link st-menu-button inline-flex items-center gap-1.5"
                aria-haspopup="dialog"
                onClick={() => sheet.current?.showModal()}
              >
                <MenuIcon aria-hidden className="size-4" />
                {w.menu}
              </button>
            </nav>
            <div className="st-pill st-controls">
              <ModeToggle />
              <PaletteSwitch framed={false} className="st-palettes" />
              <ThemeSwitch className={CONTROL} />
              <LanguageSwitch className={CONTROL} />
            </div>
          </header>

          {/* Phone: every section as a big colour tile, the controls in a row under them. */}
          <dialog ref={sheet} className="st-sheet" aria-label={strings.sections}>
            <button type="button" className="st-sheet-close" aria-label={w.closeMenu} onClick={close}>
              <XIcon aria-hidden className="size-5" />
            </button>
            <ul className="st-sheet-tiles">
              {titled.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} data-tone={(i % count) + 1} onClick={close}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
            {/* The theme and language switches stay in the controls pill, which a phone keeps showing. */}
            <div className="st-sheet-controls">
              <PaletteSwitch framed={false} className="st-palettes" />
            </div>
          </dialog>

          <main id="main" tabIndex={-1} className="max-w-[100vw] overflow-x-clip outline-none">
            <div ref={root} className="st-page">
              {children}
              {/* Under the board, not in the closing tile: a layout cannot read chrome.footer, and contact may not be last. */}
              {footer ? (
                <p className="st-copy">
                  © {new Date().getFullYear()} {name}
                </p>
              ) : null}
            </div>
          </main>
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The space between two bands: the board has no rules, only its gap. */
export function StudioDivider() {
  return <div className="st-gap" aria-hidden />;
}
