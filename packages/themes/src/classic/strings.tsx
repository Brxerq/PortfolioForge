'use client';
import { createContext, useContext, type ReactNode } from 'react';
import type { SocialKind } from '@portfolioforge/schema';
import { SHELL_EN, type ShellStrings } from '../shell-strings';
import { socialTitle } from './social-icons';

/** The site language's shell text. Each shell provides it; outside a shell (tests, plain column) it is English. */
export const StringsContext = createContext<ShellStrings>(SHELL_EN);
export const useStrings = () => useContext(StringsContext);

/** The provider as a component, for a server-rendered page (the engine's plain column). */
export const StringsProvider = ({ value, children }: { value: ShellStrings; children: ReactNode }) => (
  <StringsContext.Provider value={value}>{children}</StringsContext.Provider>
);

/** A social link's name in the site's language; brand names stay as they are. */
export const socialLabel = (s: ShellStrings, kind: SocialKind) =>
  (s.socials as Record<string, string>)[kind] ?? socialTitle(kind);
