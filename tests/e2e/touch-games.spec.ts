import { expect, test, type Locator, type Page } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

// Football, volleyball and cricket on a phone (the builder-phone project: Pixel 7, touch, a coarse pointer):
// played with the round touch buttons only, Full screen in and out with the focus kept, and the Buttons settings.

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

    // Full screen: the game fills the screen, Tab stays inside, Esc leaves and the focus is back on the button.
    await game.getByRole('button', { name: 'Full screen' }).tap();
    const leave = game.getByRole('button', { name: 'Leave full screen' });
    await expect(leave).toBeFocused();
    await page.screenshot({ path: testInfo.outputPath(`${g.id}-full.png`) });
    await expect(game).toHaveAttribute('data-full', '');
    const fills = await game.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.width >= innerWidth - 1 && r.height >= innerHeight - 1;
    });
    expect(fills).toBe(true);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await game.evaluate((el) => el.contains(el.ownerDocument.activeElement))).toBe(true);
    }
    await leave.focus();
    await page.keyboard.press('Enter');
    const full = game.getByRole('button', { name: 'Full screen' });
    await expect(full).toBeFocused();
    await expect(game).not.toHaveAttribute('data-full');

    // Buttons: the settings open over the game, keep Tab inside, change the size, Esc gives the focus back.
    const settings = game.getByRole('button', { name: 'Buttons', exact: true });
    await settings.tap();
    const sheet = game.getByRole('dialog', { name: 'Touch buttons' });
    await expect(sheet.getByLabel('Button size')).toBeFocused();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await sheet.evaluate((el) => el.contains(el.ownerDocument.activeElement))).toBe(true);
    }
    await sheet.getByLabel('Button size').focus();
    await page.keyboard.press('End');
    await expect(sheet.getByText('150%')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`${g.id}-settings.png`) });
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(settings).toBeFocused();
    expect(await game.evaluate((el) => el.style.getPropertyValue('--pf-pad-scale'))).toBe('1.5');
    expect(errors).toEqual([]);
  });
}

test('full screen without the Fullscreen API lays the game over the page; Esc leaves', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  const game = await pick(page, 'football', 'Pixel football');
  // As iPhone Safari: no element full screen.
  await game.evaluate((el) =>
    Object.defineProperty(el.ownerDocument, 'fullscreenEnabled', { configurable: true, get: () => false })
  );
  await game.getByRole('button', { name: 'Play' }).tap();
  await game.getByRole('button', { name: 'Full screen' }).tap();
  await expect(game).toHaveAttribute('data-full', '');
  await expect(game).toHaveCSS('position', 'fixed');
  const box = await game.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return [r.left, r.top, r.width - innerWidth, r.height - innerHeight].map(Math.round);
  });
  expect(box).toEqual([0, 0, 0, 0]);
  // The round still plays: the off-screen pause did not fire.
  await expect(game.getByRole('button', { name: 'Pause' })).toBeVisible();
  // Sideways, as on a phone: the preview frame is made to fill the whole screen, so the game's screen is 780x360.
  await page.setViewportSize({ width: 780, height: 360 });
  const frameStyle = await page.locator('iframe.pf-frame').evaluate((el: HTMLElement) => {
    const was = el.getAttribute('style') ?? '';
    el.setAttribute(
      'style',
      'position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;z-index:2147483647;border:0'
    );
    return was;
  });
  await expect
    .poll(() =>
      game.evaluate((el) => [el.ownerDocument.defaultView!.innerWidth, el.ownerDocument.defaultView!.innerHeight])
    )
    .toEqual([780, 360]);
  // The bar's buttons are all on the screen and never under a touch button; Kick is in the bottom right corner.
  const layout = () =>
    game.evaluate((el) => {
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
  let now = await layout();
  expect(now.offScreen).toBe(0);
  expect(now.overlaps).toBe(0);
  expect(now.kick[0]).toBeLessThan(40);
  expect(now.kick[1]).toBeLessThan(40);
  await expect(game.getByRole('button', { name: 'Leave full screen' })).toBeInViewport({ ratio: 1 });
  await game.screenshot({ path: testInfo.outputPath('football-sideways.png') });
  // The biggest and highest touch buttons still leave the bar free.
  await game.getByRole('button', { name: 'Buttons', exact: true }).tap();
  const sheet = game.getByRole('dialog', { name: 'Touch buttons' });
  await sheet.getByLabel('Button size').focus();
  await page.keyboard.press('End');
  await sheet.getByLabel('Raise buttons').focus();
  await page.keyboard.press('End');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  // The sheet paused the round: play on, so the touch buttons show again.
  await game.getByRole('button', { name: 'Resume' }).tap();
  await expect(game.getByRole('button', { name: 'Kick', exact: true })).toBeEnabled();
  await game.screenshot({ path: testInfo.outputPath('football-sideways-big.png') });
  now = await layout();
  expect(now.offScreen).toBe(0);
  expect(now.overlaps).toBe(0);
  await game.getByRole('button', { name: 'Leave full screen' }).focus();
  await page.keyboard.press('Enter');
  await expect(game).not.toHaveAttribute('data-full');
  await expect(game.getByRole('button', { name: 'Full screen' })).toBeFocused();
  await page.locator('iframe.pf-frame').evaluate((el: HTMLElement, was) => el.setAttribute('style', was), frameStyle);
  await page.setViewportSize({ width: 360, height: 780 });
  await game.getByRole('button', { name: 'Full screen' }).tap();
  await expect(game).toHaveAttribute('data-full', '');
  await page.keyboard.press('Escape');
  await expect(game).not.toHaveAttribute('data-full');
  await expect(game.getByRole('button', { name: 'Full screen' })).toBeFocused();
});
