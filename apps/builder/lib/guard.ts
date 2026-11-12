const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/**
 * The write routes change files on this computer, so they answer only the page the builder itself serves.
 * Returns a refusal, or null when the request may go on.
 */
export function refuse(req: Request): Response | null {
  const host = req.headers.get('host') ?? '';
  if (!LOCAL.test(host)) return new Response('Local use only', { status: 403 });
  if (req.method === 'GET' || req.method === 'HEAD') return null;
  let origin = '';
  try {
    origin = new URL(req.headers.get('origin') ?? '').host;
  } catch {
    // A missing or odd Origin is refused below.
  }
  return origin === host ? null : new Response('Wrong origin', { status: 403 });
}
