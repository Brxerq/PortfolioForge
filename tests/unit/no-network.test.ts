import { expect, it } from 'vitest';

it('a test cannot fetch from a real AI provider or any other remote host', async () => {
  for (const url of ['https://api.anthropic.com/v1/messages', 'https://api.openai.com/v1/responses'])
    await expect(fetch(url)).rejects.toThrow(/may not reach the network/);
  await expect(fetch(new Request('https://example.com'))).rejects.toThrow(/may not reach the network/);
});
