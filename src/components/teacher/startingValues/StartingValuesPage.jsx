import { Suspense, lazy, useEffect, useId, useMemo, useRef, useState } from 'react';
import Dialog from '../../../ui/Dialog.jsx';
import { refusedInWords } from '../../../app/teacher/refusedInWords.js';
import {
  TEACHING_SETTINGS_LIST, TEACHING_SETTING_GROUPS, TODAY,
  classLeftWithoutSections, combineTeachingSettings, teachingSetting, teachingSettingAllowedWords, teachingSettingAllows, teachingSettingLevel, teachingSettingWords, teachingSettingsMended, teachingSettingsProblem,
} from '../../../../functions/shared/teachingSettings.mjs';
import {
  className, currentClasses, lessonsGivenSince, listTeachingSettingsChanges, saveTeachingSettings, undoTeachingSettings,
} from '../../../platform/teacher/teachingSettings/teachingSettingsClient.js';
import useStartingValues from './useStartingValues.js';
import '../teacherWorkspace.css';
import './startingValues.css';

/*
 * HOW NEW LESSONS START: A TEACHER'S OWN VALUES, FOR ONE CLASS OR FOR ALL
 * (docs/plans/teacher-settings-design.md, step 1; behind TEACHING_SETTINGS).
 *
 * Drawn from the settings list, so the words, the allowed values and "can
 * change grades" are the ones the server checks by. Only what the teacher
 * chose is saved; every box says where its value comes from. Nothing here
 * reaches a lesson that is already made.
 */
// Step 6: folded out of the build while TEACHING_SETTINGS_AI is off.
const ProposeSettings = globalThis.__TEACHING_SETTINGS_AI__ ? lazy(() => import('./ProposeSettings.jsx')) : null;
const ALL = '';
const none = { values: {}, revision: 0 };

const settingWords = (id, value) => (value === null ? 'the usual value' : teachingSettingWords(id, value));
const whenWords = (at) => { const date = new Date(at); return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };

function SettingBox({ entry, shown, chosen, elsewhere, edited, disabled, onChange, onReset }) {
  const id = useId();
  const problem = edited !== undefined && edited !== null && !teachingSettingAllows(entry.id, edited);
  const value = edited === undefined || edited === null ? shown : edited;
  return (
    <div className={`nls-row ${chosen ? 'nls-row--chosen' : ''}`} data-setting={entry.id}>
      <label htmlFor={id}>{entry.name}</label>
      <span id={`${id}-what`} className="tw-muted tw-small">
        {entry.sentence}{entry.kind === 'number' && entry.zero ? ` 0 means ${entry.zero}.` : ''}{entry.touchesGrade ? ' This can change grades on new lessons.' : ''}
      </span>
      <span className="nls-control">
        {entry.kind === 'number' ? (
          <>
            <input
              id={id} className="nls-input" type="number" inputMode="numeric" min={entry.min} max={entry.max} step="1" value={value} disabled={disabled}
              aria-describedby={`${id}-what ${id}-from${problem ? ` ${id}-bad` : ''}`} aria-invalid={problem || undefined}
              onChange={(event) => onChange(event.target.value.trim() === '' ? '' : Number(event.target.value))}
            />
            <span aria-hidden="true">{entry.unit}</span>
          </>
        ) : (
          <select
            id={id} className="nls-input" value={String(value)} disabled={disabled} aria-describedby={`${id}-what ${id}-from`}
            onChange={(event) => onChange(entry.options.find((option) => String(option.value) === event.target.value).value)}
          >
            {entry.options.map((option) => <option key={String(option.value)} value={String(option.value)}>{option.label}</option>)}
          </select>
        )}
      </span>
      {problem && <p id={`${id}-bad`} className="nls-bad tw-small">Choose {teachingSettingAllowedWords(entry.id)}.</p>}
      <span id={`${id}-from`} className="tw-muted tw-small">{chosen ? 'Your choice.' : elsewhere.from}</span>
      {chosen && (
        <button type="button" className="tw-btn tw-btn--sm" disabled={disabled} onClick={onReset} aria-label={`${entry.name}: go back to ${elsewhere.words}`}>
          Go back to {elsewhere.words}
        </button>
      )}
    </div>
  );
}

