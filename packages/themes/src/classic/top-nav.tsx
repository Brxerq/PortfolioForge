'use client';
import { useStrings } from './strings';
import { useRef, useState } from 'react';
import { GiHamburgerMenu } from 'react-icons/gi';
import { AiOutlineClose } from 'react-icons/ai';
import type { ReactNode } from 'react';
import { ColorModeSwitcher } from './mode-switch';
import { CommandMenu, type CommandMenuProps } from './command-menu';
import { ThemeSwitch } from './theme-switch';
import { LanguageSwitch } from './language-switch';
import { cn } from './cn';
import { useCutLinks } from './cut-links';

interface NavLinkProps {
  name: string;
  path: string;
  onClose: () => void;
}

const NavLink = (props: NavLinkProps) => {
  // One page: no link is the current page.
  const isActive = false;

  return (
    <a
      href={props.path}
      aria-current={isActive ? 'page' : undefined}
      onClick={() => props.onClose()}
      className={cn(
        'text-sm font-medium tracking-wide no-underline transition-[color] hover:text-foreground',
        isActive ? 'text-foreground' : 'text-muted-foreground'
      )}
    >
      {props.name}
    </a>
  );
};

export default function TopNav({
  pageLinks,
  avatar,
  menu
}: {
  /** The sections the bar links to. */
  pageLinks: { name: string; path: string }[];
  /** The person's picture, already drawn at size-8. */
  avatar: ReactNode;
  menu: CommandMenuProps;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const strings = useStrings();
  const onClose = () => setIsOpen(false);
  const links = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useCutLinks(links, pageLinks.map((link) => link.path + link.name).join(' '));

  return (
    <header
      className="sticky top-0 z-50 max-w-[100vw] overflow-x-clip bg-background px-2"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return;
        setIsOpen(false);
        menuButton.current?.focus();
      }}
    >
      <div
        className={cn(
          'screen-line-top screen-line-bottom mx-auto flex h-[var(--header-height)] items-center gap-2 border-x border-line screen-line-bottom-border screen-line-top-border ps-4 pe-2 after:z-[1] site-frame',
          // As wide as the content column (look.width), like the rails.
          'md:max-w-[var(--content-width,48rem)]'
        )}
      >
        {pageLinks.length > 0 ? (
          <button
            type="button"
            aria-label={strings.openMenu}
            aria-expanded={isOpen}
            ref={menuButton}
            className="inline-flex size-8 items-center justify-center rounded-md md:hidden"
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <AiOutlineClose /> : <GiHamburgerMenu />}
          </button>
        ) : null}

        <a href="#main" aria-label={strings.home} className="avatar-ring shrink-0 no-underline">
          <span className="avatar-ring-glow" aria-hidden />
          <span className="avatar-ring-line" aria-hidden />
          {avatar}
        </a>

        {/* From md the links take this room themselves. */}
        <div className={pageLinks.length > 0 ? 'flex-1 md:hidden' : 'flex-1'} />

        {pageLinks.length > 0 ? (
          <>
            {/* One row: a link that does not fit is cut off and hidden (cut-links.ts, classic.css), still in Search. */}
            <nav
              ref={links}
              className="pf-bar-links hidden min-w-0 flex-1 flex-wrap items-center justify-end gap-x-4 md:flex"
            >
              {pageLinks.map((link) => (
                <NavLink key={link.path} name={link.name} path={link.path} onClose={onClose} />
              ))}
            </nav>
            <span className="mx-2 hidden h-5 w-px bg-line md:block" />
          </>
        ) : null}

        <div className="flex items-center gap-1">
          <CommandMenu {...menu} />
          <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
          <ColorModeSwitcher />
          <ThemeSwitch className="ms-1 h-8 rounded-md border border-line px-2 text-xs font-medium text-muted-foreground hover:text-foreground" />
          <LanguageSwitch
            className="ms-1 h-8 rounded-md border border-line px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            menuClassName="rounded-md"
          />
        </div>
      </div>

      {isOpen && pageLinks.length > 0 ? (
        <div className="mx-auto border-x border-line bg-background px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-3 pt-3">
            {pageLinks.map((link) => (
              <NavLink key={link.path} name={link.name} path={link.path} onClose={onClose} />
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
