import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { onBuilderExit } from './exit-hook';

// Signals are emitted by hand and process.kill is a spy: nothing here stops the test process.
const saved = new Map<string, ((...a: unknown[]) => void)[]>();
let kill: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  for (const sig of ['SIGINT', 'SIGTERM']) {
    saved.set(sig, process.listeners(sig as 'SIGINT') as never);
    process.removeAllListeners(sig);
  }
  kill = vi.spyOn(process, 'kill').mockImplementation(() => true);
});
afterEach(() => {
  kill.mockRestore();
  for (const [sig, list] of saved) {
    process.removeAllListeners(sig);
    for (const l of list) process.on(sig as 'SIGINT', l);
  }
});

it('two users of the hook and no one else: Ctrl+C kills both and the builder still ends', () => {
  const ai = vi.fn();
  const build = vi.fn();
  const offAi = onBuilderExit(ai);
  const offBuild = onBuilderExit(build);
  expect(process.listenerCount('SIGINT')).toBe(1);
  process.emit('SIGINT');
  expect(ai).toHaveBeenCalledOnce();
  expect(build).toHaveBeenCalledOnce();
  expect(kill).toHaveBeenCalledExactlyOnceWith(process.pid, 'SIGINT');
  offAi();
  offBuild();
});

it('another listener (Next) ends the builder itself: the signal is not raised again', () => {
  const next = vi.fn();
  process.on('SIGTERM', next);
  const hook = vi.fn();
  const off = onBuilderExit(hook);
  process.emit('SIGTERM');
  expect(hook).toHaveBeenCalledOnce();
  expect(next).toHaveBeenCalledOnce();
  expect(kill).not.toHaveBeenCalled();
  // Next goes away later: counted when the signal comes, so the builder ends again.
  process.off('SIGTERM', next);
  process.emit('SIGTERM');
  expect(kill).toHaveBeenCalledExactlyOnceWith(process.pid, 'SIGTERM');
  off();
});

it('the undo of the last user removes the listeners', () => {
  const exits = process.listenerCount('exit');
  const off = onBuilderExit(() => undefined);
  expect(process.listenerCount('exit')).toBe(exits + 1);
  off();
  expect(process.listenerCount('SIGINT')).toBe(0);
  expect(process.listenerCount('exit')).toBe(exits);
});
