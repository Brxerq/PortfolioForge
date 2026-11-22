'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { CheckField, TextField } from '@portfolioforge/ui';
import { Look, ReadmeOwn, type PortfolioConfig, type ReadmeCard, type ReadmeLook } from '@portfolioforge/schema';
import { getTheme, themes } from '@portfolioforge/themes';
import { readmeBlocks, readmeData, readmeFromPage, type ReadmeBlock } from '@portfolioforge/export/readme-blocks';
import type { ReadmePart } from '@portfolioforge/export/readme';
import { keepMoveFocus } from '../lib/focus';
import { fill, useT } from '../lib/i18n';
import { toJson, type Json } from '../lib/json-schema';
import { Chips, ColorField, ThemeOptionsGroup } from './design-form';
import { withThemeOption } from '../lib/presets';
import { SchemaForm } from './schema-form';
import type { SlotProps } from './slots/types';

const MAX_TEXTS = 12;

/** The form of each card's own copy (`readme.own.<card>`), made once. */
const OWN_FORMS = Object.fromEntries(
  Object.entries(ReadmeOwn.shape).map(([card, schema]) => [card, toJson(schema.unwrap())])
) as Record<ReadmeCard, Json>;

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

type Made = { parts: ReadmePart[]; markdown: string };

/**
 * The README's parts and its README.md for this config, made by the export's own code, loaded on first use: it
 * carries the scenes.
 */
function useReadme(config: PortfolioConfig) {
  const [made, setMade] = useState<Made | null>(null);
  useEffect(() => {
    let live = true;
    void import('@portfolioforge/export/readme').then(
      (m) => live && setMade({ parts: m.readmeParts(config), markdown: m.profileReadme(config)[0]!.content })
    );
    return () => {
      live = false;
    };
  }, [config]);
  return made;
}

/** The person's own Markdown as words: no tags, link targets, bold or code marks, escapes. Only for the preview. */
const words = (line: string) =>
  line
    .replace(/<[^>]*>/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\\(.)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/^\s*[-*+]\s+/, '• ')
    .trim();

/**
 * The GitHub README step: the README's own blocks (page cards on or off, in order, and the person's own text),
 * in the editor pane. It writes only `readme`, which the site never reads. `ReadmePreview` draws the README in
 * the middle pane.
 */
