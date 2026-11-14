import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';
import { expect, it } from 'vitest';

it('a test cannot fetch from a real AI provider or any other remote host', async () => {
  for (const url of ['https://api.anthropic.com/v1/messages', 'https://api.openai.com/v1/responses'])
    await expect(fetch(url)).rejects.toThrow(/may not reach the network/);
  await expect(fetch(new Request('https://example.com'))).rejects.toThrow(/may not reach the network/);
});

it('nor connect to one through http, https, net or tls', () => {
  const blocked = /may not reach the network: (api\.openai\.com|93\.184\.215\.14)/;
  expect(() => https.request('https://api.openai.com/v1/responses').end()).toThrow(blocked);
  expect(() => http.get({ host: '93.184.215.14', port: 80 })).toThrow(blocked);
  expect(() => net.connect(443, 'api.openai.com')).toThrow(blocked);
  expect(() => tls.connect({ host: 'api.openai.com', port: 443 })).toThrow(blocked);
});

it('a local server can still be reached', async () => {
  const server = http.createServer((_req, res) => res.end('ok'));
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const { port } = server.address() as net.AddressInfo;
  expect(await (await fetch(`http://127.0.0.1:${port}/`)).text()).toBe('ok');
  await new Promise((done) => server.close(done));
});
