import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { GAME_IDS } from '@portfolioforge/schema';
import { GAMES } from '../../packages/sections/src/hero/games/registry';
import { noSavedSite, open, preview, showPane } from './helpers';

// The still preview of each hero game before Play, in Classic and in the game's own theme, against stored pictures.
// Playwright names a picture per platform (-win32, -linux): a platform with no stored picture skips the test.
test.skip(({ isMobile }) => isMobile, 'The pictures are of the desktop preview');
test.beforeEach(({ page }) => noSavedSite(page));

const THEME_NAMES: Record<string, string> = {
  classic: 'Classic',
  terminal: 'Terminal',
  forge: 'Midnight',
  paper: 'Paper',
  studio: 'Studio'
};

for (const id of GAME_IDS) {
  for (const theme of new Set(['classic', GAMES[id].theme])) {
    test(`game preview ${id} in ${theme}`, async ({ page, isMobile }, testInfo) => {
      const file = `${id}-${theme}.png`;
      test.skip(
        !existsSync(testInfo.snapshotPath(file)) && testInfo.config.updateSnapshots !== 'all',
        `No stored picture ${file} for this platform; run with --update-snapshots here to make one`
      );
      test.slow();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page);
      if (theme !== 'classic') {
        await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
        await page
          .getByRole('radiogroup', { name: 'Theme' })
          .getByRole('radio', { name: THEME_NAMES[theme], exact: true })
          .click();
        await expect(preview(page).locator('html')).toHaveAttribute('data-theme', theme);
      }
      await preview(page).locator('section[data-kind="hero"]').click();
      await page.getByLabel('Game').selectOption(id);
      await showPane(page, isMobile, 'Preview');
      const field = preview(page).locator('section[data-kind="hero"] .pf-game-field');
      await expect(field).toBeVisible();
      await expect(field).toHaveScreenshot(file, { maxDiffPixelRatio: 0.01 });
    });
  }
}
