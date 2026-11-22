'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { TextField } from '@portfolioforge/ui';
import { proposalFrom, runSkill, type Proposal } from '../lib/ai/propose';
import { skills } from '../lib/ai/skills';
import { FILL_ALT_TEXT, missingAlt, pictureName, withAlt } from '../lib/ai/skills/fill-alt-text';
import type { Ask } from '../lib/ai/types';
import { fill, messagesNow, useLang, useT } from '../lib/i18n';
import { CATEGORIES, combine, localScore, type Found } from '../lib/score';
import { stepFor } from '../lib/score/go';
import { missing } from '../lib/score/missing';
import type { Suggestion } from '../lib/score/types';
import { dropKeptSuggestion, keepReview, keptReview, review } from '../lib/score/review';
import { AiConnect, ConnectFirst, SendButton, useAiReady, useSend } from './ai-connect';
import { MissingList } from './missing';
import { ProposalView } from './proposal';
import { Said } from './said';
import type { SlotProps } from './slots/types';
import './score.css';

/** For a skill that does not use AI: it never asks. */
const noAsk: Ask = async () => ({ ok: false, message: messagesNow().score.noAiFix });

const fixable = (s: Found) => !!s.skill && skills.some((k) => k.id === s.skill);

/** The Score step: the score, its categories, and what to do, each one a jump to its field and, where it can, a Fix. */
export function Score({ config, go, openAiHelper }: SlotProps) {
  const m = useT();
  const t = m.score;
  // The checks write their suggestions in the builder's language: a switch reruns them.
  const lang = useLang();
  const id = useId();
  const local = useMemo(() => localScore(config), [config, lang]);
  // Bumped when a review arrives: the review itself is kept in `review.ts`, so it outlives this step.
  const [reviewed, setReviewed] = useState(0);
  const ai = useMemo(() => keptReview(config), [config, reviewed]);
  const score = combine(local, ai);
  // What the missing list above names is not said twice.
  const lacking = useMemo(() => new Set(missing(config).map((m) => m.id)), [config, lang]);
  const rest = score.suggestions.filter((s) => !lacking.has(s.id));
  const [fixing, setFixing] = useState<string | null>(null);
  // A fix whose suggestion went (an Undo, a change elsewhere) closes.
  const open = fixing && score.suggestions.some((s) => s.id === fixing) ? fixing : null;
  const send = useSend();
  // With no AI connected, Review and an AI fix lead to the AI helper step, where Connect is.
  const noAi = useAiReady() === false;
  const total = useRef<HTMLParagraphElement>(null);

  const reviewNow = async () => {
    setFixing(null);
    const got = await send.run(async (ask, signal) => {
      const r = await review(config, ask, signal);
      return r.ok ? { ok: true as const, proposal: r.review } : r;
    });
    if (got) {
      keepReview(got);
      setReviewed((n) => n + 1);
    }
  };

  return (
    <div className="pf-form pf-score">
      <h2>{t.title}</h2>
      <p className="pf-score-total" role="status" ref={total} tabIndex={-1}>
        <span className="pf-score-number">{score.total}</span>
        {t.ofHundred}
      </p>
      <p className="pf-field-hint">{score.parts ? fill(t.parts, score.parts) : t.localOnly}</p>
      <dl className="pf-score-categories">
        {CATEGORIES.map((c) => (
          <div key={c}>
            <dt>{t.categories[c]}</dt>
            <dd>
              {score.categories[c]}
              <span className="pf-visually-hidden">{t.ofHundred}</span>
            </dd>
          </div>
        ))}
      </dl>
      <h3>{t.review}</h3>
      {noAi ? (
        <ConnectFirst onOpen={openAiHelper} />
      ) : (
        <>
          <AiConnect brief />
          <SendButton busy={send.busy} disabled={!!ai?.fresh} what={t.whole} onClick={reviewNow} onCancel={send.cancel}>
            {t.review}
          </SendButton>
        </>
      )}
      {ai && <p className="pf-field-hint">{t.kept}</p>}
      {send.error && !open && (
        <p className="pf-field-error" role="alert">
          <Said text={send.error} />
        </p>
      )}
      <MissingList config={config} go={go} />
      {(rest.length > 0 || !lacking.size) && <h3>{t.suggestions}</h3>}
      {rest.length ? (
        <ul className="pf-score-list">
          {rest.map((s, i) => (
            <li key={s.id}>
              <div className="pf-score-row">
                {s.path && stepFor(config, s.path) ? (
                  <button id={`${id}-${i}`} type="button" className="pf-score-item" onClick={() => go(s.path!)}>
                    <Message s={s} />
                  </button>
                ) : (
                  <span id={`${id}-${i}`} className="pf-score-item">
                    <Message s={s} />
                  </span>
                )}
                {fixable(s) && (
                  <button
                    type="button"
                    className="pf-button"
                    aria-describedby={`${id}-${i}`}
                    id={`${id}-${i}-fix`}
                    aria-expanded={open === s.id}
                    disabled={send.busy}
                    onClick={() => {
                      send.setError('');
                      setFixing(open === s.id ? null : s.id);
                    }}
                  >
                    {t.fix}
                  </button>
                )}
              </div>
              {open === s.id && (
                <Fix
                  key={s.id}
                  skill={s.skill!}
                  config={config}
                  send={send}
                  connect={noAi ? openAiHelper : undefined}
                  onDone={(accepted) => {
                    setFixing(null);
                    if (accepted) {
                      dropKeptSuggestion(s.id);
                      setReviewed((n) => n + 1);
                    }
                    // The suggestion is gone after a fix: the new score is where focus goes. After Reject, back to Fix.
                    if (accepted) total.current?.focus();
                    else document.getElementById(`${id}-${i}-fix`)?.focus();
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        !lacking.size && <p>{t.passes}</p>
      )}
    </div>
  );
}

/** A suggestion's text. A `problems` one quotes the validator's English detail: that part is marked as English. */
function Message({ s }: { s: Suggestion }) {
  const t = useT().score;
  // lib/score/checks/problems.ts: the id is `problem:{path}:{message}`, the message the validator's own.
  const prefix = `problem:${s.path}:`;
  if (!s.id.startsWith(prefix)) return <>{s.message}</>;
  const [head, tail] = t.problem.split('{message}');
  return (
    <>
      {head}
      <Said text={s.id.slice(prefix.length)} />
      {tail}
    </>
  );
}

/** One suggestion's fix: its skill's diff to Accept or Reject, after a send for a skill that uses AI. */
function Fix({
  skill: skillId,
  config,
  send,
  connect,
  onDone
}: {
  skill: string;
  config: PortfolioConfig;
  send: ReturnType<typeof useSend>;
  /** Set when no AI is connected: an AI fix shows the way to the AI helper instead of a send. */
  connect?: () => void;
  onDone: (accepted: boolean) => void;
}) {
  const t = useT().score;
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [error, setError] = useState('');
  const [texts, setTexts] = useState<Record<string, string>>({});
  const skill = skills.find((k) => k.id === skillId);
  const shown = useRef<HTMLDivElement>(null);
  // The diff gets focus when it opens, so the keyboard lands on Accept and Reject.
  useEffect(() => {
    if (proposal) shown.current?.focus();
  }, [proposal]);
  const pictures = useMemo(() => (skillId === FILL_ALT_TEXT ? missingAlt(config) : []), [skillId, config]);

  // A fix without AI runs on the Fix press itself (this panel opens with it): the diff shows at once.
  useEffect(() => {
    if (!skill || skill.needsAi || skill.id === FILL_ALT_TEXT) return;
    let live = true;
    void runSkill(skill, config, noAsk).then((r) => {
      if (!live) return;
      if (r.ok) setProposal(r.proposal);
      else setError(r.message);
    });
    return () => void (live = false);
    // Once, on the config of the press.
  }, []);

  return (
    <div className="pf-score-fix">
      {skillId === FILL_ALT_TEXT && !proposal && (
        <>
          <p className="pf-field-hint">{t.noAiSees}</p>
          {pictures.map(({ asset, path, meta }) => (
            <div key={asset} className="pf-picture-meta">
              <img
                src={`/${meta.path}`}
                alt=""
                width={64}
                height={Math.max(1, Math.round((64 * meta.height) / meta.width))}
              />
              <TextField
                label={fill(t.altFor, { name: pictureName(config, path) })}
                hint={t.altHint}
                maxLength={300}
                value={texts[asset] ?? ''}
                onChange={(alt) => setTexts((t) => ({ ...t, [asset]: alt }))}
              />
            </div>
          ))}
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              data-primary=""
              disabled={!Object.values(texts).some((t) => t.trim())}
              onClick={() => {
                const r = proposalFrom(config, withAlt(config, texts));
                if (r.ok) setProposal(r.proposal);
                else setError(r.message);
              }}
            >
              {t.showChange}
            </button>
          </div>
        </>
      )}
      {skill?.needsAi && !proposal && connect && <ConnectFirst onOpen={connect} />}
      {skill?.needsAi && !proposal && !connect && (
        <SendButton
          busy={send.busy}
          disabled={false}
          what={skill.sends ? (t.sends[skill.id] ?? skill.sends) : t.thisPart}
          onClick={async () => {
            setError('');
            const p = await send.run((ask, signal) => runSkill(skill, config, ask, signal));
            if (p) setProposal(p);
          }}
          onCancel={send.cancel}
        >
          {t.skills[skill.id] ?? skill.label}
        </SendButton>
      )}
      {(error || send.error) && (
        <p className="pf-field-error" role="alert">
          <Said text={error || send.error} />
        </p>
      )}
      {proposal && <ProposalView proposal={proposal} onDone={onDone} focusRef={shown} />}
    </div>
  );
}
