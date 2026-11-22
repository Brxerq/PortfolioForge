'use client';
import { useEffect, useId, useState } from 'react';
import { CheckField, TextField } from '@portfolioforge/ui';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { readmeBlocks, type ReadmeBlock } from '@portfolioforge/export/readme-blocks';
import type { ReadmePart } from '@portfolioforge/export/readme';
import { fill, useT } from '../lib/i18n';
import type { SlotProps } from './slots/types';

const MAX_TEXTS = 12;

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/**
 * The GitHub README step: the README's own blocks (page cards on or off, in order, and the person's own text),
 * with the cards drawn as GitHub shows them. It writes only `readme`, which the site never reads. The cards are
 * made by the same code as the export, loaded when the step opens: it carries the scenes' pictures.
 */
export function Readme({ config, issues, store }: SlotProps) {
  const messages = useT();
  const t = messages.readme;
  const f = messages.form;
  const id = useId();
  const blocks = readmeBlocks(config);
  const [parts, setParts] = useState<ReadmePart[] | null>(null);
  const [mode, setMode] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    let live = true;
    void import('@portfolioforge/export/readme').then((m) => live && setParts(m.readmeParts(config)));
    return () => {
      live = false;
    };
  }, [config]);

  const save = (key: string, next: ReadmeBlock[]) => store.change(key, (c) => ({ ...c, readme: { blocks: next } }));
  const put = (key: string, i: number, block: ReadmeBlock) =>
    save(
      key,
      blocks.map((b, k) => (k === i ? block : b))
    );
  const move = (i: number, by: number) => {
    const next = [...blocks];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    save('readme', next);
  };
  const nameOf = (b: ReadmeBlock) => (b.type === 'card' ? (t.cards[b.card] ?? b.card) : b.title?.trim() || t.ownText);
  const errorAt = (path: string) => issues.find((i) => i.path === path || i.path.startsWith(path + '['))?.message;
  const texts = blocks.filter((b) => b.type === 'text').length;
  const shown = parts?.filter((p) => p.on && !p.empty) ?? [];

  return (
    <div className="pf-form pf-readme">
      <h2>{t.title}</h2>
      <p className="pf-field-hint">{t.apart}</p>
      <div className="pf-list" role="group" aria-labelledby={`${id}-blocks`}>
        <p id={`${id}-blocks`} className="pf-list-label">
          {t.blocks}
        </p>
        {blocks.map((b, i) => {
          const name = nameOf(b);
          const part = parts?.[i];
          return (
            <div key={i} className="pf-item pf-item-plain" data-readme-block={i}>
              <CheckField label={name} checked={b.on} onChange={(on) => put('readme', i, { ...b, on })} />
              {b.type === 'card' && b.on && part?.empty && <p className="pf-field-hint">{t.empty}</p>}
              {b.type === 'text' && (
                <>
                  <TextField
                    label={t.textTitle}
                    value={b.title ?? ''}
                    limit={120}
                    error={errorAt(`readme.blocks[${i}].title`)}
                    onChange={(title) => put(`readme-title-${i}`, i, { ...b, title })}
                  />
                  <TextField
                    label={t.textBody}
                    multiline
                    value={b.body.join('\n\n')}
                    hint={t.textHint}
                    error={errorAt(`readme.blocks[${i}].body`)}
                    onChange={(text) => put(`readme-body-${i}`, i, { ...b, body: text.split('\n\n') })}
                  />
                </>
              )}
              <div className="pf-actions">
                <button
                  type="button"
                  className="pf-button"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={fill(f.moveUp, { name })}
                >
                  {f.up}
                </button>
                <button
                  type="button"
                  className="pf-button"
                  disabled={i === blocks.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={fill(f.moveDown, { name })}
                >
                  {f.down}
                </button>
                {b.type === 'text' && (
                  <button
                    type="button"
                    className="pf-button"
                    onClick={() =>
                      save(
                        'readme',
                        blocks.filter((_, k) => k !== i)
                      )
                    }
                    aria-label={fill(f.remove, { name })}
                  >
                    {f.removeButton}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="pf-actions">
        <button
          type="button"
          className="pf-button"
          disabled={texts >= MAX_TEXTS}
          onClick={() => save('readme', [...blocks, { type: 'text', on: true, title: '', body: [''] }])}
        >
          {t.addText}
        </button>
        <button
          type="button"
          className="pf-button"
          onClick={() =>
            save(
              'readme',
              blocks.map((b) => ({ ...b, on: b.type === 'card' && b.card === 'header' }))
            )
          }
        >
          {t.headerOnly}
        </button>
        <button
          type="button"
          className="pf-button"
          disabled={!config.readme}
          onClick={() =>
            store.change('readme', (c): PortfolioConfig => {
              const rest = { ...c };
              delete rest.readme;
              return rest;
            })
          }
        >
          {t.reset}
        </button>
      </div>
      <p className="pf-field-hint">{t.toExport}</p>

      <h3 id={`${id}-preview`}>{t.preview}</h3>
      <div className="pf-chips" role="group" aria-labelledby={`${id}-preview`}>
        {(['light', 'dark'] as const).map((m) => (
          <button key={m} type="button" className="pf-chip" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {t[m]}
          </button>
        ))}
      </div>
      <div className="pf-readme-preview" data-mode={mode}>
        <p className="pf-readme-name">{config.profile.name}</p>
        {parts && !shown.length && <p className="pf-empty">{t.nothing}</p>}
        {shown.map((p) => {
          const svg = p.files.find((file) => file.path.endsWith(`-${mode}.svg`));
          if (svg) return <img key={p.block} src={svgUrl(svg.content)} alt={p.label} />;
          return (
            <div key={p.block} className="pf-readme-text">
              {p.card === undefined && p.label && <p className="pf-readme-title">{p.label}</p>}
              {p.lines.map((line, k) => (
                <p key={k}>{line}</p>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
