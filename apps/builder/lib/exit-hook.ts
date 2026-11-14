// One hook for the builder's exit, Ctrl+C or a stop, shared by the AI programs and the site build: each
// kills what it started. With one listener of ours per signal, "someone else handles it" means a listener
// that is not ours (Next). When there is none, the signal is raised again so the builder still ends.

const SIGNALS = ['SIGINT', 'SIGTERM'] as const;
const hooks = new Set<() => void>();

const runAll = () => {
  for (const hook of [...hooks]) hook();
};

const handlers = Object.fromEntries(
  SIGNALS.map((sig) => {
    const on = () => {
      runAll();
      // Counted when the signal comes, not when the hook was added: listeners come and go.
      if (process.listeners(sig).some((l) => l !== on)) return;
      process.off(sig, on);
      process.kill(process.pid, sig);
    };
    return [sig, on];
  })
) as Record<(typeof SIGNALS)[number], () => void>;

const listening = (event: string, fn: () => void) => process.listeners(event as 'exit').includes(fn);

/** Runs `hook` on the builder's exit, SIGINT or SIGTERM. Returns the undo. */
export function onBuilderExit(hook: () => void): () => void {
  hooks.add(hook);
  if (!listening('exit', runAll)) process.on('exit', runAll);
  for (const sig of SIGNALS) if (!listening(sig, handlers[sig])) process.on(sig, handlers[sig]);
  return () => {
    hooks.delete(hook);
    if (hooks.size) return;
    process.off('exit', runAll);
    for (const sig of SIGNALS) process.off(sig, handlers[sig]);
  };
}
