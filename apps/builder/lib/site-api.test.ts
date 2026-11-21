import { describe, expect, it } from 'vitest';
import { holdUploads, onUploads, uploadsRunning } from './site-api';

describe('uploads that "Save to site" waits for', () => {
  it('runs from the start of an upload or batch to its end, even when it fails', async () => {
    let told = 0;
    const stop = onUploads(() => told++);
    let release!: () => void;
    const batch = holdUploads(() => holdUploads(() => new Promise<void>((go) => (release = go))));
    expect(uploadsRunning()).toBe(true);
    release();
    await batch;
    expect(uploadsRunning()).toBe(false);
    await expect(holdUploads(() => Promise.reject(new Error('no')))).rejects.toThrow('no');
    expect(uploadsRunning()).toBe(false);
    stop();
    expect(told).toBe(6);
  });
});
