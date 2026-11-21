import { demoConfig } from '@portfolioforge/demo-data';
import { describe, expect, it, vi } from 'vitest';
import { holdUploads, onUploads, saveToSite, uploadsRunning } from './site-api';

describe('uploads that "Save to site" waits for', () => {
  it('runs from the start of an upload or batch to its end, even when it fails', async () => {
    let told = 0;
    const stop = onUploads(() => told++);
    let release: (() => void) | undefined;
    const batch = holdUploads(() => holdUploads(() => new Promise<void>((go) => (release = go))));
    expect(uploadsRunning()).toBe(true);
    await vi.waitUntil(() => release);
    release!();
    await batch;
    expect(uploadsRunning()).toBe(false);
    await expect(holdUploads(() => Promise.reject(new Error('no')))).rejects.toThrow('no');
    expect(uploadsRunning()).toBe(false);
    stop();
    expect(told).toBe(6);
  });

  it('an upload waits for a save that already runs', async () => {
    let answer!: (r: Response) => void;
    vi.stubGlobal('fetch', () => new Promise<Response>((go) => (answer = go)));
    const save = saveToSite(demoConfig);
    let started = false;
    const upload = holdUploads(async () => void (started = true));
    await Promise.resolve();
    expect(started).toBe(false);
    answer(Response.json({ error: 'no' }, { status: 500 }));
    await save;
    await upload;
    expect(started).toBe(true);
    vi.unstubAllGlobals();
  });
});
