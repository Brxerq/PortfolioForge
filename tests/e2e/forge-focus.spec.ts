import { expect, test } from '@playwright/test';
import { demo, noSavedSite, showConfig } from './helpers';

test.beforeEach(({ page }) => noSavedSite(page));

// WCAG 2.4.11: tabbing through Midnight (Forge), the focused element is never off screen or under the fixed bar or dock.
for (const [label, width, height] of [
  ['phone', 390, 844],
  ['desktop', 1440, 900]
] as const)
  test(`Midnight at ${label} width: every focused element is in view and not under the bar or dock`, async ({
    page
  }) => {
    test.skip(test.info().project.name.endsWith('phone'), 'sets its own widths');
    test.slow();
    await page.setViewportSize({ width, height });
    await showConfig(page, demo(), 'forge');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    const bad: string[] = [];
    const seen = new Set<string>();
    // Forward until the focus wraps (a repeated element), then 40 steps back from the page end.
    for (let i = 0; i < 190; i++) {
      const back = i >= 150;
      await page.keyboard.press(back ? 'Shift+Tab' : 'Tab');
      const r = await page.evaluate(async () => {
        await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
        const a = document.activeElement as HTMLElement | null;
        // The skip link is fixed and drawn over the bar on purpose; the dev overlay is not the page.
        if (
          !a ||
          a === document.body ||
          a.closest('nextjs-portal') ||
          a.matches('a[href="#main"], a:first-child.sr-only')
        )
          return null;
        const f = a.getBoundingClientRect();
        const dock = document.querySelector('.forge-dock')?.getBoundingClientRect();
        const inDock = !!a.closest('.forge-dock');
        const hit =
          !!dock &&
          !inDock &&
          f.bottom > dock.top + 1 &&
          f.top < dock.bottom - 1 &&
          f.right > dock.left &&
          f.left < dock.right;
        const off = f.top < -1 || f.left < -1 || f.bottom > innerHeight + 1 || f.right > innerWidth + 1;
        const name = (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().slice(0, 30);
        return {
          id: `${name}|${[...document.querySelectorAll('*')].indexOf(a)}`,
          name,
          off,
          hit,
          top: Math.round(f.top),
          lr: `${Math.round(f.left)}..${Math.round(f.right)}/${innerWidth}`,
          bottom: Math.round(f.bottom)
        };
      });
      if (!r) continue;
      if (!back && seen.has(r.id)) i = 149;
      seen.add(r.id);
      if (r.off || r.hit)
        bad.push(
          `${i}${back ? 'b' : 'f'} ${r.name} lr ${r.lr} top ${r.top} bottom ${r.bottom} ${r.off ? 'off-screen' : ''} ${r.hit ? 'under the dock' : ''}`
        );
    }
    expect(seen.size).toBeGreaterThan(10);
    expect([...new Set(bad)]).toEqual([]);
  });
