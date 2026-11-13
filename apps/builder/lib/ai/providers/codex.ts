import path from 'node:path';
import { checkCli, CLI, cliFailure, findCommand, localBin, runCli } from '../cli';
import { outputSchema } from '../schema';
import type { AskRequest } from '../types';
import { jsonReply } from './http';
import type { Provider } from './types';

// The person's own Codex, with their own login and plan. Sources:
// https://learn.chatgpt.com/docs/non-interactive-mode (`codex exec`, prompt on stdin, `-o` last message,
// read-only sandbox by default), https://learn.chatgpt.com/docs/developer-commands?surface=cli
// (`--output-schema <file>`, `--skip-git-repo-check`, `--ephemeral`, `login status` exits 0 when signed in,
// `debug models` prints the model catalog as JSON), and `codex exec --help` of version 0.163
// (`--ignore-user-config`: the person's config, MCP servers included, is not loaded; the login still is).
// Codex has no switch that turns its shell tool off: the read-only sandbox and an empty working folder are
// what keep it from changing anything.

const LABEL = 'Codex';
const PROGRAM = 'codex';
const find = () => findCommand(PROGRAM, { extra: localBin() });

/** Our arguments. `dir` holds the schema and the reply file; `cwd` is the empty working folder. */
export function codexArgs(model: string, { dir, cwd }: { dir: string; cwd: string }): string[] {
  return [
    'exec',
    '--sandbox',
    'read-only',
    '--ephemeral',
    '--skip-git-repo-check',
    '--ignore-user-config',
    '--color',
    'never',
    '-C',
    cwd,
    '--output-schema',
    path.join(dir, 'schema.json'),
    '--output-last-message',
    path.join(dir, 'reply.txt'),
    ...(model ? [`--model=${model}`] : []),
    // The prompt comes from stdin.
    '-'
  ];
}

export const codexStdin = (req: AskRequest) => `${req.system}\n\n${req.user}`;

/** The model slugs in `codex debug models`: those it lists for people to pick, else all. */
export function catalogSlugs(stdout: string): string[] | null {
  let models: { slug?: unknown; visibility?: unknown }[];
  try {
    const parsed = JSON.parse(stdout) as { models?: unknown };
    if (!Array.isArray(parsed.models)) return null;
    models = parsed.models;
  } catch {
    return null;
  }
  const slugs = (list: typeof models) =>
    list.map((m) => m.slug).filter((s): s is string => typeof s === 'string' && !!s);
  const listed = slugs(models.filter((m) => m.visibility === 'list'));
  return listed.length ? listed : slugs(models);
}

export const codex: Provider = {
  id: 'codex',
  label: LABEL,
  kind: 'cli',
  fields: [],
  status: (s) => (s.connected ? { ready: true } : { ready: false, message: CLI.notConnected(LABEL) }),
  check: (_s, signal) => checkCli(find, ['login', 'status'], LABEL, PROGRAM, signal),
  async listModels(_s, signal) {
    const cmd = find();
    if (!cmd) return { ok: false, message: CLI.notInstalled(LABEL, PROGRAM) };
    // The catalog is large (about 650 KB).
    const r = await runCli(cmd, { args: () => ['debug', 'models'], signal, maxBytes: 8_000_000 });
    const slugs = r.ok && r.code === 0 ? catalogSlugs(r.stdout) : null;
    return slugs?.length
      ? { ok: true, models: slugs }
      : { ok: false, message: `${LABEL} did not give a model list. Type a model id.` };
  },
  async ask(req, s, signal) {
    const cmd = find();
    if (!cmd) return { ok: false, status: 502, message: CLI.notInstalled(LABEL, PROGRAM) };
    const r = await runCli(cmd, {
      args: (paths) => codexArgs(s.model, paths),
      stdin: codexStdin(req),
      signal,
      // Strict form, as OpenAI's structured output takes it; the caller drops the nulls.
      files: { 'schema.json': JSON.stringify(outputSchema(req.schema, true)) },
      read: ['reply.txt']
    });
    if (!r.ok || r.code !== 0) return cliFailure(r, LABEL, PROGRAM, r.ok ? r.stdout : '');
    const text = r.files['reply.txt']?.trim() || r.stdout.trim();
    return text ? jsonReply({ ok: true, text }) : { ok: false, status: 502, message: 'The AI reply was empty.' };
  }
};
