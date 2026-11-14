'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { applyCv, CV_PARTS, cvParts, pickCv, proposeCv, type CvFound, type CvPart } from '../lib/ai/cv';
import { proposalFrom, type Proposal } from '../lib/ai/propose';
import { CV_MAX } from '../lib/ai/types';
import { CV_FILE_MAX } from '../lib/cv/limits';
import { useBuilder } from '../lib/store';
import { SendButton, useSend } from './ai-connect';
import { ProposalView } from './proposal';

/**
 * The text of a CV file, read on this computer: a .txt or .md file in the browser, a PDF or .docx by the
 * builder's own `/api/cv` route. Nothing goes to an AI here.
 */
async function readCvFile(file: File): Promise<{ text: string } | { error: string }> {
  const paste = 'Paste the text instead.';
  if (file.size > CV_FILE_MAX) return { error: `This file is over 10 MB. ${paste}` };
  try {
    if (/\.(txt|md)$/i.test(file.name)) return { text: await file.text() };
    if (!/\.(pdf|docx)$/i.test(file.name))
      return { error: `Pick a PDF, Word (.docx), .txt or .md file. Or ${paste.toLowerCase()}` };
    const res = await fetch('/api/cv', { method: 'POST', body: file });
    const body = (await res.json()) as { text?: string; error?: string };
    return typeof body.text === 'string'
      ? { text: body.text }
      : { error: body.error ?? `This file could not be read. ${paste}` };
  } catch {
    return { error: `This file could not be read. ${paste}` };
  }
}

/**
 * "Fill from my CV": reads a file or takes pasted text, sends it on a button press, shows what it would fill
 * in, part by part, and applies the parts kept on Accept (one Undo step).
 */
export function CvImport() {
  const [snap] = useBuilder();
  const [text, setText] = useState('');
  const [reading, setReading] = useState(false);
  const [found, setFound] = useState<{ fill: CvFound; base: Proposal['base']; parts: CvPart[] } | null>(null);
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [applied, setApplied] = useState(false);
  const { busy, error, setError, run, cancel } = useSend();
  const fileId = useId();
  const sendButton = useRef<HTMLButtonElement>(null);
  const shown = useRef<HTMLDivElement>(null);
  // Bumped when a reply arrives: the diff gets focus then, not on each part taken out or put back.
  const [arrived, setArrived] = useState(0);
  useEffect(() => {
    if (arrived) shown.current?.focus();
  }, [arrived]);
  const config = snap.history.config;
  const over = text.length - CV_MAX;
  const send = async () => {
    setProposal(null);
    setFound(null);
    setApplied(false);
    let fill: CvFound | undefined;
    const p = await run((ask, signal) => proposeCv({ config, text, ask, signal, onFill: (f) => (fill = f) }));
    if (!p || !fill) return;
    setFound({ fill, base: p.base, parts: cvParts(fill) });
    setProposal(p);
    setArrived((n) => n + 1);
  };
  // A part taken out or put back: the same fill, applied again to the config it was asked for.
  const keep = (part: CvPart, on: boolean) => {
    if (!found) return;
    const parts = cvParts(found.fill).filter((p) => (p === part ? on : found.parts.includes(p)));
    setFound({ ...found, parts });
    const r = proposalFrom(found.base, applyCv(found.base, pickCv(found.fill, parts)));
    setError(r.ok ? '' : r.message);
    setProposal(r.ok ? r.proposal : null);
  };
  return (
    <FieldGroup legend="Fill from my CV">
      <div className="pf-field">
        <label htmlFor={fileId}>CV file</label>
        <input
          id={fileId}
          type="file"
          accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
          aria-describedby={`${fileId}-hint`}
          aria-busy={reading}
          onChange={async (e) => {
            const input = e.target;
            const file = input.files?.[0];
            if (!file || reading) return;
            setError('');
            setReading(true);
            const r = await readCvFile(file);
            setReading(false);
            // The same file picked again is read again.
            input.value = '';
            if ('text' in r) setText(r.text);
            else setError(r.error);
          }}
        />
        <p id={`${fileId}-hint`} className="pf-field-hint" role="status">
          {reading
            ? 'Reading the file…'
            : 'PDF, Word (.docx), .txt or .md, up to 10 MB. It is read on this computer; check and cut the text below before you send it.'}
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
        busy={busy}
        disabled={!text.trim() || over > 0}
        what="your CV text"
        onClick={send}
        onCancel={cancel}
        sendRef={sendButton}
      >
        Read my CV
      </SendButton>
      {error && (
        <p className="pf-field-error" role="alert">
          {error}
        </p>
      )}
      {found && (proposal || error) && (
        <FieldGroup legend="Parts to fill">
          {cvParts(found.fill).map((part) => (
            <CheckField
              key={part}
              label={CV_PARTS[part]}
              checked={found.parts.includes(part)}
              onChange={(on) => keep(part, on)}
            />
          ))}
        </FieldGroup>
      )}
      {proposal && (
        <ProposalView
          proposal={proposal}
          focusRef={shown}
          onDone={(accepted) => {
            setProposal(null);
            setFound(null);
            setApplied(accepted);
            // The diff goes away; focus goes back to the send button.
            sendButton.current?.focus();
          }}
        />
      )}
      <p className={applied ? 'pf-field-hint' : 'pf-visually-hidden'} role="status">
        {applied ? 'Applied. Undo (Ctrl+Z) takes it back.' : ''}
      </p>
    </FieldGroup>
  );
}
