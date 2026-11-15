'use client';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { fill } from '../shell-strings';
import { StringsContext, socialLabel } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { lensSwitch, modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, apply, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { socialIcon } from '../classic/social-icons';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { useReveal } from '../classic/use-reveal';
import { PAPER_PALETTES } from './palettes';
import type { Words } from './strings';

/** Sections without a visible heading: not numbered, not in the nav row or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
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

/** "Night edition" / "Day edition": the edition a press goes to, turned like a page unless look.style picks another. */
function EditionSwitch({ words }: { words: Words }) {
  const dark = useDark();
  const label = dark ? words.dayEdition : words.nightEdition;
  return (
    <button
      type="button"
      data-mode-toggle
      className={CONTROL}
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
      {label}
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

/** Two-digit section numbers, always latin digits left to right. */
const number = (i: number) => (
  <bdi dir="ltr" className="pp-num">
    {String(i + 1).padStart(2, '0')}
  </bdi>
);

/**
 * The Paper page: a masthead (ears, the name, a thick-and-thin rule, the numbered contents row), the sections on
 * one sheet of paper, and a colophon. Nothing is fixed: the masthead scrolls away, ⌘K still opens the menu.
 */
export function PaperShell({
  name,
  location,
  decor,
  socials,
  sections,
  footer,
  strings,
  words: own,
  children
}: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  const words = own as Words;
  const sheet = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  // The phone Contents sheet: opening it moves focus to its first link (the sheet sits after the controls), and
  // Escape closes it and gives focus back to the button.
  useEffect(() => {
    if (!open) return;
    document.getElementById(sheet)?.querySelector('a')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, sheet]);
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  useReveal(root, '[data-slot="panel"] > *', key);
  useReveal(root, '[data-heat]', key, 0.3);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  const contents = (label: string, id?: string) => (
    <nav id={id} aria-label={label} className="pp-nav" data-open={open || undefined}>
      <ol>
        {titled.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} onClick={() => setOpen(false)}>
              {number(i)} {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
  const grain = decor.texture.variant === 'none' ? 0 : decor.texture.intensity / 100;

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div data-classic data-paper className="pp-desk group/layout relative isolate min-h-screen text-foreground">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <div className="pp-sheet">
            <header className="pp-masthead">
              <div className="pp-ears">
                {/* The edition line: the place only. A date would change between builds and renders. */}
                <p className="pp-label pp-edition">{location}</p>
                {titled.length ? (
                  <button
                    ref={button}
                    type="button"
                    className={`${CONTROL} pp-contents-button`}
                    aria-expanded={open}
                    aria-controls={sheet}
                    onClick={() => setOpen(!open)}
                  >
                    {words.contents}
                  </button>
                ) : null}
                <div className="pp-controls">
                  <EditionSwitch words={words} />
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
              <h1 className="pp-name">
                <bdi>{name}</bdi>
              </h1>
              <div className="pp-rule-thick" aria-hidden>
                <span className="rail-nodes" />
              </div>
              {titled.length ? contents(strings.sections, sheet) : null}
            </header>
            <main id="main" tabIndex={-1} className="pp-main outline-none">
              <div ref={root} className="relative">
                {children}
              </div>
            </main>
            {footer ? (
              <footer className="pp-colophon">
                <div className="pp-rule-thick" aria-hidden>
                  <span className="rail-nodes" />
                </div>
                {titled.length ? contents(strings.onThisSite) : null}
                <div className="pp-colophon-row">
                  <p className="pp-label">
                    © {new Date().getFullYear()} <bdi>{name}</bdi>
                  </p>
                  <ul className="pp-colophon-links">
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
                  <a href="#main" className="pp-label">
                    {words.top} ↑
                  </a>
                </div>
              </footer>
            ) : null}
          </div>
          {grain ? <div className="pp-grain" aria-hidden style={{ '--pp-grain': grain } as CSSProperties} /> : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The `hatch` separator in Paper: a double rule. */
export function DoubleRule() {
  return <div className="pp-sep pp-sep-double" aria-hidden />;
}
