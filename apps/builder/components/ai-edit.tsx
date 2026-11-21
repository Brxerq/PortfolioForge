'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import { useSeconds } from '../lib/ai/client';
import { consent } from '../lib/ai/consent';
import {
  CHANGED,
  propose,
  proposeSection,
  rebase,
  sectionValue,
  stillThere,
  withTicks,
  type Proposal
} from '../lib/ai/propose';
import { scopes, type ScopeId, type Target } from '../lib/ai/scopes';
import { INSTRUCTION_MAX } from '../lib/ai/types';
import { fill, messagesNow, useT, type Messages } from '../lib/i18n';
import { useBuilder } from '../lib/store';
import { AiConnect, SendButton, useAiReady, useSend } from './ai-connect';
import { ProposalView } from './proposal';
import { Said } from './said';
import './ai-edit.css';

/** What "Do that instead" sends as the follow-up: fixed words, never the reply's own. */
const OFFER = 'Yes. Do what your note offers instead.';
const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** The section list's change in words: a reorder or a removal shows as many paths in the list of changes. */
function pageSummary(before: PortfolioConfig, after: PortfolioConfig, t: Messages['ai']): string {
  const ids = (c: PortfolioConfig) => c.sections.map((s) => s.id);
  const [a, b] = [ids(before), ids(after)];
  const added = b.filter((id) => !a.includes(id));
  const removed = a.filter((id) => !b.includes(id));
  return [
    added.length && fill(t.adds, { list: added.join(', ') }),
    removed.length && fill(t.removes, { list: removed.join(', ') }),
    a.join() !== b.join() && fill(t.order, { list: b.join(', ') })
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * "Edit with AI": sends one scope's content (a section, the profile, the site settings, the look or the
 * list of sections) and the instruction, shows what would change, and applies it on Accept, so Undo takes it back.
 * `target.part` is the design part the person picked in the preview; it goes along as a hint. `onAdded` gets the id
 * of a section an accepted proposal put in instead of this one or below it.
 */
export function AiEdit({
  scope,
  target = {},
  onClose,
  onAdded
}: {
  scope: ScopeId;
  target?: Target;
  onClose?: () => void;
  onAdded?: (id: string) => void;
}) {
  const t = useT().ai;
  const [snap] = useBuilder();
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
  const ready = useAiReady();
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
    return merged?.ok ? pageSummary(config, merged.config, t) : '';
  }, [proposal, config, scope, t]);
  if (!scopes[scope].schema(config, target))
    return (
      <FieldGroup legend={t.askAi}>
        <p className="pf-field-hint">{t.gone}</p>
      </FieldGroup>
    );
  const sent = consent(config, scope, target, messagesNow());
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
  // `offer`: the follow-up takes up what the last reply's note offered; the note goes back with that reply, fenced.
  const revise = async (feedback: string, offer = false) => {
    if (!proposal || busy || !feedback.trim()) return;
    // The same part as the proposal (its pinned target), only while that is still the same item, with the person's
    // unticks taken back.
    const at = proposal.scope?.target ?? target;
    // A colour wish handed on to the design is revised as the design.
    const on = proposal.scope?.id ?? scope;
    const ticked = stillThere(proposal, config) ? withTicks(proposal, config, skipped) : null;
    if (!ticked?.ok) return setError(ticked?.message ?? CHANGED);
    // A section of another kind is revised as that kind: its own value goes back, not this section's.
    const added = proposal.newSection;
    const previous = added
      ? sectionValue(ticked.proposal.proposed, added.id)
      : scopes[on].read(ticked.proposal.proposed, at);
    setRevising(true);
    setFixing(false);
    const onRetry = () => setFixing(true);
    const followUp = {
      previous: offer && isRecord(previous) ? { ...previous, note: proposal.note } : previous,
      feedback
    };
    const next = await run((ask, signal) =>
      added
        ? proposeSection({ config, ...added, instruction, followUp, ask, signal, onRetry })
        : propose({ config, scope: on, target: at, instruction, followUp, ask, signal, onRetry })
    );
    setRevising(false);
    setFixing(false);
    if (next) {
      setFeedback('');
      setProposal(next);
    }
  };
  const ask = (
    <>
      <TextField
        label={t.whatToChange}
        hint={t.hints[scope]}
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
        note={fixing ? t.fixing : undefined}
        onClick={send}
        onCancel={cancel}
        sendRef={sendButton}
      >
        {t.send}
      </SendButton>
      {error && (
        <p className="pf-field-error" role="alert">
          <Said text={error} />
        </p>
      )}
      {summary && <p className="pf-field-hint">{summary}</p>}
      {proposal?.scope?.id === 'look' && scope !== 'look' && <p className="pf-field-hint">{t.designWide}</p>}
      {proposal && (
        <ProposalView
          proposal={proposal}
          focusRef={shown}
          busy={busy}
          skipped={skipped}
          onSkipped={setSkipped}
          onOffer={() => void revise(OFFER, true)}
          onDone={(accepted) => {
            setProposal(null);
            if (!accepted) return sendButton.current?.focus();
            setInstruction('');
            setApplied(true);
            // With a box to close, its Edit with AI button takes focus; without one, the emptied field.
            if (onClose) onClose();
            else sendButton.current?.closest('fieldset')?.querySelector('textarea')?.focus();
            if (proposal.newSection) onAdded?.(proposal.newSection.id);
          }}
        />
      )}
      {proposal && (
        <>
          <TextField
            label={t.changeProposal}
            hint={t.changeHint}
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
              onClick={() => void revise(feedback)}
            >
              {revising ? t.revising : t.revise}
            </button>
            {/* The same wait as Send's, here too: Send may be scrolled out of view. */}
            {revising && (
              <>
                <button type="button" className="pf-button" onClick={cancel}>
                  {t.cancel}
                </button>
                <Seconds note={fixing ? t.fixing : undefined} />
              </>
            )}
          </div>
        </>
      )}
      {/* aria-live, not role="status": the top bar's save line is the page's one status. */}
      {/* Visually hidden while empty, so it takes no room but stays a live region. */}
      <p className={applied && !onClose ? 'pf-field-hint' : 'pf-visually-hidden'} aria-live="polite">
        {applied && !onClose ? t.applied : ''}
      </p>
    </>
  );
  // data-own-undo: Ctrl+Z here undoes the typing, not the page (builder.tsx).
  return (
    <div data-own-undo style={{ display: 'contents' }}>
      <FieldGroup legend={t.editWithAi}>
        {/* Connected, the box, Send and what comes back come first, so a phone shows them without a scroll; the
          choices stay below. */}
        {ready !== false && ask}
        {/* Connected: the choices, the provider, its model and "Connection settings"; else the connect screen. */}
        {/* Always the same place in the tree, so a Connect here keeps its focus while the box moves above it. */}
        <AiConnect brief />
        {ready === false && ask}
      </FieldGroup>
    </div>
  );
}

/** The "Edit with AI" button of a pane, and its form below it while open. The builder keeps which one is open. */
export function AskAi({
  scope,
  target,
  open,
  onOpen,
  onAdded
}: {
  scope: ScopeId;
  target?: Target;
  open: boolean;
  onOpen: (open: boolean) => void;
  onAdded?: (id: string) => void;
}) {
  const t = useT().ai;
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
          {t.editWithAi}
        </button>
      </div>
      <div id={id} ref={box} className="pf-ai-edit">
        {open && (
          <AiEdit
            scope={scope}
            target={target}
            onAdded={onAdded}
            onClose={() => {
              onOpen(false);
              setApplied(true);
              button.current?.focus();
            }}
          />
        )}
      </div>
      <p className={applied ? 'pf-field-hint' : 'pf-visually-hidden'} aria-live="polite">
        {applied ? t.applied : ''}
      </p>
    </>
  );
}

/** The seconds a request has waited, from when this is shown or `note` changes. */
function Seconds({ note }: { note?: string }) {
  const t = useT().ai;
  const seconds = useSeconds(true, note);
  const time = fill(t.seconds, { n: seconds });
  return <span className="pf-field-hint">{note ? `${note} ${time}` : time}</span>;
}
