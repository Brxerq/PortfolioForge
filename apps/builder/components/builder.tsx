'use client';
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  GripVertical,
  Monitor,
  Palette,
  Plus,
  Redo2,
  Smartphone,
  Sparkles,
  Undo2,
  Upload,
  UserRound,
  Globe,
  type LucideIcon
} from 'lucide-react';
import type { EditorProps } from '@portfolioforge/engine';
import { Profile, Site, type Issue, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { CheckField, TextField } from '@portfolioforge/ui';
import { addSection, duplicateSection, moveSection, removeSection, updateSection } from '../lib/history';
import type { FromPreview, ToPreview } from '../lib/messages';
import { loadFromSite, saveToSite } from '../lib/site-api';
import { useBuilder, type SaveState, type Store } from '../lib/store';
import { toJson, type Json } from '../lib/json-schema';
import { AiHelper, AiSectionEdit } from './ai';
import { DesignForm } from './design-form';
import { ModeSwitch } from './mode-switch';
import { SchemaForm } from './schema-form';
import { Wizard } from './wizard';

type Selection =
  { step: 'profile' } | { step: 'site' } | { step: 'design' } | { step: 'ai' } | { step: 'section'; id: string };
type Tab = 'steps' | 'preview' | 'edit';
const PAGE_STEPS: [Exclude<Selection['step'], 'section'>, string, LucideIcon][] = [
  ['profile', 'Profile', UserRound],
  ['site', 'Site', Globe],
  ['design', 'Design', Palette],
  ['ai', 'AI helper', Sparkles]
];
type Device = 'desktop' | 'phone';

const SAVE_TEXT: Record<SaveState, string> = {
  saved: 'Saved',
  pending: 'Saving…',
  invalid: 'Not saved: fix the problems',
  full: 'Not saved: browser storage is full',
  blocked: 'Not saved: this browser blocks storage'
};

/** Issues whose path starts with `prefix`, keyed by the rest of the path. */
export function issuesUnder(issues: Issue[], prefix: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) if (i.path.startsWith(prefix)) out[i.path.slice(prefix.length)] ??= i.message;
  return out;
}

const sectionLabel = (s: PortfolioConfig['sections'][number]) => s.title || registry[s.kind]?.label || s.kind;

