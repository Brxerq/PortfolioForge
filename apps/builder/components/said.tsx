'use client';
import { dirFor } from '@portfolioforge/engine';
import { ownText, useLang, useT } from '../lib/i18n';

/**
 * A hint with its left-to-right runs (https://…, en-GB, 2026-01-31) isolated, so a right-to-left language does not
 * reorder their marks. A run's closing full stop or comma stays outside: it belongs to the sentence.
 */
export function Hint({ text }: { text: string }) {
  if (dirFor(useLang()) !== 'rtl') return <>{text}</>;
  return (
    <>
      {text.split(/([!-~…]+)/).map((part, i) => {
        if (i % 2 === 0) return part;
        const [, run, end] = /^(.*?)([.,;]?)$/.exec(part)!;
        if (!run) return end;
        return (
          <span key={i}>
            <bdi dir="ltr">{run}</bdi>
            {end}
          </span>
        );
      })}
    </>
  );
}

/**
 * A message that is either the builder's own, in its language, or English text from a check, the server or a
 * provider (validator details stay English). English text is marked so screen readers and bidi read it right.
 */
export function Said({ text }: { text: string }) {
  const m = useT();
  if (useLang() === 'en' || ownText(m, text)) return <>{text}</>;
  return (
    <span lang="en" dir="ltr">
      {text}
    </span>
  );
}
