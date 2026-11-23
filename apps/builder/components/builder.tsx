'use client';
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType
} from 'react';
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
import { dirFor, layoutsFor, type EditorProps } from '@portfolioforge/engine';
import { Profile, Site, type Issue, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { CheckField, TextField } from '@portfolioforge/ui';
import { addSection, duplicateSection, moveSection, removeSection, updateSection } from '../lib/history';
import type { FromPreview, ToPreview } from '../lib/messages';
import { setPreviewLanguage, usePreviewLanguage } from '../lib/preview-language';
import { loadFromSite, onUploads, saveToSite, uploadsRunning } from '../lib/site-api';
import { unsavedToSite, useBuilder, type Store } from '../lib/store';
import { toJson, type Json } from '../lib/json-schema';
import { isPickPart, type PickPart } from '../lib/highlight';
import type { ScopeId, Target } from '../lib/ai/scopes';
import { listKey } from '../lib/ai/scopes/section';
import { focusEditorHeading, keepMoveFocus } from '../lib/focus';
import { withProfile } from '../lib/site-title';
import { focusAt, stepFor } from '../lib/score/go';
import { kindLabel, sectionLabel } from '../lib/problems';
import { AiHelper } from './ai';
import { OldKey } from './ai-connect';
import { ownUndo } from './own-undo';
import { AiEdit, AskAi } from './ai-edit';
import { DesignForm, PART_LABELS } from './design-form';
import { LanguageSwitch } from './language-switch';
import { ModeSwitch } from './mode-switch';
import { Problems } from './problems';
import { SchemaForm, TakesVideo } from './schema-form';
import { SectionStyleControls } from './section-style-controls';
import { BAR_ACTIONS } from './slots/bar-actions';
import { RAIL_STEPS } from './slots/rail-steps';
import { SITE_KIT } from './slots/site-kit';
import { Wizard } from './wizard';
import { fill, messagesNow, useLang, useT, type Messages } from '../lib/i18n';

type Selection =
  | { step: 'profile' }
  | { step: 'site' }
  | { step: 'design' }
  | { step: 'ai' }
  /** Ask AI to add, remove or reorder sections. */
  | { step: 'page' }
  | { step: 'section'; id: string }
  /** A step from `slots/rail-steps.ts`. */
  | { step: 'slot'; id: string };
/** The Ask AI box that is open: its scope, and the section and design part it was opened for, if any. */
type AiFor = { scope: ScopeId; target: Target };
type Tab = 'steps' | 'preview' | 'edit';
/** What was last clicked in the preview: a section (empty id: outside one) and the design part under the pointer. */
type Picked = { id: string; item?: number; part?: PickPart };
type Action = { label: string; pressed: boolean; run: () => void };
// Design options are site-wide: the label says so (`bar.designAll`), so nobody expects one button to change alone.
const PAGE_STEPS: [keyof Messages['bar']['steps'], LucideIcon][] = [
  ['profile', UserRound],
  ['site', Globe],
  ['design', Palette],
  ['ai', Sparkles]
];
type Device = 'desktop' | 'phone';

/** Issues whose path starts with `prefix`, keyed by the rest of the path. */
export function issuesUnder(issues: Issue[], prefix: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) if (i.path.startsWith(prefix)) out[i.path.slice(prefix.length)] ??= i.message;
  return out;
}