export function Builder() {
  const [snap, store] = useBuilder();
  const [selection, setSelection] = useState<Selection>({ step: 'profile' });
  const [tab, setTab] = useState<Tab>('preview');
  const [announce, setAnnounce] = useState('');
  const [device, setDevice] = useState<Device>('desktop');
  const [busy, setBusy] = useState(false);
  const [siteNote, setSiteNote] = useState<{ ok: boolean; text: string } | null>(null);
  const config = snap.history.config;

  // Undo and redo from anywhere, including text fields, so one history covers every change.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      const isRedo = (key === 'z' && e.shiftKey) || key === 'y';
      if (key !== 'z' && !isRedo) return;
      e.preventDefault();
      if (isRedo) {
        store.redo();
        setAnnounce('Redone');
      } else {
        store.undo();
        setAnnounce('Undone');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  const select = (s: Selection) => {
    setSelection(s);
    setTab('edit');
  };

  const tell = (ok: boolean, text: string) => {
    setSiteNote({ ok, text });
    setAnnounce(text);
  };
  const saveSite = async () => {
    setBusy(true);
    const r = await saveToSite(config);
    setBusy(false);
    tell(r.ok, r.ok ? 'Saved to apps/site. Run pnpm build:site to publish.' : r.message);
  };
  const loadSite = async () => {
    setBusy(true);
    const r = await loadFromSite();
    setBusy(false);
    if (r.ok) {
      store.change('load-site', () => r.config);
      setSelection({ step: 'profile' });
    }
    tell(r.ok, r.ok ? 'Loaded from apps/site. Undo brings your edits back.' : r.message);
  };

  return (
    <div className="pf-builder" data-tab={tab}>
      <header className="pf-bar">
        <span className="pf-brand">PortfolioForge</span>
        <div className="pf-bar-group" role="group" aria-label="Preview size">
          {(['desktop', 'phone'] as const).map((d) => (
            <button key={d} type="button" className="pf-chip" aria-pressed={device === d} onClick={() => setDevice(d)}>
              {d === 'desktop' ? <Monitor aria-hidden /> : <Smartphone aria-hidden />}
              {d === 'desktop' ? 'Desktop' : 'Phone'}
            </button>
          ))}
        </div>
        <div className="pf-bar-end">
          <p className="pf-save" role="status" data-state={snap.save}>
            {SAVE_TEXT[snap.save]}
          </p>
          <div className="pf-bar-group">
            <button
              type="button"
              className="pf-icon-button"
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              disabled={!snap.history.past.length}
              aria-keyshortcuts="Control+Z"
              onClick={() => (store.undo(), setAnnounce('Undone'))}
            >
              <Undo2 aria-hidden />
            </button>
            <button
              type="button"
              className="pf-icon-button"
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
              disabled={!snap.history.future.length}
              aria-keyshortcuts="Control+Shift+Z"
              onClick={() => (store.redo(), setAnnounce('Redone'))}
            >
              <Redo2 aria-hidden />
            </button>
          </div>
          <ModeSwitch />
          <button type="button" className="pf-button" title="Load from site" disabled={busy} onClick={loadSite}>
            <Download aria-hidden />
            <span className="pf-bar-label">Load from site</span>
          </button>
          <button
            type="button"
            className="pf-button"
            data-primary
            title="Save to site"
            disabled={busy || snap.issues.length > 0}
            onClick={saveSite}
          >
            <Upload aria-hidden />
            <span className="pf-bar-label">Save to site</span>
          </button>
        </div>
        <p className="pf-visually-hidden" aria-live="polite">
          {announce}
        </p>
      </header>
      {(snap.restoreFailed || siteNote) && (
        <div className="pf-notice">
          {snap.restoreFailed && (
            <p role="alert">Your saved portfolio could not be read. The builder started from the demo.</p>
          )}
          {siteNote && (
            <p className="pf-site-note" data-ok={siteNote.ok}>
              {/* The live region already reads this text out. */}
              <span aria-hidden="true">{siteNote.text}</span>
              <button type="button" className="pf-link-button" onClick={() => setSiteNote(null)}>
                Dismiss
              </button>
            </p>
          )}
        </div>
      )}
      <nav className="pf-tabs" aria-label="Panels">
        {(['steps', 'edit', 'preview'] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t === 'steps' ? 'Sections' : t === 'preview' ? 'Preview' : 'Edit'}
          </button>
        ))}
      </nav>
      <aside className="pf-pane pf-rail" aria-label="Sections">
        <Rail config={config} store={store} selection={selection} onSelect={select} />
      </aside>
      <section className="pf-pane pf-inspector" aria-label="Editor">
        {selection.step === 'design' ? (
          <DesignForm config={config} store={store} />
        ) : selection.step === 'ai' ? (
          <AiHelper />
        ) : selection.step === 'site' ? (
          <div className="pf-form">
            <h2>Site</h2>
            <SchemaForm
              schema={toJson(Site)}
              value={config.site}
              errors={issuesUnder(snap.issues, 'site.')}
              onChange={(v) => store.change('site', (c) => ({ ...c, site: v as PortfolioConfig['site'] }))}
            />
          </div>
        ) : selection.step === 'profile' ? (
          <div className="pf-form">
            <h2>Profile</h2>
            <SchemaForm
              schema={toJson(Profile)}
              value={config.profile}
              errors={issuesUnder(snap.issues, 'profile.')}
              onChange={(p) => store.change('profile', (c) => ({ ...c, profile: p as PortfolioConfig['profile'] }))}
            />
          </div>
        ) : (
          <SectionInspector
            config={config}
            id={selection.id}
            issues={snap.issues}
            store={store}
            onRemoved={() => setSelection({ step: 'profile' })}
            onDuplicated={(copy) => select({ step: 'section', id: copy })}
          />
        )}
      </section>
      <main className="pf-pane pf-stage">
        <PreviewFrame
          device={device}
          config={snap.valid}
          selected={selection.step === 'section' ? selection.id : null}
          changed={
            snap.history.lastKey && snap.history.lastAt ? { key: snap.history.lastKey, at: snap.history.lastAt } : null
          }
          onSelect={(id) => select({ step: 'section', id })}
        />
      </main>
      {snap.firstRun && <Wizard profile={config.profile} store={store} />}
    </div>
  );
}

