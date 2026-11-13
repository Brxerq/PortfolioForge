import type { StylePart } from '@portfolioforge/schema';

/**
 * The page parts each look.style part changes, as a selector in the preview. `null`: it changes the whole page
 * (or something behind it), so nothing is outlined. A new part needs an entry here: `typecheck` fails without one.
 */
export const PART_TARGETS: Record<StylePart, string | null> = {
  avatar: '.pf-avatar, .avatar-ring',
  avatarRing: '.pf-avatar, .avatar-ring',
  button: '.pf-btn',
  buttonHover: '.pf-btn',
  iconHover: '[data-classic] :is(a, button) > svg',
  card: "[data-slot='panel']",
  tag: "[data-slot='tag']",
  title: "[data-slot='panel-title']",
  entrance: null,
  nodes: '.rail-nodes, .stripe-divider',
  background: null,
  canvas: null
};

/** The other Design controls, by their exact change key. A key that is not here outlines nothing. */
const LOOK_TARGETS: Record<string, string> = {
  'look:radius': ".pf-btn, [data-slot='panel'], [data-slot='tag']",
  'look:density': '.pf-section',
  'look:width': '#main',
  'look:fonts': "h1, [data-slot='panel-title']",
  'chrome:separator': '.pf-sep, .stripe-divider',
  'chrome:footer': 'footer',
  'colors:avatarRing': PART_TARGETS.avatarRing!,
  'colors:button': PART_TARGETS.button!,
  'colors:tag': PART_TARGETS.tag!,
  'colors:title': PART_TARGETS.title!
};

/** The selector for the parts a change (its store key) touches, or null for none. */
export function targetsFor(key: string): string | null {
  if (key.startsWith('style:')) return PART_TARGETS[key.slice('style:'.length) as StylePart] ?? null;
  return LOOK_TARGETS[key] ?? null;
}
