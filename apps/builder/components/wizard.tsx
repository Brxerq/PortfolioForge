'use client';
import { useEffect, useRef, useState } from 'react';
import { focusEditorHeading } from '../lib/focus';
import { fill, useT } from '../lib/i18n';
import { WIZARD_STEPS } from './slots/wizard-steps';
import type { SlotProps } from './slots/types';
import './wizard.css';

/**
 * The welcome wizard: the steps in `slots/wizard-steps.ts`, one at a time. Next checks the step's required
 * fields; Skip goes on without them; Back goes one step back. After the last step, or on Esc, it closes
 * and does not show again.
 */
export function Wizard(props: SlotProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const t = useT().wizard;
  useEffect(() => dialog.current?.showModal(), []);
  // Each new step's title takes focus, so it is read out and Back or Next going away loses nothing.
  // The first step keeps the dialog's own first focus.
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef(at);
  useEffect(() => {
    if (shown.current === at) return;
    shown.current = at;
    title.current?.focus();
  }, [at]);
  const step = WIZARD_STEPS[at]!;
  const last = at === WIZARD_STEPS.length - 1;
  const next = () => (last ? dialog.current?.close() : setAt(at + 1));
  const close = () => {
    props.store.markSeen();
    // Focus goes to the Editor; on a phone, where it is hidden, to the pane switch.
    if (!focusEditorHeading()) document.querySelector<HTMLElement>(".pf-tabs [aria-pressed='true']")?.focus();
  };
  return (
    <dialog ref={dialog} className="pf-wizard" aria-labelledby="pf-wizard-title" onClose={close}>
      <form
        className="pf-form"
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <h2 id="pf-wizard-title" ref={title} tabIndex={-1}>
          {(t.steps as Record<string, string>)[step.id] ?? step.title}
        </h2>
        {WIZARD_STEPS.length > 1 && (
          <p className="pf-field-hint">{fill(t.step, { at: at + 1, count: WIZARD_STEPS.length })}</p>
        )}
        <step.Component
          key={step.id}
          {...props}
          // Going to the AI helper leaves the wizard: it closes first, as Skip on the last step does.
          openAiHelper={() => {
            props.openAiHelper();
            dialog.current?.close();
          }}
          // So does a jump to a field, from the missing list after a CV fill. The jump waits for the close, which
          // moves focus to the Editor's heading: the field takes it after that.
          go={(path) => {
            dialog.current?.addEventListener('close', () => props.go(path), { once: true });
            dialog.current?.close();
          }}
        />
        <div className="pf-actions pf-wizard-actions">
          {at > 0 && (
            <button type="button" className="pf-button" onClick={() => setAt(at - 1)}>
              {t.back}
            </button>
          )}
          <button type="submit" className="pf-button" data-primary="">
            {last ? t.start : t.next}
          </button>
          <button type="button" className="pf-button" onClick={next}>
            {t.skip}
          </button>
        </div>
      </form>
    </dialog>
  );
}
