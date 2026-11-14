'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import { useAiSettings, useSeconds } from '../lib/ai/client';
import { consent } from '../lib/ai/consent';
import { CHANGED, propose, rebase, stillThere, withTicks, type Proposal } from '../lib/ai/propose';
import { scopes, type ScopeId, type Target } from '../lib/ai/scopes';
import { INSTRUCTION_MAX } from '../lib/ai/types';
import { useBuilder } from '../lib/store';
import { AiConnect, SendButton, useSend } from './ai-connect';
import { ProposalView } from './proposal';
import './ai-edit.css';

const APPLIED = 'Applied. Undo (Ctrl+Z) takes it back.';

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
 * "Edit with AI": sends one scope's content (a section, the profile, the site settings, the look or the
 * list of sections) and the instruction, shows what would change, and applies it on Accept, so Undo takes it back.
 * `target.part` is the design part the person picked in the preview; it goes along as a hint.
 */
export function AiEdit({ scope, target = {}, onClose }: { scope: ScopeId; target?: Target; onClose?: () => void }) {
  const [snap] = useBuilder();
  const { settings } = useAiSettings();
  const [instruction, setInstruction] = useState('');
  const [proposal, setShown] = useState<Proposal | null>(null);
  // The changes the person unticked (by `changeKey`): Accept and Revise both leave them out.
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  const setProposal = (p: Proposal | null) => {
    setShown(p);
    setSkipped(new Set());
  };
  // Set when a reply went back once to be fixed, so the wait says why it is longer.
  const [fixing, setFixing] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [revising, setRevising] = useState(false);
  // Another item or section picked: the proposal was for the one before.
  const picked = `${target.sectionId}:${target.item}`;
  useEffect(() => {
    setShown(null);
    setSkipped(new Set());
  }, [picked]);
  const [applied, setApplied] = useState(false);
  const { busy, error, setError, run, cancel } = useSend();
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
  if (!scopes[scope].schema(config, target))
    return (
      <FieldGroup legend="Ask AI">
        <p className="pf-field-hint">This part is no longer on the page.</p>
      </FieldGroup>
    );
  const sent = consent(config, scope, target);
  const ready = settings?.providers.find((p) => p.id === settings.provider)?.ready;
  const send = async () => {
    setProposal(null);
    setApplied(false);
    setFeedback('');
    setFixing(false);
    const onRetry = () => setFixing(true);
    setProposal(
      (await run((ask, signal) => propose({ config, scope, target, instruction, ask, signal, onRetry }))) ?? null
    );
    setFixing(false);
  };
  // A follow-up on the proposal shown: it stays until the new one is there, and stays if that one fails.
  const revise = async () => {
    if (!proposal || busy || !feedback.trim()) return;
    // The same part as the proposal (its pinned target), only while that is still the same item, with the person's
    // unticks taken back.
    const at = proposal.scope?.target ?? target;
    const ticked = stillThere(proposal, config) ? withTicks(proposal, config, skipped) : null;
    if (!ticked?.ok) return setError(ticked?.message ?? CHANGED);
    const previous = scopes[scope].read(ticked.proposal.proposed, at);
    setRevising(true);
    setFixing(false);
    const onRetry = () => setFixing(true);
    const next = await run((ask, signal) =>
      propose({ config, scope, target: at, instruction, followUp: { previous, feedback }, ask, signal, onRetry })
    );
    setRevising(false);
    setFixing(false);
    if (next) {
      setFeedback('');
      setProposal(next);
    }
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
        what={sent.what}
        also={sent.also}
        note={fixing ? 'Fixing the reply…' : undefined}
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
          busy={busy}
          skipped={skipped}
          onSkipped={setSkipped}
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
      {proposal && (
        <>
          <TextField
            label="Change this proposal"
            hint="For example: shorter, or more formal. Sends the same as Send, plus this proposal."
            multiline
            maxLength={INSTRUCTION_MAX}
            value={feedback}
            onChange={setFeedback}
          />
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              aria-disabled={busy || !feedback.trim()}
              onClick={() => void revise()}
            >
              {revising ? 'Revising…' : 'Revise'}
            </button>
            {/* The same wait as Send's, here too: Send may be scrolled out of view. */}
            {revising && (
              <>
                <button type="button" className="pf-button" onClick={cancel}>
                  Cancel
                </button>
                <Seconds note={fixing ? 'Fixing the reply…' : undefined} />
              </>
            )}
          </div>
        </>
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

/** The seconds a request has waited, from when this is shown or `note` changes. */
function Seconds({ note }: { note?: string }) {
  const seconds = useSeconds(true, note);
  return <span className="pf-field-hint">{note ? `${note} ${seconds} s` : `${seconds} s`}</span>;
}
