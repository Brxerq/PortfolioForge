import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { expect, it } from 'vitest';
import { SCENE_DATA } from '../packages/engine/src/builtins';

/*
 * Writes packages/export/src/readme/scenes.ts: every built-in scene as a small JPEG for the GitHub README's
 * header card. A browser draws each WebP on a canvas, as the builder does for uploads (apps/builder/lib/image.ts),
 * so no image library is needed. Run `pnpm gen:readme-scenes` after adding or changing a scene.
 */
const [W, H, QUALITY] = [840, 280, Number(process.env.Q ?? 0.72)];

it('writes the README scenes', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const out: string[] = [];
  for (const [id, data] of Object.entries(SCENE_DATA)) {
    const jpeg = await page.evaluate(
      async ([src, w, h, q]) => {
        const img = new Image();
        img.src = src as string;
        await img.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
        const ctx = canvas.getContext('2d')!;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w as number, h as number);
        return canvas.toDataURL('image/jpeg', q as number);
      },
      [data, W, H, QUALITY] as const
    );
    expect(jpeg).toMatch(/^data:image\/jpeg;base64,/);
    console.log(id, Math.round(jpeg.length / 1024), 'KB');
    out.push(`  '${id}':\n    '${jpeg}'`);
  }
  await browser.close();
  const file = path.join(import.meta.dirname, '../packages/export/src/readme/scenes.ts');
  writeFileSync(
    file,
    `// Written by \`pnpm gen:readme-scenes\` from the built-in scenes (packages/engine/src/builtins.tsx): do not edit.\n` +
      `// ${W} x ${H} JPEG data URLs for the GitHub README's header card. Artwork: docs/pixel-scenes.md.\n` +
      `export const README_SCENES: Record<string, string> = {\n${out.join(',\n')}\n};\n`
  );
}, 120_000);
