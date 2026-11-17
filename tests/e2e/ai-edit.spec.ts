import { expect, test, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { demoConfig } from '@portfolioforge/demo-data';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// "Edit with AI" on every part: a section (with its layout and title), the profile, the site, the design and the list of
// sections. Every request goes to the fake provider (PF_AI_FAKE=1): no key, no network.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const hero = demoConfig.sections.find((s) => s.kind === 'hero')!;
const skills = demoConfig.sections.find((s) => s.kind === 'skills')!;

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
  // The settings file is shared by every spec: this one only reads it.
  await page.route('**/api/settings', (route) =>
    route.request().method() === 'GET' ? route.continue() : route.fulfill({ status: 403, json: { error: 'read only' } })
  );
});

const rail = (page: Page) => page.getByRole('complementary', { name: 'Sections' });
const axe = async (page: Page) => {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
};

/** Opens the Edit with AI form of one part, from the rail. */
const ENTRIES: Record<string, (page: Page, isMobile: boolean) => Promise<void>> = {
  section: async (page, isMobile) => {
    await showPane(page, isMobile, 'Sections');
    await rail(page).getByRole('button', { name: 'Stack', exact: true }).click();
    await page.getByRole('region', { name: 'Editor' }).getByRole('button', { name: 'Edit with AI' }).click();
  },
  profile: async (page, isMobile) => {
    await showPane(page, isMobile, 'Sections');
    await rail(page).getByRole('button', { name: 'Profile', exact: true }).click();
    await page.getByRole('region', { name: 'Editor' }).getByRole('button', { name: 'Edit with AI' }).click();
  },
  site: async (page, isMobile) => {
    await showPane(page, isMobile, 'Sections');
    await rail(page).getByRole('button', { name: 'Site', exact: true }).click();
    await page.getByRole('region', { name: 'Editor' }).getByRole('button', { name: 'Edit with AI' }).click();
  },
  design: async (page, isMobile) => {
    await showPane(page, isMobile, 'Sections');
    await rail(page).getByRole('button', { name: 'Design', exact: true }).click();
    await page.getByRole('region', { name: 'Editor' }).getByRole('button', { name: 'Edit with AI' }).click();
  },
  page: async (page, isMobile) => {
    await showPane(page, isMobile, 'Sections');
    await rail(page).getByRole('button', { name: 'Change the sections with AI' }).click();
  }
};
const form = (page: Page) => page.getByRole('region', { name: 'Editor' }).getByRole('group', { name: 'Edit with AI' });

for (const [name, enter] of Object.entries(ENTRIES))
  test(`Edit with AI on ${name}: Cancel stops a request that waits`, async ({ page, isMobile }) => {
    await open(page);
    await enter(page, isMobile);
    const ai = form(page);
    await expect(ai.getByText(/This sends .* to Fake provider/)).toBeVisible();
    // Connected, the box and Send come before the provider choices, so a phone shows them first.
    const above = async (a: Locator, b: Locator) => (await a.boundingBox())!.y < (await b.boundingBox())!.y;
    expect(await above(ai.getByRole('button', { name: 'Send' }), ai.getByText('Connect with'))).toBe(true);
    await ai.getByLabel('What to change').fill(`Shorter\n${fakeSays({ wait: 60_000, reply: {} })}`);
    await ai.getByRole('button', { name: 'Send' }).click();
    await ai.getByRole('button', { name: 'Cancel' }).click();
    await expect(ai.getByRole('button', { name: 'Send' })).toBeEnabled();
    await expect(ai.getByRole('alert')).toHaveCount(0);
  });

