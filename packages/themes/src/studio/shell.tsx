'use client';
import { useEffect, useRef, useState } from 'react';
import { MenuIcon, XIcon } from 'lucide-react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { navSections } from '../nav-sections';
import { ChromeDock, ChromeFooter, FloatNav, chromeAttrs } from '../chrome';
import { Credit } from '../credit';
import { StringsContext, socialLabel, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { lensSwitch, modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, PaletteSwitch, paletteOption } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { useCutLinks } from '../classic/cut-links';
import { STUDIO_PALETTES } from './palettes';
import type { Words } from './strings';
import { Strip } from './strip';
import { joinsPrevious, STUDIO_JOINS } from '../joins';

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
 * The Studio page: a sticky bar (the name on a pill, the links as pills, the switches) over a wall of tiles on the
 * paper. The name closes the page again, in a strip on the ink.
 */
export function StudioShell({
  name,
  shortName,
  socials,
  sections,
  chrome,
  strings,
  words,
  credit,
  children
}: ShellProps) {
  const w = words as Words;
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  // The heading, then each item of each section rises in as it scrolls into view.
  useReveal(root, '[data-st-rise], [data-pf-item], .st-rise', key);
  // A section that joins the one before it has no link of its own (joins.ts).
  const titled = sections.filter((s, i, all) => !UNTITLED.includes(s.kind) && !joinsPrevious(STUDIO_JOINS, all, i));
  // The person's own pick shows whole (at most 8); else the first few, the rest in the command menu.
  const linked = navSections(sections, chrome, titled.slice(0, IN_BAR));
  const sheetLinks = navSections(sections, chrome, titled);
  const current = useCurrent(sheetLinks.map((s) => s.id));
  const links = useRef<HTMLUListElement>(null);
  useCutLinks(links, `${name} ${linked.map((s) => `${s.id}:${s.title}`).join(' ')}`);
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
            <a href="#main" className="st-wordmark" aria-label={`${shortName ?? name}: ${strings.home}`}>
              <bdi>{shortName ?? name}</bdi>
            </a>
            <nav aria-label={strings.sections} className="st-nav">
              <ul ref={links} className="st-links">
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
                <span className="st-menu-word">{w.menu}</span>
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
          {/* The close: the name again on a still strip of the ink, the year and the links under it (chrome.footer line; none draws no footer). */}
          {chrome.footer === 'columns' || chrome.footer === 'signature' ? (
            <ChromeFooter
              variant={chrome.footer}
              name={name}
              socials={socials}
              links={titled}
              strings={strings}
              credit={credit}
            />
          ) : chrome.footer === 'none' ? null : (
            <footer className="st-foot">
              <Strip items={[name]} run={false} pause={w.pauseMarquee} hidden className="st-foot-strip" />
              <div className="st-foot-line">
                <p className="st-copy" suppressHydrationWarning>
                  {chrome.footer === 'line' ? <>© {new Date().getFullYear()} </> : null}
                  <bdi>{name}</bdi>
                  {credit ? <Credit strings={strings} /> : null}
                </p>
                {socials.length ? (
                  <ul className="st-foot-links">
                    {socials.map((sc, i) => (
                      <li key={i}>
                        <a
                          href={sc.href}
                          {...(sc.kind === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                        >
                          {socialLabel(strings, sc.kind)}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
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
