'use client';
import { useState } from 'react';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import { useAiSettings } from '../lib/ai/client';
import { propose, type Proposal } from '../lib/ai/propose';
import { scopes, type ScopeId, type Target } from '../lib/ai/scopes';
import { INSTRUCTION_MAX } from '../lib/ai/types';
import { useBuilder } from '../lib/store';
import { AiConnect, SendButton, useSend } from './ai-connect';
import { ProposalView } from './proposal';

/** What the consent line says is sent, by scope. */
const WHAT: Record<ScopeId, string> = {
  section: "this section's text",
  profile: 'your profile',
  site: 'your site settings',
  look: 'your design settings'
};

/**
 * "Ask AI to change this": sends one scope's content (a section, the profile, the site settings or the look)
 * and the instruction, shows what would change, and applies it on Accept, so Undo takes it back.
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
  return (
    <FieldGroup legend="Ask AI">
      {/* Open while there is nothing to send with; `key` re-reads that once the settings arrive. */}
      <details key={String(!!settings)} open={ready === false}>
        <summary>Provider and key</summary>
        <AiConnect />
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
        busy={busy}
        disabled={!instruction.trim()}
        what={`${WHAT[scope]} and your instruction`}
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
