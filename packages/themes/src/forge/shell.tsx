'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AwardIcon,
  BarChart3Icon,
  BriefcaseBusinessIcon,
  CodeXmlIcon,
  FolderGit2Icon,
  GlobeIcon,
  GraduationCapIcon,
  HandshakeIcon,
  HashIcon,
  ImagesIcon,
  LayersIcon,
  MailIcon,
  MessageSquareQuoteIcon,
  MoonStarIcon,
  NewspaperIcon,
  SparklesIcon,
  SunMediumIcon,
  WrenchIcon
} from 'lucide-react';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { navSections } from '../nav-sections';
import { ChromeDock, ChromeFooter, chromeAttrs } from '../chrome';
import { Credit } from '../credit';
import { StringsContext, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, apply, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
import { LocalTime } from '../classic/local-time';
import { useReveal } from '../classic/use-reveal';
import { FORGE_PALETTES } from './palettes';
import type { Words } from './strings';

/** Sections without a visible heading: not in the dock or the menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];
const OPTIONS = FORGE_PALETTES.map(paletteOption);
/** Section icons the dock shows on a wide screen when it has over 8; the rest open the command menu ("…"). */
const MAX = 7;

const ICONS: Partial<Record<SectionKind, ReactNode>> = {
  experience: <BriefcaseBusinessIcon />,
  projects: <FolderGit2Icon />,
  skills: <LayersIcon />,
  education: <GraduationCapIcon />,
  testimonials: <MessageSquareQuoteIcon />,
  clients: <GlobeIcon />,
  'open-source': <CodeXmlIcon />,
  showcase: <SparklesIcon />,
  writing: <NewspaperIcon />,
  services: <WrenchIcon />,
  stats: <BarChart3Icon />,
  certificates: <AwardIcon />,
  contact: <MailIcon />,
  gallery: <ImagesIcon />,
  custom: <HandshakeIcon />
};

const MENU_SKIN: Partial<CommandMenuSkin> = {
  trigger: 'forge-slot forge-search',
  kbd: 'forge-kbd',
  panel:
    'relative mx-auto mt-16 w-[min(32rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line bg-popover text-popover-foreground shadow-2xl',
  item: 'flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none data-[selected=true]:bg-muted data-[selected=true]:text-[var(--link-color)]'
};

/** Opens the command menu, as ⌘K does. */
const openMenu = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));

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
      aria-label={dark ? `${s.day}: ${s.toLight}` : `${s.night}: ${s.toDark}`}
      className="forge-slot"
    >
      {dark ? <SunMediumIcon /> : <MoonStarIcon />}
    </button>
  );
}

/** The palette switch: a colour chip that goes to the next palette. Hidden with own colours. */
function PaletteChip() {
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
      className="forge-slot forge-chip"
      aria-label={`${s.colours}: ${next.name}`}
      title={next.name}
      style={{ ['--swatch' as string]: OPTIONS[at]!.darkAccent }}
      onClick={() => apply(next.id)}
    >
      <span aria-hidden />
    </button>
  );
}

/** The id of the section in the middle of the window, for the lit dot in the dock. */
function useCurrent(ids: string[]) {
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join(' ');
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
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
 * The Midnight page: one column on a night ground (forge.css). One bar holds the name, the sections and the controls;
 * `chrome.nav` places it: `top` and `pill` a bar across the top with the section names, `floating` a bracketed dock at
 * the bottom centre, `rail` the same on the start edge. A phone always has the sections at the bottom.
 */
export function ForgeShell({
  name,
  location,
  timeZone,
  socials,
  sections,
  dock,
  chrome,
  strings,
  words,
  credit,
  children
}: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  const w = words as Words;
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  useReveal(root, '[data-slot="panel"] > *', key);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  const linked = navSections(sections, chrome, titled);
  const current = useCurrent(linked.map((s) => s.id));
  const at = chrome.nav === 'rail' ? 'rail' : chrome.nav === 'floating' ? 'floating' : 'top';
  const menu = (
    <CommandMenu
      skin={MENU_SKIN}
      socials={socials}
      sections={titled.map((s) => ({ title: s.title, href: `#${s.id}`, kind: s.kind }))}
    />
  );

  return (
    <StringsContext.Provider value={strings}>
      <PaletteOptions.Provider value={OPTIONS}>
        <div
          data-classic
          data-forge
          data-dock-at={dock ? at : 'none'}
          {...chromeAttrs(chrome, 'themed')}
          className="forge-root"
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          {/* The room's one light, over the first screen (look.themeOptions.forge.spotlight; look.style.background). */}
          <div className="forge-stage" aria-hidden />
          {/* Fixed on screen; first in the page after the skip link, so a keyboard reaches it before the content. */}
          {dock ? (
            <div className="forge-dock" data-more={linked.length > MAX + 1 ? '' : undefined}>
              <a href="#main" className="forge-mark">
                <bdi>{name}</bdi>
              </a>
              <nav aria-label={strings.sections} className="forge-nav">
                {linked.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="forge-slot"
                    aria-label={s.title}
                    title={s.title}
                    aria-current={current === s.id ? 'location' : undefined}
                  >
                    {ICONS[s.kind] ?? <HashIcon />}
                    <span className="forge-nav-label" aria-hidden>
                      {s.title}
                    </span>
                  </a>
                ))}
              </nav>
              {linked.length > MAX + 1 ? (
                <button
                  type="button"
                  className="forge-slot forge-more"
                  aria-label={w.moreSections}
                  title={w.moreSections}
                  onClick={openMenu}
                >
                  <span aria-hidden>…</span>
                </button>
              ) : null}
              <span className="forge-dock-rule" aria-hidden />
              <ModeToggle />
              <PaletteChip />
              <ThemeSwitch className="forge-slot" />
              <LanguageSwitch className="forge-slot" menuClassName="forge-menu" />
              {menu}
            </div>
          ) : (
            // chrome.dock "none": no sections, but the menu and the switches a visitor needs stay (and ⌘K).
            <div className="forge-dock" data-min="">
              <ModeToggle />
              <ThemeSwitch className="forge-slot" />
              <LanguageSwitch className="forge-slot" menuClassName="forge-menu" />
              {menu}
            </div>
          )}
          <main id="main" tabIndex={-1} className="forge-main">
            <div ref={root}>{children}</div>
          </main>
          {chrome.footer === 'line' ? (
            <footer className="forge-footer">
              <p className="forge-footer-name" aria-hidden>
                <bdi>{name}</bdi>
              </p>
              {location || timeZone ? (
                <p dir="auto">
                  {location}
                  {location && timeZone ? ' · ' : null}
                  {timeZone ? <LocalTime timeZone={timeZone} /> : null}
                </p>
              ) : null}
              {/* A static page built last year shows the build's year until it hydrates. */}
              <p suppressHydrationWarning>
                © {new Date().getFullYear()} {name}
                {credit ? <Credit strings={strings} /> : null}
              </p>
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
          {chrome.dock === 'pill' || chrome.dock === 'command' ? (
            <ChromeDock variant={chrome.dock} links={linked} strings={strings} />
          ) : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/** The gap between two sections: none of its own; each section opens with its own rule (forge.css). */
export function SeamDivider() {
  return <div className="forge-seam" aria-hidden />;
}
