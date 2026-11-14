import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { open, preview, showPane } from './helpers';

// Hero games as tabs: the visitor switches games live. A mouse gets key caps in the bar and no touch buttons;
// a touch screen (the phone project: Pixel 7, a coarse pointer) gets the touch buttons and a touch hint.
test('hero game tabs switch games; key caps on a mouse, touch buttons on a touch screen', async ({
  page,
  isMobile
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  await preview(page).locator('section[data-kind="hero"]').click();
  await page.getByLabel('Game').selectOption('football');
  const tabsField = page.getByRole('group', { name: 'Tabs' });
  for (const name of ['Pixel football', 'Beach volleyball', 'Pixel cricket']) await tabsField.getByLabel(name).check();
  await showPane(page, isMobile, 'Preview');

  const hero = preview(page).locator('section[data-kind="hero"]');
  const tabs = hero.getByRole('group', { name: 'Pick a game' });
  await expect(tabs.getByRole('button')).toHaveText(['Football', 'Volleyball', 'Cricket']);
  // The game in "Game" opens first.
  await expect(tabs.getByRole('button', { name: 'Football' })).toHaveAttribute('aria-pressed', 'true');
  await expect(hero.getByRole('group', { name: 'Pixel football', exact: true })).toBeVisible();
  // Sizes in CSS pixels inside the preview: the builder scales the desktop preview down.
  const height = (el: HTMLElement) => el.offsetHeight;
  expect(await tabs.getByRole('button', { name: 'Football' }).evaluate(height)).toBeGreaterThanOrEqual(44);

  await tabs.getByRole('button', { name: 'Volleyball' }).click();
  await expect(tabs.getByRole('button', { name: 'Volleyball' })).toHaveAttribute('aria-pressed', 'true');
  await expect(tabs.getByRole('button', { name: 'Football' })).toHaveAttribute('aria-pressed', 'false');
  const game = hero.getByRole('group', { name: 'Beach volleyball', exact: true });
  await expect(game).toBeVisible();
  // The scoreboard shows before Play: the name, the round and the other side.
  await expect(game.locator('.pf-game-board')).toContainText('Hassaan');
  await expect(game.locator('.pf-game-board')).toContainText('First to 7');
  await expect(game.locator('canvas')).toHaveCount(0);

  await game.getByRole('button', { name: 'Play' }).click();
  await expect(game.getByRole('img', { name: 'Beach volleyball, play area' })).toBeVisible();
  const bar = game.locator('.pf-game-bar');
  if (isMobile) {
    await expect(game.locator('.pf-game-pad')).toBeVisible();
    await expect(game.getByRole('button', { name: 'Run right' })).toBeVisible();
    await expect(bar.locator('.pf-game-keys')).toBeHidden();
    await expect(bar.getByText('Hold ◀ ▶ to run, tap Jump, Dive, Set or Hit')).toBeVisible();
    // No room for the place and mode on a phone.
    await expect(bar.locator('.pf-game-venue')).toBeHidden();
  } else {
    await expect(game.locator('.pf-game-pad')).toBeHidden();
    await expect(bar.locator('kbd', { hasText: 'Space' })).toBeVisible();
    await expect(bar.getByText('Pixel Beach / 1v1')).toBeVisible();
    // One row: the bar is no taller than its buttons and a little padding.
    expect(await bar.evaluate(height)).toBeLessThan(64);
  }
  await game.getByRole('button', { name: 'Pause' }).click();
  await expect(game.getByRole('button', { name: 'Resume' })).toBeVisible();

  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations).toEqual([]);

  // Switching goes back to a fresh game: nothing loaded until Play.
  await tabs.getByRole('button', { name: 'Cricket' }).click();
  const cricket = hero.getByRole('group', { name: 'Pixel cricket', exact: true });
  await expect(cricket.getByRole('button', { name: 'Play' })).toBeVisible();
  await expect(cricket.locator('canvas')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the hero game is first in the hero, over its full width', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  await preview(page).locator('section[data-kind="hero"]').click();
  await page.getByLabel('Game').selectOption('pairs');
  await showPane(page, isMobile, 'Preview');
  const hero = preview(page).locator('section[data-kind="hero"]');
  const game = (await hero.locator('.pf-game').boundingBox())!;
  const name = (await hero.getByRole('heading', { level: 1 }).boundingBox())!;
  expect(game.y + game.height).toBeLessThanOrEqual(name.y);
  // No tabs for one game.
  await expect(hero.getByRole('group', { name: 'Pick a game' })).toHaveCount(0);
});
