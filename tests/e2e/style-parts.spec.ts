import { readFileSync } from 'node:fs';
import { expect, test, type Frame, type Page } from '@playwright/test';
import { STYLE_OPTIONS, STYLE_PARTS, type StylePart } from '@portfolioforge/schema';
import { PART_TARGETS } from '../../apps/builder/lib/highlight';
import { noSavedSite, open } from './helpers';

// Every look.style option must visibly change something in every theme, not only have a CSS rule (style-parts.test.ts
// checks that): a theme rule with more weight, a clip or a reset can still undo it. For each built theme, the demo
// page loads once in the builder preview; each option is then set straight on <html> (the data-* attributes the
// engine writes, as the preview does) and the part's elements are compared with the part's default option.
//
// How each part is compared:
// - Most parts: the computed STYLE_PROPS of PART_TARGETS[part] (and MORE_TARGETS), and of their ::before and ::after.
// - background (no PART_TARGETS entry): the same props on the page behind the content, see OWN_TARGETS.
// - entrance (none): the same props, animation-name among them, on the elements that played in ([data-seen]).
// - canvas (none): the moving layer's <canvas> (shown or hidden) and the column over it (.site-frame).
// - buttonHover, iconHover: the same props while the pointer is on the first button or icon link (hover()).
// - modeSwitch: presses the page's light and dark switch and records the effect (data-lens and the names of the
//   view-transition animations); a switch that runs no effect records nothing.
// Animations and transitions are settled before each read (finite ones finished, endless ones held at their start),
// so a spinning ring or a colour fade does not count as a change.

const THEMES = [
  ['classic', 'Classic'],
  ['terminal', 'Terminal'],
  ['forge', 'Midnight'],
  ['paper', 'Paper'],
  ['studio', 'Studio']
] as const;

const SIDES = ['top', 'right', 'bottom', 'left'];
const STYLE_PROPS = [
  ...SIDES.flatMap((s) => [`border-${s}-width`, `border-${s}-style`, `border-${s}-color`, `padding-${s}`]),
  ...['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((c) => `border-${c}-radius`),
  'box-shadow',
  'background-color',
  'background-image',
  'background-size',
  'background-position',
  'color',
  'outline-style',
  'outline-width',
  'outline-color',
  'text-decoration-line',
  'text-decoration-color',
  'transform',
  'filter',
  'backdrop-filter',
  'clip-path',
  'mask-image',
  'opacity',
  'font-weight',
  'animation-name',
  'content',
  'display'
];

/** Targets for the parts PART_TARGETS leaves at null (they change the whole page, so the builder outlines nothing). */
const OWN_TARGETS: Partial<Record<StylePart, string>> = {
  background: 'body, [data-classic], .site-frame',
  entrance: '[data-seen]',
  canvas: 'canvas, .site-frame'
};
/** More elements a part changes than the builder outlines: the title's number sits on its header; Studio's cards are its tiles. */
const MORE_TARGETS: Partial<Record<StylePart, string>> = {
  title: "[data-slot='panel-header']",
  card: '.st-tile'
};
const HOVER: Partial<Record<StylePart, string>> = {
  buttonHover: '#main .pf-btn',
  iconHover: '[data-classic] :is(a, button):has(> svg)'
};

/** The parts a theme lists (Theme.parts, all when left out). Read from its source: the theme package does not load in Node. */
function themeParts(id: string): readonly StylePart[] {
  const src = readFileSync(new URL(`../../packages/themes/src/${id}/theme.ts`, import.meta.url), 'utf8');
  if (!/\bparts\s*:/.test(src)) return STYLE_PARTS;
  const list = src.match(/\bparts\s*:\s*\[([^\]]*)\]/)?.[1];
  if (list === undefined) throw new Error(`${id}/theme.ts: parts is not a plain list; read it another way`);
  return [...list.matchAll(/'(\w+)'/g)].map((m) => m[1] as StylePart);
}

