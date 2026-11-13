import { checkCli, CLI, cliFailure, findCommand, localBin, runCli } from '../cli';
import type { AskRequest } from '../types';
import { jsonPrompt, jsonReply } from './http';
import type { Provider } from './types';

// The person's own Claude Code, with their own login and plan. Sources:
// https://code.claude.com/docs/en/headless (print mode, `--output-format json` gives `result`),
// https://code.claude.com/docs/en/cli-reference (`--model` aliases, `auth status` exits 0 when signed in),
// and `claude --help` of version 2.1 (`--tools ""` turns every tool off, `--safe-mode`, `--strict-mcp-config`).
// Not `--bare`: it ignores the subscription login. Not `--json-schema`: an inline schema can pass the
// Windows command line limit, so the schema rides on stdin and the reply is checked the same way.

const LABEL = 'Claude';
const PROGRAM = 'claude';
/** The aliases the docs list, for when `claude --help` names none. They are aliases, not model ids. */
const ALIASES = ['default', 'sonnet', 'opus', 'haiku', 'fable'];

// The native installer puts claude.exe in ~/.local/bin, which may not be on the builder's PATH.
const find = () => findCommand(PROGRAM, { extra: localBin() });

/** Our arguments. The prompt is on stdin; the short argument only says so. Every tool is off. */
export function claudeArgs(model: string): string[] {
  return [
    '-p',
    'Follow the instructions on stdin. Reply with JSON only.',
    '--output-format',
    'json',
    // Variadic: "" turns every tool off; the next flag ends the list.
    '--tools',
    '',
    '--permission-mode',
    'dontAsk',
    '--max-turns',
    '1',
    '--no-session-persistence',
    // The person's hooks, plugins, CLAUDE.md and MCP servers stay out of it; the login still works.
    '--safe-mode',
    '--strict-mcp-config',
    '--system-prompt',
    'You return one JSON value and nothing else. You have no tools.',
    ...(model ? [`--model=${model}`] : [])
  ];
}

export const claudeStdin = (req: AskRequest) => `${req.system}\n\n${jsonPrompt(req)}`;

/** The aliases `claude --help` names under `--model`, like 'fable', 'opus' or 'sonnet'. */
export function helpAliases(help: string): string[] {
  const part = /--model <\w+>([\s\S]*?)\n\s{2}-/.exec(help)?.[1] ?? '';
  return [...part.matchAll(/'([a-z][\w.-]*)'/g)].map((m) => m[1]!);
}

/** `{ result }` of `--output-format json`, or why there is none. */
export function claudeText(stdout: string): { ok: true; text: string } | { ok: false; message: string; said: string } {
  let out: { is_error?: unknown; subtype?: unknown; result?: unknown };
  try {
    out = JSON.parse(stdout);
  } catch {
    return { ok: false, message: 'Claude sent a reply that could not be read.', said: '' };
  }
  const result = typeof out.result === 'string' ? out.result : '';
  if (out.is_error === true || (out.subtype !== undefined && out.subtype !== 'success'))
    return { ok: false, message: '', said: result };
  return result ? { ok: true, text: result } : { ok: false, message: 'The AI reply was empty.', said: '' };
}

export const claude: Provider = {
  id: 'claude',
  label: LABEL,
  kind: 'cli',
  fields: [],
  status: (s) => (s.connected ? { ready: true } : { ready: false, message: CLI.notConnected(LABEL) }),
  check: (_s, signal) => checkCli(find, ['auth', 'status'], LABEL, PROGRAM, signal),
  async listModels(_s, signal) {
    const cmd = find();
    if (!cmd) return { ok: false, message: CLI.notInstalled(LABEL, PROGRAM) };
    const r = await runCli(cmd, { args: () => ['--help'], signal, maxBytes: 200_000 });
    const named = r.ok ? helpAliases(r.stdout) : [];
    return { ok: true, models: named.length ? ['default', ...named.filter((a) => a !== 'default')] : ALIASES };
  },
  async ask(req, s, signal) {
    const cmd = find();
    if (!cmd) return { ok: false, status: 502, message: CLI.notInstalled(LABEL, PROGRAM) };
    const r = await runCli(cmd, { args: () => claudeArgs(s.model), stdin: claudeStdin(req), signal });
    if (!r.ok) return cliFailure(r, LABEL, PROGRAM);
    const text = claudeText(r.stdout);
    if (text.ok) return jsonReply(text);
    if (text.message && r.code === 0) return { ok: false, status: 502, message: text.message };
    return cliFailure(r, LABEL, PROGRAM, text.ok ? '' : text.said);
  }
};
