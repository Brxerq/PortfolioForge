'use client';
import { useRef } from 'react';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import type { SectionKind } from '@portfolioforge/schema';
import type { ShellProps } from '../types';
import { navSections } from '../nav-sections';
import { ChromeDock, ChromeFooter, FloatNav, chromeAttrs } from '../chrome';
import { StringsContext } from './strings';
import { CanvasFx } from './canvas-fx';
import Footer from './footer';
import { useSyncDark } from './mode';
import { PointerFx } from './pointer-fx';
import { ScoreboardDock } from './scoreboard-dock';
import TopNav from './top-nav';
import { useReveal } from './use-reveal';

/** The sections the top bar links to, when the page has them. The command menu lists every titled section. */
const NAV_KINDS: SectionKind[] = ['experience', 'projects', 'open-source', 'contact'];
/** Panels without a visible heading: not listed in the command menu. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];

/** The Classic page around the sections: top bar, guide rails, framed column, footer and the scoreboard dock. */
export function ClassicShell({
  name,
  avatar,
  socials,
  sections,
  rails,
  chrome,
  strings,
  credit,
  children
}: ShellProps) {
  const root = useRef<HTMLDivElement>(null);
  useSyncDark();
  // Runs again when the builder adds, removes or moves a section.
  const key = sections.map((s) => s.id).join(' ');
  // The header and the body of each section, not the section: its frame lines stay in place.
  useReveal(root, '[data-slot="panel"] > *', key);
  // The heatmap waits until a third of it is in view, so its year draws in where you can see it.
  useReveal(root, '[data-heat]', key, 0.3);
  const links = (kinds: (kind: SectionKind) => boolean) => sections.filter((s) => kinds(s.kind));
  const nav = navSections(
    sections,
    chrome,
    links((k) => NAV_KINDS.includes(k))
  );
  const titled = links((k) => !UNTITLED.includes(k));

  return (
    <StringsContext.Provider value={strings}>
      <TooltipProvider delayDuration={200}>
        <div
          data-classic
          {...chromeAttrs(chrome, 'themed')}
          className="group/layout relative isolate min-h-screen bg-background text-foreground"
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
          >
            {strings.skipToContent}
          </a>
          <TopNav
            avatar={avatar}
            pageLinks={nav.map((s) => ({ name: s.title, path: `#${s.id}` }))}
            menu={{
              socials,
              sections: titled.map((s) => ({
                title: s.title,
                href: `#${s.id}`,
                kind: s.kind
              }))
            }}
          />
          {chrome.nav === 'rail' || chrome.nav === 'floating' ? (
            <FloatNav place={chrome.nav} links={nav} label={strings.sections} />
          ) : null}
          <main id="main" tabIndex={-1} className="max-w-[100vw] overflow-x-clip px-2 outline-none">
            <div ref={root} className="relative [--separator-height:2rem]">
              {rails ? (
                <>
                  <div className="guide-rails" aria-hidden />
                  <div className="guide-rails guide-rails-top" aria-hidden />
                </>
              ) : null}
              <div className="site-frame mx-auto md:max-w-[var(--content-width,48rem)]">{children}</div>
            </div>
          </main>
          {chrome.footer === 'line' ? (
            <Footer name={name} socials={socials} credit={credit} />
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
          {chrome.dock === 'themed' ? (
            <ScoreboardDock />
          ) : chrome.dock !== 'none' ? (
            <ChromeDock variant={chrome.dock} links={nav} strings={strings} />
          ) : null}
          <CanvasFx />
          <PointerFx />
        </div>
      </TooltipProvider>
    </StringsContext.Provider>
  );
}