const attr = (part: string) => `data-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** Sets the option on <html>, settles animations, then reads the props of every match of `selector`. */
const read = (frame: Frame, name: string, value: string, selector: string) =>
  frame.evaluate(
    async ({ name, value, selector, props }) => {
      document.documentElement.setAttribute(name, value);
      const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await frames();
      for (const a of document.getAnimations()) {
        // Scroll-driven ones follow the scroll, which stays put.
        if (a.timeline !== document.timeline) continue;
        if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish();
        else {
          a.pause();
          a.currentTime = 0;
        }
      }
      const els = [...document.querySelectorAll(selector)].slice(0, 40);
      const lines = els.flatMap((el) =>
        [null, '::before', '::after'].map((pseudo) => {
          const cs = getComputedStyle(el, pseudo);
          // A pseudo-element without content is not drawn, whatever else it has.
          if (pseudo && ['none', 'normal'].includes(cs.content)) return '-';
          return props.map((p) => cs.getPropertyValue(p)).join('|');
        })
      );
      return { count: els.length, sig: lines.join('\n') };
    },
    { name, value, selector, props: STYLE_PROPS }
  );

/** Presses the light and dark switch with this effect and records what it drew. */
async function switchEffect(page: Page, frame: Frame, value: string) {
  await frame.evaluate((value) => {
    const html = document.documentElement;
    html.setAttribute('data-mode-switch', value);
    const seen = new Set<string>();
    (window as unknown as { pfSeen: Set<string> }).pfSeen = seen;
    new MutationObserver(() => seen.add(`lens:${html.getAttribute('data-lens')}`)).observe(html, {
      attributes: true,
      attributeFilter: ['data-lens']
    });
    // Until the effect is over (data-lens set, then gone), or 4 s for a switch that runs none. Only CSS animations
    // count: the script's own ones start at times that vary under load.
    const end = performance.now() + 4000;
    const w = window as unknown as { pfDone: boolean };
    w.pfDone = false;
    const poll = () => {
      for (const a of document.getAnimations())
        if (
          a instanceof CSSAnimation &&
          (a.effect as KeyframeEffect | null)?.pseudoElement?.includes('view-transition')
        )
          seen.add(`${(a.effect as KeyframeEffect).pseudoElement}:${a.animationName}`);
      const over = [...seen].some((s) => s.startsWith('lens:')) && !html.hasAttribute('data-lens');
      if (over || performance.now() > end) w.pfDone = true;
      else requestAnimationFrame(poll);
    };
    poll();
  }, value);
  await frame.locator('[data-mode-toggle]').filter({ visible: true }).first().click();
  await frame.waitForFunction(() => (window as unknown as { pfDone: boolean }).pfDone, undefined, { timeout: 10_000 });
  return frame.evaluate(() => [...(window as unknown as { pfSeen: Set<string> }).pfSeen].sort().join(' '));
}

test.beforeEach(({ page }) => noSavedSite(page));

for (const [id, label] of THEMES) {
  test(`theme ${label}: every look.style option changes the page`, async ({ page, isMobile }) => {
    test.skip(
      isMobile,
      'One width is enough: the rules are the same, and on a phone the Edit pane covers the preview.'
    );
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' });
    await open(page);
    await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
    await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: label, exact: true }).click();
    const frame = await (await page.locator('iframe.pf-frame').elementHandle())!.contentFrame();
    await frame!.waitForFunction((id) => document.documentElement.dataset.theme === id, id);
    // Scroll through the page so every revealed element has played in, then back to the top.
    for (let y = 0; y < 30; y++) {
      const more = await frame!.evaluate(() => {
        scrollBy(0, innerHeight * 0.8);
        return innerHeight + scrollY < document.documentElement.scrollHeight - 1;
      });
      await page.waitForTimeout(80);
      if (!more) break;
    }
    await frame!.evaluate(() => scrollTo(0, 0));

    const problems: string[] = [];
    for (const part of themeParts(id)) {
      const [first, ...others] = STYLE_OPTIONS[part];
      const name = attr(part);
      if (part === 'modeSwitch') {
        const base = await switchEffect(page, frame!, first);
        // Control: the default again (the other way, dark to light) must record the same, or a pass means nothing.
        if ((await switchEffect(page, frame!, first)) !== base) problems.push(`${id}/${part}: default not stable`);
        for (const option of others)
          if ((await switchEffect(page, frame!, option)) === base)
            problems.push(`${id}/${part}/${option} changes nothing`);
        continue;
      }
      const selector = [PART_TARGETS[part] ?? OWN_TARGETS[part]!, MORE_TARGETS[part]].filter(Boolean).join(', ');
      const hover = HOVER[part];
      if (hover) await frame!.locator(hover).filter({ visible: true }).first().hover();
      const base = await read(frame!, name, first, selector);
      if (base.count === 0) {
        problems.push(`${id}/${part}: nothing on the page matches ${selector}`);
        continue;
      }
      for (const option of others)
        if ((await read(frame!, name, option, selector)).sig === base.sig)
          problems.push(`${id}/${part}/${option} changes nothing`);
      // Control: the default read again must match, or a pass means nothing.
      if ((await read(frame!, name, first, selector)).sig !== base.sig)
        problems.push(`${id}/${part}: default not stable`);
      if (hover) await page.mouse.move(0, 0);
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });
}
