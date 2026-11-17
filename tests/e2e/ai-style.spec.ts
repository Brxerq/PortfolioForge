import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { demoConfig } from '@portfolioforge/demo-data';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// Edit with AI like a chat: "make the hero red" colours that section only, "make 'fast' red" and "make 'Acme Labs'
// bold" style the words, and a wish that cannot be met comes back with what the AI offers instead. Every request
// goes to the fake provider (PF_AI_FAKE=1): no key, no network.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const RED = '#dc2626';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
  // The settings file is shared by every spec: this one only reads it.
  await page.route('**/api/settings', (route) =>
    route.request().method() === 'GET' ? route.continue() : route.fulfill({ status: 403, json: { error: 'read only' } })
  );
});

const rail = (page: Page) => page.getByRole('complementary', { name: 'Sections' });
const form = (page: Page) => page.getByRole('region', { name: 'Editor' }).getByRole('group', { name: 'Edit with AI' });
const axe = async (page: Page) => {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const result = await new AxeBuilder({ page }).withTags(TAGS).exclude('.pf-theme-thumb iframe').analyze();
  expect(result.violations).toEqual([]);
};
/** Opens Edit with AI on one section, from the rail. */
async function ask(page: Page, isMobile: boolean, section: string) {
  await showPane(page, isMobile, 'Sections');
  await rail(page).getByRole('button', { name: section, exact: true }).click();
  const editor = page.getByRole('region', { name: 'Editor' });
  if (!(await form(page).isVisible())) await editor.getByRole('button', { name: 'Edit with AI' }).click();
  return form(page);
}
const send = async (page: Page, instruction: string, rule: Parameters<typeof fakeSays>[0]) => {
  const ai = form(page);
  await ai.getByLabel('What to change').fill(`${instruction}\n${fakeSays(rule)}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  return ai;
};

const THEMES = [
  ['Classic', 'classic'],
  ['Terminal', 'terminal'],
  ['Midnight', 'forge'],
  ['Paper', 'paper'],
  ['Studio', 'studio']
] as const;

for (const [name, id] of THEMES)
  for (const colorScheme of ['light', 'dark'] as const)
    test(`make the hero red, then 'fast' red: only the hero changes, ${id} ${colorScheme}`, async ({
      page,
      isMobile
    }, testInfo) => {
      await page.emulateMedia({ colorScheme });
      await open(page);
      await showPane(page, isMobile, 'Sections');
      await rail(page).getByRole('button', { name: 'Design', exact: true }).click();
      await showPane(page, isMobile, 'Edit');
      if (id !== 'classic') await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name }).click();
      await page.getByLabel('Mode').selectOption(colorScheme);
      const html = preview(page).locator('html');
      await expect(html).toHaveAttribute('data-theme', id);
      const palette = await html.getAttribute('data-palette');
      const hero = preview(page).locator('#hero');
      // What a link and a ==word== wear inside a section: the hero's changes, the next section's does not.
      const ink = (section: string) =>
        preview(page)
          .locator(`#${section}`)
          .evaluate((el) => getComputedStyle(el).getPropertyValue('--link-color').trim());
      const before = { hero: await ink('hero'), about: await ink('about') };

      await ask(page, isMobile, 'Hero');
      const ai = await send(page, 'make the hero red', { set: { sectionAccent: RED } });
      const changes = ai.getByRole('list', { name: 'Changes' });
      await expect(changes.getByRole('listitem')).toHaveCount(1);
      await expect(changes).toContainText(RED);
      // Not the page's design: no line about every section.
      await expect(ai.getByText(/whole page's design/)).toHaveCount(0);
      await ai.getByRole('button', { name: 'Accept' }).click();
      await showPane(page, isMobile, 'Preview');
      await expect(hero).toHaveAttribute('data-accent', '');
      await expect(preview(page).locator('.pf-section[data-accent]')).toHaveCount(1);
      await expect(html).toHaveAttribute('data-palette', palette!);
      await expect.poll(() => ink('hero')).not.toBe(before.hero);
      expect(await ink('about')).toBe(before.about);

      const bio = demoConfig.profile.bio[0]!.replace('**fast,', '**==fast==,');
      await ask(page, isMobile, 'Hero');
      // A note beside a change says what else the change does: it offers nothing, so there is no button for it.
      const also = 'The hero takes this red for its other accent parts too.';
      await send(page, "make 'fast' red", { set: { 'profile.bio.0': bio, note: also } });
      await expect(form(page).getByRole('list', { name: 'Changes' })).toContainText('==fast==');
      await expect(form(page).getByRole('group', { name: 'Proposed change' })).toContainText(also);
      await expect(form(page).getByRole('button', { name: 'Do that instead' })).toHaveCount(0);
      await form(page).getByRole('button', { name: 'Accept' }).click();
      await showPane(page, isMobile, 'Preview');
      // The word is drawn, not its marks, in a colour of its own; the hero's own where the theme's hero shows the bio.
      const word = preview(page)
        .locator('.pf-mark', { hasText: /^fast$/ })
        .first();
      await expect(word).toBeVisible();
      await expect(preview(page).getByText('==fast==')).toHaveCount(0);
      const [own, around] = await word.evaluate((el) => [
        getComputedStyle(el).color,
        getComputedStyle(el.parentElement!.closest(':not(strong, em)')!).color
      ]);
      expect(own).not.toBe(around);
      // Another section, and a hard pick: pure yellow is moved until its title and links are readable.
      await ask(page, isMobile, 'Experience');
      await send(page, 'make it yellow', { set: { sectionAccent: '#ffff00' } });
      await form(page).getByRole('button', { name: 'Accept' }).click();
      await showPane(page, isMobile, 'Preview');
      const experience = preview(page).locator('#experience');
      await expect(experience).toHaveAttribute('data-accent', '');
      await experience.scrollIntoViewIfNeeded();
      await axe(page);
      // The title in its section's colour, measured: AA on what is under it.
      const measure = () =>
        experience
          .locator('h2')
          .first()
          .evaluate((el) => {
            const px = (colour: string) => {
              const c = document.createElement('canvas').getContext('2d')!;
              c.fillStyle = colour;
              c.fillRect(0, 0, 1, 1);
              return [...c.getImageData(0, 0, 1, 1).data];
            };
            const text = el.querySelector('a') ?? el;
            let under = [0, 0, 0, 0];
            let opacity = 1;
            for (let at: Element | null = text; at; at = at.parentElement) {
              opacity *= Number(getComputedStyle(at).opacity);
              if (under[3] !== 255) under = px(getComputedStyle(at).backgroundColor);
            }
            return { ink: px(getComputedStyle(text).color), under, opacity };
          });
      // The entrance (look.style.entrance) fades the title in when it scrolls into view: wait for its end.
      await experience.locator('h2').first().scrollIntoViewIfNeeded();
      await expect.poll(async () => (await measure()).opacity).toBe(1);
      const title = await measure();
      const lum = ([r, g, b]: number[]) =>
        [r!, g!, b!]
          .map((v) => v / 255)
          .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
      const [hi, lo] = [lum(title.ink), lum(title.under)].sort((x, y) => y - x);
      expect(title.under[3], JSON.stringify(title)).toBe(255);
      expect((hi! + 0.05) / (lo! + 0.05), JSON.stringify(title)).toBeGreaterThanOrEqual(4.5);
      await experience.screenshot({ path: testInfo.outputPath(`experience-${id}-${colorScheme}.png`) });
      await hero.screenshot({ path: testInfo.outputPath(`hero-${id}-${colorScheme}.png`) });
      await word.scrollIntoViewIfNeeded();
      await page.locator('iframe.pf-frame').screenshot({ path: testInfo.outputPath(`word-${id}-${colorScheme}.png`) });

      await page.getByRole('button', { name: 'Undo' }).click();
      await expect(preview(page).locator('.pf-section[data-accent]')).toHaveCount(1);
      await page.getByRole('button', { name: 'Undo' }).click();
      await expect(preview(page).locator('.pf-mark')).toHaveCount(0);
      await page.getByRole('button', { name: 'Undo' }).click();
      await expect(preview(page).locator('.pf-section[data-accent]')).toHaveCount(0);
    });

test("make 'Acme Labs' bold in the experience: the company is drawn bold, nothing else changes, one Undo", async ({
  page,
  isMobile
}) => {
  await open(page);
  const ai = await ask(page, isMobile, 'Experience');
  await send(page, "make 'Acme Labs' bold", { set: { 'items.0.company': '**Acme Labs**' } });
  const changes = ai.getByRole('list', { name: 'Changes' });
  await expect(changes.getByRole('listitem')).toHaveCount(1);
  await expect(changes).toContainText('**Acme Labs**');
  await axe(page);
  await ai.getByRole('button', { name: 'Accept' }).click();
  await showPane(page, isMobile, 'Preview');
  const experience = preview(page).locator('#experience');
  await expect(experience.locator('strong', { hasText: /^Acme Labs$/ }).first()).toBeVisible();
  await expect(experience.getByText('**')).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(experience.locator('strong', { hasText: /^Acme Labs$/ })).toHaveCount(0);
  await expect(experience.getByText('Acme Labs').first()).toBeVisible();
  // The company field shows its marks' format before the person gets them wrong.
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByRole('region', { name: 'Editor' }).getByText('==accent colour==').first()).toBeAttached();
});

test('a wish that cannot be met shows what the AI offers instead, never "changed nothing" alone', async ({
  page,
  isMobile
}) => {
  await open(page);
  const ai = await ask(page, isMobile, 'Hero');
  const note = "I cannot change one word's size. I can make your name's line bold or give the hero a colour.";
  await send(page, 'make my name 80px', { set: { note } });
  const proposal = ai.getByRole('group', { name: 'Proposed change' });
  await expect(proposal).toContainText(note);
  await expect(proposal).not.toContainText('The AI changed nothing');
  await expect(proposal.getByRole('button', { name: 'Accept' })).toHaveCount(0);
  await axe(page);
  // The offer goes back as a follow-up: the fake says the same again, and no error shows.
  await proposal.getByRole('button', { name: 'Do that instead' }).click();
  await expect(ai.getByRole('button', { name: 'Send' })).toBeEnabled();
  await expect(ai.getByRole('alert')).toHaveCount(0);
  await expect(ai.getByRole('group', { name: 'Proposed change' })).toContainText(note);
  // A reply with no change and no note still says what this part can do.
  await send(page, 'hello', { set: {} });
  await expect(ai.getByRole('group', { name: 'Proposed change' })).toContainText(
    /The AI changed nothing\. It can change .* Here you can ask for a colour for this section/
  );
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});
