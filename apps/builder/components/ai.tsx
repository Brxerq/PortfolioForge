'use client';
import { useId, useState, type ReactNode } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import {
  applyCv,
  changes,
  CV_MAX,
  INSTRUCTION_MAX,
  PROVIDERS,
  type AiTask,
  type CvFill,
  type ProviderId
} from '../lib/ai';
import { askAi, loadAiSettings, saveAiSettings, type AiSettings } from '../lib/ai-client';
import { check } from '../lib/check';
import { updateSection } from '../lib/history';
import { useBuilder } from '../lib/store';

const SHOWN = 8;
const cut = (text: string) => (text.length > 80 ? `${text.slice(0, 80)}…` : text);

function useAiSettings() {
  const [settings, set] = useState(loadAiSettings);
  const change = (next: AiSettings) => {
    set(next);
    saveAiSettings(next);
  };
  return [settings, change] as const;
}

/** Provider, model and the person's own API key. The key stays in this browser's storage. */
function AiSettingsForm({ settings, onChange }: { settings: AiSettings; onChange: (s: AiSettings) => void }) {
  const id = useId();
  const { label } = PROVIDERS[settings.provider];
  return (
    <>
      <div className="pf-field">
        <label htmlFor={`${id}-provider`}>Provider</label>
        <select
          id={`${id}-provider`}
          className="pf-select"
          value={settings.provider}
          onChange={(e) => {
            const provider = e.target.value as ProviderId;
            onChange({ ...settings, provider, model: PROVIDERS[provider].model });
          }}
        >
          {Object.entries(PROVIDERS).map(([p, { label }]) => (
            <option key={p} value={p}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <TextField
        label="Model"
        hint={`A model id from ${label}'s model list.`}
        value={settings.model}
        maxLength={80}
        onChange={(model) => onChange({ ...settings, model })}
      />
      <div className="pf-field">
        <label htmlFor={`${id}-key`}>API key</label>
        <input
          id={`${id}-key`}
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={settings.key}
          aria-describedby={`${id}-key-hint`}
          onChange={(e) => onChange({ ...settings, key: e.target.value.trim() })}
        />
        <p id={`${id}-key-hint`} className="pf-field-hint">
          Your own {label} API key. It is kept in this browser only, never in your portfolio or the site.
        </p>
      </div>
    </>
  );
}

/** One send at a time, started by a button. */
function useAsk(settings: AiSettings) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ask = async (task: AiTask): Promise<unknown | undefined> => {
    setBusy(true);
    setError('');
    const r = await askAi(settings, task);
    setBusy(false);
    if (r.ok) return r.result;
    setError(r.message);
    return undefined;
  };
  return { busy, error, setError, ask };
}

function SendButton({
  settings,
  busy,
  disabled,
  what,
  onClick,
  children
}: {
  settings: AiSettings;
  busy: boolean;
  disabled: boolean;
  what: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const { label } = PROVIDERS[settings.provider];
  return (
    <>
      <div className="pf-actions">
        <button
          type="button"
          className="pf-button"
          data-primary=""
          disabled={busy || disabled || !settings.key}
          onClick={onClick}
        >
          {busy ? `Waiting for ${label}…` : children}
        </button>
      </div>
      <p className="pf-field-hint">
        {settings.key
          ? `This sends ${what} to ${label}. Nothing is sent until you press the button.`
          : 'Add your API key first.'}
      </p>
    </>
  );
}

/** What Apply would change, and the problems that stop it. Apply is one Undo step. */
function Proposal({
  config,
  next,
  onApply,
  onDiscard
}: {
  config: PortfolioConfig;
  next: PortfolioConfig;
  onApply: () => void;
  onDiscard: () => void;
}) {
  const list = changes(config, next);
  const issue = check(next).issues[0];
  return (
    <div className="pf-ai-proposal">
      {list.length ? (
        <ul className="pf-ai-changes" aria-label="Changes">
          {list.slice(0, SHOWN).map((c) => (
            <li key={c.path}>
              <code>{c.path}</code> {c.before ? <del>{cut(c.before)}</del> : null} <ins>{cut(c.after)}</ins>
            </li>
          ))}
          {list.length > SHOWN && <li>and {list.length - SHOWN} more</li>}
        </ul>
      ) : (
        <p className="pf-field-hint">The AI changed nothing.</p>
      )}
      {issue && (
        <p className="pf-field-error" role="alert">
          This reply cannot be used. {issue.path}: {issue.message}
        </p>
      )}
      <div className="pf-actions">
        <button
          type="button"
          className="pf-button"
          data-primary=""
          disabled={!list.length || !!issue}
          onClick={onApply}
        >
          Apply
        </button>
        <button type="button" className="pf-button" onClick={onDiscard}>
          Discard
        </button>
      </div>
    </div>
  );
}

/**
 * "Ask AI to change this section": sends this one section's content and the instruction, shows what would
 * change, and applies it through the store, so Undo takes it back.
 */
export function AiSectionEdit({ sectionId, onClose }: { sectionId: string; onClose?: () => void }) {
  const [snap, store] = useBuilder();
  const [settings, setSettings] = useAiSettings();
  const [needsKey] = useState(!settings.key);
  const [instruction, setInstruction] = useState('');
  const [proposal, setProposal] = useState<{ content: unknown } | null>(null);
  const { busy, error, ask } = useAsk(settings);
  const config = snap.history.config;
  const section = config.sections.find((s) => s.id === sectionId);
  if (!section) return null;
  const send = async () => {
    setProposal(null);
    const content = await ask({
      task: 'section',
      payload: { kind: section.kind, content: section.content, instruction }
    });
    if (content !== undefined) setProposal({ content });
  };
  return (
    <FieldGroup legend="Ask AI">
      <details open={needsKey}>
        <summary>Provider and key</summary>
        <div className="pf-ai-settings">
          <AiSettingsForm settings={settings} onChange={setSettings} />
        </div>
      </details>
      <TextField
        label="What to change"
        hint="For example: make the descriptions shorter."
        multiline
        maxLength={INSTRUCTION_MAX}
        value={instruction}
        onChange={setInstruction}
      />
      <SendButton
        settings={settings}
        busy={busy}
        disabled={!instruction.trim()}
        what="this section's text and your instruction"
        onClick={send}
      >
        Send
      </SendButton>
      {error && (
        <p className="pf-field-error" role="alert">
          {error}
        </p>
      )}
      {proposal && (
        <Proposal
          config={config}
          next={updateSection(config, sectionId, proposal)}
          onApply={() => {
            store.change(`ai:${Date.now()}`, (c) => updateSection(c, sectionId, proposal));
            setProposal(null);
            setInstruction('');
            onClose?.();
          }}
          onDiscard={() => setProposal(null)}
        />
      )}
    </FieldGroup>
  );
}

/** The AI helper step: the settings, and "Fill from my CV". */
export function AiHelper() {
  const [snap, store] = useBuilder();
  const [settings, setSettings] = useAiSettings();
  const [text, setText] = useState('');
  const [fill, setFill] = useState<CvFill | null>(null);
  const [applied, setApplied] = useState(false);
  const { busy, error, setError, ask } = useAsk(settings);
  const fileId = useId();
  const config = snap.history.config;
  const over = text.length - CV_MAX;
  const send = async () => {
    setFill(null);
    setApplied(false);
    const result = await ask({ task: 'cv', payload: { text } });
    if (result !== undefined) setFill(result as CvFill);
  };
  return (
    <div className="pf-form">
      <h2>AI helper</h2>
      <AiSettingsForm settings={settings} onChange={setSettings} />
      <FieldGroup legend="Fill from my CV">
        <div className="pf-field">
          <label htmlFor={fileId}>CV file</label>
          <input
            id={fileId}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            aria-describedby={`${fileId}-hint`}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (!/\.(txt|md)$/i.test(file.name)) return setError('Pick a .txt or .md file, or paste the text below.');
              setError('');
              setText(await file.text());
            }}
          />
          <p id={`${fileId}-hint`} className="pf-field-hint">
            A .txt or .md file. PDF and Word files are not read: paste their text below.
          </p>
        </div>
        <TextField
          label="CV text"
          hint={`Plain text, up to ${CV_MAX.toLocaleString('en')} characters.`}
          error={over > 0 ? `${over.toLocaleString('en')} characters too long.` : undefined}
          multiline
          value={text}
          onChange={setText}
        />
        <SendButton
          settings={settings}
          busy={busy}
          disabled={!text.trim() || over > 0}
          what="your CV text"
          onClick={send}
        >
          Read my CV
        </SendButton>
        {error && (
          <p className="pf-field-error" role="alert">
            {error}
          </p>
        )}
        {fill && (
          <Proposal
            config={config}
            next={applyCv(config, fill)}
            onApply={() => {
              store.change(`ai:${Date.now()}`, (c) => applyCv(c, fill));
              setFill(null);
              setApplied(true);
            }}
            onDiscard={() => setFill(null)}
          />
        )}
        {applied && <p className="pf-field-hint">Applied. Undo (Ctrl+Z) takes it back.</p>}
      </FieldGroup>
    </div>
  );
}
