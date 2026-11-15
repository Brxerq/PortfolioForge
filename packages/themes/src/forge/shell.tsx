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
import { StringsContext, useStrings } from '../classic/strings';
import { CanvasFx } from '../classic/canvas-fx';
import { CommandMenu, type CommandMenuSkin } from '../classic/command-menu';
import { modeSwitch } from '../classic/lens-switch';
import { setMode, useDark, useSyncDark } from '../classic/mode';
import { PaletteOptions, apply, paletteOption, useActivePalette } from '../classic/palette-switch';
import { PointerFx } from '../classic/pointer-fx';
import { ThemeSwitch } from '../classic/theme-switch';
import { LanguageSwitch } from '../classic/language-switch';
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
  trigger: 'forge-slot',
  kbd: 'hidden',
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
 * The Midnight page: a dark stage with no top bar. Each section is a full-bleed scene lit from above (forge.css);
 * a floating dock holds the sections and the controls. `chrome.nav` places the dock: `floating` bottom centre,
 * `rail` on the start edge, `top` and `pill` top centre. A phone always has it at the bottom.
 */
export function ForgeShell({ name, socials, sections, footer, dock, chrome, strings, words, children }: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  const w = words as Words;
  useSyncDark();
  const key = sections.map((s) => s.id).join(' ');
  useReveal(root, '[data-slot="panel"] > *', key);
  const titled = sections.filter((s) => !UNTITLED.includes(s.kind));
  const current = useCurrent(titled.map((s) => s.id));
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
        <div data-classic data-forge data-dock-at={dock ? at : 'none'} className="forge-root">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <div className="forge-stage" aria-hidden />
          {/* Fixed on screen; first in the page after the skip link, so a keyboard reaches it before the content. */}
          {dock ? (
            <div className="forge-dock" data-more={titled.length > MAX + 1 ? '' : undefined}>
              <nav aria-label={strings.sections} className="forge-nav">
                {titled.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="forge-slot"
                    aria-label={s.title}
                    title={s.title}
                    aria-current={current === s.id ? 'location' : undefined}
                  >
                    {ICONS[s.kind] ?? <HashIcon />}
                  </a>
                ))}
              </nav>
              {titled.length > MAX + 1 ? (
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
          {footer ? (
            <footer className="forge-footer">
              <p className="forge-footer-name" aria-hidden>
                {name}
              </p>
              {/* A static page built last year shows the build's year until it hydrates. */}
              <p suppressHydrationWarning>
                © {new Date().getFullYear()} {name}
              </p>
            </footer>
          ) : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </PaletteOptions.Provider>
    </StringsContext.Provider>
  );
}

/**
 * The rule between two scenes: a glowing line that throws sparks (forge.css; `look.themeOptions.forge.sparks`). Its two
 * ends are the grid nodes (look.style.nodes; the shared .rail-nodes rules draw each shape). The nodes come last, so
 * the sparks' nth-child rules still count sparks only.
 */
export function SeamDivider() {
  return (
    <div className="forge-seam" aria-hidden>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className="forge-spark" style={{ ['--i' as string]: i }} />
      ))}
      <span className="rail-nodes" />
    </div>
  );
}
