'use client';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Command } from 'cmdk';
import {
  BotIcon,
  BriefcaseBusinessIcon,
  FolderGit2Icon,
  GlobeIcon,
  GraduationCapIcon,
  HashIcon,
  HomeIcon,
  LayersIcon,
  MailIcon,
  MessageSquareQuoteIcon,
  MoonStarIcon,
  type LucideIcon,
  SearchIcon,
  SunMediumIcon,
  CodeXmlIcon
} from 'lucide-react';
import type { Profile, SectionKind } from '@portfolioforge/schema';
import { cn } from './cn';
import { modeSwitch } from './lens-switch';
import { setMode } from './mode';
import { socialLabel, useStrings } from './strings';

const PAGE_LINKS = [{ title: 'Home', href: '#main', shortcut: 'GH', icon: HomeIcon, external: false }];

/** The icon beside a section's link; a kind without one gets the hash. */
const SECTION_ICONS: Partial<Record<SectionKind, LucideIcon>> = {
  experience: BriefcaseBusinessIcon,
  clients: GlobeIcon,
  testimonials: MessageSquareQuoteIcon,
  projects: FolderGit2Icon,
  'open-source': CodeXmlIcon,
  showcase: BotIcon,
  skills: LayersIcon,
  education: GraduationCapIcon,
  contact: MailIcon
};

/** Class names per part of the menu; a theme passes its own to re-skin it. */
export type CommandMenuSkin = {
  trigger: string;
  kbd: string;
  backdrop: string;
  panel: string;
  inputRow: string;
  input: string;
  list: string;
  group: string;
  item: string;
  empty: string;
  footer: string;
  icon: string;
};

const DEFAULT_SKIN: CommandMenuSkin = {
  trigger:
    'inline-flex size-8 items-center justify-center gap-2 rounded-full border border-line text-sm text-muted-foreground hover:bg-muted sm:h-8 sm:w-auto sm:px-2.5',
  kbd: 'ms-1 hidden rounded border border-line px-1 font-mono text-[10px] md:inline',
  backdrop: 'absolute inset-0 bg-black/40',
  panel:
    'relative mx-auto mt-16 w-[min(32rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-line bg-popover text-popover-foreground shadow-2xl',
  inputRow: 'flex h-12 items-center gap-2 border-b border-line px-3',
  input: 'h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground',
  list: 'max-h-80 overflow-y-auto p-2',
  group: 'mb-2',
  item: 'flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm outline-none data-[selected=true]:bg-muted',
  empty: 'py-8 text-center font-mono text-sm text-muted-foreground',
  footer: 'flex items-center justify-between border-t border-line px-3 py-2 text-xs text-muted-foreground',
  icon: 'text-muted-foreground'
};

export type CommandMenuProps = {
  skin?: Partial<CommandMenuSkin>;
  /** The "On this site" links: the page's own sections. */
  sections: { title: string; href: string; kind: SectionKind }[];
  socials: Profile['socials'];
  /** Hide the light/dark group on themes that have a single palette. */
  showMode?: boolean;
  /** The theme's own light/dark switch when look.style.modeSwitch is unset, as for its toggle (lens-switch.ts). */
  modeFallback?: 'lens' | 'instant';
};

const noopSubscribe = () => () => {};

