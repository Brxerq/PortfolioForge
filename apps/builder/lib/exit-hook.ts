// One hook for the builder's exit, Ctrl+C or a stop, shared by the AI programs and the site build: each
// kills what it started. With one listener of ours per signal, "someone else handles it" means a listener
// that is not ours (Next). When there is none, the signal is raised again so the builder still ends.
// The state lives on globalThis: Next may load this module more than once (per route, or again after a
// reload in dev), and every copy must share the one listener, or each would count the other as foreign.

const SIGNALS = ['SIGINT', 'SIGTERM'] as const;
type Shared = { hooks: Set<() => void>; runAll: () => void; handlers: Record<string, () => void> };

const KEY = Symbol.for('portfolioforge.exit-hook');
const shared = ((globalThis as Record<symbol, Shared | undefined>)[KEY] ??= (() => {
  const hooks = new Set<() => void>();
  const runAll = () => {
    // One hook that throws must not stop the others, or the re-raise after them.
    for (const hook of [...hooks])
      try {
        hook();
      } catch {
        // Nothing to do on the way out.
      }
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
  );
  return { hooks, runAll, handlers };
})());

const listening = (event: string, fn: () => void) => process.listeners(event as 'exit').includes(fn);

/** Runs `hook` on the builder's exit, SIGINT or SIGTERM. Returns the undo. */
export function onBuilderExit(hook: () => void): () => void {
  const { hooks, runAll, handlers } = shared;
  hooks.add(hook);
  if (!listening('exit', runAll)) process.on('exit', runAll);
  for (const sig of SIGNALS) if (!listening(sig, handlers[sig]!)) process.on(sig, handlers[sig]!);
  return () => {
    hooks.delete(hook);
    if (hooks.size) return;
    process.off('exit', runAll);
    for (const sig of SIGNALS) process.off(sig, handlers[sig]!);
  };
}
