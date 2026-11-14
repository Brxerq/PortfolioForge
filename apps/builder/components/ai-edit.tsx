'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import { useAiSettings } from '../lib/ai/client';
import { propose, rebase, type Proposal } from '../lib/ai/propose';
import { scopes, type ScopeId, type Target } from '../lib/ai/scopes';
import { INSTRUCTION_MAX } from '../lib/ai/types';
import { useBuilder } from '../lib/store';
import { AiConnect, SendButton, useSend } from './ai-connect';
import { ProposalView } from './proposal';
import './ai-edit.css';

/** What the consent line says is sent, by scope. */
const APPLIED = 'Applied. Undo (Ctrl+Z) takes it back.';

const what = (scope: ScopeId, full?: boolean) =>
  ({
    section: full ? "this section's text, its layout and its title" : "this section's text",
    profile: 'your profile',
    site: 'your site settings',
    look: full
      ? 'your design settings (look; frame, grid, rulers, texture, nodes, pointer and background; nav, footer, dock and separator)'
      : 'your design settings',
    page: 'the list of your sections (id, kind, shown or hidden)'
  })[scope];

const HINT: Record<ScopeId, string> = {
  section: 'For example: make the descriptions shorter.',
  profile: 'For example: make the headline shorter.',
  site: 'For example: write a description from my bio.',
  look: 'For example: rounder buttons and a darker mode.',
  page: 'For example: put Projects before Experience.'
};

/** The section list's change in words: a reorder or a removal shows as many paths in the list of changes. */
function pageSummary(before: PortfolioConfig, after: PortfolioConfig): string {
  const ids = (c: PortfolioConfig) => c.sections.map((s) => s.id);
  const [a, b] = [ids(before), ids(after)];
  const added = b.filter((id) => !a.includes(id));
  const removed = a.filter((id) => !b.includes(id));
  return [
    added.length && `Adds: ${added.join(', ')}.`,
    removed.length && `Removes: ${removed.join(', ')}. Their content is deleted; Undo brings it back.`,
    a.join() !== b.join() && `Order: ${b.join(', ')}.`
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * "Edit with AI to change this": sends one scope's content (a section, the profile, the site settings, the look or the
 * list of sections) and the instruction, shows what would change, and applies it on Accept, so Undo takes it back.
 * `target.part` is the design part the person picked in the preview; it goes along as a hint.
 */
export function AiEdit({ scope, target = {}, onClose }: { scope: ScopeId; target?: Target; onClose?: () => void }) {
  const [snap] = useBuilder();
  const { settings } = useAiSettings();
  const [instruction, setInstruction] = useState('');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [applied, setApplied] = useState(false);
  const { busy, error, run, cancel } = useSend();
  const sendButton = useRef<HTMLButtonElement>(null);
  const shown = useRef<HTMLDivElement>(null);
  // The diff gets focus when it arrives, so the keyboard lands on Accept and Reject.
  useEffect(() => {
    if (proposal) shown.current?.focus();
  }, [proposal]);
  const config = snap.history.config;
  // Against the config as it is now, the same one the list of changes is shown against.
  const summary = useMemo(() => {
    const merged = proposal && scope === 'page' ? rebase(proposal, config) : null;
    return merged?.ok ? pageSummary(config, merged.config) : '';
  }, [proposal, config, scope]);
  if (!scopes[scope].schema(config, target)) return null;
  const ready = settings?.providers.find((p) => p.id === settings.provider)?.ready;
  const send = async () => {
    setProposal(null);
    setApplied(false);
    setProposal((await run((ask, signal) => propose({ config, scope, target, instruction, ask, signal }))) ?? null);
  };
  return (
    <FieldGroup legend="Edit with AI">
      {/* Open while there is nothing to send with; `key` re-reads that once the settings arrive. */}
      <details key={String(!!settings)} open={ready === false}>
        <summary>Provider and key</summary>
        <AiConnect />
      </details>
      <TextField
        label="What to change"
        hint={HINT[scope]}
        multiline
        maxLength={INSTRUCTION_MAX}
        value={instruction}
        onChange={setInstruction}
      />
      <SendButton
        busy={busy}
        disabled={!instruction.trim()}
        what={`${what(scope, target.full)} and your instruction`}
        onClick={send}
        onCancel={cancel}
        sendRef={sendButton}
      >
        Send
      </SendButton>
      {error && (
        <p className="pf-field-error" role="alert">
          {error}
        </p>
      )}
      {summary && <p className="pf-field-hint">{summary}</p>}
      {proposal && (
        <ProposalView
          proposal={proposal}
          focusRef={shown}
          onDone={(accepted) => {
            setProposal(null);
            if (!accepted) return sendButton.current?.focus();
            setInstruction('');
            setApplied(true);
            // With a box to close, its Edit with AI button takes focus; without one, the emptied field.
            if (onClose) onClose();
            else sendButton.current?.closest('fieldset')?.querySelector('textarea')?.focus();
          }}
        />
      )}
      {/* aria-live, not role="status": the top bar's save line is the page's one status. */}
      {/* Visually hidden while empty, so it takes no room but stays a live region. */}
      <p className={applied && !onClose ? 'pf-field-hint' : 'pf-visually-hidden'} aria-live="polite">
        {applied && !onClose ? APPLIED : ''}
      </p>
    </FieldGroup>
  );
}

/** The "Edit with AI" button of a pane, and its form below it while open. The builder keeps which one is open. */
export function AskAi({
  scope,
  target,
  open,
  onOpen
}: {
  scope: ScopeId;
  target?: Target;
  open: boolean;
  onOpen: (open: boolean) => void;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // Set when Accept closes the form; cleared when it opens again.
  const [applied, setApplied] = useState(false);
  // On open, the instruction field gets focus, so typing can start at once.
  useEffect(() => {
    if (!open) return;
    setApplied(false);
    box.current?.querySelector<HTMLElement>('textarea')?.focus();
  }, [open]);
  return (
    <>
      <div className="pf-actions">
        <button
          ref={button}
          type="button"
          className="pf-button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => onOpen(!open)}
        >
          <Sparkles aria-hidden />
          Edit with AI
        </button>
      </div>
      <div id={id} ref={box} className="pf-ai-edit">
        {open && (
          <AiEdit
            scope={scope}
            target={target}
            onClose={() => {
              onOpen(false);
              setApplied(true);
              button.current?.focus();
            }}
          />
        )}
      </div>
      <p className={applied ? 'pf-field-hint' : 'pf-visually-hidden'} aria-live="polite">
        {applied ? APPLIED : ''}
      </p>
    </>
  );
}