export function CommandMenu({ skin, sections, socials, showMode = true, modeFallback = 'lens' }: CommandMenuProps) {
  const t = useStrings();
  const s = { ...DEFAULT_SKIN, ...skin };
  // The main site's menu sits in the sticky header, which is its own layer under the page's rails, so it
  // goes to <body> to cover them. A themed menu stays put: its colours come from variables on its page.
  const withPortal = (menu: ReactNode) => (skin ? menu : createPortal(menu, document.body));
  const iconClass = cn('size-4', s.icon);
  const [open, setOpen] = useState(false);
  // False on the server and during hydration, then the real platform.
  const isMac = useSyncExternalStore(
    noopSubscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // The input takes focus as the menu opens; closing hands focus back to where it was.
  const rememberFocus = () => {
    if (!panelRef.current) returnFocus.current = document.activeElement as HTMLElement | null;
  };

  useEffect(() => {
    if (open) return;
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        rememberFocus();
        setOpen((value) => !value);
        return;
      }

      if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        rememberFocus();
        setOpen(true);
      }

      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Closes on any press outside the panel, whatever sits behind it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const go = (href: string, openInNewTab = false) => {
    setOpen(false);
    if (openInNewTab) {
      window.open(href, '_blank', 'noopener');
      return;
    }
    // A section link (#id) scrolls; a mailto: link opens the mail app.
    window.location.assign(href);
  };

  return (
    <>
      <button
        type="button"
        data-slot="command-menu-trigger"
        onClick={() => {
          rememberFocus();
          setOpen(true);
        }}
        className={s.trigger}
        aria-label={t.openCommandMenu}
      >
        <SearchIcon className="size-3.5" />
        <span className="hidden sm:inline">{t.search}</span>
        <kbd className={s.kbd}>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>

      {open
        ? withPortal(
            <div className="fixed inset-0 z-[80]">
              <button
                type="button"
                className={s.backdrop}
                aria-label={t.closeCommandMenu}
                onClick={() => setOpen(false)}
              />
              <div ref={panelRef} role="dialog" aria-modal="true" aria-label={t.commandMenu} className={s.panel}>
                <Command label={t.commandMenu} className="flex flex-col outline-none">
                  <div className={s.inputRow}>
                    <SearchIcon className="size-4 opacity-50" />
                    <Command.Input autoFocus placeholder={t.searchPlaceholder} className={s.input} />
                  </div>
                  <Command.List className={s.list}>
                    <Command.Empty className={s.empty}>{t.noResults}</Command.Empty>

                    <Command.Group heading={t.pages} className={s.group}>
                      {PAGE_LINKS.map((link) => (
                        <CommandItem
                          className={s.item}
                          key={link.href + link.title}
                          onSelect={() => go(link.href, link.external)}
                        >
                          <link.icon className={iconClass} />
                          <span>{t.home}</span>
                          {link.shortcut ? (
                            <span className="ms-auto font-mono text-xs text-muted-foreground">{link.shortcut}</span>
                          ) : null}
                        </CommandItem>
                      ))}
                    </Command.Group>

                    <Command.Group heading={t.onThisSite} className={s.group}>
                      {sections.map((link) => {
                        const Icon = SECTION_ICONS[link.kind] ?? HashIcon;
                        return (
                          <CommandItem className={s.item} key={link.href} onSelect={() => go(link.href)}>
                            <Icon className={iconClass} />
                            <span>{link.title}</span>
                          </CommandItem>
                        );
                      })}
                    </Command.Group>

                    <Command.Group heading={t.social} className={s.group}>
                      {socials.map((item) => (
                        <CommandItem
                          className={s.item}
                          key={item.href}
                          onSelect={() => go(item.href, item.kind !== 'email')}
                        >
                          <span className={iconClass}>↗</span>
                          <span>{socialLabel(t, item.kind)}</span>
                        </CommandItem>
                      ))}
                    </Command.Group>

                    {showMode ? (
                      <Command.Group heading={t.mode} className={s.group}>
                        <CommandItem
                          className={s.item}
                          onSelect={() => {
                            setOpen(false);
                            void modeSwitch(() => setMode('light'), undefined, modeFallback);
                          }}
                        >
                          <SunMediumIcon className={iconClass} />
                          <span>{t.light}</span>
                        </CommandItem>
                        <CommandItem
                          className={s.item}
                          onSelect={() => {
                            setOpen(false);
                            void modeSwitch(() => setMode('dark'), undefined, modeFallback);
                          }}
                        >
                          <MoonStarIcon className={iconClass} />
                          <span>{t.dark}</span>
                        </CommandItem>
                      </Command.Group>
                    ) : null}
                  </Command.List>
                  <div className={s.footer}>
                    <span>{t.navigate}</span>
                    <span>{t.enterToSelect}</span>
                  </div>
                </Command>
              </div>
            </div>
          )
        : null}
    </>
  );
}

function CommandItem({
  children,
  onSelect,
  keywords,
  className
}: {
  children: React.ReactNode;
  onSelect: () => void;
  keywords?: string[];
  className: string;
}) {
  return (
    <Command.Item onSelect={onSelect} keywords={keywords} className={className}>
      {children}
    </Command.Item>
  );
}

export default CommandMenu;