for (const colorScheme of ['light', 'dark'] as const)
  test(`Edit with AI on the sections: remove and reorder, Accept, one Undo, axe ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    await page.emulateMedia({ colorScheme });
    await open(page);
    await ENTRIES.page!(page, isMobile);
    const ai = form(page);
    await expect(
      ai.getByText(/This sends your instruction and the list of your sections .* to Fake provider/)
    ).toBeVisible();
    const kept = demoConfig.sections
      .filter((s) => s.id !== skills.id)
      .map(({ id, kind, enabled }) => ({ id, kind, enabled }))
      .reverse();
    await ai
      .getByLabel('What to change')
      .fill(`Drop the stack, reverse the rest\n${fakeSays({ reply: { sections: kept } })}`);
    await ai.getByRole('button', { name: 'Send' }).click();
    await expect(
      ai.getByText(`Removes: ${skills.id}. Their content is deleted; Undo brings it back.`, { exact: false })
    ).toBeVisible();
    // Sections are matched by id: the removed one is one line, and the order is one line, not a rename.
    const list = ai.getByRole('list', { name: 'Changes' });
    await expect(list.getByRole('listitem').filter({ hasText: `sections.${skills.id}` })).toHaveCount(1);
    await expect(list.getByRole('listitem').filter({ hasText: `sections.${skills.id}` })).toContainText('removed');
    await expect(list).not.toContainText('sections[');
    await axe(page);
    await ai.getByRole('button', { name: 'Accept' }).click();
    await expect(ai.getByText('Applied. Undo (Ctrl+Z) takes it back.')).toBeVisible();
    await showPane(page, isMobile, 'Preview');
    await expect(preview(page).locator(`#${skills.id}`)).toHaveCount(0);
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(preview(page).locator(`#${skills.id}`)).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

test('Edit with AI on the sections: a reply that changes a kept section’s kind is refused with its path', async ({
  page,
  isMobile
}) => {
  await open(page);
  await ENTRIES.page!(page, isMobile);
  const ai = form(page);
  await ai
    .getByLabel('What to change')
    .fill(`x\n${fakeSays({ reply: { sections: [{ id: hero.id, kind: 'skills', enabled: true }] } })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect(ai.getByRole('alert')).toContainText('sections.0.kind');
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});

test('Edit with AI on a section changes its layout and title in one Undo step', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Preview');
  // Picked in the preview: the top bar's Edit with AI opens the section's form.
  await preview(page).locator('#main .pf-btn').first().click();
  await page
    .getByRole('group', { name: /^Selected: Hero/ })
    .getByRole('button', { name: 'Edit with AI' })
    .click();
  await showPane(page, isMobile, 'Edit');
  const ai = form(page);
  await expect(
    ai.getByText(/This sends your instruction and this section's text, its layout and its title/)
  ).toBeVisible();
  // The instruction field has focus at once (on a phone the Edit tab press took it).
  if (!isMobile) await expect(ai.getByLabel('What to change')).toBeFocused();
  const reply = { ...(hero.content as object), sectionLayout: 'split', sectionTitle: 'Hello there' };
  await ai.getByLabel('What to change').fill(`Split layout\n${fakeSays({ reply })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await ai.getByRole('button', { name: 'Accept' }).click();
  const editor = page.getByRole('region', { name: 'Editor' });
  await expect(editor.getByLabel('Layout')).toHaveValue('split');
  await expect(editor.getByLabel('Section title')).toHaveValue('Hello there');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(editor.getByLabel('Layout')).toHaveValue(hero.variant);
  await expect(editor.getByLabel('Section title')).toHaveValue(hero.title ?? '');
});

test('a part picked outside any section opens Edit with AI on the design, with that part as the hint', async ({
  page,
  isMobile
}) => {
  await open(page);
  await showPane(page, isMobile, 'Preview');
  // The top nav's avatar ring or a button in the nav or footer: a design part that is in no section.
  const part = preview(page)
    .locator('.avatar-ring:not(#main *), .pf-btn:not(#main *)')
    .filter({ visible: true })
    .first();
  await part.click();
  await page
    .getByRole('group', { name: /^Selected: / })
    .getByRole('button', { name: 'Edit with AI' })
    .click();
  await showPane(page, isMobile, 'Edit');
  const ai = form(page);
  await expect(
    ai.getByText(/your instruction and your design settings \(look; .*nav, footer, dock and separator\)/)
  ).toBeVisible();
  const sent: { user?: string } = {};
  page.on('request', (r) => r.url().endsWith('/api/ai') && (sent.user = r.postDataJSON().user));
  await ai.getByLabel('What to change').fill(`Rounder\n${fakeSays({ error: 'stop here' })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect(ai.getByRole('alert')).toContainText('stop here');
  expect(sent.user).toMatch(/clicked this part of it: (button|avatar)/);
  expect(sent.user).toContain('"chrome"');
});

for (const colorScheme of ['light', 'dark'] as const)
  test(`Edit with AI on the design: decor and chrome too, refusal with path, Accept, axe ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    // Near the 30 s default alone (axe on a full builder); under load it went past it. Behaviour is unchanged.
    test.setTimeout(60_000);
    await page.emulateMedia({ colorScheme });
    await open(page);
    await ENTRIES.design!(page, isMobile);
    const ai = form(page);
    await expect(
      ai.getByText(/frame, grid, rulers, texture, nodes, pointer and background; nav, footer, dock and separator/)
    ).toBeVisible();
    const box = ai.getByLabel('What to change');
    const send = ai.getByRole('button', { name: 'Send' });
    const { look, decor, chrome } = demoConfig;
    await box.fill(`Sideways nav\n${fakeSays({ reply: { look, decor, chrome: { ...chrome, nav: 'sideways' } } })}`);
    await send.click();
    await expect(ai.getByRole('alert')).toContainText('chrome.nav');
    await box.fill(`No footer\n${fakeSays({ reply: { look, decor, chrome: { ...chrome, footer: 'none' } } })}`);
    await send.click();
    // A change shows its label in words; the config path is only its title.
    const changes = ai.getByRole('list', { name: 'Changes' });
    await expect(changes.getByTitle('chrome.footer')).toHaveText('Footer');
    await expect(changes).not.toContainText('chrome.footer');
    await axe(page);
    await ai.getByRole('button', { name: 'Accept' }).click();
    await showPane(page, isMobile, 'Preview');
    await expect(preview(page).locator('footer')).toHaveCount(0);
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(preview(page).locator('footer').first()).toBeAttached();
  });

test('Edit with AI on the profile and the site: Accept writes, the open form passes axe', async ({
  page,
  isMobile
}) => {
  await open(page);
  await ENTRIES.profile!(page, isMobile);
  let ai = form(page);
  await expect(ai.getByText(/This sends your instruction and your profile/)).toBeVisible();
  await ai
    .getByLabel('What to change')
    .fill(`New headline\n${fakeSays({ reply: { ...demoConfig.profile, headline: 'Interface tinkerer' } })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('Interface tinkerer');
  await axe(page);
  await ai.getByRole('button', { name: 'Accept' }).click();
  await expect(
    page.getByRole('region', { name: 'Editor' }).getByRole('textbox', { name: 'Headline', exact: true })
  ).toHaveValue('Interface tinkerer');
  await ENTRIES.site!(page, isMobile);
  ai = form(page);
  await ai
    .getByLabel('What to change')
    .fill(`English\n${fakeSays({ reply: { ...demoConfig.site, language: 'English' } })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect(ai.getByRole('alert')).toContainText('language');
});

test('Edit with AI on a section puts a section of another kind in its place: Accept, preview, one Undo', async ({
  page,
  isMobile
}) => {
  const activity = demoConfig.sections.find((s) => s.kind === 'activity')!;
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await rail(page).getByRole('button', { name: 'Activity', exact: true }).click();
  await page.getByRole('region', { name: 'Editor' }).getByRole('button', { name: 'Edit with AI' }).click();
  const ai = form(page);
  // Step 1 keeps this section and asks for a clients section; step 2 fills it.
  const reply = { ...(activity.content as object), newSection: { kind: 'clients', where: 'replace' } };
  const section = {
    home: { label: 'Home', lat: 0, lon: 0 },
    places: [{ name: 'Example Sponsor', lat: 51.5, lon: 0, description: '' }],
    sectionTitle: 'Sponsors'
  };
  await ai.getByLabel('What to change').fill(`Make this a sponsors section\n${fakeSays({ reply, section })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect(ai.getByText('Replace Activity with Clients: Sponsors')).toBeVisible();
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('Example Sponsor');
  await ai.getByRole('button', { name: 'Accept' }).click();
  // The new section is the one in the editor now.
  await expect(page.getByRole('region', { name: 'Editor' }).getByRole('heading', { name: 'Sponsors' })).toBeVisible();
  await showPane(page, isMobile, 'Preview');
  const frame = preview(page);
  await expect(frame.locator('#clients-2').getByRole('heading', { name: 'Sponsors' })).toBeAttached();
  await expect(frame.locator(`#${activity.id}`)).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(frame.locator(`#${activity.id}`)).toBeAttached();
  await expect(frame.locator('#clients-2')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});

test('Edit with AI on the hero hands a page design wish to the design: its proposal, Accept, preview, one Undo', async ({
  page,
  isMobile
}) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await rail(page).getByRole('button', { name: 'Hero', exact: true }).click();
  await page.getByRole('region', { name: 'Editor' }).getByRole('button', { name: 'Edit with AI' }).click();
  const ai = form(page);
  // The design goes too when the reply hands a wish on, so the line says so before Send.
  await expect(
    ai.getByText(
      /When you ask for fonts, the theme or a page background, it also sends your design settings \(look; .*nav, footer, dock and separator\)/
    )
  ).toBeVisible();
  // Step 1 keeps the hero and hands the wish on; step 2 is the look's own request.
  const reply = { ...(hero.content as object), design: true };
  const { look, decor, chrome } = demoConfig;
  const palette = { kind: 'custom', base: '#dc2626', accent: '#dc2626' };
  await ai
    .getByLabel('What to change')
    .fill(`a red page background\n${fakeSays({ reply, design: { look: { ...look, palette }, decor, chrome } })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect(ai.getByText(/whole page's design/)).toBeVisible();
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('#dc2626');
  // Revise goes back to the design, not to the hero: the same look reply comes back, with no error.
  await ai.getByLabel('Change this proposal').fill('a bit darker');
  await ai.getByRole('button', { name: 'Revise' }).click();
  await expect(ai.getByRole('button', { name: 'Revise' })).toBeVisible();
  await expect(ai.getByRole('alert')).toHaveCount(0);
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('#dc2626');
  await expect(ai.getByLabel('Change this proposal')).toHaveValue('');
  await ai.getByRole('button', { name: 'Accept' }).click();
  await showPane(page, isMobile, 'Preview');
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('data-palette', 'custom');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(html).toHaveAttribute('data-palette', String(look.palette));
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});
