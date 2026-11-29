'use client';
import { useRef, useSyncExternalStore, type CSSProperties } from 'react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { navSections } from '../nav-sections';
import { ChromeDock, ChromeFooter, FloatNav, chromeAttrs } from '../chrome';
import { Credit } from '../credit';
import { fill } from '../shell-strings';
import { StringsContext } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { lensSwitch, modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, apply, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { PAPER_PALETTES } from './palettes';
import type { Words } from './strings';
import { joinsPrevious, PAPER_JOINS } from '../joins';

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

/** The index strip's letter for the section at `i`: A to Z, then figures. The layouts' heads (themed/paper/kit.tsx) letter the same way. */
const letter = (i: number) => (i < 26 ? String.fromCharCode(65 + i) : String(i + 1));

const everyHalfMinute = (tick: () => void) => {
  const interval = window.setInterval(tick, 30_000);
  return () => window.clearInterval(interval);
};
/** The minute now, as the store's snapshot: it changes once a minute, so the strip draws again only then. */
const minute = () => Math.floor(Date.now() / 60_000);

/**
 * The edition strip: the place, today's date and the time, from the visitor's clock, in the person's time zone when
 * there is one. The date and time are empty on the server; the strip keeps its height until they come.
 */
function Edition({ location, timeZone, lang }: { location?: string; timeZone?: string; lang: string }) {
  const now = useSyncExternalStore(everyHalfMinute, minute, () => 0);
  const at = now ? new Date(now * 60_000) : undefined;
  const date = at
    ? new Intl.DateTimeFormat(lang, {
        timeZone,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(at)
    : '';
  // Each part of the time in the page's language; the mark between the hour and the minute is the one that blinks.
  const time =
    at && timeZone
      ? new Intl.DateTimeFormat(lang, {
          timeZone,
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
          timeZoneName: 'short'
        }).formatToParts(at)
      : [];
  return (
    <p className="pp-edition">
      <span aria-hidden className="pp-heavy">
        <span className="rail-nodes" />
      </span>
      {location ? (
        <span className="pp-edition-place">
          <bdi>{location}</bdi>
        </span>
      ) : null}
      <span suppressHydrationWarning>{date}</span>
      {timeZone ? (
        <span suppressHydrationWarning dir="ltr">
          {time.map((part, i) =>
            part.type === 'literal' && time[i - 1]?.type === 'hour' ? (
              <span key={i} className="pp-tick">
                {part.value}
              </span>
            ) : (
              part.value
            )
          )}
        </span>
      ) : null}
    </p>
  );
}

/**
 * The Paper page as a newspaper: a masthead (the menu and the controls in the ears, the name set as large as the
 * sheet allows, a heavy rule, the edition strip with the place, date and time, and an index strip of the sections
 * lettered A, B, C), the sections each under a ruled head with its letter, and a slim colophon above a double rule.
 * Nothing is fixed: the masthead scrolls away, ⌘K opens the menu.
 */
export function PaperShell({
  name,
  location,
  timeZone,
  language,
  decor,
  chrome,
  socials,
  sections,
  own: ownPage,
  strings,
  words: own,
  credit,
  children
}: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  const words = own as Words;
  useSyncDark();
  // A post's page has the post's title as its h1.
  const Name = ownPage ? 'p' : 'h1';
  const key = sections.map((s) => s.id).join(' ');
  // Heads draw their rule in; items rise in turn (paper.css, Motion).
  useReveal(root, '.pp-head, [data-slot="panel"] [data-pf-item]', key);
  // A section that joins the one before it has no entry of its own (joins.ts); with a hero, A is the front page.
  const titled = sections.filter((s, i, all) => !UNTITLED.includes(s.kind) && !joinsPrevious(PAPER_JOINS, all, i));
  const front = sections.find((s) => s.kind === 'hero');
  const first = front ? 1 : 0;
  const linked = navSections(sections, chrome, titled);
  const grain = decor.texture.variant === 'none' ? 0 : decor.texture.intensity / 100;
  // The name is sized from its length so it spans the sheet on one line (two at most on a phone).
  // The longest word caps it too, so one long word never runs past the sheet on a phone.
  const length = {
    '--pp-len': Math.max(4, [...name].length),
    '--pp-word': Math.max(4, ...name.split(/\s+/).map((w) => [...w].length))
  } as CSSProperties;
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
                <CommandMenu
                  skin={MENU_SKIN}
                  socials={socials}
                  sections={titled.map((s) => ({ title: s.title, href: `#${s.id}`, kind: s.kind }))}
                />
                <div className="pp-controls">
                  <ModeWord strings={strings} />
                  <StockSwitch words={words} />
                  <ThemeSwitch className={CONTROL} />
                  <LanguageSwitch className={CONTROL} menuClassName="rounded-none" />
                </div>
              </div>
              <Name className="pp-name" style={length} data-latin={latin}>
                <bdi>{name}</bdi>
              </Name>
              <Edition location={location} timeZone={timeZone} lang={language} />
              {linked.length ? (
                <nav aria-label={words.contents} className="pp-nav pp-index">
                  <ul>
                    {/* The front page leads the theme's own index only; picked links (chrome.navSections) stay as picked. */}
                    {front && linked === titled ? (
                      <li>
                        <a href="#main">
                          <span aria-hidden className="pp-index-letter">
                            {letter(0)}
                          </span>
                          <bdi>{words.frontPage}</bdi>
                        </a>
                      </li>
                    ) : null}
                    {linked.map((s) => (
                      <li key={s.id}>
                        <a href={`#${s.id}`}>
                          {/* A section picked for the nav that has no head of its own has no letter either. */}
                          {titled.includes(s) ? (
                            <span aria-hidden className="pp-index-letter">
                              {letter(titled.indexOf(s) + first)}
                            </span>
                          ) : null}
                          <bdi>{s.title}</bdi>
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
              <p suppressHydrationWarning>
                © {new Date().getFullYear()} <bdi>{name}</bdi>
                {credit ? <Credit strings={strings} /> : null}
              </p>
              <a href="#main">
                {words.top}{' '}
                <span aria-hidden className="pp-up">
                  ↑
                </span>
              </a>
            </footer>
          ) : chrome.footer !== 'none' ? (
            <ChromeFooter
              variant={chrome.footer}
              name={name}
              socials={socials}
              links={titled}
              strings={strings}
              credit={credit}
            />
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
