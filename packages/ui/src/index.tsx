'use client';
import { useId, type ReactNode } from 'react';

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  hint?: ReactNode;
  type?: 'text' | 'email' | 'url' | 'number';
  required?: boolean;
  multiline?: boolean;
  maxLength?: number;
  /**
   * A limit that does not cut: text past it stays, so nothing pasted is lost, and the field's error says to
   * shorten it. A count shows from 80% of the limit.
   */
  limit?: number;
  /** `ltr` for text that reads left to right in every language: links, emails, language tags. */
  dir?: 'ltr';
};

/** A labelled text input with its hint and error wired to it for screen readers. */
export function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  type = 'text',
  required,
  multiline,
  maxLength,
  limit,
  dir
}: FieldProps) {
  const id = useId();
  const count = limit && value.length >= limit * 0.8 ? `${value.length} / ${limit}` : '';
  const describedBy =
    [hint && `${id}-hint`, count && `${id}-count`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const props = {
    id,
    value,
    required,
    maxLength,
    dir,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value)
  };
  return (
    <div className="pf-field">
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {multiline ? <textarea rows={5} {...props} /> : <input type={type} {...props} />}
      {hint && (
        <p id={`${id}-hint`} className="pf-field-hint">
          {hint}
        </p>
      )}
      {count && (
        <p id={`${id}-count`} className="pf-field-hint" dir="ltr">
          {count}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="pf-field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckField({
  label,
  checked,
  onChange,
  disabled
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="pf-check">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function FieldGroup({
  legend,
  describedBy,
  children
}: {
  legend: string;
  /** The id of a hint that applies to every field in the group. */
  describedBy?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="pf-group" aria-describedby={describedBy}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}
