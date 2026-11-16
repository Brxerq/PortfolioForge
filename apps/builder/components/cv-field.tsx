'use client';
import { useId, useState } from 'react';
import { useT } from '../lib/i18n';
import { PDF_MAX_BYTES } from '../lib/pdf-bytes';
import { uploadImage } from '../lib/site-api';
import { Hint } from './said';

/** The CV file of `site.cv`: pick a PDF, the server stores it in uploads and the field takes its path. */
export function CvField({
  value,
  error,
  onChange
}: {
  value: string;
  error?: string;
  onChange: (path: string) => void;
}) {
  const t = useT().cvFile;
  const id = useId();
  const [problem, setProblem] = useState<string>();

  async function pick(file: File | undefined) {
    if (!file) return;
    setProblem(undefined);
    const head = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
    if (head !== '%PDF-' || file.size > PDF_MAX_BYTES) return setProblem(t.bad);
    const res = await uploadImage(file);
    if (res.ok) onChange(res.upload.path);
    else setProblem(res.message);
  }

  // No file yet: the empty path's pattern error says nothing a person can use; the field itself asks for the file.
  const shown = problem ?? (value ? error : undefined);
  return (
    <div className="pf-field">
      <label htmlFor={id}>{t.label}</label>
      <input
        id={id}
        type="file"
        accept="application/pdf,.pdf"
        aria-invalid={shown ? true : undefined}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <p id={`${id}-hint`} className="pf-field-hint">
        <Hint text={t.hint} />
      </p>
      {value ? <p dir="ltr">{value}</p> : null}
      {shown ? <p role="alert">{shown}</p> : null}
    </div>
  );
}
