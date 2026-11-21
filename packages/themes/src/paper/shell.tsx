'use client';
import { useRef, type CSSProperties } from 'react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { navSections } from '../nav-sections';
import { ChromeDock, ChromeFooter, FloatNav, chromeAttrs } from '../chrome';
import { fill } from '../shell-strings';
import { StringsContext, socialLabel } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { lensSwitch, modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, apply, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { LocalTime } from '../classic/local-time';
import { useReveal } from '../classic/use-reveal';
import { PAPER_PALETTES } from './palettes';
import type { Words } from './strings';

/** Sections without a visible heading: not in the contents or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about'];
const OPTIONS = PAPER_PALETTES.map(paletteOption);

/** The masthead's controls are small sans words, not boxes. */
const CONTROL = 'pp-control';
const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger: `${CONTROL} inline-flex items-center gap-1.5`,
  kbd: 'hidden text-[0.6875rem] text-muted-foreground md:inline',
  panel:
    'relative mx-auto mt-16 w-[min(32rem,calc(100vw-1.5rem))] overflow-hidden rounded-none border border-line bg-popover text-popover-foreground shadow-2xl',
  item: 'flex cursor-pointer items-center gap-2 px-2 py-2 text-sm outline-none data-[selected=true]:bg-muted data-[selected=true]:text-[var(--link-color)]'
};

/** "Dark" / "Light": a plain word; the page turns like a sheet unless look.style picks another switch. */
function ModeWord({ strings }: { strings: ShellProps['strings'] }) {
  const dark = useDark();
  return (
    <button
      type="button"
      data-mode-toggle
      className={CONTROL}
      aria-label={dark ? strings.toLight : strings.toDark}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const origin = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        const go = () => setMode(dark ? 'light' : 'dark');
        // look.style.modeSwitch unset: Paper's own page turn.
        void (document.documentElement.hasAttribute('data-mode-switch')
          ? modeSwitch(go, origin)
          : lensSwitch(go, origin, 'wipe'));
      }}
    >
      {dark ? strings.light : strings.dark}
    </button>
  );
}

/** "Paper: Ivory": one press goes to the next stock. Hidden with own colours, which have no stock to go back to. */
function StockSwitch({ words }: { words: Words }) {
  const active = useActivePalette();
  if (active === 'custom') return null;
  const at = Math.max(
    0,
    OPTIONS.findIndex((o) => o.id === active)
  );
  const now = OPTIONS[at]!;
  const next = OPTIONS[(at + 1) % OPTIONS.length]!;
  return (
    <button
      type="button"
      className={CONTROL}
      aria-label={fill(words.nextPaper, { name: now.name, next: next.name })}
      onClick={() => apply(next.id)}
    >
      {fill(words.paper, { name: now.name })}
    </button>
  );
}

/** The index strip's letter for the section at `i`: A to Z, then figures. */
const letter = (i: number) => (i < 26 ? String.fromCharCode(65 + i) : String(i + 1));

/**
 * The Paper page as a newspaper: a masthead (the place and time and the controls in the ears, the name set as large
 * as the sheet allows, a rule, and an index strip of the sections lettered A, B, C), the sections each under a heavy
 * rule, and a slim colophon above a double rule. Nothing is fixed: the masthead scrolls away, ⌘K opens the menu.
 */
