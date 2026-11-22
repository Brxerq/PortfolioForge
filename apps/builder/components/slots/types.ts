import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Issue, PortfolioConfig } from '@portfolioforge/schema';
import type { Store } from '../../lib/store';

// The builder's slots: places where a workstream adds a component with one line in a registry file here,
// without editing builder.tsx. Each registry is a list; the builder draws it in order.

/**
 * What every slot component gets: the config as it is now, its problems, the store to change it, `go`, which
 * opens the step that holds a config path (`sections[2].content.items[0].link`) and focuses its field, and
 * `openAiHelper`, which opens the AI helper step (to connect an AI).
 */
export type SlotProps = {
  config: PortfolioConfig;
  issues: Issue[];
  store: Store;
  go: (path: string) => void;
  openAiHelper: () => void;
};

/**
 * A step in the rail, above the section list. Its component fills the editor pane. `Stage`, when given, takes the
 * middle pane's place of the site preview while the step is open (the site preview stays loaded, hidden).
 */
export type RailStep = {
  id: string;
  label: string;
  icon: LucideIcon;
  Component: ComponentType<SlotProps>;
  Stage?: ComponentType<SlotProps>;
};

/** A button in the top bar, beside "Save to site". Its dialog opens on a press and calls `onClose` to go away. */
export type BarAction = {
  id: string;
  label: string;
  icon: LucideIcon;
  Dialog: ComponentType<SlotProps & { onClose: () => void }>;
};

/**
 * A step of the welcome wizard. The wizard adds the title, Back, Next and Skip; the component draws the
 * fields. A field marked `required` holds Next back, never Skip.
 */
export type WizardStep = { id: string; title: string; Component: ComponentType<SlotProps> };

/** A block drawn in the Site step, under the Site form. */
export type KitPart = { id: string; Component: ComponentType<SlotProps> };
