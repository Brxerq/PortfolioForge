import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

// Hero games as tabs: the visitor switches games live. A mouse gets key caps in the bar and no touch buttons;
// a touch screen (the phone project: Pixel 7, a coarse pointer) gets the touch buttons and a touch hint.
// Sizes are read inside the preview frame (CSS pixels): the builder scales the desktop preview down.

// Every spec shares one scratch site folder: start from the demo, as if nothing was saved.
test.beforeEach(({ page }) => noSavedSite(page));

/** Picks `game` in "Game" and ticks `tabs` under "Games as tabs", then shows the preview. */
async function pick(page: Page, isMobile: boolean, game: string, tabs: string[]) {
  await preview(page).locator('section[data-kind="hero"]').click();
  await page.getByLabel('Game').selectOption(game);
  const field = page.getByRole('group', { name: 'Games as tabs' });
  for (const name of tabs) await field.getByLabel(name).check();
  await showPane(page, isMobile, 'Preview');
  return preview(page).locator('section[data-kind="hero"]');
}

const size = (l: Locator) =>
  l.evaluate((el: HTMLElement) => ({ width: el.offsetWidth, height: el.offsetHeight, top: el.offsetTop }));

test('hero scenes replace games, fill the banner and restore the saved game', async ({ page, isMobile }) => {
  test.slow(); // The full panorama library, motion checks and axe in one real editing flow.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  const hero = await pick(page, isMobile, 'pairs', []);
  const scenes = [
    'pixel-scene-alpine-lake',
    'pixel-scene-forest-waterfall',
    'pixel-scene-desert-sunset',
    'pixel-scene-rainy-city',
    'scene-autumn-garden',
    'scene-winter-cabin',
    'scene-coastal-lighthouse',
    'scene-sakura-stream',
    'scene-crimson-spartan',
    'scene-crimson-rooftops',
    'scene-ink-ronin',
    'scene-ink-dragon',
    'scene-storm-dragon',
    'scene-moonlit-samurai',
    'scene-spartan-coast',
    'scene-dragon-sanctuary',
    'scene-aurora-lake',
    'scene-autumn-shrine',
    'scene-spring-meadow',
    'scene-summer-islands'
  ];
  for (const id of scenes) {
    await hero.click();
    const picker = page.getByRole('combobox', { name: 'Scene', exact: true });
    await expect(picker.getByRole('option', { name: 'Pixel dev', exact: true })).toHaveCount(0);
    await picker.selectOption(`builtin:${id}`);
    await showPane(page, isMobile, 'Preview');
    const banner = hero.locator('.pf-hero-scene');
    await expect(banner).toBeVisible();
    // The page links the scene's file instead of holding a copy of the picture.
    await expect(banner.locator('image')).toHaveAttribute('href', `/scenes/${id}.webp`);
    const file = await page.request.get(new URL(`/scenes/${id}.webp`, page.url()).href);
    expect(file.status()).toBe(200);
    expect(file.headers()['content-type']).toBe('image/webp');
    await expect(hero.locator('.pf-game-wrap')).toHaveCount(0);
    const box = await size(banner);
    expect(Math.abs(box.width / box.height - 3)).toBeLessThan(0.05);
    await expect(banner.locator('.pf-scene-motion')).toHaveAttribute('data-active', 'true');
  }
  const motion = hero.locator('.pf-scene-motion');
  const particle = motion.locator('i').first();
  const start = await particle.evaluate((el) => Number(el.getAnimations()[0]?.currentTime ?? 0));
  await expect
    .poll(() => particle.evaluate((el) => Number(el.getAnimations()[0]?.currentTime ?? 0)))
    .toBeGreaterThan(start + 50);
  await motion.getByRole('button', { name: 'Pause', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(motion).toHaveAttribute('data-paused', 'true');
  await expect(particle).toHaveCSS('animation-play-state', 'paused');
  await motion.getByRole('button', { name: 'Resume', exact: true }).click();
  await expect(motion).toHaveAttribute('data-paused', 'false');
  await expect(particle).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(motion).toBeHidden();
  await expect(hero.locator('.pf-hero-scene > svg')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await preview(page)
    .locator('html')
    .evaluate((el) => el.setAttribute('data-motion', 'none'));
  await expect(motion).toBeHidden();
  await preview(page)
    .locator('html')
    .evaluate((el) => el.setAttribute('data-motion', 'subtle'));
  await expect(motion).toBeVisible();
  await preview(page).locator('section[data-kind="contact"]').scrollIntoViewIfNeeded();
  await expect(motion).toHaveAttribute('data-active', 'false');
  await hero.locator('.pf-hero-scene').scrollIntoViewIfNeeded();
  await expect(motion).toHaveAttribute('data-active', 'true');
  await expect(preview(page).locator('.pf-scene-motion')).toHaveCount(1);
  await page.screenshot({ path: `test-results/pixel-scene-${isMobile ? 'phone' : 'desktop'}.png` });
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations).toEqual([]);
  await hero.click();
  await page.getByRole('combobox', { name: 'Scene', exact: true }).selectOption('');
  await showPane(page, isMobile, 'Preview');
  await expect(hero.locator('.pf-hero-scene')).toHaveCount(0);
  await expect(hero.getByRole('group', { name: 'Pixel pairs', exact: true })).toBeVisible();
});

test('a scene thumbnail at the top of the hero form draws the scene, with no game, in Midnight', async ({
  page,
  isMobile
}) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Midnight', exact: true }).check();
  await showPane(page, isMobile, 'Preview');
  const hero = preview(page).locator('section[data-kind="hero"]');
  await hero.click();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByLabel('Game')).toHaveValue('');
  await expect(page.getByRole('group', { name: 'Scenic landscapes' }).getByRole('button')).toHaveCount(12);
  await expect(page.getByRole('group', { name: 'Anime · Black & red' }).getByRole('button')).toHaveCount(4);
  await expect(page.getByRole('group', { name: 'Anime · Black & white' }).getByRole('button')).toHaveCount(4);
  const rainy = page.getByRole('button', { name: 'Rainy city', exact: true });
  await rainy.click();
  await expect(rainy).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('combobox', { name: 'Scene', exact: true })).toHaveValue(
    'builtin:pixel-scene-rainy-city'
  );
  await showPane(page, isMobile, 'Preview');
  await expect(hero.locator('.pf-hero-scene image')).toHaveAttribute('href', '/scenes/pixel-scene-rainy-city.webp');
  await expect(hero.locator('.pf-hero-scene')).toBeVisible();
  expect((await size(hero.locator('.pf-hero-scene'))).height).toBeGreaterThan(50);
});

