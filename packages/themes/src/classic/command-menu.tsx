'use client';
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SearchIcon } from 'lucide-react';
import type { Profile, SectionKind } from '@portfolioforge/schema';
import { useIsMac } from './is-mac';
import { useStrings } from './strings';

// The menu itself (cmdk) loads on the first open: the page needs only the button.
// A failed fetch (offline, an old page after a redeploy) closes the menu instead of breaking the page.
const loadPanel = () =>
  import('./command-panel').catch(() => ({ default: Unloaded as unknown as typeof import('./command-panel').default }));
const CommandPanel = lazy(loadPanel);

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
};

function Unloaded({ close }: { close: () => void }) {
  useEffect(() => close(), [close]);
  return null;
}

export function CommandMenu({ skin, sections, socials, showMode = true }: CommandMenuProps) {
  const t = useStrings();
  const s = { ...DEFAULT_SKIN, ...skin };
  // The main site's menu sits in the sticky header, which is its own layer under the page's rails, so it
  // goes to <body> to cover them. A themed menu stays put: its colours come from variables on its page.
  const withPortal = (menu: ReactNode) => (skin ? menu : createPortal(menu, document.body));
  const [open, setOpen] = useState(false);
  const isMac = useIsMac();
  const panelRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // The input takes focus as the menu opens; closing hands focus back to where it was.
  const rememberFocus = () => {
    if (!panelRef.current) returnFocus.current = document.activeElement as HTMLElement | null;
  };

  // A modal <dialog> makes the page behind inert, so Tab stays in the menu. The input's own autoFocus ran while
  // the dialog was still closed, so it takes focus here; a panel that loads later focuses its input itself.
  useEffect(() => {
    const d = dialogRef.current;
    if (open && d && !d.open) {
      d.showModal();
      d.querySelector('input')?.focus();
    }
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
        // A pointer on the button or the focus on it fetches the menu, so it opens at once.
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        className={s.trigger}
        aria-label={`${t.search} ${isMac ? '⌘K' : 'Ctrl K'}`}
      >
        <SearchIcon className="size-3.5" />
        <span className="hidden sm:inline">{t.search}</span>
        <kbd className={s.kbd}>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>

      {open
        ? withPortal(
            <dialog
              ref={dialogRef}
              aria-label={t.commandMenu}
              className="fixed inset-0 z-[80] m-0 size-full max-h-none max-w-none overflow-visible border-0 bg-transparent p-0 text-inherit backdrop:bg-transparent"
              onCancel={(event) => {
                event.preventDefault();
                setOpen(false);
              }}
            >
              <button
                type="button"
                className={s.backdrop}
                aria-label={t.closeCommandMenu}
                onClick={() => setOpen(false)}
              />
              <div ref={panelRef} className={s.panel}>
                <Suspense fallback={null}>
                  <CommandPanel
                    s={s}
                    sections={sections}
                    socials={socials}
                    showMode={showMode}
                    go={go}
                    close={() => setOpen(false)}
                  />
                </Suspense>
              </div>
            </dialog>
          )
        : null}
    </>
  );
}

export default CommandMenu;