export function Builder() {
  const t = useT();
  // Undo and Redo point the way the text runs.
  const mirror = dirFor(useLang()) === 'rtl' ? { transform: 'scaleX(-1)' } : undefined;
  const [snap, store] = useBuilder();
  const [selection, setSelection] = useState<Selection>({ step: 'profile' });
  // Another step or section starts at its top, not where the last one was scrolled to. Before paint, and before
  // the effects that then scroll to a field (a Score suggestion, an item picked in the preview).
  const shown = selection.step + ('id' in selection ? `:${selection.id}` : '');
  useLayoutEffect(() => {
    document.getElementById('pf-inspector')?.scrollTo(0, 0);
  }, [shown]);
  // The last name that was not empty, so the site title follows a name that was cleared and typed again.
  const lastName = useRef('');
  const [tab, setTab] = useState<Tab>('preview');
  const [announce, setAnnounce] = useState('');
  const [device, setDevice] = useState<Device>('desktop');
  const [busy, setBusy] = useState(false);
  const uploading = useSyncExternalStore(onUploads, uploadsRunning, () => false);
  // While a save runs, Undo and Redo wait: the save may delete a file an older step still shows.
  const saving = useRef(false);
  const [siteNote, setSiteNote] = useState<{ ok: boolean; text: string } | null>(null);
  const config = snap.history.config;
  // The save line itself is quiet (it changes on every pause in typing): only a failure is said aloud.
  const failed = snap.save === 'full' || snap.save === 'blocked' ? snap.save : null;
  useEffect(() => {
    if (failed) setAnnounce(messagesNow().bar.save[failed]);
  }, [failed]);

  // Undo and redo from anywhere, including text fields, so one history covers every change.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      const isRedo = (key === 'z' && e.shiftKey) || key === 'y';
      if (key !== 'z' && !isRedo) return;
      // A box whose text is not in the history (a dialog, an AI instruction) keeps the browser's own undo.
      if (ownUndo(e.target)) return;
      e.preventDefault();
      if (saving.current) return;
      if (isRedo) {
        store.redo();
        setAnnounce(messagesNow().bar.redone);
      } else {
        store.undo();
        setAnnounce(messagesNow().bar.undone);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  // Leaving with edits that apps/site does not hold yet asks first. The browser shows its own words.
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      if (!unsavedToSite(store.get())) return;
      e.preventDefault();
      // Some browsers still ask only when this is truthy; they show their own words, not this one.
      e.returnValue = 'unsaved';
    };
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, [store]);

  const select = (s: Selection) => {
    setSelection(s);
    setTab('edit');
  };
  // A pick in the rail: "Change the sections with AI" focuses its field; any other step the Editor's heading, so
  // the keyboard lands in the editor (and on a phone, where the rail hides, not on a hidden button).
  const [focusTo, setFocusTo] = useState<'field' | 'heading' | null>(null);
  const fromRail = (s: Selection) => {
    select(s);
    setFocusTo(s.step === 'page' ? 'field' : 'heading');
  };
  useEffect(() => {
    if (!focusTo) return;
    setFocusTo(null);
    if (focusTo === 'heading') focusEditorHeading();
    else document.querySelector<HTMLElement>('.pf-inspector textarea')?.focus();
  }, [focusTo]);

  // The picked part's actions, for the top bar and the right-click menu: edit its content, or its design.
  const [picked, setPicked] = useState<Picked | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [jump, setJump] = useState<PickPart | null>(null);
  const [aiFor, setAiFor] = useState<AiFor | null>(null);
  const [barAction, setBarAction] = useState<string | null>(null);
  const BarDialog = BAR_ACTIONS.find((a) => a.id === barAction)?.Dialog;
  // A jump from a slot (a Score suggestion): open the step that holds the path, then focus its field.
  const [goal, setGoal] = useState<string | null>(null);
  const go = (path: string) => {
    const to = stepFor(config, path);
    if (!to) return;
    select(to.at);
    setGoal(path);
  };
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.pf-inspector');
    if (goal === null || !root) return;
    focusAt(root, config, goal);
    setGoal(null);
  }, [goal, selection, config]);
  const openAiHelper = () => {
    select({ step: 'ai' });
    setFocusTo('heading');
  };
  const slot = { config, issues: snap.issues, store, go, openAiHelper };
  // A rail step may draw its own view in the middle pane (the README); the site preview stays loaded under it.
  const Stage = selection.step === 'slot' ? RAIL_STEPS.find((s) => s.id === selection.id)?.Stage : undefined;
  const pickedSection = picked?.id ? config.sections.find((s) => s.id === picked.id) : undefined;
  const pickedName =
    picked && (pickedSection || !picked.id)
      ? [
          pickedSection ? sectionLabel(pickedSection) : t.bar.steps.profile,
          picked.item !== undefined && fill(t.bar.item, { n: picked.item + 1 }),
          picked.part && PART_LABELS[picked.part]
        ]
          .filter(Boolean)
          .join(' · ')
      : null;
  const pickedShows =
    pickedName &&
    (selection.step === 'design' ||
      (selection.step === 'section' && selection.id === picked?.id) ||
      (selection.step === 'profile' && !picked?.id));
  // The picked section (with its layout and title). Outside a section (nav, footer, background) only design parts
  // can be picked, so it is the design. The design part goes along as a hint.
  const pickedAi: AiFor | null = !picked
    ? null
    : !picked.id
      ? { scope: 'look', target: { part: picked.part, full: true } }
      : pickedSection && registry[pickedSection.kind]
        ? { scope: 'section', target: { sectionId: picked.id, item: picked.item, part: picked.part, full: true } }
        : null;
  const aiOpen = (scope: ScopeId, sectionId?: string) => aiFor?.scope === scope && aiFor.target.sectionId === sectionId;
  const pickedAiOpen = !!pickedAi && aiOpen(pickedAi.scope, pickedAi.target.sectionId);
  const lookAiOpen = pickedAi?.scope === 'look' && pickedAiOpen;
  const actions: Action[] = picked
    ? [
        {
          label: t.bar.edit,
          pressed: selection.step !== 'design' && !pickedAiOpen,
          run: () => {
            setAiFor(null);
            select(picked.id ? { step: 'section', id: picked.id } : { step: 'profile' });
          }
        },
        ...(pickedAi
          ? [
              {
                label: t.bar.editWithAi,
                pressed: pickedAiOpen && (selection.step === 'design') === (pickedAi.scope === 'look'),
                run: () => {
                  select(picked.id ? { step: 'section', id: picked.id } : { step: 'design' });
                  setAiFor(pickedAi);
                }
              }
            ]
          : []),
        {
          label: picked.part ? t.bar.designAll[picked.part] : t.bar.steps.design,
          pressed: selection.step === 'design' && !lookAiOpen,
          run: () => {
            select({ step: 'design' });
            setJump(picked.part ?? null);
          }
        }
      ]
    : [];
  // After "Design": focus the part's current option, which scrolls it into view.
  useEffect(() => {
    if (!jump || selection.step !== 'design') return;
    document.querySelector<HTMLElement>(`.pf-inspector [data-part='${jump}'] [aria-pressed='true']`)?.focus();
    setJump(null);
  }, [jump, selection]);

  const tell = (ok: boolean, text: string) => {
    setSiteNote({ ok, text });
    setAnnounce(text);
  };
  const saveSite = async () => {
    if (uploadsRunning()) return;
    saving.current = true;
    setBusy(true);
    const r = await saveToSite(config);
    setBusy(false);
    saving.current = false;
    if (r.ok) store.saved(config, r.config);
    tell(r.ok, r.ok ? fill(messagesNow().bar.savedToSite, { folder: r.folder }) : r.message);
  };
  const loadSite = async () => {
    setBusy(true);
    const r = await loadFromSite();
    setBusy(false);
    if (r.ok) {
      store.change('load-site', () => r.config);
      store.siteKnown(r.config);
      setSelection({ step: 'profile' });
    }
    tell(r.ok, r.ok ? fill(messagesNow().bar.loadedFromSite, { folder: r.folder }) : r.message);
  };

  return (
    <div className="pf-builder" data-tab={tab}>
      {/* Named by its heading, so it is told apart from the site's own header in the preview. */}
      <header className="pf-bar" aria-labelledby="pf-heading">
        <h1 id="pf-heading" className="pf-visually-hidden">
          {t.bar.heading}
        </h1>
        <span className="pf-brand">PortfolioForge</span>
        {pickedShows && (
          <div className="pf-picked" role="group" aria-label={fill(t.bar.selected, { name: pickedName })}>
            <span className="pf-picked-name" title={pickedName}>
              {pickedName}
            </span>
            {actions.map((a) => (
              <button key={a.label} type="button" className="pf-chip" aria-pressed={a.pressed} onClick={a.run}>
                {a.label}
              </button>
            ))}
          </div>
        )}
        <div className="pf-bar-group" role="group" aria-label={t.bar.previewSize}>
          {(['desktop', 'phone'] as const).map((d) => (
            <button key={d} type="button" className="pf-chip" aria-pressed={device === d} onClick={() => setDevice(d)}>
              {d === 'desktop' ? <Monitor aria-hidden /> : <Smartphone aria-hidden />}
              {d === 'desktop' ? t.bar.desktop : t.bar.phone}
            </button>
          ))}
        </div>
        <div className="pf-bar-end">
          <p className="pf-save" data-state={snap.save} role="status" aria-live="off">
            {t.bar.save[snap.save]}
          </p>
          <div className="pf-bar-group">
            <button
              type="button"
              className="pf-icon-button"
              aria-label={t.bar.undo}
              title={t.bar.undoTitle}
              disabled={busy || !snap.history.past.length}
              aria-keyshortcuts="Control+Z"
              onClick={() => (store.undo(), setAnnounce(t.bar.undone))}
            >
              <Undo2 aria-hidden style={mirror} />
            </button>
            <button
              type="button"
              className="pf-icon-button"
              aria-label={t.bar.redo}
              title={t.bar.redoTitle}
              disabled={busy || !snap.history.future.length}
              aria-keyshortcuts="Control+Shift+Z"
              onClick={() => (store.redo(), setAnnounce(t.bar.redone))}
            >
              <Redo2 aria-hidden style={mirror} />
            </button>
          </div>
          <ModeSwitch />
          <LanguageSwitch />
          <button type="button" className="pf-button" title={t.bar.loadFromSite} disabled={busy} onClick={loadSite}>
            <Download aria-hidden />
            <span className="pf-bar-label">{t.bar.loadFromSite}</span>
          </button>
          <button
            type="button"
            className="pf-button"
            data-primary
            title={t.bar.saveToSite}
            disabled={busy || uploading || snap.issues.length > 0 || snap.site !== 'ok'}
            onClick={saveSite}
          >
            <Upload aria-hidden />
            <span className="pf-bar-label">{t.bar.saveToSite}</span>
          </button>
          {BAR_ACTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className="pf-button"
              title={t.bar.slots[id] ?? label}
              onClick={() => setBarAction(id)}
            >
              <Icon aria-hidden />
              <span className="pf-bar-label">{t.bar.slots[id] ?? label}</span>
            </button>
          ))}
        </div>
        <p className="pf-visually-hidden" aria-live="polite">
          {announce}
        </p>
      </header>
      {/* Hidden by CSS while empty. */}
      <div className="pf-notice">
        <OldKey />
        {snap.site === 'failed' && (
          <p className="pf-site-note" data-ok="false" role="alert">
            <span>
              {t.bar.siteFailed} {snap.siteError}
            </span>
            <button type="button" className="pf-link-button" disabled={busy} onClick={loadSite}>
              {t.bar.tryAgain}
            </button>
            <button type="button" className="pf-link-button" onClick={() => store.siteKnown()}>
              {t.bar.allowSaving}
            </button>
          </p>
        )}
        {snap.loadedOver && (
          <p className="pf-site-note" data-ok="true" role="status">
            <span>{t.bar.loadedOver}</span>
            <button type="button" className="pf-link-button" onClick={store.dismissLoadedOver}>
              {t.bar.dismiss}
            </button>
          </p>
        )}
        {snap.restoreFailed && <p role="alert">{t.bar.restoreFailed}</p>}
        {/* Behind the welcome wizard it would only repeat, out of reach, what the wizard's own field says. */}
        {!snap.firstRun && <Problems config={config} issues={snap.issues} go={go} />}
        {siteNote && (
          <p className="pf-site-note" data-ok={siteNote.ok}>
            {/* The live region already reads this text out. */}
            <span aria-hidden="true">{siteNote.text}</span>
            <button type="button" className="pf-link-button" onClick={() => setSiteNote(null)}>
              {t.bar.dismiss}
            </button>
          </p>
        )}
      </div>
      <nav className="pf-tabs" aria-label={t.bar.panels}>
        {(['steps', 'edit', 'preview'] as const).map((p) => (
          <button key={p} type="button" aria-pressed={tab === p} onClick={() => setTab(p)}>
            {p === 'steps' ? t.bar.sections : p === 'preview' ? t.bar.preview : t.bar.edit}
          </button>
        ))}
      </nav>
      <aside className="pf-pane pf-rail" aria-label={t.bar.sections}>
        <Rail config={config} store={store} selection={selection} onSelect={fromRail} />
      </aside>
      <section id="pf-inspector" className="pf-pane pf-inspector" aria-label={t.bar.editor}>
        {selection.step === 'design' ? (
          <DesignForm
            config={config}
            store={store}
            ai={
              <AskAi
                scope="look"
                target={{ part: picked?.part, full: true }}
                open={aiOpen('look')}
                onOpen={(o) => setAiFor(o ? { scope: 'look', target: {} } : null)}
              />
            }
          />
        ) : selection.step === 'ai' ? (
          <AiHelper go={go} />
        ) : selection.step === 'page' ? (
          <div className="pf-form">
            <h2>{t.bar.sections}</h2>
            <AiEdit scope="page" />
          </div>
        ) : selection.step === 'site' ? (
          <div className="pf-form">
            <h2>{t.bar.steps.site}</h2>
            <AskAi
              scope="site"
              open={aiOpen('site')}
              onOpen={(o) => setAiFor(o ? { scope: 'site', target: {} } : null)}
            />
            <SchemaForm
              schema={toJson(Site)}
              value={config.site}
              errors={issuesUnder(snap.issues, 'site.')}
              onChange={(v) => store.change('site', (c) => ({ ...c, site: v as PortfolioConfig['site'] }))}
            />
            {SITE_KIT.map(({ id, Component }) => (
              <Component key={id} {...slot} />
            ))}
          </div>
        ) : selection.step === 'slot' ? (
          RAIL_STEPS.filter((s) => s.id === selection.id).map(({ id, Component }) => <Component key={id} {...slot} />)
        ) : selection.step === 'profile' ? (
          <div className="pf-form">
            <h2>{t.bar.steps.profile}</h2>
            <AskAi
              scope="profile"
              open={aiOpen('profile')}
              onOpen={(o) => setAiFor(o ? { scope: 'profile', target: {} } : null)}
            />
            <SchemaForm
              schema={toJson(Profile)}
              value={config.profile}
              errors={issuesUnder(snap.issues, 'profile.')}
              onChange={(p) => {
                if (config.profile.name.trim()) lastName.current = config.profile.name;
                store.change('profile', (c) => withProfile(c, p as PortfolioConfig['profile'], lastName.current));
              }}
            />
          </div>
        ) : (
          <SectionInspector
            config={config}
            id={selection.id}
            issues={snap.issues}
            store={store}
            onRemoved={() => {
              setSelection({ step: 'profile' });
              setFocusTo('heading');
            }}
            onDuplicated={(copy) => select({ step: 'section', id: copy })}
            onProfile={() => select({ step: 'profile' })}
            aiFor={aiFor}
            setAiFor={setAiFor}
          />
        )}
      </section>
      <main className="pf-pane pf-stage">
        {Stage && <Stage {...slot} />}
        <PreviewFrame
          hidden={!!Stage}
          device={device}
          config={snap.valid}
          selected={selection.step === 'section' ? selection.id : null}
          changed={
            snap.history.lastKey && snap.history.lastAt ? { key: snap.history.lastKey, at: snap.history.lastAt } : null
          }
          onPick={({ id, item, part, menu, control }) => {
            setPicked({ id, item, part: isPickPart(part) ? part : undefined });
            if (menu) setMenu(menu);
            // A plain click opens the section's form, as before; outside a section it only picks.
            else if (id) {
              select({ step: 'section', id });
              // A click on one item (a job, a project) also opens that item's fields. A skill stands for its group.
              // A press on a control of the page (a picture that opens big) keeps the focus there.
              const at = config.sections.findIndex((s) => s.id === id);
              const kind = config.sections[at]?.kind;
              const def = kind && kind !== 'skills' ? registry[kind] : undefined;
              const key = def && listKey(def.schema);
              if (item !== undefined && key && !control) go(`sections[${at}].content.${key}[${item}]`);
            }
          }}
        />
      </main>
      {menu && pickedName && <PickMenu at={menu} name={pickedName} actions={actions} onClose={() => setMenu(null)} />}
      {BarDialog && <BarDialog {...slot} onClose={() => setBarAction(null)} />}
      {/* Wait for the saved site: it may hold the person's own page, and then the start dialog is not needed. */}
      {snap.firstRun && snap.site !== 'reading' && <Wizard {...slot} />}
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
  const t = useT();
  const last = config.sections.length - 1;
  const [drag, setDrag] = useState<number | null>(null);
  const [drop, setDrop] = useState<number | null>(null);
  return (
    <>
      <ul className="pf-page-steps">
        {PAGE_STEPS.map(([step, Icon]) => (
          <li key={step}>
            <button
              type="button"
              className="pf-step"
              aria-current={selection.step === step || undefined}
              onClick={() => onSelect({ step } as Selection)}
            >
              <Icon aria-hidden />
              <span>{t.bar.steps[step]}</span>
            </button>
          </li>
        ))}
        {RAIL_STEPS.map(({ id, label, icon: Icon }) => (
          <li key={id}>
            <button
              type="button"
              className="pf-step"
              aria-current={(selection.step === 'slot' && selection.id === id) || undefined}
              onClick={() => onSelect({ step: 'slot', id })}
            >
              <Icon aria-hidden />
              <span>{t.bar.slots[id] ?? label}</span>
            </button>
          </li>
        ))}
      </ul>
      <h2 className="pf-rail-heading">
        {t.bar.sections} <span>{config.sections.length}</span>
      </h2>
      {!config.sections.length && <p className="pf-empty">{t.states.noSections}</p>}
      {config.sections.length > 0 && (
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
                  title={label}
                >
                  <span>{label}</span>
                </button>
                <button
                  type="button"
                  className="pf-icon-button"
                  aria-label={fill(t.section.moveUp, { label })}
                  disabled={i === 0}
                  onClick={(e) => {
                    store.change(`move:${s.id}`, (c) => moveSection(c, s.id, -1));
                    keepMoveFocus(e.currentTarget, 'next');
                  }}
                >
                  <ChevronUp aria-hidden />
                </button>
                <button
                  type="button"
                  className="pf-icon-button"
                  aria-label={fill(t.section.moveDown, { label })}
                  disabled={i === last}
                  onClick={(e) => {
                    store.change(`move:${s.id}`, (c) => moveSection(c, s.id, 1));
                    keepMoveFocus(e.currentTarget, 'previous');
                  }}
                >
                  <ChevronDown aria-hidden />
                </button>
                {/* Last in the row: the move arrows that show on hover open to its left, so it never moves. */}
                <input
                  type="checkbox"
                  className="pf-show"
                  aria-label={fill(t.section.show, { label })}
                  checked={s.enabled}
                  onChange={(e) =>
                    store.change(`show:${s.id}`, (c) => updateSection(c, s.id, { enabled: e.target.checked }))
                  }
                />
              </li>
            );
          })}
        </ol>
      )}
      <AddSection store={store} onAdded={(id) => onSelect({ step: 'section', id })} />
      <button
        type="button"
        className="pf-button"
        aria-current={selection.step === 'page' || undefined}
        aria-expanded={selection.step === 'page'}
        aria-controls="pf-inspector"
        onClick={() => onSelect({ step: 'page' })}
      >
        <Sparkles aria-hidden />
        {t.section.changeWithAi}
      </button>
    </>
  );
}

