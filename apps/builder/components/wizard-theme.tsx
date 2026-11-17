'use client';
import { switchTheme } from '../lib/presets';
import type { SlotProps } from './slots/types';
import { ThemeCards } from './theme-cards';

/** Wizard step 2: the theme, as cards with the person's own page in each. */
export function WizardTheme({ config, store }: SlotProps) {
  return (
    <ThemeCards
      config={config}
      pickedMode={store.get().pickedMode}
      onPick={(next) => {
        if (next.id !== config.look.theme)
          store.change(`theme:${next.id}`, (c) => switchTheme(c, next, store.get().pickedMode));
      }}
    />
  );
}