export function Readme({ config, issues, store }: SlotProps) {
  const messages = useT();
  const t = messages.readme;
  const f = messages.form;
  const id = useId();
  const blocks = readmeBlocks(config);
  const parts = useReadme(config)?.parts;

  // Every change keeps the README's own card copies (`own`).
  const save = (key: string, next: ReadmeBlock[]) =>
    store.change(key, (c) => ({ ...c, readme: { ...c.readme, blocks: next } }));
  const own = config.readme?.own;
  const setOwn = (key: string, card: ReadmeCard, value: unknown) =>
    store.change(key, (c) => {
      const next = { ...c.readme?.own, [card]: value };
      if (value === undefined) delete next[card];
      const readme = { blocks: readmeBlocks(c), ...c.readme };
      // No copies left: drop `own`, so every card follows the page again.
      if (Object.keys(next).length) readme.own = next;
      else delete readme.own;
      return { ...c, readme };
    });
  const errorsOf = (card: ReadmeCard) => {
    const prefix = `readme.own.${card}.`;
    const out: Record<string, string> = {};
    for (const i of issues) if (i.path.startsWith(prefix)) out[i.path.slice(prefix.length)] ??= i.message;
    return out;
  };
  const put = (key: string, i: number, block: ReadmeBlock) =>
    save(
      key,
      blocks.map((b, k) => (k === i ? block : b))
    );
  // A key per block that moves with it, so focus stays with the block a person moved (as the section list does).
  // shortcut: a list changed from outside (Undo, AI) keeps keys by place; fine, nothing is focused then.
  const keys = useRef<number[]>([]);
  const nextKey = useRef(0);
  while (keys.current.length < blocks.length) keys.current.push(nextKey.current++);
  keys.current.length = blocks.length;
  const list = useRef<HTMLDivElement>(null);
  const move = (i: number, by: number) => {
    const next = [...blocks];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    const k = keys.current;
    [k[i], k[i + by]] = [k[i + by]!, k[i]!];
    save('readme', next);
  };
  // The removed block took focus with it: the block before keeps it (its tick box), else the one after.
  const remove = (i: number) => {
    keys.current.splice(i, 1);
    save(
      'readme',
      blocks.filter((_, k) => k !== i)
    );
    requestAnimationFrame(() => {
      const items = list.current?.querySelectorAll(':scope > .pf-item');
      (items?.[i - 1] ?? items?.[i])?.querySelector<HTMLElement>('input')?.focus();
    });
  };
  const nameOf = (b: ReadmeBlock) => (b.type === 'card' ? (t.cards[b.card] ?? b.card) : b.title?.trim() || t.ownText);
  const errorAt = (path: string) => issues.find((i) => i.path === path || i.path.startsWith(path + '['))?.message;
  const texts = blocks.filter((b) => b.type === 'text').length;

  return (
    <div className="pf-form pf-readme">
      <h2>{t.title}</h2>
      <p className="pf-field-hint">{t.apart}</p>
      <ReadmeDesign config={config} store={store} />
      {config.readme?.markdown !== undefined && <p className="pf-field-hint">{t.codeInUse}</p>}
      <CheckField
        label={t.nameLine}
        checked={config.readme?.name === true}
        disabled={config.readme?.markdown !== undefined}
        onChange={(on) =>
          store.change('readme-name', (c) => {
            const readme = { blocks: readmeBlocks(c), ...c.readme };
            if (on) readme.name = true;
            else delete readme.name;
            return { ...c, readme };
          })
        }
      />
      <div ref={list} className="pf-list" role="group" aria-labelledby={`${id}-blocks`}>
        <p id={`${id}-blocks`} className="pf-list-label">
          {t.blocks}
        </p>
        {blocks.map((b, i) => {
          const name = nameOf(b);
          const part = parts?.[i];
          return (
            <div key={keys.current[i]} className="pf-item pf-item-plain" data-readme-block={i}>
              <CheckField label={name} checked={b.on} onChange={(on) => put('readme', i, { ...b, on })} />
              {b.type === 'card' && b.on && part?.empty && <p className="pf-field-hint">{t.empty}</p>}
              {b.type === 'card' && b.card === 'header' && (
                <CheckField
                  label={t.bar}
                  checked={config.readme?.bar !== false}
                  onChange={(on) =>
                    store.change('readme-bar', (c) => {
                      const readme = { blocks: readmeBlocks(c), ...c.readme };
                      if (on) delete readme.bar;
                      else readme.bar = false;
                      return { ...c, readme };
                    })
                  }
                />
              )}
              {b.type === 'card' &&
                (own?.[b.card] ? (
                  <>
                    <p className="pf-field-hint">{t.ownHint}</p>
                    <SchemaForm
                      schema={OWN_FORMS[b.card]}
                      value={own[b.card] as Record<string, unknown>}
                      errors={errorsOf(b.card)}
                      onChange={(v) => setOwn(`readme-own-${b.card}`, b.card, v)}
                    />
                    <div className="pf-actions">
                      <button
                        type="button"
                        className="pf-button"
                        aria-label={fill(t.ownDropFor, { name })}
                        onClick={() => setOwn('readme', b.card, undefined)}
                      >
                        {t.ownDrop}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="pf-actions">
                    <button
                      type="button"
                      className="pf-button"
                      aria-label={fill(t.ownEditFor, { name })}
                      onClick={() => setOwn('readme', b.card, readmeFromPage(config, b.card))}
                    >
                      {t.ownEdit}
                    </button>
                  </div>
                ))}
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
                  onClick={(e) => {
                    move(i, -1);
                    keepMoveFocus(e.currentTarget, 'next');
                  }}
                  aria-label={fill(f.moveUp, { name })}
                >
                  {f.up}
                </button>
                <button
                  type="button"
                  className="pf-button"
                  disabled={i === blocks.length - 1}
                  onClick={(e) => {
                    move(i, 1);
                    keepMoveFocus(e.currentTarget, 'previous');
                  }}
                  aria-label={fill(f.moveDown, { name })}
                >
                  {f.down}
                </button>
                {b.type === 'text' && (
                  <button
                    type="button"
                    className="pf-button"
                    onClick={() => remove(i)}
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
              // Reset is for the blocks and the name line: the own card text, design and code stay.
              const { own, look, markdown } = c.readme ?? {};
              const keep = { ...(own && { own }), ...(look && { look }), ...(markdown !== undefined && { markdown }) };
              return Object.keys(keep).length ? { ...rest, readme: { blocks: readmeBlocks(rest), ...keep } } : rest;
            })
          }
        >
          {t.reset}
        </button>
      </div>
      <p className="pf-field-hint">{t.toExport}</p>
    </div>
  );
}

/** The README's design: the website's look (no `readme.look`), or its own, which the website never reads. */
function ReadmeDesign({ config, store }: Pick<SlotProps, 'config' | 'store'>) {
  const all = useT();
  const t = all.readme;
  const m = all.design;
  const own = config.readme?.look;
  const setLook = (key: string, look: ReadmeLook | undefined) =>
    store.change(`readme-look:${key}`, (c) => {
      const readme = { blocks: readmeBlocks(c), ...c.readme };
      if (look) readme.look = look;
      else delete readme.look;
      return { ...c, readme };
    });
  const set = (key: string, patch: Partial<ReadmeLook>) => own && setLook(key, { ...own, ...patch });
  // Own design starts as a copy of the website's, so the first switch changes nothing on the cards.
  const copy = (): ReadmeLook => {
    const { theme, mode, palette, radius, motion, colors, themeOptions } = config.look;
    // Only the part colours a card draws: section titles and tags.
    const parts = { ...(colors?.title && { title: colors.title }), ...(colors?.tag && { tag: colors.tag }) };
    return {
      theme,
      mode,
      palette,
      radius,
      motion,
      ...(Object.keys(parts).length > 0 && { colors: parts }),
      ...(themeOptions && { themeOptions })
    };
  };
  const theme = own && getTheme(own.theme);
  const custom = own && typeof own.palette !== 'string' ? own.palette : undefined;

  return (
    <div className="pf-readme-design">
      <Chips
        label={t.design}
        value={own ? 'own' : 'site'}
        options={['site', 'own']}
        names={{ site: t.designSite, own: t.designOwn }}
        onChange={(v) => setLook('switch', v === 'own' ? copy() : undefined)}
      />
      {own && theme && (
        <>
          <Chips
            label={t.theme}
            value={own.theme}
            options={Object.keys(themes)}
            names={Object.fromEntries(Object.values(themes).map((x) => [x.id, x.label]))}
            onChange={(id) => {
              const next = getTheme(id as ReadmeLook['theme']);
              // Own colours stay where the new theme takes them; else its first palette.
              const palette = custom && next.customPalette ? custom : next.palettes[0].id;
              set('theme', { theme: next.id as ReadmeLook['theme'], palette });
            }}
          />
          <div className="pf-field" role="group" aria-label={m.colours}>
            <span className="pf-label">{m.colours}</span>
            <div className="pf-swatches">
              {theme.palettes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="pf-swatch"
                  aria-pressed={own.palette === p.id}
                  aria-label={p.label}
                  title={p.label}
                  style={{ background: p.light.accent, borderColor: p.light.bg }}
                  onClick={() => set('palette', { palette: p.id })}
                />
              ))}
            </div>
          </div>
          {theme.customPalette && (
            <CheckField
              label={m.ownColours}
              checked={!!custom}
              onChange={(on) =>
                set('palette', {
                  palette: on
                    ? { kind: 'custom', base: '#64748b', accent: theme.palettes[0].light.accent }
                    : theme.palettes[0].id
                })
              }
            />
          )}
          {custom && (
            <div className="pf-color-row">
              <ColorField
                label={m.pageTint}
                value={custom.base}
                onChange={(base) => set('palette-base', { palette: { ...custom, base } })}
              />
              <ColorField
                label={m.accent}
                value={custom.accent}
                onChange={(accent) => set('palette-accent', { palette: { ...custom, accent } })}
              />
            </div>
          )}
          {(['title', 'tag'] as const).map((part) => {
            const colour = own.colors?.[part];
            const setColour = (value: string | undefined) => {
              const colors = { ...own.colors, [part]: value };
              if (!value) delete colors[part];
              const next: ReadmeLook = { ...own, colors };
              if (!Object.keys(colors).length) delete next.colors;
              setLook(`colour-${part}`, next);
            };
            return (
              <div key={part} className="pf-field">
                <CheckField
                  label={fill(t.partColour, { part: all.parts[part] })}
                  checked={!!colour}
                  onChange={(on) => setColour(on ? (custom?.accent ?? theme.palettes[0].light.accent) : undefined)}
                />
                {colour && <ColorField label={all.parts[part]} value={colour} onChange={setColour} />}
              </div>
            );
          })}
          <Chips
            label={m.mode}
            value={own.mode}
            options={Look.shape.mode.options}
            names={{ system: m.modeSystem, light: m.modeLight, dark: m.modeDark }}
            onChange={(mode) => set('look-mode', { mode: mode as ReadmeLook['mode'] })}
          />
          <Chips
            label={m.corners}
            value={own.radius}
            options={Look.shape.radius.options}
            onChange={(radius) => set('radius', { radius: radius as ReadmeLook['radius'] })}
          />
          <Chips
            label={m.motion}
            value={own.motion}
            options={Look.shape.motion.options}
            onChange={(motion) => set('motion', { motion: motion as ReadmeLook['motion'] })}
          />
          <ThemeOptionsGroup
            theme={own.theme}
            options={own.themeOptions}
            onSet={(id, key, value) => {
              const next = { ...own, themeOptions: withThemeOption(own.themeOptions, id, key, value) };
              if (!next.themeOptions) delete next.themeOptions;
              setLook(`opt-${id}-${key}`, next);
            }}
          />
        </>
      )}
    </div>
  );
}

/**
 * The README as GitHub shows it, in the middle pane while the step is open (the step's `Stage`), in place of the
 * site preview, drawn from README.md itself. Light or dark: a GitHub visitor sees the file for their GitHub
 * theme. Code shows README.md: copy it, or edit it, which makes it the person's own (`readme.markdown`).
 */
export function ReadmePreview({ config, issues, store }: SlotProps) {
  const t = useT().readme;
  const id = useId();
  const made = useReadme(config);
  const [mode, setMode] = useState<'light' | 'dark'>('dark');
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);
  const own = config.readme?.markdown;
  const setMarkdown = (key: string, markdown: string | undefined) =>
    store.change(key, (c) => {
      const readme = { blocks: readmeBlocks(c), ...c.readme };
      if (markdown === undefined) delete readme.markdown;
      else readme.markdown = markdown;
      return { ...c, readme };
    });
  const markdown = made?.markdown ?? '';
  // Nothing to see: an empty own README.md, or no block on with something to show.
  const nothing = !!made && (own !== undefined ? !own.trim() : !made.parts.some((p) => p.on && !p.empty));
  const cardOf = (card: string) => made?.parts.find((p) => p.card === card && !p.empty);

  return (
    <div className="pf-readme-stage" aria-busy={!made}>
      <div className="pf-readme-bar">
        <div className="pf-bar-group" role="group" aria-label={t.view}>
          {(['preview', 'code'] as const).map((v) => (
            <button key={v} type="button" className="pf-chip" aria-pressed={view === v} onClick={() => setView(v)}>
              {t[v]}
            </button>
          ))}
        </div>
        {view === 'preview' && (
          <div className="pf-bar-group" role="group" aria-label={t.preview}>
            {(['light', 'dark'] as const).map((m) => (
              <button key={m} type="button" className="pf-chip" aria-pressed={mode === m} onClick={() => setMode(m)}>
                {t[m]}
              </button>
            ))}
          </div>
        )}
      </div>
      {view === 'code' ? (
        <section className="pf-readme-code" aria-label="README.md">
          {own === undefined ? (
            <pre tabIndex={0} aria-label="README.md">
              <code>{markdown}</code>
            </pre>
          ) : (
            <>
              <p className="pf-field-hint">{t.codeOwn}</p>
              <TextField
                label="README.md"
                multiline
                dir="ltr"
                value={own}
                limit={50000}
                maxLength={50000}
                error={issues.find((i) => i.path === 'readme.markdown')?.message}
                onChange={(text) => setMarkdown('readme-markdown', text)}
              />
            </>
          )}
          <div className="pf-actions">
            <button
              type="button"
              className="pf-button"
              onClick={() =>
                void navigator.clipboard.writeText(own ?? markdown).then(
                  () => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  },
                  // A refused copy: the code stays on screen to select by hand.
                  () => setCopied(false)
                )
              }
            >
              {t.copy}
            </button>
            {own === undefined ? (
              <button
                type="button"
                className="pf-button"
                disabled={!made}
                onClick={() => setMarkdown('readme', markdown)}
              >
                {t.codeEdit}
              </button>
            ) : (
              <button type="button" className="pf-button" onClick={() => setMarkdown('readme', undefined)}>
                {t.codeDrop}
              </button>
            )}
            <span role="status" className="pf-field-hint">
              {copied ? t.copied : ''}
            </span>
          </div>
        </section>
      ) : (
        // GitHub draws the README on its own page colours: color-scheme picks the light or dark ones.
        <article className="pf-readme-file" data-mode={mode} aria-labelledby={`${id}-file`}>
          <header className="pf-readme-head">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M2 2.5A1.5 1.5 0 0 1 3.5 1h9A1.5 1.5 0 0 1 14 2.5v11a.5.5 0 0 1-.5.5H4a2 2 0 0 1-2-2zm1.5-.5a.5.5 0 0 0-.5.5v9.27A2 2 0 0 1 4 11.5h9V2zM4 12.5a1 1 0 0 0 0 1h9v-1z" />
            </svg>
            <span id={`${id}-file`}>README.md</span>
          </header>
          <div className="pf-readme-body">
            {nothing && <p className="pf-empty">{t.nothing}</p>}
            {own === undefined ? (
              <>
                {config.readme?.name === true && <p className="pf-readme-name">{readmeData(config, 'header').name}</p>}
                {made?.parts
                  .filter((p) => p.on && !p.empty)
                  .map((p) => {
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
              </>
            ) : (
              // The person's own code: its cards as pictures, its other lines as words.
              own.split(/\n\s*\n/).map((block, i) => {
                const named = [
                  ...new Set([...block.matchAll(/cards\/([a-z]+)-(?:light|dark)\.svg/g)].map((m) => m[1]!))
                ];
                if (named.length)
                  return named.map((card) => {
                    const part = cardOf(card);
                    const svg = part?.files.find((file) => file.path.endsWith(`-${mode}.svg`));
                    return svg && <img key={`${i}-${card}`} src={svgUrl(svg.content)} alt={part!.label} />;
                  });
                const heading = /^(#{1,6})\s/.exec(block);
                if (heading)
                  return (
                    <p key={i} className={heading[1] === '#' ? 'pf-readme-name' : 'pf-readme-title'}>
                      {words(block.replace(/^#+\s*/, ''))}
                    </p>
                  );
                const lines = block.split('\n').map(words).filter(Boolean);
                return (
                  lines.length > 0 && (
                    <div key={i} className="pf-readme-text">
                      {lines.map((line, k) => (
                        <p key={k}>{line}</p>
                      ))}
                    </div>
                  )
                );
              })
            )}
          </div>
        </article>
      )}
    </div>
  );
}
