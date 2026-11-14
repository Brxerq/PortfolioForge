'use client';
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { TextField } from '@portfolioforge/ui';
import {
  askServer,
  forgetOldKey,
  listModels,
  oldStoredKey,
  saveAiSettings,
  useAiSettings,
  useSeconds
} from '../lib/ai/client';
import type { Proposal, Proposed } from '../lib/ai/propose';
import type { Ask } from '../lib/ai/types';
import type { PublicProvider, PublicSettings } from '../lib/settings';
import './ai-connect.css';

const FILE = '.portfolioforge.local.json';

/** The provider in use, as the screen names it: its label, and the host when it has its own base URL. */
function providerName(settings: PublicSettings) {
  const current = settings.providers.find((p) => p.id === settings.provider)!;
  let host = '';
  try {
    host = current.baseUrl ? ` (${new URL(current.baseUrl).host})` : '';
  } catch {
    // A base URL that is not a URL names no host.
  }
  return { current, name: `${current.label}${host}` };
}

/**
 * A key an older version kept in this browser: checked once when the builder loads, and offered to be moved
 * into the settings file or deleted. Shown at the top of the builder, so it is seen without opening the AI helper.
 */
export function OldKey() {
  const { settings } = useAiSettings();
  const [old, setOld] = useState<ReturnType<typeof oldStoredKey>>(null);
  const [error, setError] = useState('');
  useEffect(() => setOld(oldStoredKey()), []);
  if (!old || !settings) return null;
  const known = settings.providers.find((p) => p.id === old.provider && p.fields.includes('key'));
  const done = () => {
    forgetOldKey();
    setOld(null);
  };
  return (
    <div className="pf-ai-old-key" role="group" aria-label="API key from an older version">
      <p>
        This browser holds an API key from an older version{known ? ` (${known.label})` : ''}. Keys are now kept in{' '}
        <code>{FILE}</code> on this computer, not in the browser.
      </p>
      <div className="pf-actions">
        {known && (
          <button
            type="button"
            className="pf-button"
            data-primary=""
            onClick={async () => {
              const failed = await saveAiSettings({ provider: known.id, key: old.key });
              if (failed) setError(failed);
              else done();
            }}
          >
            Move the key
          </button>
        )}
        <button type="button" className="pf-button" onClick={done}>
          Delete it from this browser
        </button>
      </div>
      {error && (
        <p className="pf-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** A model server on this computer over plain http, as the server checks it (`isLocalHttp` in providers/http.ts). */
const isLocalHttp = (url: string) => {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  } catch {
    return false;
  }
};

/**
 * Whether the provider can be used: a program that passed Connect, or an API with its key. Only a model
 * server on this computer may take no key. The model is picked below, so it does not count here.
 */
const isConnected = (p: PublicProvider) =>
  p.kind === 'cli' ? p.ready : p.hasKey || (p.fields.includes('baseUrl') && isLocalHttp(p.baseUrl));

/**
 * The connection: Claude or Codex (the person's own program and login on this computer), or an API key.
 * Says which one is connected, with Connect or Save and Disconnect, and the model to use.
 */
export function AiConnect() {
  const id = useId();
  const { settings, error } = useAiSettings();
  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const stateLine = useRef<HTMLParagraphElement>(null);
  if (!settings)
    return error ? (
      <p className="pf-field-error" role="alert">
        {error}
      </p>
    ) : (
      <p className="pf-field-hint">Reading the settings…</p>
    );
  const { current, name } = providerName(settings);
  const { label } = current;
  const programs = settings.providers.filter((p) => p.kind === 'cli');
  const apis = settings.providers.filter((p) => p.kind === 'key');
  const connected = isConnected(current);
  const dirty = !!key || (baseUrl !== null && baseUrl !== current.baseUrl);
  // Buttons are off by aria-disabled while a save runs, so they keep focus; a press then does nothing.
  const save = async (patch: Parameters<typeof saveAiSettings>[0], done: string) => {
    if (busy) return false;
    setBusy(true);
    const failed = await saveAiSettings(patch);
    setBusy(false);
    setNote(failed ? { ok: false, text: failed } : { ok: true, text: done });
    if (failed) return false;
    setBaseUrl(null);
    setKey('');
    return true;
  };
  const choose = (provider: string) => {
    // Before anything is cleared: a press while a save runs must not drop the typed key.
    if (busy || provider === current.id) return;
    setNote(null);
    setBaseUrl(null);
    setKey('');
    void save({ provider }, '');
  };
  return (
    <div className="pf-ai-settings">
      <div className="pf-field">
        <span id={`${id}-with`} className="pf-ai-label">
          Connect with
        </span>
        <div className="pf-ai-choices" role="group" aria-labelledby={`${id}-with`}>
          {programs.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pf-button"
              aria-pressed={p.id === current.id}
              aria-disabled={busy}
              onClick={() => choose(p.id)}
            >
              {p.label}
              {p.id === 'codex' && (
                <>
                  {' '}
                  <span className="pf-ai-tag">Experimental</span>
                </>
              )}
            </button>
          ))}
          {apis.length > 0 && (
            <button
              type="button"
              className="pf-button"
              aria-pressed={current.kind === 'key'}
              aria-disabled={busy}
              onClick={() => choose(current.kind === 'key' ? current.id : (apis.find((p) => p.hasKey) ?? apis[0]!).id)}
            >
              API key
            </button>
          )}
        </div>
      </div>
      <p ref={stateLine} className="pf-ai-state" tabIndex={-1} data-connected={connected ? '' : undefined}>
        {connected ? `Connected: ${name}` : `Not connected: ${name}`}
      </p>
      {current.kind === 'cli' && current.canConnect && (
        <p className="pf-field-hint">
          Uses the {label} program on this computer, with its own sign-in, in a new empty folder. Connect checks only
          that {label} is signed in: it cannot tell a subscription from an API key set up in {label}.{' '}
          {current.id === 'codex'
            ? 'Codex runs in its read-only sandbox, so it cannot change files. Its shell tool and add-ons are turned off.'
            : `${label} runs with every tool turned off.`}
        </p>
      )}
      {current.kind === 'key' && apis.length > 1 && (
        <div className="pf-field">
          <label htmlFor={`${id}-provider`}>Provider</label>
          <select
            id={`${id}-provider`}
            className="pf-select"
            value={current.id}
            disabled={busy}
            onChange={(e) => choose(e.target.value)}
          >
            {apis.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {current.fields.includes('baseUrl') && (
        <>
          {!!current.presets?.length && (
            <div className="pf-field">
              <label htmlFor={`${id}-preset`}>Host</label>
              <select
                id={`${id}-preset`}
                className="pf-select"
                value={current.presets.find((p) => p.baseUrl === (baseUrl ?? current.baseUrl))?.baseUrl ?? ''}
                disabled={busy}
                onChange={(e) => setBaseUrl(e.target.value)}
              >
                <option value="">Other (type the base URL)</option>
                {current.presets.map((p) => (
                  <option key={p.baseUrl} value={p.baseUrl}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          <TextField
            label="Base URL"
            hint="An https:// address, or http://localhost or http://127.0.0.1 for a model on this computer. Requests and your key go to this host only."
            value={baseUrl ?? current.baseUrl}
            maxLength={300}
            onChange={setBaseUrl}
          />
        </>
      )}
      {current.fields.includes('key') && (
        <div className="pf-field">
          <label htmlFor={`${id}-key`}>API key</label>
          <input
            id={`${id}-key`}
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={key}
            aria-describedby={`${id}-key-hint`}
            onChange={(e) => setKey(e.target.value.trim())}
          />
          <p id={`${id}-key-hint`} className="pf-field-hint">
            {current.hasKey
              ? `A key${current.keyLast4 ? ` ending in ${current.keyLast4}` : ''} is saved. Type a new one to replace it.`
              : `Your own ${label} API key${current.fields.includes('baseUrl') ? ' (none for a model on this computer)' : ''}.`}{' '}
            Save writes it to {FILE} on this computer. It is never in your portfolio, the site or this browser.
          </p>
        </div>
      )}
      <div className="pf-actions">
        {current.kind === 'key' && (
          <button
            type="button"
            className="pf-button"
            aria-disabled={!dirty || busy}
            onClick={() =>
              dirty && save({ provider: current.id, baseUrl: baseUrl ?? undefined, key: key || undefined }, 'Saved.')
            }
          >
            Save
          </button>
        )}
        {current.canConnect && !connected && (
          <button
            type="button"
            className="pf-button"
            data-primary=""
            aria-disabled={busy}
            onClick={async () => {
              // The Connect button goes away; focus moves to the line that says it is connected.
              if (await save({ provider: current.id, connect: true }, `${label} is connected.`))
                stateLine.current?.focus();
            }}
          >
            {busy ? 'Checking…' : 'Connect'}
          </button>
        )}
        {(current.kind === 'key' ? current.hasKey : current.canConnect && connected) && (
          <button
            type="button"
            className="pf-button"
            aria-disabled={busy}
            onClick={async () => {
              // Disconnect goes away; focus moves to the line that says it is not connected.
              if (
                await save(
                  { provider: current.id, disconnect: true },
                  current.kind === 'key' ? 'The key is removed.' : `${label} is disconnected.`
                )
              )
                stateLine.current?.focus();
            }}
          >
            Disconnect
          </button>
        )}
      </div>
      {note?.ok === false ? (
        <p className="pf-field-error" role="alert">
          {note.text}
        </p>
      ) : (
        <p className="pf-field-hint" role="status">
          {note?.text}
        </p>
      )}
      <ModelPick key={current.id} provider={current} onSaved={() => setNote({ ok: true, text: 'Model saved.' })} />
    </div>
  );
}

/**
 * The model: picked from the provider's own list (fetched on a button press), or typed when the list cannot
 * be had. With none picked, a program uses its own default.
 */
function ModelPick({ provider, onSaved }: { provider: PublicProvider; onSaved: () => void }) {
  const id = useId();
  const [list, setList] = useState<Awaited<ReturnType<typeof listModels>> | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (model: string) => {
    const failed = await saveAiSettings({ provider: provider.id, model });
    setError(failed ?? '');
    if (failed) return;
    setTyped(null);
    onSaved();
  };
  const fetchList = async () => {
    setBusy(true);
    const r = await listModels(provider.id, list !== null);
    setBusy(false);
    setList(r);
    // An API needs a model: with none picked yet, the first in its list.
    if (r.ok && !provider.model && provider.kind === 'key' && r.models[0]) await pick(r.models[0]);
  };
  const shown = provider.model || (provider.kind === 'cli' ? `${provider.label}'s own default` : 'none picked');
  return (
    <div className="pf-ai-model">
      {list?.ok ? (
        <div className="pf-field">
          <label htmlFor={`${id}-model`}>Model</label>
          <select
            id={`${id}-model`}
            className="pf-select"
            value={provider.model}
            onChange={(e) => void pick(e.target.value)}
          >
            {provider.kind === 'cli' && <option value="">{provider.label}&apos;s own default</option>}
            {!provider.model && provider.kind === 'key' && <option value="">Pick a model</option>}
            {provider.model && !list.models.includes(provider.model) && (
              <option value={provider.model}>{provider.model}</option>
            )}
            {list.models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="pf-ai-label">Model: {shown}</p>
      )}
      <div className="pf-actions">
        <button type="button" className="pf-button" disabled={busy} onClick={fetchList}>
          {busy ? 'Listing…' : list ? 'Refresh' : 'List models'}
        </button>
      </div>
      {list && !list.ok && (
        <p className="pf-field-error" role="alert">
          The model list could not be read. {list.message}
        </p>
      )}
      {/* A program's list holds aliases only, so it may always take a typed id. */}
      {((list && !list.ok) || provider.kind === 'cli') && (
        <>
          <TextField
            label="Model id"
            hint={`A model id ${provider.label} takes, as its own docs name it.`}
            value={typed ?? provider.model}
            maxLength={120}
            onChange={setTyped}
          />
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              disabled={typed === null || typed === provider.model}
              onClick={() => void pick(typed ?? '')}
            >
              Use this model
            </button>
          </div>
        </>
      )}
      {error && (
        <p className="pf-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Whether the AI in use can take a request: undefined while the settings are read. */
export function useAiReady() {
  const { settings } = useAiSettings();
  return settings?.providers.find((p) => p.id === settings.provider)?.ready;
}

/** In place of a send button when no AI is connected: Connect is in the AI helper step, so this goes there. */
export function ConnectFirst({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <div className="pf-actions">
        <button type="button" className="pf-button" onClick={onOpen}>
          Connect an AI
        </button>
      </div>
      <p className="pf-field-hint">No AI is connected. This opens the AI helper step.</p>
    </>
  );
}

/**
 * One request at a time, started by a button, with Cancel. `run` gets the `ask` that sends to the provider
 * the screen names, and returns the proposal, or nothing when it failed (the error shows) or was cancelled.
 */
type Sent<T> = { ok: true; proposal: T } | Exclude<Proposed, { ok: true }>;

export function useSend() {
  const { settings } = useAiSettings();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef<AbortController | null>(null);
  // Leaving the screen stops the request too: nobody is there to read the reply.
  useEffect(() => () => running.current?.abort(), []);
  /** `T` is what a success carries in `proposal`: a proposal unless the caller says otherwise. */
  const run = async <T = Proposal,>(
    work: (ask: Ask, signal: AbortSignal) => Promise<Sent<T>>
  ): Promise<T | undefined> => {
    if (!settings || running.current) return undefined;
    const control = new AbortController();
    running.current = control;
    setBusy(true);
    setError('');
    let r: Sent<T>;
    try {
      r = await work(askServer(settings), control.signal);
    } catch (e) {
      // A throw must not leave the request marked as running: every later send would be refused.
      r = { ok: false, message: e instanceof Error ? e.message : 'The request failed.' };
    } finally {
      running.current = null;
      setBusy(false);
    }
    if (r.ok) return r.proposal;
    if (!r.cancelled && !control.signal.aborted) setError(r.message);
    return undefined;
  };
  return { busy, error, setError, run, cancel: () => running.current?.abort() };
}

/**
 * The send button, Cancel while it waits, and the line that says what goes where. The button is off by
 * `aria-disabled`, not `disabled`, so it keeps focus while it waits; `sendRef` lets the caller focus it.
 */
export function SendButton({
  busy,
  disabled,
  what,
  also,
  note,
  onClick,
  onCancel,
  sendRef,
  children
}: {
  busy: boolean;
  disabled: boolean;
  /** What is sent, for "This sends ... to ...". */
  what: string;
  /** What also goes along, to read: said after the provider's name. */
  also?: string;
  /** Said beside the seconds while it waits, for example why it waits longer; a new note restarts the count. */
  note?: string;
  onClick: () => void;
  onCancel: () => void;
  sendRef?: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
}) {
  const { settings, error } = useAiSettings();
  const own = useRef<HTMLButtonElement>(null);
  const button = sendRef ?? own;
  // Shown beside the button, not in the status line, which would read it out every second.
  const seconds = useSeconds(busy, note);
  if (!settings) return <p className="pf-field-hint">{error || 'Reading the settings…'}</p>;
  const { current, name } = providerName(settings);
  const off = busy || disabled || !current.ready;
  return (
    <>
      <div className="pf-actions">
        <button
          ref={button}
          type="button"
          className="pf-button"
          data-primary=""
          aria-disabled={off}
          onClick={() => !off && onClick()}
        >
          {busy ? `Waiting for ${current.label}…` : children}
        </button>
        {busy && (
          <button
            type="button"
            className="pf-button"
            onClick={() => {
              onCancel();
              // Cancel goes away; focus stays on the send button.
              button.current?.focus();
            }}
          >
            Cancel
          </button>
        )}
        {busy && <span className="pf-field-hint">{note ? `${note} ${seconds} s` : `${seconds} s`}</span>}
      </div>
      <p className="pf-visually-hidden" role="status">
        {busy ? `Waiting for ${current.label}…` : ''}
      </p>
      <p className="pf-field-hint">
        {current.ready
          ? `This sends ${what} to ${name}${also ? `, with ${also}` : ''}. Nothing is sent until you press the button.`
          : (current.message ?? 'Add your API key first.')}
      </p>
    </>
  );
}