export function PaperShell({
  name,
  location,
  timeZone,
  decor,
  chrome,
  socials,
  sections,
  own: ownPage,
  strings,
  words: own,
  children
}: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  const words = own as Words;
  useSyncDark();
  // A post's page has the post's title as its h1.
  const Name = ownPage ? 'p' : 'h1';
  const key = sections.map((s) => s.id).join(' ');
  useReveal(root, '[data-slot="panel"] > *', key);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  const linked = navSections(sections, chrome, titled);
  const grain = decor.texture.variant === 'none' ? 0 : decor.texture.intensity / 100;
  // The name is sized from its length so it spans the sheet on one line (two at most on a phone).
  const length = { '--pp-len': Math.max(4, [...name].length) } as CSSProperties;
  // A Latin name keeps the display tracking on a right-to-left or Chinese page; other scripts set it plain.
  const latin = /^[\p{Script=Latin}\p{Zs}'’.-]+$/u.test(name) || undefined;

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div
          data-classic
          data-paper
          {...chromeAttrs(chrome, 'themed')}
          className="pp-desk group/layout relative isolate min-h-screen text-foreground"
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <div className="pp-sheet">
            <header className="pp-masthead">
              <div className="pp-ears">
                {location ? (
                  <p className="pp-edition">
                    {location}
                    {timeZone ? (
                      <>
                        {' · '}
                        <LocalTime timeZone={timeZone} />
                      </>
                    ) : null}
                  </p>
                ) : (
                  <span />
                )}
                <div className="pp-controls">
                  <ModeWord strings={strings} />
                  <StockSwitch words={words} />
                  <ThemeSwitch className={CONTROL} />
                  <LanguageSwitch className={CONTROL} menuClassName="rounded-none" />
                  <CommandMenu
                    skin={MENU_SKIN}
                    socials={socials}
                    sections={titled.map((s) => ({ title: s.title, href: `#${s.id}`, kind: s.kind }))}
                  />
                </div>
              </div>
              <Name className="pp-name" style={length} data-latin={latin}>
                <bdi>{name}</bdi>
              </Name>
              <div className="pp-rule-thick" aria-hidden>
                <span className="rail-nodes" />
              </div>
              {linked.length ? (
                <nav aria-label={words.contents} className="pp-nav pp-index">
                  <ul>
                    {linked.map((s, i) => (
                      <li key={s.id}>
                        <a href={`#${s.id}`}>
                          <span aria-hidden className="pp-index-letter">
                            {letter(i)}
                          </span>
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
            </header>
            {chrome.nav === 'rail' || chrome.nav === 'floating' ? (
              <FloatNav place={chrome.nav} links={linked} label={strings.sections} />
            ) : null}
            <main id="main" tabIndex={-1} className="pp-main outline-none">
              <div ref={root} className="relative">
                {children}
              </div>
            </main>
          </div>
          {/* 'line' too: the old builder footer switch wrote 'line' in every theme, and Paper drew its colophon for it. */}
          {chrome.footer === 'columns' || chrome.footer === 'line' ? (
            <footer className="pp-colophon">
              <div>
                <p className="pp-colophon-name">
                  <bdi>{name}</bdi>
                </p>
                <p>
                  © {new Date().getFullYear()} <bdi>{name}</bdi> ·{' '}
                  <a href="#main">
                    {words.top}{' '}
                    <span aria-hidden className="pp-up">
                      ↑
                    </span>
                  </a>
                </p>
              </div>
              {socials.length ? (
                <ul className="pp-colophon-links">
                  {socials.map((sc) => (
                    <li key={sc.href}>
                      <a
                        href={sc.href}
                        target={sc.kind === 'email' ? undefined : '_blank'}
                        rel={sc.kind === 'email' ? undefined : 'noopener noreferrer'}
                      >
                        {socialLabel(strings, sc.kind)}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </footer>
          ) : chrome.footer !== 'none' ? (
            <ChromeFooter variant={chrome.footer} name={name} socials={socials} links={titled} strings={strings} />
          ) : null}
          {/* No dock of its own: a saved `themed` keeps its old look, none (as before every theme drew the chrome). */}
          {chrome.dock === 'pill' || chrome.dock === 'command' ? (
            <ChromeDock variant={chrome.dock} links={linked} strings={strings} />
          ) : null}
          {grain ? <div className="pp-grain" aria-hidden style={{ '--pp-grain': grain } as CSSProperties} /> : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The `hatch` separator in Paper: a blank line. Each chapter already opens on its own rule (card 'lines'). */
export function DoubleRule() {
  return <div className="pp-sep pp-sep-double" aria-hidden />;
}
