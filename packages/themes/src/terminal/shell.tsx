'use client';
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { navSections } from '../nav-sections';
import { ChromeDock, ChromeFooter, FloatNav, chromeAttrs } from '../chrome';
import { Credit } from '../credit';
import { StringsContext, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { modeSwitch } from '../classic/lens-switch';
import { LocalTime } from '../classic/local-time';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { apply, PaletteOptions, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { TERMINAL_PALETTES } from './palettes';
import type { Words } from './strings';

/** Panels without a visible heading: not listed in the nav or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
const OPTIONS = TERMINAL_PALETTES.map(paletteOption);

/** A control in the top bar: a small text button. */
const TOKEN = 'term-token';

/** The command menu in the terminal's own colours: square corners, mono type, a prompt row. */
const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger: `${TOKEN} term-search`,
  kbd: 'term-kbd hidden md:inline',
  panel:
    'relative mx-auto mt-16 w-[min(36rem,calc(100vw-1.5rem))] overflow-hidden rounded-none border border-line bg-popover text-popover-foreground',
  item: 'flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-[var(--accent)] data-[selected=true]:text-[var(--accent-fg)]'
};

/** The section in view: the last one whose top has passed the upper third of the screen. */
function useCurrent(ids: string[]) {
  const [current, setCurrent] = useState(ids[0]);
  const key = ids.join(' ');
  useEffect(() => {
    const els = key
      .split(' ')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: '-30% 0px -65% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return current;
}

/**
 * Each `$ command` types once as it first comes into view. Visual only: the text is in the page from the start, and
 * without JS, with reduced motion or with motion none it simply shows (terminal.css "Typing").
 */
function useTyping(root: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el || html.dataset.motion === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const commands = [...el.querySelectorAll('.term-cmd')];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-typed', '');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -24px 0px' }
    );
    for (const c of commands) {
      c.setAttribute('data-type', '');
      io.observe(c);
    }
    return () => {
      io.disconnect();
      for (const c of commands) c.removeAttribute('data-type');
    };
  }, [root, key]);
}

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
      className={TOKEN}
    >
      {(dark ? s.light : s.dark).toLowerCase()}
    </button>
  );
}

type Option = (typeof OPTIONS)[number];

/** A scheme's three colours as blocks: its screen, its text accent and its warm ink, as the scheme shows them now. */
function Swatch({ option, dark }: { option: Option; dark: boolean }) {
  return (
    <span
      className="term-swatch"
      aria-hidden
      style={
        {
          '--b1': dark ? option.dark : option.light,
          '--b2': dark ? option.darkAccent : option.accent,
          '--b3': option.info
        } as CSSProperties
      }
    />
  );
}

/** The colour scheme as one token: a press loads the next scheme. Hidden for the owner's own colours. */
function PaletteToken() {
  const active = useActivePalette();
  const s = useStrings();
  const dark = useDark();
  if (active === 'custom') return null;
  const at = Math.max(
    0,
    OPTIONS.findIndex((o) => o.id === active)
  );
  const next = OPTIONS[(at + 1) % OPTIONS.length]!;
  return (
    <button
      type="button"
      className={`${TOKEN} term-palette-token`}
      aria-label={`${s.colours}: ${OPTIONS[at]!.name}. ${next.name}`}
      onClick={() => apply(next.id)}
    >
      <Swatch option={OPTIONS[at]!} dark={dark} />
      <bdi dir="ltr">{OPTIONS[at]!.id}</bdi>
    </button>
  );
}

/**
 * The dock (chrome.dock): a small terminal at the bottom end of a very wide screen, as on the author's own page. The
 * sections as numbered entries (the one in view starred), the colour schemes with their blocks, and a prompt with the
 * cursor. Hidden where it would cover the column; the top bar keeps every control there.
 */
