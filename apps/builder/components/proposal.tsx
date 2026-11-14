'use client';
import { useMemo, useState, type RefObject } from 'react';
import { configChanges } from '../lib/ai/diff';
import { accept, rebase, type Proposal } from '../lib/ai/propose';
import { pathLabel } from '../lib/labels';
import { useBuilder } from '../lib/store';
import './proposal.css';

/**
 * A change that waits for the person: every value it would change, then Accept or Reject. It is shown
 * against the portfolio as it is now, so what is listed is what Accept writes. Accept is one Undo step.
 * `focusRef` is the group around it, for the caller to focus when it arrives. Accept and Reject remove it,
 * so `onDone` must move focus on.
 */
export function ProposalView({
  proposal,
  onDone,
  focusRef
}: {
  proposal: Proposal;
  onDone: (accepted: boolean) => void;
  focusRef?: RefObject<HTMLDivElement | null>;
}) {
  const [snap, store] = useBuilder();
  const config = snap.history.config;
  const merged = useMemo(() => rebase(proposal, config), [proposal, config]);
  const list = useMemo(() => (merged.ok ? configChanges(config, merged.config) : []), [merged, config]);
  const [failed, setFailed] = useState('');
  return (
    <div ref={focusRef} className="pf-ai-proposal" tabIndex={-1} role="group" aria-label="Proposed change">
      {!merged.ok ? (
        <p className="pf-field-error" role="alert">
          {merged.message}
        </p>
      ) : list.length ? (
        // Focusable, so the keyboard can scroll a long list.
        <ul className="pf-ai-changes" aria-label="Changes" tabIndex={0}>
          {list.map((c) => (
            <li key={c.path}>
              <span className="pf-ai-change-name">{pathLabel(c.path)}</span> <code>{c.path}</code>{' '}
              {c.before ? (
                <del>
                  <span className="pf-visually-hidden">was </span>
                  {c.before}
                </del>
              ) : null}{' '}
              {c.after ? (
                <ins>
                  <span className="pf-visually-hidden">now </span>
                  {c.after}
                </ins>
              ) : (
                <em>removed</em>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="pf-field-hint">The AI changed nothing.</p>
      )}
      {failed && (
        <p className="pf-field-error" role="alert">
          {failed}
        </p>
      )}
      <div className="pf-actions">
        <button
          type="button"
          className="pf-button"
          data-primary=""
          disabled={!list.length}
          onClick={() => {
            const r = accept(proposal, store.change);
            if (r.ok) onDone(true);
            else setFailed(r.message);
          }}
        >
          Accept
        </button>
        <button type="button" className="pf-button" onClick={() => onDone(false)}>
          Reject
        </button>
      </div>
    </div>
  );
}
