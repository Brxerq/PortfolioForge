'use client';
import { useId, useState } from 'react';
import { FieldGroup, TextField } from '@portfolioforge/ui';
import { proposeCv } from '../lib/ai/cv';
import type { Proposal } from '../lib/ai/propose';
import { CV_MAX } from '../lib/ai/types';
import { useBuilder } from '../lib/store';
import { SendButton, useSend } from './ai-connect';
import { ProposalView } from './proposal';

/** "Fill from my CV": sends the CV text, shows what it would fill in, and applies it on Accept. */
export function CvImport() {
  const [snap] = useBuilder();
  const [text, setText] = useState('');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [applied, setApplied] = useState(false);
  const { busy, error, setError, run, cancel } = useSend();
  const fileId = useId();
  const config = snap.history.config;
  const over = text.length - CV_MAX;
  const send = async () => {
    setProposal(null);
    setApplied(false);
    setProposal((await run((ask, signal) => proposeCv({ config, text, ask, signal }))) ?? null);
  };
  return (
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
      <SendButton busy={busy} disabled={!text.trim() || over > 0} what="your CV text" onClick={send} onCancel={cancel}>
        Read my CV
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
            setApplied(accepted);
          }}
        />
      )}
      {applied && <p className="pf-field-hint">Applied. Undo (Ctrl+Z) takes it back.</p>}
    </FieldGroup>
  );
}