function Rail({
  config,
  store,
  selection,
  onSelect
}: {
  config: PortfolioConfig;
  store: Store;
  selection: Selection;
  onSelect: (s: Selection) => void;
}) {
  const last = config.sections.length - 1;
  const [drag, setDrag] = useState<number | null>(null);
  const [drop, setDrop] = useState<number | null>(null);
  return (
    <>
      <ul className="pf-page-steps">
        {PAGE_STEPS.map(([step, label, Icon]) => (
          <li key={step}>
            <button
              type="button"
              className="pf-step"
              aria-current={selection.step === step || undefined}
              onClick={() => onSelect({ step } as Selection)}
            >
              <Icon aria-hidden />
              {label}
            </button>
          </li>
        ))}
      </ul>
      <h2 className="pf-rail-heading">
        Sections <span>{config.sections.length}</span>
      </h2>
      <ol className="pf-section-list">
        {config.sections.map((s, i) => {
          const label = sectionLabel(s);
          return (
            // Drag to reorder with a mouse; the arrow buttons do the same from the keyboard.
            <li
              key={s.id}
              data-enabled={s.enabled}
              data-drop={drop === i || undefined}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', s.id);
                setDrag(i);
              }}
              onDragOver={(e) => {
                if (drag === null) return;
                e.preventDefault();
                setDrop(i);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (drag !== null) {
                  const id = config.sections[drag]!.id;
                  store.change(`move:${id}`, (c) => moveSection(c, id, i - drag));
                }
                setDrag(null);
                setDrop(null);
              }}
              onDragEnd={() => (setDrag(null), setDrop(null))}
            >
              <GripVertical className="pf-grip" aria-hidden />
              <button
                type="button"
                className="pf-step"
                aria-current={(selection.step === 'section' && selection.id === s.id) || undefined}
                onClick={() => onSelect({ step: 'section', id: s.id })}
              >
                {label}
              </button>
              <input
                type="checkbox"
                className="pf-show"
                aria-label={`Show ${label}`}
                checked={s.enabled}
                onChange={(e) =>
                  store.change(`show:${s.id}`, (c) => updateSection(c, s.id, { enabled: e.target.checked }))
                }
              />
              <button
                type="button"
                className="pf-icon-button"
                aria-label={`Move ${label} up`}
                disabled={i === 0}
                onClick={() => store.change(`move:${s.id}`, (c) => moveSection(c, s.id, -1))}
              >
                <ChevronUp aria-hidden />
              </button>
              <button
                type="button"
                className="pf-icon-button"
                aria-label={`Move ${label} down`}
                disabled={i === last}
                onClick={() => store.change(`move:${s.id}`, (c) => moveSection(c, s.id, 1))}
              >
                <ChevronDown aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>
      <AddSection store={store} onAdded={(id) => onSelect({ step: 'section', id })} />
    </>
  );
}

function AddSection({ store, onAdded }: { store: Store; onAdded: (id: string) => void }) {
  const kinds = Object.values(registry);
  const [kind, setKind] = useState(kinds[0]!.kind);
  return (
    <div className="pf-add-section">
      <label htmlFor="pf-add-kind">Add a section</label>
      <div className="pf-add-row">
        <select
          id="pf-add-kind"
          className="pf-select"
          value={kind}
          onChange={(e) => setKind(e.target.value as typeof kind)}
        >
          {kinds.map((d) => (
            <option key={d.kind} value={d.kind}>
              {d.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="pf-button"
          onClick={() => {
            const def = registry[kind];
            if (!def) return;
            let added = '';
            store.change(`add:${Date.now()}`, (c) => {
              const r = addSection(c, { kind, variant: Object.keys(def.variants)[0]!, content: def.defaults });
              added = r.id;
              return r.config;
            });
            onAdded(added);
          }}
        >
          <Plus aria-hidden />
          Add
        </button>
      </div>
    </div>
  );
}

function PreviewFrame({
  device,
  config,
  selected,
  changed,
  onSelect
}: {
  device: Device;
  config: PortfolioConfig;
  selected: string | null;
  changed: ToPreview['changed'];
  onSelect: (id: string) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef({ config, selected, changed, onSelect });
  latest.current = { config, selected, changed, onSelect };

  // Each edit is sent once: a later send (a new selection, a reload) does not outline it again.
  const sentAt = useRef(latest.current.changed?.at);
  const send = () => {
    const { config, selected, changed } = latest.current;
    const fresh = changed && changed.at !== sentAt.current ? changed : null;
    sentAt.current = changed?.at;
    const msg: ToPreview = { type: 'config', config, selected, changed: fresh };
    frame.current?.contentWindow?.postMessage(msg, location.origin);
  };
  useEffect(send, [config, selected]);

  useEffect(() => {
    const onMessage = (e: MessageEvent<FromPreview>) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === 'ready') send();
      if (e.data?.type === 'select' && typeof e.data.id === 'string') latest.current.onSelect(e.data.id);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // The page lays out at a real device width, then shrinks to fit, so "Desktop" shows the desktop layout.
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => e && setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Below the builder's tab breakpoint (builder.css) the toggle is hidden and the page uses the full pane.
  const [tabs, setTabs] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(max-width: 60rem)');
    const on = () => setTabs(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const width = tabs && size.w ? size.w : DEVICE_WIDTH[device];
  const scale = size.w ? Math.min(1, size.w / width) : 1;

  return (
    <div ref={box} className="pf-viewport">
      <iframe
        ref={frame}
        src="/preview"
        title="Preview of your portfolio"
        className="pf-frame"
        data-device={device}
        style={{
          width: `${width}px`,
          height: size.h ? `${size.h / scale}px` : '100%',
          transform: scale < 1 ? `scale(${scale})` : undefined
        }}
      />
    </div>
  );
}

const DEVICE_WIDTH: Record<Device, number> = { desktop: 1280, phone: 390 };

type AnyEditor = ComponentType<EditorProps<unknown>>;
const editors = new Map<string, AnyEditor>();
const editorFor = (kind: string): AnyEditor | null => {
  const def = registry[kind as keyof typeof registry];
  if (!def?.editor) return null;
  if (!editors.has(kind)) editors.set(kind, lazy(def.editor) as AnyEditor);
  return editors.get(kind)!;
};

/** The links this section shows live in the profile; they are edited here too, so nobody has to hunt for them. */
function ProfileSocials({ config, issues, store }: { config: PortfolioConfig; issues: Issue[]; store: Store }) {
  const schema = { type: 'object', properties: { socials: toJson(Profile).properties?.socials } } as Json;
  return (
    <SchemaForm
      schema={schema}
      value={{ socials: config.profile.socials }}
      errors={issuesUnder(issues, 'profile.')}
      onChange={(v) =>
        store.change('profile', (c) => ({
          ...c,
          profile: { ...c.profile, socials: (v as { socials?: PortfolioConfig['profile']['socials'] }).socials ?? [] }
        }))
      }
    />
  );
}

function SectionInspector({
  config,
  id,
  issues,
  store,
  onRemoved,
  onDuplicated
}: {
  config: PortfolioConfig;
  id: string;
  issues: Issue[];
  store: Store;
  onRemoved: () => void;
  onDuplicated: (copy: string) => void;
}) {
  // The section whose Ask AI box is open: picking another section closes it.
  const [aiFor, setAiFor] = useState<string | null>(null);
  const index = config.sections.findIndex((s) => s.id === id);
  const section = config.sections[index];
  if (!section) return <p>Select a section in the preview or in the list.</p>;
  const def = registry[section.kind];
  const Editor = editorFor(section.kind);
  const base = `sections[${index}]`;
  const label = sectionLabel(section);
  const errors = issuesUnder(issues, `${base}.content.`);
  const onContent = (content: unknown) => store.change(`content:${id}`, (c) => updateSection(c, id, { content }));
  return (
    <div className="pf-form">
      <h2>{label}</h2>
      {def && (
        <div className="pf-actions">
          <button
            type="button"
            className="pf-button"
            aria-expanded={aiFor === id}
            onClick={() => setAiFor(aiFor === id ? null : id)}
          >
            <Sparkles aria-hidden />
            Ask AI
          </button>
        </div>
      )}
      {def && aiFor === id && <AiSectionEdit sectionId={id} onClose={() => setAiFor(null)} />}
      <CheckField
        label="Show on page"
        checked={section.enabled}
        onChange={(enabled) => store.change(`show:${id}`, (c) => updateSection(c, id, { enabled }))}
      />
      {def && (
        <div className="pf-field">
          <label htmlFor="pf-variant">Layout</label>
          <select
            id="pf-variant"
            className="pf-select"
            value={section.variant}
            onChange={(e) => store.change(`variant:${id}`, (c) => updateSection(c, id, { variant: e.target.value }))}
          >
            {Object.entries(def.variants).map(([v, { label }]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}
      <TextField
        label="Section title"
        hint="Empty uses the default."
        value={section.title ?? ''}
        onChange={(t) => store.change(`title:${id}`, (c) => updateSection(c, id, { title: t || undefined }))}
      />
      {Editor ? (
        <Suspense fallback={<p>Loading…</p>}>
          <Editor value={section.content} errors={errors} onChange={onContent} />
        </Suspense>
      ) : (
        def && (
          <SchemaForm
            schema={toJson(def.schema)}
            value={section.content as Record<string, unknown>}
            errors={errors}
            onChange={onContent}
          />
        )
      )}
      {section.kind === 'socials' && <ProfileSocials config={config} issues={issues} store={store} />}
      {!section.enabled && <p className="pf-field-hint">Hidden sections are not checked or shown.</p>}
      <button
        type="button"
        className="pf-button"
        onClick={() => {
          let copy = '';
          store.change(`duplicate:${Date.now()}`, (c) => {
            const r = duplicateSection(c, id);
            copy = r.id;
            return r.config;
          });
          onDuplicated(copy);
        }}
      >
        Duplicate section
      </button>
      <button
        type="button"
        className="pf-button pf-danger"
        onClick={() => {
          store.change(`remove:${id}`, (c) => removeSection(c, id));
          onRemoved();
        }}
      >
        Remove section
      </button>
      <p className="pf-field-hint">Undo brings it back.</p>
    </div>
  );
}