function AddSection({ store, onAdded }: { store: Store; onAdded: (id: string) => void }) {
  const t = useT().section;
  const kinds = Object.values(registry);
  const [kind, setKind] = useState(kinds[0]!.kind);
  return (
    <div className="pf-add-section">
      <label htmlFor="pf-add-kind">{t.addSection}</label>
      <div className="pf-add-row">
        <select
          id="pf-add-kind"
          className="pf-select"
          value={kind}
          onChange={(e) => setKind(e.target.value as typeof kind)}
        >
          {kinds.map((d) => (
            <option key={d.kind} value={d.kind}>
              {kindLabel(d.kind)}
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
          {t.add}
        </button>
      </div>
    </div>
  );
}

function PreviewFrame({
  hidden,
  device,
  config,
  selected,
  changed,
  onPick
}: {
  hidden: boolean;
  device: Device;
  config: PortfolioConfig;
  selected: string | null;
  changed: ToPreview['changed'];
  onPick: (pick: {
    id: string;
    item?: number;
    part?: string;
    menu?: { x: number; y: number };
    control?: boolean;
  }) => void;
}) {
  const t = useT();
  const frame = useRef<HTMLIFrameElement>(null);
  const language = usePreviewLanguage();
  // The page says `ready` once it runs. None within 10 s of its load (an error page): it failed. That clock
  // starts at load, not at mount, so a slow first `next dev` compile is not a failure. A late `ready` still wins.
  const [load, setLoad] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  const loadedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(loadedTimer.current), [attempt]);
  // A /preview request that never loads (a hung server) fails too, after 120 s from mount, so Try again shows.
  useEffect(() => {
    const id = setTimeout(() => setLoad(fail), 120_000);
    return () => clearTimeout(id);
  }, [attempt]);
  const retry = () => {
    setLoad('loading');
    setAttempt((a) => a + 1);
  };
  const latest = useRef({ config, selected, changed, onPick, language });
  latest.current = { config, selected, changed, onPick, language };

  // Each edit is sent once: a later send (a new selection, a reload) does not outline it again.
  const sentAt = useRef(latest.current.changed?.at);
  const send = () => {
    const { config, selected, changed, language } = latest.current;
    const fresh = changed && changed.at !== sentAt.current ? changed : null;
    sentAt.current = changed?.at;
    // A removed language falls back to the main one.
    const shown = language && config.translations?.some((t) => t.language === language) ? language : null;
    const msg: ToPreview = { type: 'config', config, selected, changed: fresh, language: shown };
    frame.current?.contentWindow?.postMessage(msg, location.origin);
  };
  useEffect(send, [config, selected, language]);

  useEffect(() => {
    const onMessage = (e: MessageEvent<FromPreview>) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === 'ready') {
        setLoad('ready');
        send();
      }
      if (e.data?.type === 'language') {
        const { tag } = e.data;
        const { config } = latest.current;
        setPreviewLanguage(config.translations?.some((t) => t.language === tag) ? tag : null);
        return;
      }
      if (e.data?.type !== 'select' || typeof e.data.id !== 'string') return;
      const { id, item, part, menu, control } = e.data;
      // The menu point comes in preview pixels; the preview may be scaled down to fit.
      const f = frame.current;
      const r = f?.getBoundingClientRect();
      const scale = f && r && f.offsetWidth ? r.width / f.offsetWidth : 1;
      const at =
        menu && r && Number.isFinite(menu.x) && Number.isFinite(menu.y)
          ? { x: r.left + menu.x * scale, y: r.top + menu.y * scale }
          : undefined;
      latest.current.onPick({
        id,
        item: Number.isInteger(item) && (item as number) >= 0 ? (item as number) : undefined,
        part,
        menu: at,
        control: control === true
      });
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
    <div ref={box} className="pf-viewport" hidden={hidden} aria-busy={load === 'loading'}>
      <iframe
        key={attempt}
        ref={frame}
        onLoad={() => {
          clearTimeout(loadedTimer.current);
          loadedTimer.current = setTimeout(() => setLoad(fail), 10_000);
        }}
        // Under the loading or failed cover it takes no clicks or focus.
        inert={load !== 'ready'}
        tabIndex={load === 'ready' ? undefined : -1}
        src="/preview"
        title={t.bar.previewTitle}
        className="pf-frame"
        data-device={device}
        style={{
          width: `${width}px`,
          height: size.h ? `${size.h / scale}px` : '100%',
          transform: scale < 1 ? `scale(${scale})` : undefined
        }}
      />
      {load !== 'ready' && (
        <div className="pf-frame-state">
          {load === 'loading' ? (
            <p>{t.states.previewLoading}</p>
          ) : (
            <>
              <p role="alert">{t.states.previewFailed}</p>
              <button type="button" className="pf-button" onClick={retry}>
                {t.bar.tryAgain}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const DEVICE_WIDTH: Record<Device, number> = { desktop: 1280, phone: 390 };
const fail = (l: 'loading' | 'ready' | 'failed') => (l === 'loading' ? 'failed' : l);

/** The right-click menu: the same actions as the top bar. Arrows move, Esc, Tab or a click away closes it. */
function PickMenu({
  at,
  name,
  actions,
  onClose
}: {
  at: { x: number; y: number };
  name: string;
  actions: Action[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  // Where focus was when the menu opened: Escape gives it back there, not to the page.
  const before = useRef<Element | null>(null);
  useEffect(() => {
    before.current = document.activeElement;
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close.current();
    // A click back in the preview moves focus into its frame: this window blurs.
    const blur = () => close.current();
    document.addEventListener('pointerdown', away);
    window.addEventListener('blur', blur);
    return () => {
      document.removeEventListener('pointerdown', away);
      window.removeEventListener('blur', blur);
    };
  }, []);
  const onKeyDown = (e: { key: string; preventDefault: () => void }) => {
    if (e.key === 'Escape') {
      const back = before.current;
      onClose();
      if (back instanceof HTMLElement && back !== document.body) back.focus();
      return;
    }
    if (e.key === 'Tab') return onClose();
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return (
    <div
      ref={ref}
      role="menu"
      aria-label={name}
      className="pf-menu"
      style={{ left: Math.min(at.x, innerWidth - 288), top: Math.min(at.y, innerHeight - 120) }}
      onKeyDown={onKeyDown}
    >
      {actions.map((a) => (
        <button
          key={a.label}
          type="button"
          role="menuitem"
          tabIndex={-1}
          onClick={() => {
            onClose();
            a.run();
          }}
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}

type AnyEditor = ComponentType<EditorProps<unknown>>;
/** Section forms of the builder's own, so their text follows the builder's language. */
const OWN_EDITORS: Record<string, () => Promise<{ default: AnyEditor }>> = {
  hero: () => import('./hero-editor') as Promise<{ default: AnyEditor }>,
  activity: () => import('./activity-editor') as Promise<{ default: AnyEditor }>
};
const editors = new Map<string, AnyEditor>();
const editorFor = (kind: string): AnyEditor | null => {
  const load = OWN_EDITORS[kind] ?? registry[kind as keyof typeof registry]?.editor;
  if (!load) return null;
  if (!editors.has(kind)) editors.set(kind, lazy(load) as AnyEditor);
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
  onDuplicated,
  onProfile,
  aiFor,
  setAiFor
}: {
  config: PortfolioConfig;
  id: string;
  issues: Issue[];
  store: Store;
  onRemoved: () => void;
  onDuplicated: (copy: string) => void;
  onProfile: () => void;
  /** The section whose Ask AI box is open: picking another section closes it. */
  aiFor: AiFor | null;
  setAiFor: (ai: AiFor | null) => void;
}) {
  const m = useT();
  const t = m.section;
  const index = config.sections.findIndex((s) => s.id === id);
  const section = config.sections[index];
  if (!section) return <p>{t.none}</p>;
  const def = registry[section.kind];
  const Editor = editorFor(section.kind);
  const base = `sections[${index}]`;
  const label = sectionLabel(section);
  const aiOpen = aiFor?.scope === 'section' && aiFor.target.sectionId === id;
  const errors = issuesUnder(issues, `${base}.content.`);
  const onContent = (content: unknown) => store.change(`content:${id}`, (c) => updateSection(c, id, { content }));
  return (
    <div className="pf-form">
      <h2>{label}</h2>
      {def && (
        <AskAi
          scope="section"
          target={aiOpen ? aiFor!.target : { sectionId: id, full: true }}
          open={aiOpen}
          onOpen={(o) => setAiFor(o ? { scope: 'section', target: { sectionId: id, full: true } } : null)}
          onAdded={onDuplicated}
        />
      )}
      <CheckField
        label={t.showOnPage}
        checked={section.enabled}
        onChange={(enabled) => store.change(`show:${id}`, (c) => updateSection(c, id, { enabled }))}
      />
      {section.kind !== 'blog' && Array.isArray((section.content as { items?: unknown } | null)?.items) && (
        <CheckField
          label={t.ownPage}
          checked={section.page === true}
          onChange={(page) => store.change(`page:${id}`, (c) => updateSection(c, id, { page: page || undefined }))}
        />
      )}
      {def && (
        <div className="pf-field">
          <label htmlFor="pf-variant">{t.layout}</label>
          <select
            id="pf-variant"
            className="pf-select"
            value={section.variant}
            onChange={(e) => store.change(`variant:${id}`, (c) => updateSection(c, id, { variant: e.target.value }))}
          >
            {Object.entries(layoutsFor(def, config.look.theme)).map(([v, { label }]) => (
              <option key={v} value={v}>
                {/* A theme's own layout keeps its name; the kind's own one is in the builder's language. */}
                {label === def.variants[v]?.label
                  ? (t.layouts[`${section.kind}.${v}`] ?? t.layouts[v] ?? label)
                  : label}
              </option>
            ))}
          </select>
        </div>
      )}
      <TextField
        label={t.title}
        hint={t.titleHint}
        value={section.title ?? ''}
        onChange={(v) => store.change(`title:${id}`, (c) => updateSection(c, id, { title: v || undefined }))}
      />
      <SectionStyleControls config={config} id={id} store={store} />
      {section.kind === 'hero' && (
        <button type="button" className="pf-button" onClick={onProfile}>
          {t.heroText}
        </button>
      )}
      {Editor ? (
        <Suspense fallback={<p>{m.loading}</p>}>
          <Editor value={section.content} errors={errors} onChange={onContent} />
        </Suspense>
      ) : (
        def && (
          <TakesVideo.Provider
            value={section.kind === 'gallery' || section.kind === 'projects' || section.kind === 'video'}
          >
            <SchemaForm
              schema={toJson(def.schema)}
              value={section.content as Record<string, unknown>}
              errors={errors}
              onChange={onContent}
            />
          </TakesVideo.Provider>
        )
      )}
      {section.kind === 'socials' && <ProfileSocials config={config} issues={issues} store={store} />}
      {!section.enabled && <p className="pf-field-hint">{t.hidden}</p>}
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
        {t.duplicate}
      </button>
      <button
        type="button"
        className="pf-button pf-danger"
        onClick={() => {
          store.change(`remove:${id}`, (c) => removeSection(c, id));
          onRemoved();
        }}
      >
        {t.remove}
      </button>
      <p className="pf-field-hint">{t.undoBack}</p>
    </div>
  );
}
