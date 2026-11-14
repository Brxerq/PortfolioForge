// Next runs `register` once when the builder's server starts.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const [{ tmpdir }, { STALE_MS, sweepStale }] = await Promise.all([import('node:os'), import('./lib/ai/stale')]);
  // Not awaited: the builder does not wait for the temp folder.
  void sweepStale(tmpdir(), Date.now() - STALE_MS);
}
