// The texts of one translate request as they ride in its prompt. No imports, so the e2e spec can read them too.

/** Texts by key as JSON with every `<` written `<`: nothing in a text can open or close a fence, and the
 * round trip is exact (fence() would turn `<content` into `&lt;content` for good). */
export const textsJson = (texts: Record<string, string>) => JSON.stringify(texts).replace(/</g, '\\u003c');

/** The texts a request sends: the JSON in its first `<content>` fence. */
export const readTexts = (user: string) =>
  JSON.parse(/<content>\n([\s\S]*?)\n<\/content>/.exec(user)![1]!) as Record<string, string>;
