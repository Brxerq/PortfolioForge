'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { TextField } from '@portfolioforge/ui';
import { askServer, forgetOldKey, oldStoredKey, saveAiSettings, useAiSettings } from '../lib/ai/client';
import type { Proposal, Proposed } from '../lib/ai/propose';
import type { Ask } from '../lib/ai/types';
import type { PublicSettings } from '../lib/settings';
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

/** Provider, model and the person's own API key. The key is saved in the local settings file, by the Save button. */
export function AiConnect() {
  const id = useId();
  const { settings, error } = useAiSettings();
  const [model, setModel] = useState<string | null>(null);
  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [key, setKey] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  if (!settings)
    return error ? (
      <p className="pf-field-error" role="alert">
        {error}
      </p>
    ) : (
      <p className="pf-field-hint">Reading the settings…</p>
    );
  const { current } = providerName(settings);
  const { label } = current;
  const dirty =
    !!key || (model !== null && model !== current.model) || (baseUrl !== null && baseUrl !== current.baseUrl);
  const save = async (patch: Parameters<typeof saveAiSettings>[0], done: string) => {
    const failed = await saveAiSettings(patch);
    setNote(failed ? { ok: false, text: failed } : { ok: true, text: done });
    if (failed) return;
    setModel(null);
    setBaseUrl(null);
    setKey('');
  };
  return (
    <div className="pf-ai-settings">
      <div className="pf-field">
        <label htmlFor={`${id}-provider`}>Provider</label>
        <select
          id={`${id}-provider`}
          className="pf-select"
          value={current.id}
          onChange={(e) => save({ provider: e.target.value }, 'Provider saved.')}
        >
          {settings.providers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <TextField
        label="Model"
        hint={`A model id from ${label}'s model list.`}
        value={model ?? current.model}
        maxLength={80}
        onChange={setModel}
      />
      {current.fields.includes('baseUrl') && (
        <TextField
          label="Base URL"
          hint="An https:// address. Requests and your key go to this host."
          value={baseUrl ?? current.baseUrl}
          maxLength={300}
          onChange={setBaseUrl}
        />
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
              : `Your own ${label} API key.`}{' '}
            Save writes it to {FILE} on this computer. It is never in your portfolio, the site or this browser.
          </p>
        </div>
      )}
      <div className="pf-actions">
        <button
          type="button"
          className="pf-button"
          disabled={!dirty}
          onClick={() =>
            save(
              { provider: current.id, model: model ?? undefined, baseUrl: baseUrl ?? undefined, key: key || undefined },
              'Saved.'
            )
          }
        >
          Save
        </button>
        {current.hasKey && (
          <button
            type="button"
            className="pf-button"
            onClick={() => save({ provider: current.id, disconnect: true }, 'The key is removed.')}
          >
            Disconnect
          </button>
        )}
      </div>
      <p className={note?.ok === false ? 'pf-field-error' : 'pf-field-hint'} role="status">
        {note?.text}
      </p>
    </div>
  );
}

/**
 * One request at a time, started by a button, with Cancel. `run` gets the `ask` that sends to the provider
 * the screen names, and returns the proposal, or nothing when it failed (the error shows) or was cancelled.
 */
export function useSend() {
  const { settings } = useAiSettings();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef<AbortController | null>(null);
  // Leaving the screen stops the request too: nobody is there to read the reply.
  useEffect(() => () => running.current?.abort(), []);
  const run = async (work: (ask: Ask, signal: AbortSignal) => Promise<Proposed>): Promise<Proposal | undefined> => {
    if (!settings || running.current) return undefined;
    const control = new AbortController();
    running.current = control;
    setBusy(true);
    setError('');
    const r = await work(askServer(settings), control.signal);
    running.current = null;
    setBusy(false);
    if (r.ok) return r.proposal;
    if (!r.cancelled && !control.signal.aborted) setError(r.message);
    return undefined;
  };
  return { busy, error, setError, run, cancel: () => running.current?.abort() };
}

/** The send button, Cancel while it waits, and the line that says what goes where. */
export function SendButton({
  busy,
  disabled,
  what,
  onClick,
  onCancel,
  children
}: {
  busy: boolean;
  disabled: boolean;
  /** What is sent, for "This sends ... to ...". */
  what: string;
  onClick: () => void;
  onCancel: () => void;
  children: ReactNode;
}) {
  const { settings, error } = useAiSettings();
  if (!settings) return <p className="pf-field-hint">{error || 'Reading the settings…'}</p>;
  const { current, name } = providerName(settings);
  return (
    <>
      <div className="pf-actions">
        <button
          type="button"
          className="pf-button"
          data-primary=""
          disabled={busy || disabled || !current.ready}
          onClick={onClick}
        >
          {busy ? `Waiting for ${current.label}…` : children}
        </button>
        {busy && (
          <button type="button" className="pf-button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      <p className="pf-field-hint">
        {current.ready
          ? `This sends ${what} to ${name}. Nothing is sent until you press the button.`
          : (current.message ?? 'Add your API key first.')}
      </p>
    </>
  );
}
