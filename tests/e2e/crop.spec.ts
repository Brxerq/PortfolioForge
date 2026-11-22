import zlib from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { inspectImage } from '../../apps/builder/lib/image-bytes';
import { noSavedSite, open, preview, showPane } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** A plain PNG of `w` x `h` pixels in one colour. */
function png(w: number, h: number) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b: Buffer) => {
    let c = 0xffffffff;
    for (const x of b) c = crcTable[(c ^ x) & 0xff]! ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 0x60)]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

/** Answers /api/assets like the route does, from the bytes sent; returns those bytes. Nothing is written. */
async function stubAssets(page: Page) {
  const sent: Buffer[] = [];
  await page.route('**/api/assets', async (route) => {
    const body = route.request().postDataBuffer()!;
    sent.push(body);
    const info = inspectImage(new Uint8Array(body))!;
    await route.fulfill({
      json: { path: `uploads/abcdef012345678${sent.length}.${info.ext}`, ...info, bytes: body.length }
    });
  });
  return sent;
}

async function pick(page: Page, isMobile: boolean, w: number, h: number) {
  await open(page);
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Upload a picture').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png(w, h) });
  const dialog = page.getByRole('dialog', { name: 'Crop the picture' });
  await expect(dialog).toBeVisible();
  // Read once, not waited for: the saved size is there as soon as the dialog shows.
  expect(await dialog.getByRole('status').textContent()).toMatch(/^Saved size: \d+ × \d+ px$/);
  return dialog;
}

test.beforeEach(async ({ page }) => noSavedSite(page));

test('the avatar crop starts square, moves and resizes by keyboard, and the stored picture is square', async ({
  page,
  isMobile
}) => {
  const sent = await stubAssets(page);
  const dialog = await pick(page, isMobile, 600, 400);
  await expect(dialog.getByRole('radio', { name: '1:1' })).toBeChecked();
  const status = dialog.getByRole('status');
  await expect(status).toHaveText('Saved size: 400 × 400 px');

  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const axe = await new AxeBuilder({ page }).include('dialog.pf-crop').withTags(TAGS).analyze();
    expect(axe.violations, scheme).toEqual([]);
  }

  const box = dialog.getByRole('application');
  await box.focus();
  await expect(box).toBeFocused();
  // 2% of the 600 px width is 12 px a key: two smaller, then moved left (it stops at the edge).
  await page.keyboard.press('-');
  await page.keyboard.press('Shift+ArrowLeft');
  await expect(status).toHaveText('Saved size: 376 × 376 px');
  await page.keyboard.press('+');
  await expect(status).toHaveText('Saved size: 388 × 388 px');
  for (let i = 0; i < 30; i++) await page.keyboard.press('ArrowLeft');
  await expect(box).toHaveAttribute('style', /left: 0%/);

  await dialog.getByRole('button', { name: 'Crop', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByLabel('Alt text')).toBeFocused();
  expect(sent).toHaveLength(1);
  const stored = inspectImage(new Uint8Array(sent[0]!))!;
  expect(stored).toEqual({ ext: 'webp', width: 388, height: 388 });
});

test('free, wide, Skip and Cancel', async ({ page, isMobile }) => {
  const sent = await stubAssets(page);
  let dialog = await pick(page, isMobile, 600, 400);
  const status = dialog.getByRole('status');
  await dialog.getByRole('radio', { name: '16:9' }).check();
  await expect(status).toHaveText('Saved size: 600 × 338 px');
  await dialog.getByRole('radio', { name: 'Free' }).check();
  await expect(status).toHaveText('Saved size: 600 × 400 px');
  // Free: Shift with up and down changes only the height, by 2% of the 400 px height.
  await dialog.getByRole('application').focus();
  await page.keyboard.press('Shift+ArrowUp');
  await expect(status).toHaveText('Saved size: 600 × 392 px');

  // Escape uploads nothing.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page
    .getByLabel('Upload a picture')
    .setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png(600, 400) });
  dialog = page.getByRole('dialog', { name: 'Crop the picture' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveCount(0);
  expect(sent).toHaveLength(0);

  // Skip keeps the whole picture.
  await page
    .getByLabel('Upload a picture')
    .setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png(600, 400) });
  await dialog.getByRole('button', { name: 'Skip' }).click();
  await expect.poll(() => sent.length).toBe(1);
  expect(inspectImage(new Uint8Array(sent[0]!))).toEqual({ ext: 'webp', width: 600, height: 400 });
});

