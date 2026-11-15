/** A JSON reply no cache keeps: every builder route answers with it. */
export const send = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * The bytes of a request body, or null when it is larger than `max`. The size is checked before reading
 * (Content-Length) and again while reading, so a body that is too large is never held in memory.
 */
export async function readBody(req: Request, max: number): Promise<Uint8Array | null> {
  if (Number(req.headers.get('content-length') ?? 0) > max) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = req.body?.getReader();
  for (let r = await reader?.read(); r && !r.done; r = await reader!.read()) {
    size += r.value.length;
    if (size > max) {
      await reader!.cancel();
      return null;
    }
    chunks.push(r.value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** The same for a JSON body: `{ value }`, or the reply to send back (413 too large, 400 not JSON). */
export async function readJson(req: Request, max: number): Promise<{ value: unknown } | { refused: Response }> {
  const refused = (error: string, status: number) => ({ refused: send({ error }, status) });
  const bytes = await readBody(req, max);
  if (!bytes) return refused('Too large', 413);
  try {
    return { value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return refused('Not valid JSON', 400);
  }
}
