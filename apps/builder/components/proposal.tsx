'use client';
import { useMemo, useState } from 'react';
import { changes } from '../lib/ai/diff';
import { accept, rebase, type Proposal } from '../lib/ai/propose';
import { useBuilder } from '../lib/store';
import './proposal.css';

/**
 * A change that waits for the person: every value it would change, then Accept or Reject. It is shown
 * against the portfolio as it is now, so what is listed is what Accept writes. Accept is one Undo step.
 */
export function ProposalView({ proposal, onDone }: { proposal: Proposal; onDone: (accepted: boolean) => void }) {
  const [snap, store] = useBuilder();
  const config = snap.history.config;
  const merged = useMemo(() => rebase(proposal, config), [proposal, config]);
  const list = useMemo(() => (merged.ok ? changes(config, merged.config) : []), [merged, config]);
  const [failed, setFailed] = useState('');
  return (
    <div className="pf-ai-proposal">
      {!merged.ok ? (
        <p className="pf-field-error" role="alert">
          {merged.message}
        </p>
      ) : list.length ? (
        // Focusable, so the keyboard can scroll a long list.
        <ul className="pf-ai-changes" aria-label="Changes" tabIndex={0}>
          {list.map((c) => (
            <li key={c.path}>
              <code>{c.path}</code> {c.before ? <del>{c.before}</del> : null} <ins>{c.after}</ins>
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