function Dock({
  sections,
  current,
  prompt
}: {
  sections: { id: string; title: string }[];
  current: string;
  prompt: string;
}) {
  const active = useActivePalette();
  const dark = useDark();
  const s = useStrings();
  return (
    <div className="term-dock">
      <span className="term-dock-bar" aria-hidden>
        <bdi dir="ltr">~/{prompt}</bdi>
        <bdi dir="ltr">tty0</bdi>
      </span>
      <ul className="term-dock-list">
        {sections.map((sc, i) => (
          <li key={sc.id}>
            <a href={`#${sc.id}`} aria-current={sc.id === current ? 'location' : undefined}>
              <bdi dir="ltr" className="term-dock-no" aria-hidden>
                [{String(i + 1).padStart(2, ' ')}]
              </bdi>{' '}
              {sc.title}
            </a>
          </li>
        ))}
      </ul>
      {active !== 'custom' ? (
        <>
          <span className="term-dock-head" aria-hidden>
            <bdi dir="ltr">colors/</bdi>
          </span>
          <ul className="term-dock-schemes" aria-label={s.colours}>
            {OPTIONS.map((o) => (
              <li key={o.id}>
                <button type="button" aria-pressed={o.id === active} onClick={() => apply(o.id)}>
                  <Swatch option={o} dark={dark} />
                  <bdi dir="ltr">{o.id}</bdi>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <span className="term-dock-prompt" aria-hidden>
        <b>$</b>
        <span className="term-cursor" />
      </span>
    </div>
  );
}

/**
 * The Terminal page, after the author's own terminal page: a dark screen with a faint vignette and scan lines
 * (decor.texture), a blurred top bar with the prompt as the brand and `./section` links, the sections as quiet
 * commands and their output in one column, and a thin footer. The window frame (decor.frame) and the line gutter
 * (decor.rulers) are there when picked.
 */
export function TerminalShell({
  name,
  socials,
  sections,
  chrome,
  strings,
  decor,
  timeZone,
  themeOptions,
  words,
  credit,
  children
}: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  // A line block inside the output (.term-block, the card part) plays in with its output, not again on its own.
  useReveal(root, '[data-slot="panel"]:not(.term-block) > *', key);
  useReveal(root, '[data-heat]', key, 0.3);
  useTyping(root, key);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  const linked = navSections(sections, chrome, titled);
  const current = useCurrent(sections.map((s) => s.id));
  // The brand is the person's own name, `~/hassaan $`, as on the author's page; a prompt picked in the theme's options
  // (look.themeOptions.terminal.prompt) wins.
  const prompt = themeOptions?.terminal?.prompt ?? (name.toLowerCase().replace(/\s+/g, '-') || 'guest');
  const ruler = decor.rulers.variant === 'top' || decor.rulers.variant === 'both';
  const gutter = decor.rulers.variant === 'left' || decor.rulers.variant === 'both';

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div
          data-classic
          data-terminal
          {...chromeAttrs(chrome, 'themed')}
          data-window={decor.frame.variant !== 'none' || undefined}
          data-gutter={gutter || undefined}
          data-tube={decor.texture.variant === 'scanlines' || undefined}
          className="term-page group/layout relative isolate min-h-screen bg-background text-foreground"
          style={{ '--tube': decor.texture.intensity / 100 } as CSSProperties}
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <header className="term-promptline">
            <div className="term-bar">
              <a href="#main" aria-label={`~/${prompt} $: ${strings.home}`} className="term-ps">
                <bdi dir="ltr">
                  <span className="term-ps-dim">~/</span>
                  {prompt}
                  <span className="term-ps-dim"> $</span>
                </bdi>
              </a>
              <nav aria-label={strings.sections} className="term-nav">
                {linked.map((s) => (
                  <a key={s.id} href={`#${s.id}`} aria-current={s.id === current ? 'location' : undefined}>
                    <bdi dir="ltr" className="term-nav-dot" aria-hidden>
                      ./
                    </bdi>
                    {s.title}
                  </a>
                ))}
              </nav>
              <div className="term-controls">
                <CommandMenu
                  skin={MENU_SKIN}
                  socials={socials}
                  sections={titled.map((s) => ({ title: s.title, href: `#${s.id}`, kind: s.kind }))}
                />
                <ModeToggle />
                <PaletteToken />
                <ThemeSwitch className={`${TOKEN} lowercase`} />
                <LanguageSwitch className={TOKEN} />
              </div>
            </div>
          </header>
          {chrome.nav === 'rail' || chrome.nav === 'floating' ? (
            <FloatNav place={chrome.nav} links={linked} label={strings.sections} />
          ) : null}
          <div className="term-window">
            {ruler ? <div className="term-ruler" aria-hidden /> : null}
            <main id="main" tabIndex={-1} className="max-w-[100vw] overflow-x-clip outline-none">
              <div ref={root} className="term-screen">
                {children}
              </div>
            </main>
            {chrome.footer === 'line' ? (
              <footer className="term-exit">
                <p>
                  © {new Date().getFullYear()} <bdi>{name}</bdi>
                  {timeZone ? (
                    <span className="term-exit-time">
                      {' · '}
                      <bdi>
                        <LocalTime timeZone={timeZone} />
                      </bdi>
                    </span>
                  ) : null}
                  {credit ? <Credit strings={strings} /> : null}
                </p>
                <a href="#main" className="term-top">
                  {(words as Words).top} <span aria-hidden>↑</span>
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
          </div>
          {chrome.dock === 'themed' ? (
            <Dock sections={linked} current={current ?? ''} prompt={prompt} />
          ) : chrome.dock !== 'none' ? (
            <ChromeDock variant={chrome.dock} links={linked} strings={strings} />
          ) : null}
          <div className="term-tube" aria-hidden />
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The divider between two outputs: blank lines, as many as look.density asks (terminal.css). */
export function BlankLine() {
  return <div className="term-blank" aria-hidden />;
}
