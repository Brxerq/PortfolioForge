'use client';
import { useEffect, useRef, useState } from 'react';
import type { EditorProps } from '@portfolioforge/engine';
import { registry } from '@portfolioforge/sections';
import { TextField } from '@portfolioforge/ui';
import { fill, useLang, useT } from '../lib/i18n';
import { toJson, type Json } from '../lib/json-schema';
import { SchemaForm } from './schema-form';
// Type only: the sections package exports its registry, whose schemas are typed `any`.
import type { ActivityContent } from '../../../packages/sections/src/activity/schema';

// The generated form without `github`: its day list is not for typing, this editor fills it.
const full = toJson(registry.activity!.schema);
const rest = { ...full.properties };
delete rest.github;
const schema: Json = { ...full, properties: rest };

type Got = { end: string; counts: number[]; levels: string; total: number } | { error: string };

/** The Activity section's own form: the generated fields, and "Get from GitHub" for the person's real year. */
export default function ActivityEditor({ value, onChange, errors }: EditorProps<ActivityContent>) {
  const t = useT().github;
  const lang = useLang();
  const [user, setUser] = useState(value.github?.user ?? '');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const { github, ...form } = value;
  const total = github?.counts.reduce((a, b) => a + b, 0) ?? 0;
  // The fetch ends after other edits may have drawn the form again: it adds to the newest content.
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });
  // Gone from the form: the fetch must not write the old content over newer edits.
  useEffect(
    () => () => {
      latest.current = { ...latest.current, onChange: () => {} };
    },
    []
  );

  const get = async () => {
    setBusy(true);
    setProblem('');
    try {
      const res = await fetch('/api/github', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ user })
      });
      const got = (await res.json()) as Got;
      if ('error' in got) return setProblem(got.error);
      const name = user.trim().replace(/^@/, '');
      const { value: now, onChange: set } = latest.current;
      set({
        ...now,
        end: got.end,
        source: { label: 'GitHub', href: `https://github.com/${name}` },
        github: { user: name, counts: got.counts, levels: got.levels }
      });
    } catch {
      setProblem(t.offline);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="pf-field">
        <TextField label={t.user} value={user} onChange={setUser} hint={t.sends} maxLength={40} />
        <div className="pf-logo-actions">
          <button type="button" className="pf-button" disabled={busy || !user.trim()} onClick={() => void get()}>
            {busy ? t.getting : t.get}
          </button>
          {github && (
            <button
              type="button"
              className="pf-button"
              onClick={() => {
                const left = { ...value };
                delete left.github;
                onChange(left);
              }}
            >
              {t.remove}
            </button>
          )}
        </div>
        {problem && (
          <p className="pf-field-error" role="alert">
            {problem}
          </p>
        )}
        <p className="pf-field-hint" role="status">
          {github
            ? fill(t.real, {
                n: total.toLocaleString(lang),
                end: new Date(`${value.end}T00:00:00Z`).toLocaleDateString(lang, {
                  dateStyle: 'medium',
                  timeZone: 'UTC'
                })
              })
            : t.madeUp}
        </p>
      </div>
      <SchemaForm
        schema={schema}
        value={form as Record<string, unknown>}
        errors={errors}
        onChange={(v) => onChange({ ...(v as Omit<ActivityContent, 'github'>), ...(github ? { github } : {}) })}
      />
    </>
  );
}