function Changes({ target, classIds, assignments, revision, disabled, onUndone }) {
  const [state, setState] = useState({ status: 'loading', changes: [] });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const { level, classId } = target;
  useEffect(() => {
    let live = true;
    listTeachingSettingsChanges({ level, classId })
      .then(({ changes = [] }) => { if (live) setState({ status: 'ready', changes }); })
      .catch(() => { if (live) setState({ status: 'error', changes: [] }); });
    return () => { live = false; };
  }, [level, classId, revision]);

  const undo = async (change) => {
    setBusy(true);
    setMessage(null);
    try {
      await undoTeachingSettings({ level, classId, changeId: change.changeId });
      const kept = lessonsGivenSince(assignments, classIds, change.at);
      setMessage({ ok: true, text: `Undone. ${kept ? `${kept} ${kept === 1 ? 'lesson' : 'lessons'} made since then ${kept === 1 ? 'keeps' : 'keep'} what ${kept === 1 ? 'it' : 'they'} started with.` : 'Lessons already made do not change.'}` });
      await onUndone();
    } catch (error) {
      setMessage({ ok: false, text: refusedInWords(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {state.status === 'loading' && <p role="status" className="nls-text">Loading the changes…</p>}
      {state.status === 'error' && <p role="alert" className="nls-bad">The changes could not load. Close this list and open it again.</p>}
      {state.status === 'ready' && !state.changes.length && <p className="nls-text">Nothing has been changed yet.</p>}
      {message && <p role={message.ok ? 'status' : 'alert'} className={message.ok ? 'nls-text' : 'nls-bad'}>{message.text}</p>}
      <ul>
        {state.changes.map((change) => {
          const what = change.changes.map(({ id, from, to }) => `${teachingSetting(id).name}: ${settingWords(id, from)} → ${settingWords(id, to)}`).join('. ');
          return (
            <li key={change.changeId}>
              <span style={{ flex: '1 1 260px', minWidth: 0 }}>
                <strong>{whenWords(change.at)} · {change.byYou ? 'You' : 'The teacher before you'}{change.how === 'withAi' ? ', with MathMaster’s AI' : ''}{change.undoes ? ' · Undo' : ''}</strong>
                <span className="tw-small" style={{ display: 'block' }}>{what}</span>
              </span>
              {change.undoneBy
                ? <span className="tw-muted tw-small">Undone</span>
                : <button type="button" className="tw-btn" disabled={busy || disabled} onClick={() => undo(change)} aria-label={`Undo the change of ${whenWords(change.at)}: ${what}`}>Undo</button>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function StartingValuesPage({ classes = [], initialClassId = null, assignments = [], onClose, onChanged = null }) {
  const titleId = useId();
  const mine = useMemo(() => currentClasses(classes), [classes]);
  const { status, settings, reload } = useStartingValues(classes);
  // The classes the server says are this teacher's: the only ones that can be chosen.
  const choices = settings ? mine.filter((entry) => settings.classes?.[entry.classId]) : [];
  const [picked, setPicked] = useState(initialClassId || ALL);
  const classId = choices.some((entry) => entry.classId === picked) ? picked : ALL;
  const [edits, setEdits] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const [changesOpen, setChangesOpen] = useState(false);
  const bodyRef = useRef(null);
  const leaveRef = useRef(null);

  const level = classId ? 'class' : 'teacher';
  const record = settings ? (classId ? settings.classes[classId] : settings.teacher) || none : none;
  const above = classId && settings ? { teacher: settings.teacher?.values } : {};
  const editing = Object.keys(edits).length > 0;
  const next = { ...record.values };
  Object.entries(edits).forEach(([id, value]) => { if (value === null) delete next[id]; else next[id] = value; });
  const invalid = Object.entries(edits).some(([id, value]) => value !== null && !teachingSettingAllows(id, value));
  const forWhom = classId ? className(choices.find((entry) => entry.classId === classId)) : 'all my classes';
  const problem = invalid ? null : teachingSettingsProblem({ [level]: next, ...above }, { [level]: record.values, ...above }, classId ? forWhom : '')
    || (classId || !settings ? null : classLeftWithoutSections({ classes: choices.map((entry) => ({ name: className(entry), values: settings.classes[entry.classId].values })), teacher: next, teacherBefore: record.values }));
  const values = combineTeachingSettings({ [level]: next, ...above });
  // Stored choices that do not go together: said, and no bar to any other change.
  const mended = problem ? null : teachingSettingsMended({ [level]: next, ...above });
  const target = { level, classId: classId || null };

  const edit = (id, value) => {
    setMessage(null);
    setLeaving(false);
    setEdits((current) => {
      const { [id]: _was, ...rest } = current;
      return (record.values[id] ?? null) === value ? rest : { ...rest, [id]: value };
    });
  };
  const changed = async () => { await reload(); await onChanged?.(); };
  const save = async () => {
    if (busy) return;
    if (invalid) { bodyRef.current?.querySelector('[aria-invalid="true"]')?.focus(); return; }
    setBusy(true);
    setMessage(null);
    try {
      await saveTeachingSettings({ ...target, values: edits, baseRevision: record.revision });
      setEdits({});
      setLeaving(false);
      await changed();
      setMessage({ ok: true, text: `Saved for ${forWhom}. New lessons start this way. Lessons already made do not change.` });
    } catch (error) {
      if (String(error?.code || '').endsWith('aborted')) { setEdits({}); await changed(); }
      setMessage({ ok: false, text: refusedInWords(error) });
    } finally {
      setBusy(false);
    }
  };
  const close = () => { if (editing && !leaving) { setLeaving(true); return; } onClose(); };
  useEffect(() => { if (leaving) leaveRef.current?.focus(); }, [leaving]);

  return (
    <div className="nls-backdrop">
      <Dialog as="section" className="nls-page" aria-labelledby={titleId} onClose={close} closeOnEscape={!busy}>
        <div className="nls-head">
          <div>
            <h2 id={titleId}>How new lessons start</h2>
            <p className="nls-text">A new lesson begins with these. You can still change every one of them on the lesson. Lessons already made do not change.</p>
          </div>
          <button type="button" className="tw-btn" onClick={close} disabled={busy}>Close</button>
        </div>
        <div className="nls-body" ref={bodyRef}>
          {!settings && status === 'loading' && <p role="status">Loading your choices…</p>}
          {!settings && status === 'error' && (
            <p role="alert" className="nls-bad">Your choices could not load. <button type="button" className="tw-btn" onClick={reload}>Try again</button></p>
          )}
          {settings && (
            <>
              {globalThis.__TEACHING_SETTINGS_AI__ && <Suspense fallback={null}><ProposeSettings settings={settings} classes={choices} editing={editing || busy} onChanged={changed} /></Suspense>}
              <label htmlFor={`${titleId}-for`} style={{ fontWeight: 800 }}>These are for</label>
              <select
                id={`${titleId}-for`} className="nls-input" data-autofocus="" style={{ maxWidth: 360, display: 'block', marginTop: 4 }} value={classId} disabled={busy || editing}
                aria-describedby={`${titleId}-for-note`} onChange={(event) => { setPicked(event.target.value); setMessage(null); }}
              >
                <option value={ALL}>All my classes</option>
                {choices.map((entry) => <option key={entry.classId} value={entry.classId}>{className(entry)}</option>)}
              </select>
              <p id={`${titleId}-for-note`} className="nls-text">
                {editing ? 'Save or cancel your changes to choose another class.' : classId ? 'What you choose for one class is used before what you choose for all your classes.' : 'A class with its own choice keeps it.'}
              </p>
              {mended && <p role="status" className="nls-bad" data-mended="">{mended}</p>}
              {TEACHING_SETTING_GROUPS.map((group) => (
                <fieldset key={group.id} className="nls-group">
                  <legend>{group.title}</legend>
                  {group.note && <p className="nls-text">{group.note}</p>}
                  <div className="nls-rows">
                    {TEACHING_SETTINGS_LIST.filter((entry) => entry.group === group.id).map((entry) => {
                      const from = teachingSettingLevel(entry.id, above);
                      const usual = from === 'teacher' ? above.teacher[entry.id] : TODAY[entry.id];
                      const words = `${from === 'teacher' ? 'your choice for all classes' : 'MathMaster’s usual value'} (${teachingSettingWords(entry.id, usual)})`;
                      return (
                        <SettingBox
                          key={entry.id} entry={entry} shown={values[entry.id]} chosen={Object.hasOwn(next, entry.id)} edited={edits[entry.id]} disabled={busy}
                          elsewhere={{ words, from: from === 'teacher' ? 'From your choice for all classes.' : 'MathMaster’s usual value.' }}
                          onChange={(value) => edit(entry.id, value)} onReset={() => edit(entry.id, null)}
                        />
                      );
                    })}
                  </div>
                </fieldset>
              ))}
              <details className="nls-changes" onToggle={(event) => setChangesOpen(event.currentTarget.open)}>
                <summary>What changed, and undo</summary>
                {changesOpen && (
                  <Changes
                    key={classId} target={target} revision={record.revision} assignments={assignments} disabled={busy || editing}
                    classIds={classId ? [classId] : choices.map((entry) => entry.classId)} onUndone={changed}
                  />
                )}
              </details>
            </>
          )}
        </div>
        {settings && (
          <div className="nls-foot">
            {leaving ? (
              <>
                <p role="alert" className="nls-bad">Your changes are not saved.</p>
                <button type="button" className="tw-btn tw-btn--primary" ref={leaveRef} onClick={save} disabled={busy || Boolean(problem)}>Save</button>
                <button type="button" className="tw-btn" onClick={onClose} disabled={busy}>Leave without saving</button>
              </>
            ) : (
              <>
                {problem || (message && !message.ok)
                  ? <p role="alert" className="nls-bad">{problem || message.text}</p>
                  : <p role="status" className="tw-small">{message ? message.text : editing ? `Not saved yet: ${Object.keys(edits).length} ${Object.keys(edits).length === 1 ? 'change' : 'changes'} for ${forWhom}.` : ''}</p>}
                {editing && <button type="button" className="tw-btn" onClick={() => { setEdits({}); setMessage(null); }} disabled={busy}>Cancel changes</button>}
                <button type="button" className="tw-btn tw-btn--primary" onClick={save} disabled={busy || !editing || Boolean(problem)}>{busy ? 'Saving…' : 'Save'}</button>
              </>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}

