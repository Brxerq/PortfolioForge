import { describe, expect, it } from 'vitest';
import { MESSAGES } from '../i18n';
import { BUILD } from './build';
import { buildText } from './build-text';

describe('site build messages', () => {
  it("names every message the build sends in the builder's language, and keeps its English detail", () => {
    const { ar } = MESSAGES;
    expect(buildText(BUILD.busy, ar)).toEqual({ text: ar.exporter.build.busy, detail: '' });
    expect(buildText(BUILD.failed(''), ar)).toEqual({ text: ar.exporter.build.failed, detail: '' });
    expect(buildText(BUILD.failed('Error: x\nat y'), ar)).toEqual({
      text: ar.exporter.build.failed,
      detail: 'Error: x\nat y'
    });
    expect(buildText(BUILD.envFile('.env.local'), ar)).toEqual({
      text: ar.exporter.build.envFile.replace('{name}', '.env.local'),
      detail: '.env.local'
    });
    expect(buildText('An export is already running.', ar)).toBeNull();
  });
});
