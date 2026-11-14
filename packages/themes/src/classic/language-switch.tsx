'use client';
import { createContext, useContext, type ReactNode } from 'react';
import { cn } from './cn';
import { useStrings } from './strings';

/**
 * The languages of the site (config.translations), the main one first, each with its name in its own language
 * and the address of its page. Empty: no switch.
 */
export const VisitorLanguages = createContext<{ tag: string; name: string; href: string; current: boolean }[]>([]);

/** The provider as a component: a server component (the engine's Page) cannot reach `.Provider` of a client module. */
export const LanguagesProvider = ({
  value,
  children
}: {
  value: { tag: string; name: string; href: string; current: boolean }[];
  children: ReactNode;
}) => <VisitorLanguages.Provider value={value}>{children}</VisitorLanguages.Provider>;

/**
 * The visitor's language menu for a shell's top bar: plain links to each language's page, in a disclosure, so it
 * works without JavaScript. Draws nothing when the site has one language.
 */
export function LanguageSwitch({ className, menuClassName }: { className?: string; menuClassName?: string }) {
  const languages = useContext(VisitorLanguages);
  const strings = useStrings();
  if (languages.length < 2) return null;
  const current = languages.find((l) => l.current) ?? languages[0]!;
  return (
    <nav aria-label={strings.language} data-pf-languages className="relative">
      <details className="group">
        <summary
          className={cn(
            'inline-flex cursor-pointer list-none items-center gap-1.5 [&::-webkit-details-marker]:hidden',
            className
          )}
        >
          <svg
            viewBox="0 0 16 16"
            className="size-[1em] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6.25" />
            <path d="M1.75 8h12.5M8 1.75c1.75 1.9 2.5 4 2.5 6.25S9.75 12.35 8 14.25C6.25 12.35 5.5 10.25 5.5 8S6.25 3.65 8 1.75Z" />
          </svg>
          <span className="sr-only">{strings.language}: </span>
          {/* On a phone the bar has room for the icon only; the name is still read out. */}
          <span lang={current.tag} className="sr-only sm:not-sr-only">
            {current.name}
          </span>
        </summary>
        <ul
          className={cn(
            'absolute end-0 top-full z-50 mt-1 min-w-36 border border-line bg-popover py-1 text-sm text-popover-foreground shadow-md',
            menuClassName
          )}
        >
          {languages.map((l) => (
            <li key={l.tag}>
              <a
                href={l.href}
                hrefLang={l.tag}
                lang={l.tag}
                aria-current={l.current ? 'page' : undefined}
                className="block px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
              >
                {l.name}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
