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
  canvas: null,
  modeSwitch: '[data-mode-toggle]'
};

/** The parts a click in the preview can pick, to jump to their Design options. */
export const PICK_PARTS = ['button', 'tag', 'title', 'card', 'avatar'] as const satisfies readonly StylePart[];
export type PickPart = (typeof PICK_PARTS)[number];
export const isPickPart = (p: unknown): p is PickPart => PICK_PARTS.includes(p as PickPart);

/**
 * The innermost pickable part at `el` (a button inside a card is the button), or undefined. Only parts the
 * theme draws (`Theme.parts`, all when left out) count.
 */
export function partAt(el: Element, parts?: readonly StylePart[]): PickPart | undefined {
  let best: { part: PickPart; el: Element } | undefined;
  for (const part of PICK_PARTS.filter((p) => !parts || parts.includes(p))) {
    const hit = el.closest(PART_TARGETS[part]!);
    if (hit && (!best || best.el.contains(hit))) best = { part, el: hit };
  }
  return best?.part;
}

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
