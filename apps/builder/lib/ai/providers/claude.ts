import { checkCli, CLI, cliFailure, findCommand, localBin, runCli } from '../cli';
import type { AskRequest } from '../types';
import { jsonPrompt, jsonReply } from './http';
import type { Provider } from './types';

// The person's own Claude Code, with their own login and plan. Sources:
// https://code.claude.com/docs/en/headless (print mode, `--output-format json` gives `result`),
// https://code.claude.com/docs/en/cli-reference (`--model` aliases, `auth status` exits 0 when signed in),
// and `claude --help` of version 2.1 (`--tools ""` turns every tool off, `--disallowedTools <tools...>`,
// `--setting-sources <sources>` of user, project, local, `--safe-mode`, `--strict-mcp-config`; there is no
// `--max-turns`, and with no tools there is one turn).
// Not `--bare`: it ignores the subscription login. Not `--json-schema`: an inline schema can pass the
// Windows command line limit, so the schema rides on stdin and the reply is checked the same way.

const LABEL = 'Claude';
const PROGRAM = 'claude';
/** The aliases the docs list, for when `claude --help` names none. They are aliases, not model ids. */
const ALIASES = ['default', 'sonnet', 'opus', 'haiku', 'fable'];

/** Claude Code's built-in tools, from the table in https://code.claude.com/docs/en/tools-reference. */
export const BUILT_IN_TOOLS = [
  'Agent',
  'Artifact',
  'AskUserQuestion',
  'Bash',
  'CronCreate',
  'CronDelete',
  'CronList',
  'Edit',
  'EndConversation',
  'EnterPlanMode',
  'EnterWorktree',
  'ExitPlanMode',
  'ExitWorktree',
  'Glob',
  'Grep',
  'LSP',
  'ListAgents',
  'ListMcpResourcesTool',
  'Monitor',
  'NotebookEdit',
  'PowerShell',
  'PushNotification',
  'Read',
  'ReadMcpResourceTool',
  'RemoteTrigger',
  'ReportFindings',
  'ScheduleWakeup',
  'SendFeedback',
  'SendMessage',
  'SendUserFile',
  'ShareOnboardingGuide',
  'Skill',
  'SubagentHandback',
  // The older name of Agent.
  'Task',
  'TaskCreate',
  'TaskGet',
  'TaskList',
  'TaskOutput',
  'TaskStop',
  'TaskUpdate',
  'TodoWrite',
  'ToolSearch',
  'WaitForMcpServers',
  'WebFetch',
  'WebSearch',
  'Workflow',
  'Write'
];

// The native installer puts claude.exe in ~/.local/bin, which may not be on the builder's PATH.
const find = () => findCommand(PROGRAM, { extra: localBin() });

export const CLAUDE_SETTINGS = JSON.stringify({ claudeMdExcludes: ['**'] });

/**
 * Set for the run: "Set to `1` to prevent loading any CLAUDE.md memory files into context, including user,
 * project, and auto memory files" (https://code.claude.com/docs/en/env-vars).
 */
export const CLAUDE_ENV = { CLAUDE_CODE_DISABLE_CLAUDE_MDS: '1' };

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
    // A second guard: the built-in tools by name, in case `--tools ""` ever stops meaning none.
    // and every MCP tool (cli-reference, `--tools` row: 'to deny those too, use --disallowedTools "mcp__*"').
    '--disallowedTools',
    ...BUILT_IN_TOOLS,
    'mcp__*',
    '--permission-mode',
    'dontAsk',
    '--no-session-persistence',
    // The person's hooks, plugins, CLAUDE.md and MCP servers stay out of it; the login still works.
    '--safe-mode',
    '--strict-mcp-config',
    // Only the project settings, and the project is the empty temp folder: not the person's user settings.
    '--setting-sources',
    'project',
    // No CLAUDE.md, AGENTS.md or .claude/rules from the folders above the temp folder: `claudeMdExcludes`
    // skips them, AGENTS.md included (https://code.claude.com/docs/en/memory, "Exclude specific CLAUDE.md
    // files" and "When Claude Code reads AGENTS.md"). Managed CLAUDE.md cannot be excluded.
    '--settings',
    CLAUDE_SETTINGS,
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

/**
 * `{ result }` of `--output-format json`, or why there is none. `apiError` is the program's own words when it set
 * `terminal_reason: "api_error"` (for example an expired sign-in): the program writes that field, not the model,
 * and with an API error no model reply exists.
 */
export function claudeText(
  stdout: string
): { ok: true; text: string } | { ok: false; message: string; apiError?: string } {
  let out: { is_error?: unknown; subtype?: unknown; result?: unknown; terminal_reason?: unknown };
  try {
    out = JSON.parse(stdout);
  } catch {
    return { ok: false, message: 'Claude sent a reply that could not be read.' };
  }
  const result = typeof out.result === 'string' ? out.result : '';
  if (out.is_error === true || (out.subtype !== undefined && out.subtype !== 'success'))
    return { ok: false, message: '', ...(out.terminal_reason === 'api_error' && { apiError: result }) };
  return result ? { ok: true, text: result } : { ok: false, message: 'The AI reply was empty.' };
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
    const r = await runCli(cmd, {
      args: () => claudeArgs(s.model),
      env: () => CLAUDE_ENV,
      stdin: claudeStdin(req),
      signal
    });
    if (!r.ok) return cliFailure(r, LABEL, PROGRAM);
    const text = claudeText(r.stdout);
    if (text.ok) return jsonReply(text);
    if (text.message && r.code === 0) return { ok: false, status: 502, message: text.message };
    // An API error (an expired sign-in, a usage limit) comes on stdout, not stderr: read it like stderr.
    if (!text.ok && text.apiError)
      return cliFailure(
        {
          ...r,
          stderr: `${r.stderr}
${text.apiError}`
        },
        LABEL,
        PROGRAM
      );
    return cliFailure(r, LABEL, PROGRAM);
  }
};
