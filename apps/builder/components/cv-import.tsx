'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import { applyCv, CV_PARTS_OFF, cvParts, pickCv, proposeCv, type CvFound, type CvPart } from '../lib/ai/cv';
import { proposalFrom, type Proposal } from '../lib/ai/propose';
import { CV_MAX } from '../lib/ai/types';
import { CV_FILE_MAX } from '../lib/cv/limits';
import { fill, messagesNow, useLang, useT } from '../lib/i18n';
import { useBuilder } from '../lib/store';
import { SendButton, useSend } from './ai-connect';
import { MissingList } from './missing';
import { ProposalView } from './proposal';
import { Said } from './said';

/**
 * The text of a CV file, read on this computer: a .txt or .md file in the browser, a PDF or .docx by the
 * builder's own `/api/cv` route. Nothing goes to an AI here.
 */
async function readCvFile(file: File): Promise<{ text: string } | { error: string }> {
  const t = messagesNow().ai;
  if (file.size > CV_FILE_MAX) return { error: t.cvTooBig };
  try {
    if (/\.(txt|md)$/i.test(file.name)) return { text: await file.text() };
    if (!/\.(pdf|docx)$/i.test(file.name)) return { error: t.cvPick };
    const res = await fetch('/api/cv', { method: 'POST', body: file });
    const body = (await res.json()) as { text?: string; error?: string };
    return typeof body.text === 'string' ? { text: body.text } : { error: body.error ?? t.cvUnreadable };
  } catch {
    return { error: t.cvUnreadable };
  }
}

/**
 * "Fill from my CV": reads a file or takes pasted text, sends it on a button press, shows what it would fill
 * in, part by part, and applies the parts kept on Accept (one Undo step). After Accept it lists what the page
 * still lacks; `go` opens an item's field.
 */
export function CvImport({ go }: { go: (path: string) => void }) {
  const t = useT().ai;
  const lang = useLang();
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
    const parts = cvParts(fill).filter((part) => !CV_PARTS_OFF.includes(part));
    setFound({ fill, base: p.base, parts });
    // Without the parts that start off, the change shown is the one Accept makes.
    const r = parts.length < cvParts(fill).length ? proposalFrom(p.base, applyCv(p.base, pickCv(fill, parts))) : null;
    if (r && !r.ok) setError(r.message);
    setProposal(r ? (r.ok ? r.proposal : null) : p);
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
  // data-own-undo: Ctrl+Z here undoes the typing, not the page (builder.tsx).
  return (
    <div data-own-undo style={{ display: 'contents' }}>
      <FieldGroup legend={t.fromCv}>
        <div className="pf-field">
          <label htmlFor={fileId}>{t.cvFile}</label>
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
            {reading ? t.readingFile : t.cvFileHint}
          </p>
        </div>
        <TextField
          label={t.cvText}
          hint={fill(t.cvTextHint, { max: CV_MAX.toLocaleString(lang) })}
          error={
            over > 0 ? fill(over === 1 ? t.tooLongOne : t.tooLong, { over: over.toLocaleString(lang) }) : undefined
          }
          multiline
          value={text}
          onChange={setText}
        />
        <SendButton
          busy={busy}
          disabled={!text.trim() || over > 0}
          what={t.yourCv}
          onClick={send}
          onCancel={cancel}
          sendRef={sendButton}
        >
          {t.readCv}
        </SendButton>
        {error && (
          <p className="pf-field-error" role="alert">
            <Said text={error} />
          </p>
        )}
        {found && (proposal || error) && (
          <FieldGroup legend={t.partsToFill}>
            {cvParts(found.fill).map((part) => (
              <CheckField
                key={part}
                label={t.cvParts[part]}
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
          {applied ? t.applied : ''}
        </p>
        {applied && <MissingList config={config} go={go} />}
      </FieldGroup>
    </div>
  );
}
