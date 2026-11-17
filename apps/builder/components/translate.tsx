'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CheckField, FieldGroup, TextField } from '@portfolioforge/ui';
import type { Proposal } from '../lib/ai/propose';
import { chunks, isLanguage, translateSite } from '../lib/ai/translate';
import { fill, LANGUAGES, useT } from '../lib/i18n';
import { SendButton, useAiReady, useSend } from './ai-connect';
import { ProposalView } from './proposal';
import { Hint, Said } from './said';
import type { SlotProps } from './slots/types';

const OTHER = 'other';

/**
 * The Translate step: pick a language, and every text of the site is translated by the connected AI, in parts,
 * into one change to Accept or Reject: it replaces the text and sets the site's language, or, as a language, adds
 * the translation to `translations` (a page of its own). Leaving the step cancels the run.
 */
export function Translate({ config, openAiHelper }: SlotProps) {
  const messages = useT();
  const t = messages.translate;
  const id = useId();
  // The site's own language is no target: its text is in that language already.
  const choices = LANGUAGES.filter((l) => l.id !== config.site.language);
  const [picked, setPick] = useState<string>(choices[0]!.id);
  // A pick that became the site's language (after a translation into it) moves to the first choice.
  const pick = picked === OTHER || choices.some((l) => l.id === picked) ? picked : choices[0]!.id;
  const [other, setOther] = useState('');
  const [name, setName] = useState(false);
  // Replace the site text (and its language), or keep it and add the translation as one more language.
  const [into, setInto] = useState(false);
  const [progress, setProgress] = useState<{ at: number; count: number; fixing: boolean } | null>(null);
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [applied, setApplied] = useState<'applied' | 'added' | false>(false);
  const send = useSend();
  // With no AI connected, Translate leads to the AI helper step, where Connect is.
  const noAi = useAiReady() === false;
  const button = useRef<HTMLButtonElement>(null);
  const shown = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (proposal) shown.current?.focus();
  }, [proposal]);
  const language = pick === OTHER ? other.trim() : pick;
  const bad = pick === OTHER && !!language && !isLanguage(language);
  const isMain = into && language === config.site.language;
  const isExtra = !into && !!config.translations?.some((l) => l.language === language);
  const sent = useMemo(() => {
    const have = into ? config.translations?.find((l) => l.language === language)?.texts : undefined;
    const list = chunks(config, name, have && ((text) => Object.hasOwn(have, text)));
    return { parts: list.length, texts: list.reduce((n, c) => n + Object.keys(c.texts).length, 0) };
  }, [config, name, into, language]);

  const run = async () => {
    setProposal(null);
    setApplied(false);
    setProgress(null);
    const p = await send.run((ask, signal) =>
      translateSite({
        config,
        language,
        name,
        into,
        ask,
        signal,
        onProgress: (at, count) => setProgress({ at, count, fixing: false }),
        onRetry: () => setProgress((p) => p && { ...p, fixing: true })
      })
    );
    if (p) {
      setProgress(null);
      setProposal(p);
    }
  };

  return (
    <div className="pf-form">
      <h2>{t.title}</h2>
      <div className="pf-field">
        <label htmlFor={`${id}-lang`}>{t.into}</label>
        <select
          id={`${id}-lang`}
          className="pf-select"
          value={pick}
          disabled={send.busy}
          onChange={(e) => setPick(e.target.value)}
        >
          {choices.map((l) => (
            <option key={l.id} value={l.id} lang={l.id}>
              {l.name}
            </option>
          ))}
          <option value={OTHER}>{t.other}</option>
        </select>
      </div>
      {pick === OTHER && (
        <TextField
          label={t.tag}
          dir="ltr"
          hint={<Hint text={t.tagHint} />}
          error={bad ? t.tagError : undefined}
          maxLength={20}
          value={other}
          onChange={setOther}
        />
      )}
      <FieldGroup legend={t.mode}>
        <label className="pf-check">
          <input type="radio" name={`${id}-mode`} checked={!into} onChange={() => setInto(false)} />
          {t.replace}
        </label>
        <label className="pf-check">
          <input type="radio" name={`${id}-mode`} checked={into} onChange={() => setInto(true)} />
          {t.addLanguage}
        </label>
      </FieldGroup>
      {into && (
        <p className={isMain ? 'pf-field-error' : 'pf-field-hint'} role={isMain ? 'alert' : undefined}>
          {isMain ? t.isMain : fill(t.addHint, { tag: language || '…' })}
        </p>
      )}
      {isExtra && (
        <p className="pf-field-error" role="alert">
          {messages.languages.exists}
        </p>
      )}
      <CheckField label={t.name} checked={name} onChange={setName} />
      <p className="pf-field-hint">{t.kept}</p>
      {noAi ? (
        <>
          <div className="pf-actions">
            <button type="button" className="pf-button" data-primary="" onClick={openAiHelper}>
              {t.button}
            </button>
          </div>
          <p className="pf-field-hint">{t.noAi}</p>
        </>
      ) : (
        <SendButton
          busy={send.busy}
          disabled={!language || bad || isMain || isExtra}
          what={fill(into ? t.sendsNew : t.sends, sent)}
          also={sent.parts > 1 ? fill(t.parts, sent) : undefined}
          note={
            progress
              ? fill(progress.fixing ? t.fixing : t.progress, { at: progress.at, count: progress.count })
              : undefined
          }
          onClick={run}
          onCancel={send.cancel}
          sendRef={button}
        >
          {t.button}
        </SendButton>
      )}
      {!noAi && <p className="pf-field-hint">{t.review}</p>}
      {send.error && (
        <p className="pf-field-error" role="alert">
          {progress && progress.count > 1 ? `${fill(t.failed, { at: progress.at, count: progress.count })} ` : ''}
          <Said text={send.error} />
        </p>
      )}
      {proposal && (
        <ProposalView
          proposal={proposal}
          focusRef={shown}
          onDone={(accepted) => {
            setProposal(null);
            setApplied(accepted ? (into ? 'added' : 'applied') : false);
            button.current?.focus();
          }}
        />
      )}
      <p className={applied ? 'pf-field-hint' : 'pf-visually-hidden'} role="status">
        {applied ? t[applied] : ''}
      </p>
    </div>
  );
}
