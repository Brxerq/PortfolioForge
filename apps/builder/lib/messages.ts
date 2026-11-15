import type { PortfolioConfig } from '@portfolioforge/schema';

/**
 * Builder to preview: the config to show (always valid), the selected section, and the last edit (its store key and
 * time), so the preview can outline the parts that edit changed. A resend of the same edit keeps the same time.
 */
export type ToPreview = {
  type: 'config';
  config: PortfolioConfig;
  selected: string | null;
  changed: { key: string; at: number } | null;
  /** The language to show (a tag of config.translations), or null for the main one. */
  language: string | null;
};
/**
 * Preview to builder. A click picks a section (`id`, empty outside one), the list item in it (`item`, the index a
 * variant puts in `data-pf-item`) and the design part under the pointer (`part`, a PICK_PARTS key); a right-click
 * also asks for the menu at `menu` (pointer position in the preview). `control`: the click was on a control of the page
 * (a button that opens a picture, plays a game), which keeps the focus.
 */
export type FromPreview =
  | { type: 'ready' }
  | { type: 'select'; id: string; item?: number; part?: string; menu?: { x: number; y: number }; control?: boolean }
  /** A press on a link of the page's language switch: show that language (`tag`, the main one included). */
  | { type: 'language'; tag: string };