test('hero game tabs switch games; key caps on a mouse, touch buttons on a touch screen', async ({
  page,
  isMobile
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  const hero = await pick(page, isMobile, 'football', ['Pixel football', 'Beach volleyball', 'Pixel cricket']);

  const tabs = hero.getByRole('group', { name: 'Pick a game' });
  await expect(tabs.getByRole('button')).toHaveText(['Football', 'Volleyball', 'Cricket']);
  // The game in "Game" opens first.
  const football = tabs.getByRole('button', { name: 'Football' });
  await expect(football).toHaveAttribute('aria-pressed', 'true');
  await expect(hero.getByRole('group', { name: 'Pixel football', exact: true })).toBeVisible();
  expect((await size(football)).height).toBeGreaterThanOrEqual(44);

  // The game box fills the width of its column, and sits above the name.
  const box = hero.locator('.pf-game');
  await expect(box).toBeVisible();
  const fill = await hero.locator('.pf-game-wrap').evaluate((el: HTMLElement) => {
    const p = el.parentElement!;
    const s = getComputedStyle(p);
    return { game: el.offsetWidth, column: p.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) };
  });
  expect(Math.abs(fill.game - fill.column)).toBeLessThanOrEqual(1);
  const name = hero.getByRole('heading', { level: 1 });
  await expect(name).toBeVisible();
  expect((await box.boundingBox())!.y + (await box.boundingBox())!.height).toBeLessThanOrEqual(
    (await name.boundingBox())!.y
  );

  // Keyboard: the focus stays on the tab after a switch.
  const volleyballTab = tabs.getByRole('button', { name: 'Volleyball' });
  await volleyballTab.focus();
  await page.keyboard.press('Enter');
  await expect(volleyballTab).toHaveAttribute('aria-pressed', 'true');
  await expect(football).toHaveAttribute('aria-pressed', 'false');
  await expect(volleyballTab).toBeFocused();

  const game = hero.getByRole('group', { name: 'Beach volleyball', exact: true });
  await expect(game).toBeVisible();
  // The scoreboard shows before Play: the name, the round and the other side.
  await expect(game.locator('.pf-game-board')).toContainText('Hassaan');
  await expect(game.locator('.pf-game-board')).toContainText('First to 7');
  await expect(game.locator('canvas')).toHaveCount(0);

  await game.getByRole('button', { name: 'Play' }).click();
  // The canvas takes keys: role application, so a screen reader passes them, with how to play as its description.
  const area = game.getByRole('application', { name: 'Beach volleyball, play area' });
  await expect(area).toBeVisible();
  await expect(area).toHaveAccessibleDescription(/^Run with the arrow keys/);
  const bar = game.locator('.pf-game-bar');
  if (isMobile) {
    await expect(game.locator('.pf-game-pad')).toBeVisible();
    await expect(game.getByRole('button', { name: 'Run right' })).toBeVisible();
    await expect(bar.locator('.pf-game-keys')).toBeHidden();
    await expect(bar.getByText('Hold ◀ ▶ to run, tap Jump, Dive, Set or Hit')).toBeVisible();
  } else {
    await expect(game.locator('.pf-game-pad')).toBeHidden();
    await expect(bar.locator('kbd', { hasText: 'Space' })).toBeVisible();
    // One row: how to play and the buttons share a top line.
    const how = await size(bar.locator('.pf-game-how'));
    const side = await size(bar.locator('.pf-game-side'));
    expect(Math.abs(how.top + how.height / 2 - (side.top + side.height / 2))).toBeLessThanOrEqual(2);
  }
  // The place and mode show only on a game wider than 33em.
  const wide = await box.evaluate((el: HTMLElement) => el.offsetWidth > 33 * parseFloat(getComputedStyle(el).fontSize));
  if (wide) await expect(bar.getByText('Pixel Beach / 1v1')).toBeVisible();
  else await expect(bar.locator('.pf-game-venue')).toBeHidden();

  // Space on a focused Pause presses Pause and does not scroll the page; Play takes the focus.
  const pause = game.getByRole('button', { name: 'Pause' });
  await pause.focus();
  const frame = page.frame({ url: /\/preview/ })!;
  const before = await frame.evaluate(() => scrollY);
  await page.keyboard.press('Space');
  const resume = game.getByRole('button', { name: 'Resume' });
  await expect(resume).toBeVisible();
  await expect(resume).toBeFocused();
  expect(await frame.evaluate(() => scrollY)).toBe(before);
  // A game key while paused does not scroll the page either.
  await area.focus();
  await page.keyboard.press('ArrowDown');
  expect(await frame.evaluate(() => scrollY)).toBe(before);

  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations).toEqual([]);

  // Switching goes back to a fresh game: nothing loaded until Play.
  await tabs.getByRole('button', { name: 'Cricket' }).click();
  const cricket = hero.getByRole('group', { name: 'Pixel cricket', exact: true });
  await expect(cricket.getByRole('button', { name: 'Play' })).toBeVisible();
  await expect(cricket.locator('canvas')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('one ticked game shows that game, with no tabs', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  const hero = await pick(page, isMobile, 'pairs', ['Pixel cricket']);
  await expect(hero.getByRole('group', { name: 'Pixel cricket', exact: true })).toBeVisible();
  await expect(hero.getByRole('group', { name: 'Pixel pairs', exact: true })).toHaveCount(0);
  await expect(hero.getByRole('group', { name: 'Pick a game' })).toHaveCount(0);
});

test('a moving game picked by tab stays still with reduced motion', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  const hero = await pick(page, isMobile, 'pairs', ['Pixel pairs', 'Pixel football']);
  const tabs = hero.getByRole('group', { name: 'Pick a game' });
  await expect(
    hero.getByRole('group', { name: 'Pixel pairs', exact: true }).getByRole('button', { name: 'Play' })
  ).toBeVisible();
  await tabs.getByRole('button', { name: 'Football' }).click();
  const football = hero.getByRole('group', { name: 'Pixel football', exact: true });
  await expect(football.getByText('Motion is off, so this game does not run.')).toBeVisible();
  await expect(football.getByRole('button', { name: 'Play' })).toHaveCount(0);
});

