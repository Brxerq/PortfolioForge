'use client';
import { useMemo, useState, type RefObject } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { changes, keep } from '../lib/ai/diff';
import { accept, rebase, type Proposal } from '../lib/ai/propose';
import { pathLabel } from '../lib/labels';
import { useBuilder } from '../lib/store';
import './proposal.css';

/**
 * A change that waits for the person: every value it would change, grouped by the list item it is in, each with
 * a tick, then Accept or Reject. It is shown against the portfolio as it is now, so what is listed is what Accept
 * writes; an unticked change stays as it is. Accept is one Undo step. `focusRef` is the group around it, for the
 * caller to focus when it arrives. Accept and Reject remove it, so `onDone` must move focus on. `busy`: a new
 * version is on its way, so Accept waits.
 */
export function ProposalView({
  proposal,
  onDone,
  focusRef,
  busy
}: {
  proposal: Proposal;
  onDone: (accepted: boolean) => void;
  focusRef?: RefObject<HTMLDivElement | null>;
  busy?: boolean;
}) {
  const [snap, store] = useBuilder();
  const config = snap.history.config;
  const merged = useMemo(() => rebase(proposal, config), [proposal, config]);
  const list = useMemo(() => (merged.ok ? changes(config, merged.config) : []), [merged, config]);
  // The unticked paths, for this proposal only.
  const [off, setOff] = useState<{ for: Proposal; paths: Set<string> }>({ for: proposal, paths: new Set() });
  const skipped = off.for === proposal ? off.paths : new Set<string>();
  const [failed, setFailed] = useState('');
  const toggle = (path: string, on: boolean) => {
    const paths = new Set(skipped);
    if (on) paths.delete(path);
    else paths.add(path);
    setOff({ for: proposal, paths });
  };
  const ticked = list.length - list.filter((c) => skipped.has(c.path)).length;
  const onAccept = () => {
    if (!merged.ok) return;
    const skip = list.filter((c) => skipped.has(c.path));
    // Unticked changes are taken back first; the rest goes through the same Accept, so it is still one Undo step.
    const p: Proposal = skip.length
      ? { ...proposal, base: config, proposed: keep(config, merged.config, skip) as PortfolioConfig }
      : proposal;
    const r = accept(p, store.change);
    if (r.ok) onDone(true);
    else setFailed(r.message);
  };
  return (
    <div ref={focusRef} className="pf-ai-proposal" tabIndex={-1} role="group" aria-label="Proposed change">
      {!merged.ok ? (
        <p className="pf-field-error" role="alert">
          {merged.message}
        </p>
      ) : list.length ? (
        // Focusable, so the keyboard can scroll a long list.
        <ul className="pf-ai-changes" aria-label="Changes" tabIndex={0}>
          {list.map((c, i) => (
            <li key={c.path}>
              {c.group && c.group !== list[i - 1]?.group && <span className="pf-ai-change-group">{c.group}</span>}
              <label className="pf-ai-change">
                <input
                  type="checkbox"
                  checked={!skipped.has(c.path)}
                  onChange={(e) => toggle(c.path, e.target.checked)}
                />
                <span>
                  <span className="pf-ai-change-name">{c.kind === 'order' ? 'Order' : pathLabel(c.path)}</span>{' '}
                  <code>{c.path}</code>{' '}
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
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pf-field-hint">The AI changed nothing.</p>
      )}
      {merged.ok && skipped.size > 0 && (
        <p className="pf-field-hint">
          Accept writes {ticked} of {list.length} changes: the ticked ones.
        </p>
      )}
      {failed && (
        <p className="pf-field-error" role="alert">
          {failed}
        </p>
      )}
      <div className="pf-actions">
        <button type="button" className="pf-button" data-primary="" disabled={!ticked || busy} onClick={onAccept}>
          Accept
        </button>
        <button type="button" className="pf-button" onClick={() => onDone(false)}>
          Reject
        </button>
      </div>
    </div>
  );
}
