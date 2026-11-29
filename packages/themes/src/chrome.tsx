'use client';
import { ArrowUpIcon, SearchIcon } from 'lucide-react';
import type { Chrome } from '@portfolioforge/schema';
import type { ShellProps } from './types';
import { socialLabel } from './classic/strings';
import { socialIcon } from './classic/social-icons';
import { useIsMac } from './classic/is-mac';
import { Credit } from './credit';

/**
 * The chrome parts each theme draws for the values that are not its own today (chrome.nav, footer and dock). The
 * markup is shared; every theme skins it in its own CSS under `.pf-chrome`. A theme's own drawing stays for the value
 * it holds today, so a saved page keeps its look.
 */

type Link = ShellProps['sections'][number];

/** The attributes a shell root gets: none for the theme's own values (nav top, its own dock), so that page is unchanged. */
export const chromeAttrs = (chrome: Chrome, ownDock: Chrome['dock']) => ({
  'data-nav': chrome.nav === 'top' ? undefined : chrome.nav,
  'data-dock': chrome.dock === ownDock || chrome.dock === 'none' ? undefined : chrome.dock
});

/** Opens the command menu, as ⌘K does: a dock never mounts a second menu (it would listen for ⌘K twice). */
const openMenu = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));

/** chrome.nav `rail` (the start edge) or `floating` (the bottom centre): the section links, on a wide screen only. */
export function FloatNav({ place, links, label }: { place: 'rail' | 'floating'; links: Link[]; label: string }) {
  if (!links.length) return null;
  return (
    <nav aria-label={label} className="pf-chrome pf-float-nav" data-place={place}>
      <ul>
        {links.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`}>{s.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** chrome.footer `line`, `columns` or `signature`, where the theme's own footer is another value. */
export function ChromeFooter({
  variant,
  name,
  socials,
  links,
  strings,
  credit
}: {
  variant: 'line' | 'columns' | 'signature';
  name: string;
  socials: ShellProps['socials'];
  links: Link[];
  strings: ShellProps['strings'];
  credit?: boolean;
}) {
  const social = (labelled: boolean) => (
    <ul className="pf-foot-social">
      {socials.map((sc, i) => (
        <li key={i}>
          <a
            href={sc.href}
            target={sc.kind === 'email' ? undefined : '_blank'}
            rel={sc.kind === 'email' ? undefined : 'noopener noreferrer'}
            aria-label={socialLabel(strings, sc.kind)}
          >
            {socialIcon(sc.kind)}
            {labelled ? <span aria-hidden>{socialLabel(strings, sc.kind)}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
  // A static page built last year shows the build's year until it hydrates.
  const copy = (
    <p className="pf-foot-copy" suppressHydrationWarning>
      © {new Date().getFullYear()} <bdi>{name}</bdi>
      {credit ? <Credit strings={strings} /> : null}
    </p>
  );
  return (
    <footer className="pf-chrome pf-foot" data-foot={variant}>
      {variant === 'columns' ? (
        <div className="pf-foot-cols">
          {links.length ? (
            <nav aria-label={strings.onThisSite}>
              <p className="pf-foot-head" aria-hidden>
                {strings.onThisSite}
              </p>
              <ul>
                {links.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.title}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {socials.length ? (
            <div>
              <p className="pf-foot-head">{strings.social}</p>
              {social(true)}
            </div>
          ) : null}
        </div>
      ) : null}
      {variant === 'signature' ? (
        <p className="pf-foot-sign" aria-hidden>
          <bdi>{name}</bdi>
        </p>
      ) : null}
      <div className="pf-foot-row">
        {copy}
        {variant === 'columns' ? null : social(false)}
        <a href="#main" className="pf-foot-top">
          {strings.home} <span aria-hidden>↑</span>
        </a>
      </div>
    </footer>
  );
}

/**
 * chrome.dock where the theme's own dock is another value, in the bottom end corner of a wide screen: `pill` a
 * capsule with home and search, `command` a search bar that opens the command menu, `themed` (a theme with no dock of
 * its own) the section links as a row of numbers.
 */
export function ChromeDock({
  variant,
  links,
  strings
}: {
  variant: 'pill' | 'command' | 'themed';
  links: Link[];
  strings: ShellProps['strings'];
}) {
  const isMac = useIsMac();
  if (variant === 'themed')
    return links.length ? (
      <nav aria-label={strings.navigate} className="pf-chrome pf-dock" data-dock={variant}>
        <ol>
          {links.map((s, i) => (
            <li key={s.id}>
              {/* A number on the dock; its name for a screen reader and on hover. */}
              <a href={`#${s.id}`} title={s.title}>
                {String(i + 1).padStart(2, '0')}
                <span className="sr-only"> {s.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    ) : null;
  const search = (
    <button
      type="button"
      className="pf-dock-search"
      aria-label={variant === 'command' ? `${strings.search} ${isMac ? '⌘K' : 'Ctrl K'}` : strings.openCommandMenu}
      onClick={openMenu}
    >
      <SearchIcon aria-hidden />
      {variant === 'command' ? (
        <>
          <span className="pf-dock-text">{strings.search}</span>
          <kbd aria-hidden>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </>
      ) : null}
    </button>
  );
  return (
    <div className="pf-chrome pf-dock" data-dock={variant}>
      {variant === 'pill' ? (
        <a href="#main" className="pf-dock-home" aria-label={strings.home}>
          <ArrowUpIcon aria-hidden />
        </a>
      ) : null}
      {search}
    </div>
  );
}