test('a GIF skips the crop step', async ({ page, isMobile }) => {
  const sent = await stubAssets(page);
  await open(page);
  await showPane(page, isMobile, 'Edit');
  const GIF = Buffer.from('R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==', 'base64');
  await page.getByLabel('Upload a picture').setInputFiles({ name: 'move.gif', mimeType: 'image/gif', buffer: GIF });
  await expect.poll(() => sent.length).toBe(1);
  await expect(page.getByRole('dialog', { name: 'Crop the picture' })).toHaveCount(0);
  expect(sent[0]!.equals(GIF)).toBe(true);
});

test('a file that is not a picture opens no crop and says so', async ({ page, isMobile }) => {
  const sent = await stubAssets(page);
  await open(page);
  await showPane(page, isMobile, 'Edit');
  await page
    .getByLabel('Upload a picture')
    .setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') });
  await expect(
    page.getByRole('alert').filter({ hasText: 'This file is not a picture the browser can read' })
  ).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Crop the picture' })).toHaveCount(0);
  expect(sent).toHaveLength(0);
});

test('many pictures go into a gallery at once: a bad file is named, the others stay, one Undo takes them out', async ({
  page,
  isMobile
}) => {
  const sent = await stubAssets(page);
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Gallery' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Edit');
  const items = page.getByRole('group', { name: 'Items' });
  const count = async () => Number((await items.locator('.pf-list-label span').textContent())!.match(/\d+/)![0]);
  const before = await count();
  await items.getByLabel('Upload many pictures').setInputFiles([
    { name: 'one.png', mimeType: 'image/png', buffer: png(300, 200) },
    { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') },
    { name: 'two.png', mimeType: 'image/png', buffer: png(200, 300) }
  ]);
  await expect(items.getByRole('status')).toHaveText(
    '2 pictures added. Write alt text for each one, or mark it decorative.'
  );
  await expect(items.getByRole('alert')).toContainText('bad.png');
  expect(sent).toHaveLength(2);
  expect(await count()).toBe(before + 2);
  // No crop for a batch.
  await expect(page.getByRole('dialog', { name: 'Crop the picture' })).toHaveCount(0);
  const axe = await new AxeBuilder({ page }).include('.pf-many').withTags(TAGS).analyze();
  expect(axe.violations).toEqual([]);

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect.poll(count).toBe(before);
});

test('a gallery picture takes a short MP4: no crop, a poster of its first moment, and the page plays it', async ({
  page,
  isMobile
}) => {
  const sent: string[] = [];
  let poster: Buffer = Buffer.alloc(0);
  await page.route('**/api/assets', async (route) => {
    const req = route.request();
    const body = req.postDataBuffer()!;
    sent.push(req.headers()['content-type'] ?? '');
    if (req.headers()['content-type'] === 'video/mp4')
      return route.fulfill({ json: { path: 'uploads/0123456789abcdef.mp4', bytes: body.length } });
    poster = body;
    const info = inspectImage(new Uint8Array(body))!;
    await route.fulfill({ json: { path: `uploads/fedcba9876543210.${info.ext}`, ...info, bytes: body.length } });
  });
  // The builder shows the poster from the site's uploads folder.
  await page.route('**/uploads/fedcba9876543210.*', (route) =>
    route.fulfill({ body: poster, contentType: 'image/webp' })
  );
  await open(page);
  // A one-second MP4 drawn on a canvas by the browser itself.
  const clip = Buffer.from(
    await page.evaluate(async () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 36 });
      const g = canvas.getContext('2d')!;
      const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: 'video/mp4' });
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      const done = new Promise((go) => (rec.onstop = go));
      rec.start();
      for (let f = 0; f < 30; f++) {
        g.fillStyle = `hsl(${f * 12} 70% 50%)`;
        g.fillRect(0, 0, 64, 36);
        await new Promise((go) => setTimeout(go, 33));
      }
      rec.stop();
      await done;
      return [...new Uint8Array(await new Blob(parts).arrayBuffer())];
    })
  );
  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Gallery' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Edit');
  const items = page.getByRole('group', { name: 'Items' });
  await items.locator('summary').first().click();
  await items.getByLabel('Upload a picture or video').first().setInputFiles({
    name: 'clip.mp4',
    mimeType: 'video/mp4',
    buffer: clip
  });
  // The poster goes first, then the video as sent, with its location boxes blanked.
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1]).toBe('video/mp4');
  await expect(page.getByRole('dialog', { name: 'Crop the picture' })).toHaveCount(0);
  await expect(items.locator('img[src="/uploads/fedcba9876543210.webp"]').first()).toBeVisible();
  await items.getByLabel('Alt text').first().fill('Colours turning');
  const video = preview(page).locator('video[src$="/uploads/0123456789abcdef.mp4"]').first();
  await expect(video).toHaveAttribute('aria-label', 'Colours turning');
  await expect(video).toHaveAttribute('poster', /fedcba9876543210\.webp$/);
});