test('poster puzzle is untimed, works with reduced motion, pauses and can be solved by keyboard', async ({
  page,
  isMobile
}) => {
  // Bests of older puzzles, kept under their own keys, are not this puzzle's best.
  await page.addInitScript(() => {
    localStorage.setItem('pf-game-best-blocks', '1');
    localStorage.setItem('pf-game-best-blocks-puzzle', '3');
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await preview(page).locator('section[data-kind="hero"]').click();
  await page.getByLabel('Game').selectOption('blocks');
  await showPane(page, isMobile, 'Preview');
  const game = preview(page).getByRole('group', { name: 'Poster puzzle', exact: true });
  await game.getByRole('button', { name: 'Play', exact: true }).click();
  const tiles = game.locator('.pf-game-tile');
  await expect(tiles).toHaveCount(9);
  await expect(game.locator('.pf-game-rules')).not.toContainText('Best');
  if (isMobile) {
    const box = (await tiles.first().boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  expect(
    (
      await new AxeBuilder({ page })
        .include(['iframe.pf-frame', '.pf-game'])
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations
  ).toEqual([]);
  await game.getByRole('button', { name: 'Pause', exact: true }).click();
  for (const tile of await tiles.all()) await expect(tile).toBeDisabled();
  await game.getByRole('button', { name: 'Resume', exact: true }).click();
  // The puzzle takes 5 to 7 swaps: one each, putting tile 1, then 2 and so on in place.
  let swaps = 0;
  for (let i = 0; i < 9; i++) {
    const labels = await tiles.evaluateAll((buttons) => buttons.map((b) => b.getAttribute('aria-label')!));
    const values = labels.map((label) => Number(label.match(/ (\d+)$/)![1]));
    if (values[i] === i + 1) continue;
    await tiles.nth(i).focus();
    await page.keyboard.press('Enter');
    await expect(tiles.nth(i)).toHaveAttribute('aria-pressed', 'true');
    await tiles.nth(values.indexOf(i + 1)).focus();
    await page.keyboard.press('Space');
    swaps++;
  }
  expect(swaps).toBeGreaterThanOrEqual(5);
  await expect(game.getByText(`Hassaan rebuilt the poster in ${swaps} swaps`)).toBeVisible();
  await expect(game.getByRole('button', { name: 'Play again' })).toBeFocused();
  await expect(game.getByText(`Moves ${swaps}`, { exact: true })).toBeVisible();
  await expect(game.locator('.pf-game-rules')).toContainText(`Best ${swaps}`);
});
