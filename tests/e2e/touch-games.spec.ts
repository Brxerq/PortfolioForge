import { expect, test, type Locator, type Page } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

// Football, volleyball and cricket on a phone (the builder-phone project: Pixel 7, touch, a coarse pointer):
// played with the round touch buttons only, popped out over the page and back with the focus kept, and the match settings.

test.beforeEach(({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'builder-phone', 'touch screens only');
  return noSavedSite(page);
});

/** Presses a touch button with a real finger (Chrome touch input): down on its middle, up `hold` ms later. */
async function tap(page: Page, button: Locator, hold = 120) {
  const box = (await button.boundingBox())!;
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await page.waitForTimeout(hold);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

const GAMES = [
  { id: 'football', label: 'Pixel football', left: ['Run left', 'Run right'], right: ['Chip', 'Jump', 'Kick'] },
  {
    id: 'volleyball',
    label: 'Beach volleyball',
    left: ['Run left', 'Run right'],
    right: ['Set, or dive while running', 'Jump', 'Hit']
  },
  { id: 'cricket', label: 'Pixel cricket', left: ['Aim left', 'Aim right'], right: ['Loft', 'Swing'] }
] as const;

async function pick(page: Page, id: string, label: string) {
  await preview(page).locator('section[data-kind="hero"]').click();
  await page.getByLabel('Game').selectOption(id);
  await showPane(page, true, 'Preview');
  return preview(page).getByRole('group', { name: label, exact: true });
}

for (const g of GAMES) {
  test(`${g.id} plays with the touch buttons only, goes full screen and back, keeps focus`, async ({
    page
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    const game = await pick(page, g.id, g.label);
    await game.getByRole('button', { name: 'Play' }).tap();

    // Every touch button is a real, named button, 44px or more, the main action the biggest.
    const sizes: number[] = [];
    for (const name of [...g.left, ...g.right]) {
      const b = game.getByRole('button', { name, exact: true });
      await expect(b).toBeVisible();
      const width = await b.evaluate((el: HTMLElement) => el.offsetWidth);
      expect(width, name).toBeGreaterThanOrEqual(44);
      sizes.push(width);
    }
    expect(sizes[sizes.length - 1]).toBe(Math.max(...sizes));
    // The main action is the last in the bottom right corner: the others are left of it or above it.
    const at = (name: string) =>
      game.getByRole('button', { name, exact: true }).evaluate((el) => el.getBoundingClientRect().toJSON());
    const main = await at(g.right[g.right.length - 1]!);
    for (const name of g.right.slice(0, -1)) {
      const box = await at(name);
      expect(box.right <= main.left + 1 || box.bottom <= main.top + 1, name).toBe(true);
    }

    // Played by touch: each button pressed; a held button lights up until the finger lifts.
    for (const name of [...g.left, ...g.right]) await tap(page, game.getByRole('button', { name, exact: true }));
    const held = game.getByRole('button', { name: g.left[1], exact: true });
    const lift = tap(page, held, 800);
    await expect(held).toHaveAttribute('data-down', 'true');
    await lift;
    await expect(held).toHaveAttribute('data-down', 'false');
    // Still playing: Pause is there. A picture for a person to look at (not compared).
    await game.screenshot({ path: testInfo.outputPath(`${g.id}-pads.png`) });
    await expect(game.getByRole('button', { name: 'Pause' })).toBeVisible();

    // As in the app, Play popped the game out over the page. Tab stays inside; Close pauses, puts the game back in
    // the page and gives the focus to Resume.
    await expect(game).toHaveAttribute('data-full', '');
    await page.screenshot({ path: testInfo.outputPath(`${g.id}-full.png`) });
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await game.evaluate((el) => el.contains(el.ownerDocument.activeElement))).toBe(true);
    }
    await game.getByRole('button', { name: 'Close', exact: true }).tap();
    await expect(game).not.toHaveAttribute('data-full');
    await expect(game.getByRole('button', { name: 'Resume' })).toBeFocused();
    expect(errors).toEqual([]);
  });

  test(`${g.id}: the match settings set the touch buttons, keep Tab inside, Esc gives the focus back`, async ({
    page
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    const game = await pick(page, g.id, g.label);
    const gear = game.getByRole('button', { name: /^Match settings: / });
    await gear.tap();
    const card = game.getByRole('dialog', { name: 'Match settings' });
    await expect(card.getByRole('button', { name: /Normal/ })).toBeFocused();
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      expect(await card.evaluate((el) => el.contains(el.ownerDocument.activeElement))).toBe(true);
    }
    // Buttons a finger can hit.
    for (const b of await card.getByRole('button').all())
      expect((await b.boundingBox())!.height, await b.innerText()).toBeGreaterThanOrEqual(44);
    await card.getByLabel('Button size').focus();
    await page.keyboard.press('End');
    await expect(card.getByText('150%')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`${g.id}-settings.png`) });
    await page.keyboard.press('Escape');
    await expect(card).toHaveCount(0);
    await expect(gear).toBeFocused();
    expect(await game.evaluate((el) => el.style.getPropertyValue('--pf-pad-scale'))).toBe('1.5');
    expect(errors).toEqual([]);
  });
}

test('football sideways: the popped-out bar stays on the screen and clear of the touch buttons', async ({
  page
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  const game = await pick(page, 'football', 'Pixel football');
  // Sideways, as on a phone: the preview frame is made to fill the whole screen, so the game's screen is 780x360.
  await page.setViewportSize({ width: 780, height: 360 });
  await page
    .locator('iframe.pf-frame')
    .evaluate((el: HTMLElement) =>
      el.setAttribute(
        'style',
        'position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;z-index:2147483647;border:0'
      )
    );
  await expect
    .poll(() =>
      game.evaluate((el) => [el.ownerDocument.defaultView!.innerWidth, el.ownerDocument.defaultView!.innerHeight])
    )
    .toEqual([780, 360]);
  await game.getByRole('button', { name: 'Play' }).tap();
  await expect(game).toHaveAttribute('data-full', '');
  // The bar's buttons are all on the screen and never under a touch button; Kick is in the bottom right corner.
  const layout = await game.evaluate((el) => {
    const box = (b: Element) => b.getBoundingClientRect();
    const bar = [...el.querySelectorAll('.pf-game-bar button')].filter((b) => box(b).width > 0).map(box);
    const discs = [...el.querySelectorAll('.pf-game-disc')].map(box);
    const meet = (a: DOMRect, b: DOMRect) =>
      a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const kick = discs.reduce((a, b) => (b.width > a.width ? b : a));
    return {
      offScreen: bar.filter((r) => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).length,
      overlaps: bar.filter((r) => discs.some((d) => meet(r, d))).length,
      kick: [Math.round(innerWidth - kick.right), Math.round(innerHeight - kick.bottom)]
    };
  });
  expect(layout.offScreen).toBe(0);
  expect(layout.overlaps).toBe(0);
  expect(layout.kick[0]).toBeLessThan(40);
  expect(layout.kick[1]).toBeLessThan(40);
  await game.screenshot({ path: testInfo.outputPath('football-sideways.png') });
  await page.keyboard.press('Escape');
  await expect(game).not.toHaveAttribute('data-full');
});
