// Loaded before every unit test (vitest.config.ts): a fetch to any host but this computer throws, so no
// test can reach a real AI provider or any other service. Tests that need a reply stub fetch or run a
// local fake server.

const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]']);
const realFetch = globalThis.fetch;

// Async, so the refusal is a rejected promise, as a real network error is.
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (!LOCAL.has(url.hostname)) throw new TypeError(`Tests may not reach the network: ${url.host}`);
  return realFetch(input, init);
};
