'use client';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject
} from 'react';
import { themeOptionValues, type SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { StringsContext, socialLabel, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { modeSwitch } from '../classic/lens-switch';
import { LocalTime } from '../classic/local-time';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { apply, PaletteOptions, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { socialIcon } from '../classic/social-icons';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { TERMINAL_PALETTES } from './palettes';
import type { Words } from './strings';

/** Panels without a visible heading: not listed in the nav or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
const OPTIONS = TERMINAL_PALETTES.map(paletteOption);

/** A control on the prompt line or the status bar: a bracketed token. */
const TOKEN = 'term-token';

/** The command menu in the terminal's own colours: square corners, mono type, a prompt row. */
const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger: `${TOKEN} inline-flex items-center gap-1`,
  kbd: 'hidden md:inline',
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

const WIDE = '(min-width: 48em)';
/** A wide screen (48em up): the controls sit on the prompt line; on a phone, in the status bar. The server draws wide. */
function useWide() {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener('change', change);
      return () => query.removeEventListener('change', change);
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  );
}

/**
 * The phone's `[menu]`: opens the command menu, which lists every section. It presses the menu's own shortcut, so
 * there is one menu and one focus return.
 */
function MenuToken({ word }: { word: string }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      className={`${TOKEN} term-menu`}
      onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
    >
      {word}
    </button>
  );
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

/** The colour scheme as one token: a press loads the next scheme. Hidden for the owner's own colours. */
function PaletteToken() {
  const active = useActivePalette();
  const s = useStrings();
  if (active === 'custom') return null;
  const at = Math.max(
    0,
    OPTIONS.findIndex((o) => o.id === active)
  );
  const next = OPTIONS[(at + 1) % OPTIONS.length]!;
  return (
    <button
      type="button"
      className={TOKEN}
      aria-label={`${s.colours}: ${OPTIONS[at]!.name}. ${next.name}`}
      onClick={() => apply(next.id)}
    >
      <bdi dir="ltr">{OPTIONS[at]!.id}</bdi>
    </button>
  );
}

/**
 * The Terminal page: one window (decor.frame) with a title bar, a prompt line for a nav, the sections as commands
 * and their output, a line gutter (decor.rulers), a tube over it (decor.texture scanlines) and a status bar at the
 * foot (the dock).
 */
export function TerminalShell({
  name,
  socials,
  sections,
  footer,
  dock,
  strings,
  decor,
  language,
  timeZone,
  themeOptions,
  words,
  children
}: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  useSyncDark();
  const dark = useDark();
  const key = sections.map((s) => s.id).join(' ');
  // A line block inside the output (.term-block, the card part) plays in with its output, not again on its own.
  useReveal(root, '[data-slot="panel"]:not(.term-block) > *', key);
  useReveal(root, '[data-heat]', key, 0.3);
  useTyping(root, key);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  const current = useCurrent(sections.map((s) => s.id));
  const at = Math.max(
    0,
    sections.findIndex((s) => s.id === current)
  );
  const wide = useWide();
  const w = words as Words;
  const here = sections[at];
  const controls: ReactNode = (
    <>
      <ModeToggle />
      <PaletteToken />
      <ThemeSwitch className={`${TOKEN} lowercase`} />
      <LanguageSwitch className={TOKEN} />
    </>
  );
  // On a phone with a status bar, the controls go down there and the prompt line keeps the command and the menu.
  const below = !wide && dock;
  const prompt = String(themeOptionValues(themeOptions, 'terminal').prompt);
  const ruler = decor.rulers.variant === 'top' || decor.rulers.variant === 'both';
  const gutter = decor.rulers.variant === 'left' || decor.rulers.variant === 'both';

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div
          data-classic
          data-terminal
          data-window={decor.frame.variant !== 'none' || undefined}
          data-gutter={gutter || undefined}
          data-tube={decor.texture.variant === 'scanlines' || undefined}
          data-status={dock || undefined}
          className="term-page group/layout relative isolate min-h-screen bg-background text-foreground"
          style={{ '--tube': decor.texture.intensity / 100 } as CSSProperties}
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <div className="term-window">
            <div className="term-titlebar" aria-hidden>
              <span className="term-dots">
                <i />
                <i />
                <i />
              </span>
              <bdi dir="ltr" className="term-path">
                ~/portfolio — {name}
              </bdi>
            </div>
            {ruler ? <div className="term-ruler" aria-hidden /> : null}
            <header className="term-promptline">
              <a href="#main" aria-label={strings.home} className="term-ps">
                <bdi dir="ltr">
                  <span className="term-ps-user">{prompt}:</span>~$
                </bdi>
              </a>
              <nav aria-label={strings.sections} className="term-nav">
                {titled.map((s) => (
                  <a key={s.id} href={`#${s.id}`} aria-current={s.id === current ? 'location' : undefined}>
                    <bdi dir="ltr" aria-hidden>
                      cd{' '}
                    </bdi>
                    {s.title}
                  </a>
                ))}
              </nav>
              {here && !UNTITLED.includes(here.kind) ? (
                <span className="term-now" aria-hidden>
                  <bdi dir="ltr">cd</bdi> {here.title}
                </span>
              ) : null}
              <span className="term-cursor" aria-hidden />
              <div className="term-controls">
                <CommandMenu
                  skin={MENU_SKIN}
                  socials={socials}
                  sections={titled.map((s) => ({ title: s.title, href: `#${s.id}`, kind: s.kind }))}
                />
                <MenuToken word={w.menu} />
                {below ? null : controls}
              </div>
            </header>
            <main id="main" tabIndex={-1} className="outline-none">
              <div ref={root} className="term-screen">
                {children}
              </div>
            </main>
            {footer ? (
              <footer className="term-exit">
                <p>
                  <bdi dir="ltr" className="term-cmd-sign" aria-hidden>
                    ${' '}
                  </bdi>
                  <bdi dir="ltr" aria-hidden>
                    exit{' '}
                  </bdi>
                  © {new Date().getFullYear()} {name}
                </p>
                <ul>
                  {socials.map((sc) => (
                    <li key={sc.href}>
                      <a
                        href={sc.href}
                        target={sc.kind === 'email' ? undefined : '_blank'}
                        rel={sc.kind === 'email' ? undefined : 'noopener noreferrer'}
                        aria-label={socialLabel(strings, sc.kind)}
                      >
                        {socialIcon(sc.kind)}
                      </a>
                    </li>
                  ))}
                </ul>
              </footer>
            ) : null}
          </div>
          {dock ? (
            <div className="term-status">
              {below ? <div className="term-controls term-status-controls">{controls}</div> : null}
              <span className="term-status-mode" aria-hidden>
                NORMAL
              </span>
              <bdi dir="ltr" className="term-status-id" aria-hidden>
                {sections[at]?.id ?? ''}
              </bdi>
              <bdi dir="ltr" aria-hidden>
                {sections.length ? `${at + 1}/${sections.length}` : ''}
              </bdi>
              <span className="term-status-end">
                <bdi dir="ltr" aria-hidden>
                  {language}
                </bdi>
                <span aria-hidden>{(dark ? strings.dark : strings.light).toLowerCase()}</span>
                {timeZone ? <LocalTime timeZone={timeZone} /> : null}
              </span>
            </div>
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
