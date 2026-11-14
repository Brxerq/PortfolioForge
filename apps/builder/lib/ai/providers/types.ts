import type { AskRequest, AskResult } from '../types';

/**
 * What one provider has saved in the local settings file. A field it does not use is ''. `connected`: a
 * program on this computer passed its check (installed, signed in) when the person pressed Connect.
 */
export type ProviderSettings = { key: string; model: string; baseUrl: string; connected?: boolean };

export type ModelList = { ok: true; models: string[] } | { ok: false; message: string; status?: number };

/**
 * One way to reach a model. Server only: a provider may read the key and call the network or a program.
 * One file in this folder is one provider; `index.ts` lists them.
 */
export type Provider = {
  id: string;
  /** Shown on screen wherever something is about to be sent. */
  label: string;
  /** `key`: an API reached with the person's own key. `cli`: a program on this computer with its own login. */
  kind: 'cli' | 'key';
  /** What the person must fill in to connect. */
  fields: ('key' | 'baseUrl')[];
  /**
   * The model used until the person picks one. Only the test provider has one: a real provider's models
   * come from its own list, and with none picked a program uses its own default.
   */
  defaultModel?: string;
  /** Base URLs the person may pick from, for a provider with a `baseUrl` field. */
  presets?: { label: string; baseUrl: string }[];
  /** Whether a request can be sent now, and if not, what the person has to do first. No network, no program. */
  status(settings: ProviderSettings): { ready: boolean; message?: string };
  /** For a program: whether it is installed and signed in. Run when the person presses Connect. */
  check?(settings: ProviderSettings, signal: AbortSignal): Promise<{ ok: true } | { ok: false; message: string }>;
  /** The model ids the person may pick. Called on a button press only. */
  listModels(settings: ProviderSettings, signal: AbortSignal): Promise<ModelList>;
  /**
   * Sends one request, once (no retry), and returns the reply as parsed JSON. It does not check the reply
   * against the schema: the caller does. When `signal` aborts it stops (an HTTP request is aborted, a
   * program is killed) and returns a failure; the route says whether that was a Cancel or the time limit.
   * Its messages are our own words: never the key, never the provider's error text.
   */
  ask(request: AskRequest, settings: ProviderSettings, signal: AbortSignal): Promise<AskResult>;
};
