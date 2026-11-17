'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MenuIcon, XIcon } from 'lucide-react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { navSections } from '../nav-sections';
import { ChromeDock, ChromeFooter, FloatNav, chromeAttrs } from '../chrome';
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

/** Panels without a visible heading: not listed in the nav or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
const OPTIONS = STUDIO_PALETTES.map(paletteOption);
/** Section links in the bar; the rest are in the command menu. */
const IN_BAR = 5;

const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger: 'st-link inline-flex items-center gap-1.5',
  kbd: 'hidden',
  panel:
    'st-menu relative mx-auto mt-16 w-[min(32rem,calc(100vw-1.5rem))] overflow-hidden bg-popover text-popover-foreground',
  item: 'flex cursor-pointer items-center gap-2 px-3 py-2 text-sm font-semibold outline-none data-[selected=true]:bg-muted'
};
const CONTROL = 'st-link inline-flex items-center gap-1.5';

/** The longest word of a name past 12 letters (it is set one word a line), else the whole name: the type is fitted to it. */
export const fitChars = (name: string) => {
  const chars = [...name.trim()].length;
  return chars > 12 && /\s/.test(name.trim())
    ? Math.max(
        ...name
          .trim()
          .split(/\s+/)
          .map((w) => [...w].length)
      )
    : chars;
};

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

/** The id of the section in the middle of the screen, for the nav's marked link. */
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

/**
 * The Studio page: a plain bar (the name, a few links, the switches) over a run of fields, every other one a flat
 * ink. The name closes the page again, as wide as it.
 */
export function StudioShell({ name, socials, sections, chrome, strings, words, children }: ShellProps) {
  const w = words as Words;
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  // The heading, then each item of each section rises in as it scrolls into view.
  useReveal(root, '[data-st-head], [data-pf-item], .st-rise', key);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  // The person's own pick shows whole (at most 8); else the first few, the rest in the command menu.
  const linked = navSections(sections, chrome, titled.slice(0, IN_BAR));
  const sheetLinks = navSections(sections, chrome, titled);
  const current = useCurrent(sheetLinks.map((s) => s.id));
  const close = () => sheet.current?.close();

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div
          data-classic
          data-studio
          {...chromeAttrs(chrome, 'themed')}
          className="relative isolate min-h-screen bg-background text-foreground"
        >
          <a href="#main" className="st-skip sr-only focus:not-sr-only">
            {strings.skipToContent}
          </a>
          <header className="st-bar">
            <a href="#main" className="st-wordmark" aria-label={`${strings.home}: ${name}`}>
              <bdi>{name}</bdi>
            </a>
            <nav aria-label={strings.sections} className="st-nav">
              <ul className="st-links">
                {linked.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="st-link" aria-current={current === s.id ? 'location' : undefined}>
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
                className="st-link st-menu-button"
                aria-haspopup="dialog"
                onClick={() => sheet.current?.showModal()}
              >
                <MenuIcon aria-hidden className="size-4" />
                {w.menu}
              </button>
            </nav>
            <div className="st-controls">
              <ModeToggle />
              <PaletteSwitch framed={false} className="st-palettes" />
              <ThemeSwitch className={CONTROL} />
              <LanguageSwitch className={CONTROL} />
            </div>
          </header>

          {/* Phone: every section as one large word, then the switches the bar has no room for. */}
          <dialog ref={sheet} className="st-sheet" aria-label={strings.sections}>
            <button type="button" className="st-sheet-close" aria-label={w.closeMenu} onClick={close}>
              <XIcon aria-hidden className="size-6" />
            </button>
            <ul className="st-sheet-links">
              {sheetLinks.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} onClick={close}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
            <div className="st-sheet-controls">
              <PaletteSwitch framed={false} className="st-palettes" />
              <ThemeSwitch className={CONTROL} />
              <LanguageSwitch className={CONTROL} />
            </div>
          </dialog>

          {chrome.nav === 'rail' || chrome.nav === 'floating' ? (
            <FloatNav place={chrome.nav} links={sheetLinks} label={strings.sections} />
          ) : null}
          <main id="main" tabIndex={-1} className="max-w-[100vw] overflow-x-clip outline-none">
            <div ref={root} className="st-page">
              {children}
            </div>
          </main>
          {/* The close: the name again, as wide as the page, on the ink (chrome.footer none and line). */}
          {chrome.footer === 'columns' || chrome.footer === 'signature' ? (
            <ChromeFooter variant={chrome.footer} name={name} socials={socials} links={titled} strings={strings} />
          ) : (
            <footer className="st-foot">
              <p className="st-foot-name" aria-hidden style={{ '--st-chars': fitChars(name) } as CSSProperties}>
                <bdi>{name}</bdi>
              </p>
              {chrome.footer === 'line' ? (
                <p className="st-copy">
                  © {new Date().getFullYear()} <bdi>{name}</bdi>
                </p>
              ) : null}
            </footer>
          )}
          {/* No dock of its own: a saved `themed` keeps its old look, none (as before every theme drew the chrome). */}
          {chrome.dock === 'pill' || chrome.dock === 'command' ? (
            <ChromeDock variant={chrome.dock} links={sheetLinks} strings={strings} />
          ) : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The space between two fields: none, the fields meet. */
export function StudioDivider() {
  return <div className="st-gap" aria-hidden />;
}
