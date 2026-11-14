'use client';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import { useAiSettings } from '../lib/ai/client';
import { propose, type Proposal } from '../lib/ai/propose';
import { scopes, type ScopeId, type Target } from '../lib/ai/scopes';
import { INSTRUCTION_MAX } from '../lib/ai/types';
import { useBuilder } from '../lib/store';
import { AiConnect, SendButton, useSend } from './ai-connect';
import { ProposalView } from './proposal';

/** What the consent line says is sent, by scope. */
const what = (scope: ScopeId, full?: boolean) =>
  ({
    section: "this section's text",
    profile: 'your profile',
    site: 'your site settings',
    look: full ? 'your design settings (look, decorations, nav and footer)' : 'your design settings',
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
    removed.length && `Removes: ${removed.join(', ')}.`,
    a.join() !== b.join() && `Order: ${b.join(', ')}.`
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * "Ask AI to change this": sends one scope's content (a section, the profile, the site settings, the look or the
 * list of sections) and the instruction, shows what would change, and applies it on Accept, so Undo takes it back.
 * `target.part` is the design part the person picked in the preview; it goes along as a hint.
 */
export function AiEdit({ scope, target = {}, onClose }: { scope: ScopeId; target?: Target; onClose?: () => void }) {
  const [snap] = useBuilder();
  const { settings } = useAiSettings();
  const [instruction, setInstruction] = useState('');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const { busy, error, run, cancel } = useSend();
  const config = snap.history.config;
  if (!scopes[scope].schema(config, target)) return null;
  const ready = settings?.providers.find((p) => p.id === settings.provider)?.ready;
  const send = async () => {
    setProposal(null);
    setProposal((await run((ask, signal) => propose({ config, scope, target, instruction, ask, signal }))) ?? null);
  };
  const summary = proposal && scope === 'page' ? pageSummary(proposal.base, proposal.proposed) : '';
  return (
    <FieldGroup legend="Ask AI">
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
          onDone={(accepted) => {
            setProposal(null);
            if (!accepted) return;
            setInstruction('');
            onClose?.();
          }}
        />
      )}
    </FieldGroup>
  );
}

/** The "Ask AI" button of a pane, and its form below it while open. The builder keeps which one is open. */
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
  return (
    <>
      <div className="pf-actions">
        <button type="button" className="pf-button" aria-expanded={open} onClick={() => onOpen(!open)}>
          <Sparkles aria-hidden />
          Ask AI
        </button>
      </div>
      {open && <AiEdit scope={scope} target={target} onClose={() => onOpen(false)} />}
    </>
  );
}
