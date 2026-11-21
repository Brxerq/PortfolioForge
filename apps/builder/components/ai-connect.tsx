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
import { fill, messagesNow, useT } from '../lib/i18n';
import type { Ask } from '../lib/ai/types';
import type { PublicProvider, PublicSettings } from '../lib/settings';
import { Hint } from './said';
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
  const t = useT().ai;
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
    <div className="pf-ai-old-key" data-own-undo role="group" aria-label={t.oldKeyGroup}>
      <p>
        {fill(t.oldKey, { provider: known ? ` (${known.label})` : '' })} <code>{FILE}</code> {t.oldKeyWhere}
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
            {t.moveKey}
          </button>
        )}
        <button type="button" className="pf-button" onClick={done}>
          {t.deleteKey}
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
 * Says which one is connected, with Connect or Save and Disconnect, and the model to use. The choices stay in view,
 * so another provider is one press away. Once connected it folds to them, that line, the model and "Connection
 * settings", which opens the rest again. `brief` is the form beside a send button: Disconnect is behind
 * "Connection settings" there too.
 */
export function AiConnect({ brief = false }: { brief?: boolean }) {
  const t = useT().ai;
  const id = useId();
  const { settings, error } = useAiSettings();
  const [changing, setChanging] = useState(false);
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
      <p className="pf-field-hint">{t.readingSettings}</p>
    );
  const { current, name } = providerName(settings);
  const { label } = current;
  const programs = settings.providers.filter((p) => p.kind === 'cli');
  const apis = settings.providers.filter((p) => p.kind === 'key');
  const connected = isConnected(current);
  const folded = connected && !changing;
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
  // A Save or Connect that worked folds the screen; focus moves to the line that says it is connected.
  const saveAndFold = async (patch: Parameters<typeof saveAiSettings>[0], done: string) => {
    if (!(await save(patch, done))) return;
    setChanging(false);
    stateLine.current?.focus();
  };
  const model = (
    <ModelPick key={listKey(current)} provider={current} onSaved={() => setNote({ ok: true, text: t.modelSaved })} />
  );
  const choose = (provider: string) => {
    // Before anything is cleared: a press while a save runs must not drop the typed key.
    if (busy || provider === current.id) return;
    setNote(null);
    setBaseUrl(null);
    setKey('');
    void save({ provider }, '');
  };
  return (
    <div className="pf-ai-settings" data-own-undo data-brief={brief && folded ? '' : undefined}>
      {/* Always shown: with one connected, the others must still be easy to find and switch to. */}
      <div className="pf-field">
        <span id={`${id}-with`} className="pf-ai-label">
          {t.connectWith}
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
                  <span className="pf-ai-tag">{t.experimental}</span>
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
              {t.apiKey}
            </button>
          )}
        </div>
      </div>
      <p ref={stateLine} className="pf-ai-state" tabIndex={-1} data-connected={connected ? '' : undefined}>
        {fill(connected ? t.connected : t.notConnected, { name })}
      </p>
      {folded && model}
      {!folded && current.kind === 'cli' && current.canConnect && (
        <p className="pf-field-hint">
          {fill(t.program, { label })} {current.id === 'codex' ? t.codexSandbox : fill(t.toolsOff, { label })}
        </p>
      )}
      {current.kind === 'key' && apis.length > 1 && (
        <div className="pf-field">
          <label htmlFor={`${id}-provider`}>{t.provider}</label>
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
      {!folded && current.fields.includes('baseUrl') && (
        <>
          {!!current.presets?.length && (
            <div className="pf-field">
              <label htmlFor={`${id}-preset`}>{t.host}</label>
              <select
                id={`${id}-preset`}
                className="pf-select"
                value={current.presets.find((p) => p.baseUrl === (baseUrl ?? current.baseUrl))?.baseUrl ?? ''}
                disabled={busy}
                onChange={(e) => setBaseUrl(e.target.value)}
              >
                <option value="">{t.otherHost}</option>
                {current.presets.map((p) => (
                  <option key={p.baseUrl} value={p.baseUrl}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          <TextField
            label={t.baseUrl}
            dir="ltr"
            hint={<Hint text={t.baseUrlHint} />}
            value={baseUrl ?? current.baseUrl}
            maxLength={300}
            onChange={setBaseUrl}
          />
        </>
      )}
      {!folded && current.fields.includes('key') && (
        <div className="pf-field">
          <label htmlFor={`${id}-key`}>{t.apiKey}</label>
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
              ? fill(t.keySaved, { ending: current.keyLast4 ? fill(t.endingIn, { last4: current.keyLast4 }) : '' })
              : fill(t.ownKey, { label, local: current.fields.includes('baseUrl') ? t.noKeyLocal : '' })}{' '}
            {fill(t.keyWhere, { file: FILE })}
          </p>
        </div>
      )}
      <div className="pf-actions">
        {!folded && current.kind === 'key' && (
          <button
            type="button"
            className="pf-button"
            aria-disabled={!dirty || busy}
            onClick={() =>
              dirty &&
              saveAndFold({ provider: current.id, baseUrl: baseUrl ?? undefined, key: key || undefined }, t.saved)
            }
          >
            {t.save}
          </button>
        )}
        {current.canConnect && !connected && (
          <button
            type="button"
            className="pf-button"
            data-primary=""
            aria-disabled={busy}
            onClick={() => saveAndFold({ provider: current.id, connect: true }, fill(t.isConnected, { label }))}
          >
            {busy ? t.checking : t.connect}
          </button>
        )}
        {!(brief && folded) && (current.kind === 'key' ? current.hasKey : current.canConnect && connected) && (
          <button
            type="button"
            className="pf-button"
            aria-disabled={busy}
            onClick={async () => {
              // Disconnect goes away; focus moves to the line that says it is not connected.
              if (
                await save(
                  { provider: current.id, disconnect: true },
                  current.kind === 'key' ? t.keyRemoved : fill(t.isDisconnected, { label })
                )
              )
                stateLine.current?.focus();
            }}
          >
            {t.disconnect}
          </button>
        )}
        {connected && (
          <button type="button" className="pf-button" aria-expanded={changing} onClick={() => setChanging(!changing)}>
            {t.connectionSettings}
          </button>
        )}
      </div>
      {note?.ok === false ? (
        <p className="pf-field-error" role="alert">
          {note.text}
        </p>
      ) : (
        // Beside a send button, aria-live, not role="status": the send button's wait line is that box's status.
        <p className="pf-field-hint" role={brief ? undefined : 'status'} aria-live={brief ? 'polite' : undefined}>
          {note?.text}
        </p>
      )}
      {!folded && connected && model}
    </div>
  );
}

/** Model lists fetched by a press, by provider and base URL: kept while the page is open, so a picker shown again reuses them. */
const lists = new Map<string, string[]>();
const listKey = (p: PublicProvider) => `${p.id} ${p.baseUrl}`;
/** The select's choice that opens the field for a typed model id. Not a model id: those have no spaces. */
const TYPE = ' type';

/**
 * The model: one select with the model in use, the provider's own list (fetched on a button press, never on
 * its own: that would start the program or call the provider), and a choice to type an id. With none picked,
 * a program uses its own default.
 */
function ModelPick({ provider, onSaved }: { provider: PublicProvider; onSaved: () => void }) {
  const t = useT().ai;
  const id = useId();
  const [models, setModels] = useState(() => lists.get(listKey(provider)));
  const [failed, setFailed] = useState('');
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (model: string) => {
    const refused = await saveAiSettings({ provider: provider.id, model });
    setError(refused ?? '');
    if (refused) return;
    setTyping(false);
    setTyped(null);
    onSaved();
  };
  const fetchList = async () => {
    setBusy(true);
    const r = await listModels(provider.id, models !== undefined);
    setBusy(false);
    setFailed(r.ok ? '' : r.message);
    // The list cannot be had: the field for a typed id opens.
    if (!r.ok) return setTyping(true);
    lists.set(listKey(provider), r.models);
    setModels(r.models);
    // An API needs a model: with none picked yet, the first in its list.
    if (!provider.model && provider.kind === 'key' && r.models[0]) await pick(r.models[0]);
  };
  const ownDefault = fill(t.ownDefault, { label: provider.label });
  return (
    <div className="pf-ai-model" data-own-undo>
      <div className="pf-field">
        <label htmlFor={`${id}-model`}>{t.model}</label>
        <div className="pf-ai-model-row">
          <select
            id={`${id}-model`}
            className="pf-select"
            value={typing ? TYPE : provider.model}
            onChange={(e) => (e.target.value === TYPE ? setTyping(true) : void pick(e.target.value))}
          >
            {provider.kind === 'cli' && <option value="">{ownDefault}</option>}
            {!provider.model && provider.kind === 'key' && <option value="">{t.pickModel}</option>}
            {provider.model && !models?.includes(provider.model) && (
              <option value={provider.model}>{provider.model}</option>
            )}
            {models?.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
            <option value={TYPE}>{t.typeModel}</option>
          </select>
          <button type="button" className="pf-button" disabled={busy} onClick={fetchList}>
            {busy ? t.listing : models ? t.refresh : t.listModels}
          </button>
        </div>
      </div>
      {failed && (
        <p className="pf-field-error" role="alert">
          {fill(t.listFailed, { message: failed })}
        </p>
      )}
      {typing && (
        <>
          <TextField
            label={t.modelId}
            hint={fill(t.modelIdHint, { label: provider.label })}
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
              {t.useModel}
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
  const t = useT().ai;
  return (
    <>
      <div className="pf-actions">
        <button type="button" className="pf-button" onClick={onOpen}>
          {t.connectAi}
        </button>
      </div>
      <p className="pf-field-hint">{t.noAi}</p>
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
      r = { ok: false, message: e instanceof Error ? e.message : messagesNow().ai.requestFailed };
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
  const t = useT().ai;
  const { settings, error } = useAiSettings();
  const own = useRef<HTMLButtonElement>(null);
  const button = sendRef ?? own;
  // Shown beside the button, not in the status line, which would read it out every second.
  const seconds = useSeconds(busy, note);
  if (!settings) return <p className="pf-field-hint">{error || t.readingSettings}</p>;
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
          {busy ? fill(t.waiting, { label: current.label }) : children}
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
            {t.cancel}
          </button>
        )}
        {busy && (
          <span className="pf-field-hint">
            {note ? `${note} ${fill(t.seconds, { n: seconds })}` : fill(t.seconds, { n: seconds })}
          </span>
        )}
      </div>
      <p className="pf-visually-hidden" role="status">
        {busy ? fill(t.waiting, { label: current.label }) : ''}
      </p>
      <p className="pf-field-hint">
        {current.ready
          ? fill(t.sends, { what, name, also: also ? fill(t.sendsWith, { also }) : '' })
          : (current.message ?? t.addKey)}
      </p>
    </>
  );
}
