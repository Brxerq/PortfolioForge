'use client';
import { useMemo, useState, type RefObject } from 'react';
import { registry } from '@portfolioforge/sections';
import { changeKey, changes } from '../lib/ai/diff';
import { accept, rebase, withTicks, type Proposal } from '../lib/ai/propose';
import { fill, useLang, useT } from '../lib/i18n';
import { hasLabel, pathLabel } from '../lib/labels';
import { useBuilder } from '../lib/store';
import { Said } from './said';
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
  busy,
  skipped: controlled,
  onSkipped,
  onOffer
}: {
  proposal: Proposal;
  onDone: (accepted: boolean) => void;
  focusRef?: RefObject<HTMLDivElement | null>;
  busy?: boolean;
  /** The unticked changes by `changeKey`, when the caller keeps them (a follow-up sends them too). */
  skipped?: ReadonlySet<string>;
  onSkipped?: (skipped: ReadonlySet<string>) => void;
  /** Asks for what the reply's note offers instead; without it the note shows with no button. */
  onOffer?: () => void;
}) {
  const t = useT().ai;
  const [snap, store] = useBuilder();
  const config = snap.history.config;
  const merged = useMemo(() => rebase(proposal, config), [proposal, config]);
  // The change names (labels, "Item 2") are in the builder language: a switch redraws them.
  const lang = useLang();
  const list = useMemo(() => (merged.ok ? changes(config, merged.config) : []), [merged, config, lang]);
  // The unticked changes, by item and kind, for this proposal only: a new proposal starts with every one ticked.
  const [own, setOwn] = useState<{ for: Proposal; keys: ReadonlySet<string> }>({ for: proposal, keys: new Set() });
  const skipped = controlled ?? (own.for === proposal ? own.keys : new Set<string>());
  const [failed, setFailed] = useState('');
  const toggle = (key: string, on: boolean) => {
    const keys = new Set(skipped);
    if (on) keys.delete(key);
    else keys.add(key);
    if (onSkipped) onSkipped(keys);
    else setOwn({ for: proposal, keys });
  };
  const ticked = list.filter((c) => !skipped.has(changeKey(c))).length;
  const onAccept = () => {
    // Unticked changes are taken back first; the rest goes through the same Accept, so it is still one Undo step.
    const p = withTicks(proposal, config, skipped);
    const r = p.ok ? accept(p.proposal, store.change) : p;
    if (r.ok) onDone(true);
    else setFailed(r.message);
  };
  // A section of another kind: what it replaces or follows, then its content in full, without ticks.
  const added = proposal.newSection;
  const fresh = added && merged.ok ? merged.config.sections.find((s) => s.id === added.id) : undefined;
  const from = added && config.sections.find((s) => s.id === added.from);
  const kindName = (kind: string) => registry[kind as keyof typeof registry]?.label ?? kind;
  const content = useMemo(() => (fresh ? changes({}, fresh.content) : []), [fresh, lang]);
  return (
    <div ref={focusRef} className="pf-ai-proposal" tabIndex={-1} role="group" aria-label={t.proposed}>
      {/* What the AI could not do, and what it offers instead: its own words, as text. */}
      {proposal.note && (
        <p className="pf-ai-note">
          <Said text={proposal.note} />
        </p>
      )}
      {!merged.ok ? (
        <p className="pf-field-error" role="alert">
          <Said text={merged.message} />
        </p>
      ) : fresh && from ? (
        <>
          <p className="pf-ai-change-name">
            {fill(added.where === 'replace' ? t.replaceWith : t.addAfter, {
              from: from.title || kindName(from.kind),
              to: fresh.title ? `${kindName(fresh.kind)}: ${fresh.title}` : kindName(fresh.kind)
            })}
          </p>
          <ul className="pf-ai-changes" aria-label={t.changes} tabIndex={0}>
            {content.map((c, i) => (
              <li key={c.path}>
                {c.group && c.group !== content[i - 1]?.group && <span className="pf-ai-change-group">{c.group}</span>}
                <span className="pf-ai-change-name" title={c.path}>
                  {hasLabel(c.path, c.at) ? pathLabel(c.path) : c.path}
                </span>{' '}
                <ins>
                  <span className="pf-visually-hidden">{t.now}</span>
                  {c.after}
                </ins>
              </li>
            ))}
          </ul>
        </>
      ) : list.length ? (
        // Focusable, so the keyboard can scroll a long list.
        <ul className="pf-ai-changes" aria-label={t.changes} tabIndex={0}>
          {list.map((c, i) => (
            <li key={c.path}>
              {c.group && c.group !== list[i - 1]?.group && <span className="pf-ai-change-group">{c.group}</span>}
              <label className="pf-ai-change">
                <input
                  type="checkbox"
                  checked={!skipped.has(changeKey(c))}
                  onChange={(e) => toggle(changeKey(c), e.target.checked)}
                />
                <span>
                  {/* The label in words; the config path only where there is none (a list item's id). */}
                  {c.kind === 'order' || hasLabel(c.path, c.at) ? (
                    <span className="pf-ai-change-name" title={c.path}>
                      {c.kind === 'order' ? t.orderChange : pathLabel(c.path)}
                    </span>
                  ) : (
                    <code>{c.path}</code>
                  )}{' '}
                  {c.before ? (
                    <del>
                      <span className="pf-visually-hidden">{t.was}</span>
                      {c.before}
                    </del>
                  ) : null}{' '}
                  {c.after ? (
                    <ins>
                      <span className="pf-visually-hidden">{t.now}</span>
                      {c.after}
                    </ins>
                  ) : (
                    <em>{t.removed}</em>
                  )}
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : proposal.note ? null : (
        // Never "changed nothing" alone: what this part can do comes with it.
        <p className="pf-field-hint">
          {t.nothing}
          {proposal.scope?.id === 'section' && ` ${t.nothingDesign}`}
        </p>
      )}
      {merged.ok && ticked < list.length && (
        <p className="pf-field-hint">
          {fill(list.length === 1 ? t.acceptWritesOne : t.acceptWrites, { ticked, count: list.length })}
        </p>
      )}
      {failed && (
        <p className="pf-field-error" role="alert">
          <Said text={failed} />
        </p>
      )}
      <div className="pf-actions">
        {/* With no change there is nothing to accept: only Reject closes it. */}
        {list.length > 0 && (
          <button type="button" className="pf-button" data-primary="" disabled={!ticked || busy} onClick={onAccept}>
            {t.accept}
          </button>
        )}
        {/* Only when nothing changed: a note beside a change says what else the change does, and offers nothing. */}
        {proposal.note && onOffer && !list.length && !fresh && (
          <button type="button" className="pf-button" disabled={busy} onClick={onOffer}>
            {t.doThat}
          </button>
        )}
        <button type="button" className="pf-button" onClick={() => onDone(false)}>
          {t.reject}
        </button>
      </div>
    </div>
  );
}
