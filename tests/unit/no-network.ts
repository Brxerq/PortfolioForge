// Loaded before every unit test (vitest.config.ts): a connection to any host but this computer throws, so
// no test can reach a real AI provider or any other service. Tests that need a reply stub fetch or run a
// local fake server. Not covered: DNS lookups (they connect no socket of ours).
import net from 'node:net';

const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
const refuse = (host: string) => new TypeError(`Tests may not reach the network: ${host}`);
const realFetch = globalThis.fetch;

// Async, so the refusal is a rejected promise, as a real network error is.
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (!LOCAL.has(url.hostname)) throw refuse(url.host);
  return realFetch(input, init);
};

// Every TCP and TLS client (http, https, net, tls, fetch) ends in Socket#connect. Its first argument is
// options, a port (host second), or the normalized [options, callback] that net.connect passes.
type Connect = (this: net.Socket, ...args: unknown[]) => net.Socket;
const realConnect = net.Socket.prototype.connect as unknown as Connect;
(net.Socket.prototype as unknown as { connect: Connect }).connect = function (this: net.Socket, ...args) {
  const first = Array.isArray(args[0]) ? (args[0] as unknown[])[0] : args[0];
  const opts = typeof first === 'object' && first ? (first as { host?: string; path?: string }) : {};
  // A named pipe or Unix socket is local by its nature.
  const host = opts.path
    ? 'localhost'
    : typeof first === 'object'
      ? (opts.host ?? 'localhost')
      : String(args[1] ?? 'localhost');
  if (!LOCAL.has(host)) throw refuse(host);
  return realConnect.apply(this, args);
};
