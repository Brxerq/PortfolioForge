import { readBody } from '../../../lib/body';
import { CV_FILE_MAX } from '../../../lib/cv/limits';
import { fileText } from '../../../lib/cv/read';
import { refuse } from '../../../lib/guard';

export const dynamic = 'force-dynamic';

const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Takes the bytes of a PDF or .docx CV and answers its text. It runs on this computer, writes nothing and
 * sends nothing on: the text goes to an AI only later, from the CV screen, on a button press.
 */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const bytes = await readBody(req, CV_FILE_MAX);
  if (!bytes) return send({ error: 'Use a file under 10 MB, or paste the text.' }, 413);
  const r = await fileText(bytes);
  return 'text' in r ? send(r) : send({ error: r.error }, r.status);
}
