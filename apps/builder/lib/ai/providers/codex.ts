import path from 'node:path';
import { checkCli, CLI, cliFailure, type Command, findCommand, localBin, runCli } from '../cli';
import { outputSchema } from '../schema';
import type { AskRequest } from '../types';
import { jsonReply } from './http';
import type { Provider } from './types';

// The person's own Codex, with their own login and plan. Sources:
// https://learn.chatgpt.com/docs/non-interactive-mode (`codex exec`, prompt on stdin, `-o` last message,
// read-only sandbox by default), https://learn.chatgpt.com/docs/developer-commands?surface=cli
// (`--output-schema <file>`, `--skip-git-repo-check`, `--ephemeral`, `login status` exits 0 when signed in,
// `debug models` prints the model catalog as JSON), and `codex exec --help` of version 0.163
// (`--ignore-user-config`: "Do not load `$CODEX_HOME/config.toml`; auth still uses `CODEX_HOME`";
// `--ignore-rules`: "Do not load user or project execpolicy `.rules` files"; `--disable <FEATURE>`;
// `-c key=value` config overrides).
// Every feature `codex features list` reports as on (the shell, apps, plugins, hooks, browser and computer
// use, and more) is turned off with `--disable`, fail closed: when the list cannot be read, nothing runs.
// Config keys from https://learn.chatgpt.com/docs/config-file/config-reference: `web_search = "disabled"`
// removes the web search tool, `project_doc_max_bytes = 0` stops the project AGENTS.md (the global
// `$CODEX_HOME/AGENTS.md` still loads), `skills.bundled.enabled = false` drops the bundled skills.
// Not every tool goes: Codex adds `apply_patch` for any model that names a patch tool type, with no feature
// or switch to drop it, so the read-only sandbox is a required layer: it is what stops file writes. The
// empty working folder means no project files are in view.
// The list is read again with the `--disable` flags: a feature still on then refuses the run, except one
// that is `removed` (it does nothing) or `unified_exec`, which the reference says cannot be turned off
// ("User opt-outs are ignored"); it is how commands run, and `shell_tool` off is what removes the commands.

const LABEL = 'Codex';
const PROGRAM = 'codex';
const find = () => findCommand(PROGRAM, { extra: localBin() });

// A name may have a dot (`guardianv2.thread_context`); never a leading dash.
const FEATURE_LINE = /^([a-z][a-z0-9_.]*)\s+(\S.*?)\s+(true|false)\s*$/;
/** On whatever is asked: see above. */
const ALWAYS_ON = new Set(['unified_exec']);

/** `codex features list` as `{ name, stage, on }` lines, or null when a line is not that. */
function featureLines(stdout: string) {
  const lines = stdout.split(/\r?\n/).filter((l) => l.trim());
  const out: { name: string; stage: string; on: boolean }[] = [];
  for (const line of lines) {
    const m = FEATURE_LINE.exec(line);
    if (!m) return null;
    out.push({ name: m[1]!, stage: m[2]!, on: m[3] === 'true' });
  }
  return out.length ? out : null;
}

/** The features `codex features list` reports as on (`name  stage  true`), or null when a line is not that. */
export function enabledFeatures(stdout: string): string[] | null {
  return (
    featureLines(stdout)
      ?.filter((f) => f.on)
      .map((f) => f.name) ?? null
  );
}

/**
 * After `--disable`: the features still on that would matter, or null when the list cannot be read or does
 * not show `shell_tool` as a live feature that is off (if it is renamed or removed, we no longer know).
 */
export function stillOn(stdout: string): string[] | null {
  const lines = featureLines(stdout);
  if (!lines?.some((f) => f.name === 'shell_tool' && f.stage !== 'removed' && !f.on)) return null;
  return lines.filter((f) => f.on && f.stage !== 'removed' && !ALWAYS_ON.has(f.name)).map((f) => f.name);
}

export const FEATURES_UNKNOWN = `${LABEL} could not confirm that its shell tool and add-ons are turned off, so it was not run. Update Codex, then try again.`;

/** Only `exec` takes this: `features list` refuses it (exit 2, "unexpected argument"). */
const IGNORE_USER_CONFIG = ['--ignore-user-config'];
/** The config overrides both `exec` and `features list` get. */
const CONFIG_OVERRIDES = [
  '-c',
  'web_search="disabled"',
  '-c',
  'project_doc_max_bytes=0',
  '-c',
  'skills.bundled.enabled=false'
];

/**
 * The features to turn off. `features list` cannot ignore the user config as `exec` does, so it is read twice:
 * with an empty CODEX_HOME (what `--ignore-user-config` sees) and with the person's own. Every feature on in
 * either is turned off (turning off one that is off does nothing), and both must then show nothing left on.
 * Read on every run, not cached: the person's Codex files can change between runs.
 */
async function featuresOn(cmd: Command, signal: AbortSignal): Promise<string[] | null> {
  const list = (disable: string[], emptyHome: boolean) =>
    runCli(cmd, {
      args: () => ['features', 'list', ...CONFIG_OVERRIDES, ...disable.flatMap((name) => ['--disable', name])],
      ...(emptyHome && { env: ({ cwd }: { cwd: string }) => ({ CODEX_HOME: cwd }) }),
      signal,
      maxBytes: 200_000
    });
  const on = new Set<string>();
  for (const emptyHome of [true, false]) {
    const r = await list([], emptyHome);
    const names = r.ok && r.code === 0 ? enabledFeatures(r.stdout) : null;
    if (!names) return null;
    for (const name of names) on.add(name);
  }
  for (const emptyHome of [true, false]) {
    const check = await list([...on], emptyHome);
    const left = check.ok && check.code === 0 ? stillOn(check.stdout) : null;
    if (!left || left.length) return null;
  }
  return [...on];
}

/** Our arguments. `dir` holds the schema and the reply file; `cwd` is the empty working folder. */
export function codexArgs(model: string, { dir, cwd }: { dir: string; cwd: string }, disable: string[]): string[] {
  return [
    'exec',
    '--sandbox',
    'read-only',
    '--ephemeral',
    '--skip-git-repo-check',
    '--ignore-rules',
    ...IGNORE_USER_CONFIG,
    ...CONFIG_OVERRIDES,
    ...disable.flatMap((name) => ['--disable', name]),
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
    const disable = await featuresOn(cmd, signal);
    if (!disable)
      return {
        ok: false,
        status: signal.aborted ? 499 : 502,
        message: signal.aborted ? CLI.stopped(LABEL) : FEATURES_UNKNOWN
      };
    const r = await runCli(cmd, {
      args: (paths) => codexArgs(s.model, paths, disable),
      stdin: codexStdin(req),
      signal,
      // Strict form, as OpenAI's structured output takes it; the caller drops the nulls.
      files: { 'schema.json': JSON.stringify(outputSchema(req.schema, true)) },
      read: ['reply.txt']
    });
    if (!r.ok || r.code !== 0) return cliFailure(r, LABEL, PROGRAM);
    const text = r.files['reply.txt']?.trim() || r.stdout.trim();
    return text ? jsonReply({ ok: true, text }) : { ok: false, status: 502, message: 'The AI reply was empty.' };
  }
};
