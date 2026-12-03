import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { buildTeamsMirrorView, mirrorCellText, routeSavedText, selectionToSave, TEAMS_ROUTE_CHOICES } from '../../platform/gradeTransfer/teamsGradebookMirror.js';
import { buildTeamsCopyView, buildTeamsMakeupRows } from '../../platform/gradeTransfer/teamsGradebookCopyView.js';
import { getTeamsSyncMirror, setTeamsSyncMakeup, setTeamsSyncRoute, setTeamsSyncSelection, setTeamsSyncSendOnce } from '../../platform/gradeTransfer/teamsSyncStore.js';
import { relativeTime } from '../../platform/gradeTransfer/teamsSyncPanelModel.js';
import { sameTransferValue } from '../../platform/gradeTransfer/gradeTransferUnitsJob.js';
import './gradeExport.css';

/*
 * THE TEAMS GRADEBOOK MIRROR, inside one class of Grade Export's "Automatic
 * TEAMS sync" (owner 2026-11-30): each lesson's place in TEAMS, what a sync
 * would send, which lessons to send, and the gradebook as TEAMS has it and as
 * a sync would leave it. First, the whole TEAMS gradebook (owner 2026-12-02):
 * every assignment, the teacher's own too, and TEAMS's average.
 *
 * It shows the last reading (a Preview or a sync in the extension). It never
 * touches TEAMS: choosing lessons only changes what the next sync sends. It
 * loads when opened, and is its own chunk (TeamsSyncPanel lazy-loads it).
 */
const GRID_MODES = [
  { id: 'after', label: 'After a sync' },
  { id: 'teams', label: 'In TEAMS now' },
  { id: 'changes', label: 'Changes only' },
];

// The words stay beside their box on a phone, and wrap there.
const labelStyle = { gap: 6, flexWrap: 'nowrap' };
const SOURCE_WORDS = { created: 'MathMaster', matched: 'MathMaster (your assignment)' };

/*
 * The whole TEAMS gradebook, as TEAMS had it (teamsGradebookCopyView.js):
 * every assignment, including the teacher's own, every grade, and TEAMS's
 * own average, which is the grade that counts.
 */
export const TeamsGradebookCopy = memo(function TeamsGradebookCopy({ section, className }) {
  if (!section.read) {
    return (
      <div role="status" className="tw-notice tw-small" data-tone="warning">
        {section.tooLarge ? `TEAMS ${section.sectionRef} has too many grades to keep a copy of.` : `TEAMS ${section.sectionRef}: no copy yet. Press Preview in the MathMaster TEAMS extension; it changes nothing in TEAMS.`}
      </div>
    );
  }
  const { counts } = section;
  return (
    <div className="tw-stack" style={{ gap: 4, minWidth: 0 }} data-teams-gradebook-copy={section.sectionRef}>
      <span className="tw-small tw-strong">
        TEAMS {section.sectionRef}{section.markingPeriod ? `, marking period ${section.markingPeriod}` : ''}: {counts.students} student{counts.students === 1 ? '' : 's'}, {section.columns.length} assignment{section.columns.length === 1 ? '' : 's'} ({counts.created + counts.matched} from MathMaster, {counts.teams} only in TEAMS)
      </span>
      {!section.averagesRead && (
        <span className="tw-small tw-muted">TEAMS's averages were not read. Update the MathMaster TEAMS extension to 0.5.2 and press Preview.</span>
      )}
      {counts.notInMathMaster > 0 && (
        <span className="tw-small tw-muted">{counts.notInMathMaster} student{counts.notInMathMaster === 1 ? ' is' : 's are'} in TEAMS but not in this MathMaster class (listed last, by district ID).</span>
      )}
      <div tabIndex={0} role="region" className="tw-teams-grid" aria-label={`Whole TEAMS gradebook ${section.sectionRef} for ${className}`}>
        <table>
          <caption className="tw-sr-only">Every TEAMS assignment and grade by student, and the TEAMS average, as TEAMS had them.</caption>
          <thead>
            <tr>
              <th scope="col">Student</th>
              <th scope="col" className="tw-teams-grid__strong" title="TEAMS's own average for this marking period">TEAMS average</th>
              {section.columns.map((column) => (
                <th key={column.id} scope="col" title={[column.category, column.due && `due ${column.due}`, column.count === 0 && 'not counted (#Count 0)', column.lesson && `lesson: ${column.lesson}`].filter(Boolean).join(', ')}>
                  {column.name}
                  <span style={{ display: 'block', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)', fontWeight: 400 }}>
                    {[column.category, column.due].filter(Boolean).join(' · ')}{column.count === 0 ? ' · not counted' : ''}
                  </span>
                  {SOURCE_WORDS[column.source] && (
                    <span style={{ display: 'block', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-accent-text)', fontWeight: 400 }}>{SOURCE_WORDS[column.source]}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr key={row.sis}>
                <th scope="row">{row.label}</th>
                <td className="tw-teams-grid__strong">{row.average || (section.averagesRead ? '—' : '')}</td>
                {row.cells.map((value, index) => (
                  <td key={section.columns[index].id}>{value || '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

/*
 * Make-ups for low grades (owner 2026-12-02: below 70, Daily or Test): the
 * MathMaster assignment that makes up each TEAMS assignment, chosen once for
 * that assignment in every linked section of the class.
 */
const NO_PENDING = Object.freeze({});
const noChoice = () => {};

// One TEAMS assignment's make-up. `pending` is a choice the server has not
// answered yet: it is shown at once, and the dropdown stays usable.
const MakeupRow = memo(function MakeupRow({ row, assignments, disabled, pending, onChoose }) {
  const waiting = pending !== undefined;
  const value = waiting ? pending : (row.current === 'mixed' ? '__mixed' : row.current?.assignmentId || '');
  return (
    <li className="tw-small" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', minWidth: 0 }}>
      <label htmlFor={`makeup-${row.key}`} style={{ flex: '1 1 220px', minWidth: 0, overflowWrap: 'anywhere' }}>
        <span className="tw-strong">{row.name}</span>
        <span className="tw-muted"> · {[row.category, row.due && `due ${row.due}`, row.mathmaster ? 'MathMaster' : 'in TEAMS only'].filter(Boolean).join(' · ')}</span>
      </label>
      <select
        id={`makeup-${row.key}`}
        className="tw-input"
        style={{ flex: '1 1 220px', minWidth: 0, maxWidth: '100%' }}
        disabled={disabled}
        value={value}
        data-saving={waiting || undefined}
        onChange={(event) => onChoose(row, event.target.value)}
      >
        {row.current === 'mixed' && <option value="__mixed" disabled>Different in each section</option>}
        <option value="">No make-up</option>
        {row.current && row.current !== 'mixed' && !assignments.some((entry) => entry.id === row.current.assignmentId) && (
          <option value={row.current.assignmentId}>{row.current.title || 'An assignment no longer listed'}</option>
        )}
        {assignments.map((entry) => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
      </select>
    </li>
  );
});

export const TeamsMakeupList = memo(function TeamsMakeupList({ rows = [], assignments = [], saving = false, pending = NO_PENDING, onChoose = noChoice }) {
  if (!rows.length) return null;
  return (
    <section className="tw-stack" style={{ gap: 6, minWidth: 0 }} aria-label="Make-ups for TEAMS grades below 70" data-teams-makeups>
      <h4 className="tw-small tw-strong" style={{ margin: 0 }}>Make-ups for grades below 70</h4>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        Choose the MathMaster assignment that makes up each TEAMS assignment, Daily or Test, yours too. A student below 70 on it is sent there once their TEAMS grades are on their own screen.
      </p>
      {!assignments.length && <p className="tw-small" style={{ margin: 0 }}>This class has no MathMaster assignments to choose yet.</p>}
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
        {rows.map((row) => (
          <MakeupRow key={row.key} row={row} assignments={assignments} disabled={saving || !assignments.length} pending={pending[row.key]} onChoose={onChoose} />
        ))}
      </ul>
    </section>
  );
});

// One lesson section's line. Drawn again only when its own state changes: a
// tick in one box used to draw every line and every grade of the class.
export const MirrorLesson = memo(function MirrorLesson({ lesson, route, choosing, checked, saving, sendingOnce, actions }) {
  // `route` is the teacher's choice as just made; `lesson.route` as saved.
  const notSent = route === 'none';
  return (
    <li data-teams-mirror-lesson={lesson.targetKey} data-teams-route={route || 'counted'} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', minWidth: 0 }}>
      {choosing && lesson.current && !notSent && (
        <input type="checkbox" aria-label={`Sync ${lesson.name}`} checked={checked} disabled={saving} onChange={() => actions.toggle(lesson.targetKey)} />
      )}
      <span className="tw-strong" style={{ flex: '1 1 220px', minWidth: 0, overflowWrap: 'anywhere' }}>{lesson.name}</span>
      <span className="tw-pill" data-tone={lesson.tone}>{lesson.text}</span>
      {lesson.changedSince > 0 && <span className="tw-pill" data-tone="warning">{lesson.changedSince} changed since</span>}
      {route === 'zero' && lesson.own && <span className="tw-pill" data-tone="neutral">Your own TEAMS assignment: its #Count and name stay as you set them</span>}
      {lesson.current && !lesson.removal && (
        <select className="tw-input" style={{ flex: '0 1 220px', minWidth: 0, maxWidth: '100%' }} aria-label={`How ${lesson.name} goes to TEAMS`} value={route} disabled={saving} onChange={(event) => actions.setRoute(lesson.targetKey, event.target.value)}>
          {TEAMS_ROUTE_CHOICES.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
        </select>
      )}
      {lesson.current && !lesson.removal && !notSent && (
        <button type="button" className="tw-btn tw-btn--sm" aria-label={`Send ${lesson.name} now, this once`} disabled={saving || sendingOnce} onClick={() => actions.sendOnce(lesson.targetKey)}>
          {sendingOnce ? 'Sending next sync' : 'Send this one now'}
        </button>
      )}
      {choosing && lesson.current && !lesson.removal && !notSent && (
        <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => actions.syncOnly(lesson.targetKey)}>Sync only this</button>
      )}
    </li>
  );
});

// One TEAMS section's grades by student and lesson: the largest thing on the
// screen (every student by every lesson section), drawn again only when the
// grades or what they show change.
const MirrorGrid = memo(function MirrorGrid({ section, grid, className }) {
  return (
    <div className="tw-stack" style={{ gap: 4, minWidth: 0 }}>
      <span className="tw-small tw-strong">TEAMS {section.sectionRef}</span>
      <div tabIndex={0} role="region" className="tw-teams-grid" aria-label={`TEAMS ${section.sectionRef} gradebook for ${className}`}>
        <table>
          <caption className="tw-sr-only">Grades by student and lesson. Each cell says what TEAMS has or will have.</caption>
          <thead>
            <tr>
              <th scope="col">Student</th>
              {section.columns.map((column) => (
                <th key={column.targetKey} scope="col" title={column.inTeams ? `In TEAMS as ${column.teamsName}${column.own ? ' (your own)' : ''}` : 'Not in TEAMS'}>
                  {column.name}{column.inTeams ? '' : ' (not in TEAMS)'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr key={row.sis}>
                <th scope="row">{row.label}</th>
                {row.cells.map((cell, index) => (
                  <td key={section.columns[index].targetKey} title={cell ? cell.words : ''}>
                    {mirrorCellText(cell, grid) || (grid === 'changes' ? '' : '—')}
                    {cell && grid !== 'teams' && cell.mark !== 'ok' && (grid !== 'changes' || mirrorCellText(cell, 'changes')) && (
                      <span className="tw-teams-grid__mark" data-mark={cell.mark}>{cell.mark}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

export default function TeamsGradebookMirror({ classId, className = 'this class', buildTargets, labelFor, studentIdFor = () => '', makeupOptionsFor = () => [], onSaved = () => {} }) {
  const [loaded, setLoaded] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('all');
  const [checked, setChecked] = useState(() => new Set());
  const [grid, setGrid] = useState('after');
  const [onlyChanges, setOnlyChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  // Make-ups chosen that the server has not answered yet, by list row: each
  // is shown at once, and the server's answer (or its refusal) settles it.
  const [pendingMakeups, setPendingMakeups] = useState({});
  const makeupQueue = useRef(Promise.resolve());
  // The same for how a lesson goes to TEAMS (Counted, #Count 0, Not sent).
  const [pendingRoutes, setPendingRoutes] = useState({});
  const routeQueue = useRef(Promise.resolve());

  const load = async ({ keepChoice = false } = {}) => {
    try {
      const value = await getTeamsSyncMirror({ classId });
      setLoaded(value);
      if (!keepChoice) {
        setMode(value.selection?.mode === 'chosen' ? 'chosen' : 'all');
        setChecked(new Set(value.selection?.targetKeys || []));
      }
      setError('');
    } catch (failure) {
      setError(`The TEAMS gradebook could not load: ${failure.message}`);
    }
  };
  // Opening it reads it once; Refresh reads it again after a Preview or a sync.
  useEffect(() => { load(); }, [classId]); // eslint-disable-line react-hooks/exhaustive-deps

  // TEAMS is as last read; MathMaster is as it is now, so a grade changed while
  // this is open is counted at once (buildTargets changes with its inputs).
  // Each part below is built from the part of the reading it shows, so saving
  // a make-up or a choice of lessons does not build the grades again. The
  // grades themselves (every student by every assignment, twice) are drawn
  // after the click that asked for them, a little at a time: until they are
  // there this says "Loading…", and the screen still answers.
  const sections = useDeferredValue(loaded?.sections);
  const targets = useMemo(() => buildTargets(classId) || [], [sections, classId, buildTargets]); // eslint-disable-line react-hooks/exhaustive-deps
  const selection = selectionToSave({ mode, checked });
  // The tick and the button answer first; the lines and grades they change
  // follow, as soon as the browser is free.
  const shownMode = useDeferredValue(mode);
  const shownChecked = useDeferredValue(checked);
  const routes = loaded?.routes;
  const view = useMemo(
    () => (sections ? buildTeamsMirrorView({ sections, selection: selectionToSave({ mode: shownMode, checked: shownChecked }), routes, targets, labelFor }) : null),
    [sections, shownMode, shownChecked, routes, targets], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shownGrid = useDeferredValue(grid);

  const copies = useMemo(
    () => (sections ? buildTeamsCopyView({ sections, targets, studentIdFor, labelFor }) : []),
    [sections, targets], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const makeups = loaded?.makeups;
  // A row whose make-up did not change keeps its object, so saving one
  // make-up draws one row, not every row's whole list of assignments.
  const lastMakeupRows = useRef(new Map());
  const makeupRows = useMemo(() => {
    const rows = buildTeamsMakeupRows({ copies, makeups: makeups || {} }).map((row) => {
      const before = lastMakeupRows.current.get(row.key);
      return before && sameTransferValue(before, row) ? before : row;
    });
    lastMakeupRows.current = new Map(rows.map((row) => [row.key, row]));
    return rows;
  }, [copies, makeups]);
  const makeupOptions = useMemo(() => makeupOptionsFor(classId) || [], [classId, makeupOptionsFor]);

  // Choosing a make-up: shown at once, saved one at a time in the order
  // chosen. A choice the server refuses goes back to what it was, and the
  // notice says which and why.
  const chooseMakeup = useCallback((row, assignmentId) => {
    setPendingMakeups((current) => ({ ...current, [row.key]: assignmentId }));
    setNotice(null);
    const save = async () => {
      try {
        const result = await setTeamsSyncMakeup({ classId, columns: row.columns, assignmentId: assignmentId || null });
        setLoaded((current) => ({ ...current, makeups: result.makeups || {} }));
        const title = makeupOptions.find((entry) => entry.id === assignmentId)?.title || '';
        setNotice({ tone: 'success', text: assignmentId ? `Saved. The make-up for ${row.name} is ${title || 'that assignment'}.` : `Saved. ${row.name} has no make-up.` });
      } catch (failure) {
        setNotice({ tone: 'danger', text: `Not saved: ${failure.message} The make-up for ${row.name} is as it was.` });
      } finally {
        // Unless a newer choice for the same assignment is waiting.
        setPendingMakeups((current) => {
          if (current[row.key] !== assignmentId) return current;
          const { [row.key]: _settled, ...rest } = current;
          return rest;
        });
      }
    };
    makeupQueue.current = makeupQueue.current.then(save, save);
  }, [classId, makeupOptions]);

  // How one lesson goes to TEAMS: shown at once, saved one at a time in the
  // order chosen. One the server refuses goes back to what it was.
  const setRoute = (targetKey, post) => {
    const name = view?.lessons.find((lesson) => lesson.targetKey === targetKey)?.name || 'That lesson';
    setPendingRoutes((current) => ({ ...current, [targetKey]: post }));
    setNotice(null);
    const saveRoute = async () => {
      try {
        const result = await setTeamsSyncRoute({ classId, targetKey, post: post || null });
        setLoaded((current) => ({ ...current, routes: result.routes || {} }));
        setNotice({ tone: 'success', text: routeSavedText(name, post) });
        onSaved();
      } catch (failure) {
        setNotice({ tone: 'danger', text: `Not saved: ${failure.message} ${name} goes to TEAMS as it did before.` });
      } finally {
        setPendingRoutes((current) => {
          if (current[targetKey] !== post) return current;
          const { [targetKey]: _settled, ...rest } = current;
          return rest;
        });
      }
    };
    routeQueue.current = routeQueue.current.then(saveRoute, saveRoute);
  };
  const toggle = (targetKey) => setChecked((current) => {
    const next = new Set(current);
    if (next.has(targetKey)) next.delete(targetKey); else next.add(targetKey);
    return next;
  });
  const save = async (next = selection) => {
    setSaving(true);
    try {
      const result = await setTeamsSyncSelection({ classId, ...next });
      setLoaded((current) => ({ ...current, selection: result.selection }));
      setNotice({ tone: 'success', text: result.selection.mode === 'chosen'
        ? `Saved. The next sync sends only the ${result.selection.targetKeys.length} lesson${result.selection.targetKeys.length === 1 ? '' : 's'} you checked. Press Sync in the extension to send ${result.selection.targetKeys.length === 1 ? 'it' : 'them'}.`
        : 'Saved. The next sync sends every lesson.' });
      onSaved();
    } catch (failure) {
      setNotice({ tone: 'danger', text: failure.message });
    } finally {
      setSaving(false);
    }
  };
  // "Send this one now": the next sync only; the saved choice stays.
  const sendOnce = async (targetKey) => {
    setSaving(true);
    try {
      const result = await setTeamsSyncSendOnce({ classId, targetKey });
      setLoaded((current) => ({ ...current, sendOnce: result.sendOnce || null }));
      const name = view.lessons.find((lesson) => lesson.targetKey === targetKey)?.name || 'that lesson';
      setNotice({ tone: 'success', text: targetKey
        ? `Saved. The next sync sends only ${name}, then your choice of lessons applies again. Press Sync in the extension to send it now.`
        : 'Cancelled. The next sync sends what you chose to sync.' });
      onSaved();
    } catch (failure) {
      setNotice({ tone: 'danger', text: failure.message });
    } finally {
      setSaving(false);
    }
  };
  const syncOnly = (targetKey) => { setMode('chosen'); setChecked(new Set([targetKey])); save({ mode: 'chosen', targetKeys: [targetKey] }); };

  // The lines' buttons: the same functions for as long as this is open (MirrorLesson).
  const lessonHandlers = useRef({});
  const lessonActions = useMemo(() => ({
    toggle: (targetKey) => lessonHandlers.current.toggle(targetKey),
    sendOnce: (targetKey) => lessonHandlers.current.sendOnce(targetKey),
    syncOnly: (targetKey) => lessonHandlers.current.syncOnly(targetKey),
    setRoute: (targetKey, post) => lessonHandlers.current.setRoute(targetKey, post),
  }), []);
  useEffect(() => { lessonHandlers.current = { toggle, sendOnce, syncOnly, setRoute }; });

  if (error && !loaded) return <div role="alert" className="tw-notice" data-tone="danger">{error}</div>;
  if (!loaded || !view) return <div role="status" className="tw-small tw-muted">Loading the TEAMS gradebook…</div>;

  const saved = loaded.selection || { mode: 'all', targetKeys: [] };
  const unsaved = saved.mode !== selection.mode || [...(saved.targetKeys || [])].sort().join('|') !== [...selection.targetKeys].sort().join('|');
  const pendingOnce = loaded.sendOnce?.targetKey ? (view.lessons.find((lesson) => lesson.targetKey === loaded.sendOnce.targetKey)?.name || 'one lesson') : '';
  const lessons = view.lessons.filter((lesson) => lesson.current || lesson.inTeams);
  // A saved choice may name a lesson no longer in this marking period: it is
  // kept, and not counted among the lessons listed here.
  // A lesson that is not sent has no box to check: a sync skips it.
  const routeShown = (lesson) => (Object.prototype.hasOwnProperty.call(pendingRoutes, lesson.targetKey) ? pendingRoutes[lesson.targetKey] : lesson.route);
  const listed = lessons.filter((lesson) => lesson.current && routeShown(lesson) !== 'none');
  const checkedCount = listed.filter((lesson) => checked.has(lesson.targetKey)).length;
  const shownLessons = onlyChanges ? lessons.filter((lesson) => ['toSend', 'decide'].includes(lesson.state)) : lessons;

  return (
    <div className="tw-stack" style={{ gap: 10, marginTop: 6 }} data-teams-gradebook-mirror={classId}>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        {view.read
          ? `As TEAMS was read ${relativeTime(view.readAt)}. Press Preview (or Sync) in the extension to read it again.`
          : 'TEAMS has not been read for this class yet. Press Preview in the MathMaster TEAMS extension; it changes nothing in TEAMS.'}
        {view.changedSince > 0 && ` ${view.changedSince} grade${view.changedSince === 1 ? ' has' : 's have'} changed in MathMaster since, so a Preview will show ${view.changedSince === 1 ? 'it' : 'them'}.`}
      </p>
      <section className="tw-stack" style={{ gap: 8, minWidth: 0 }} aria-label={`The whole TEAMS gradebook for ${className}`}>
        <h4 className="tw-small tw-strong" style={{ margin: 0 }}>The whole TEAMS gradebook (a copy, as TEAMS had it)</h4>
        {copies.map((section) => <TeamsGradebookCopy key={section.sectionRef} section={section} className={className} />)}
      </section>
      <TeamsMakeupList rows={makeupRows} assignments={makeupOptions} pending={pendingMakeups} onChoose={chooseMakeup} />

      <h4 className="tw-small tw-strong" style={{ margin: 0 }}>MathMaster's lessons in TEAMS</h4>
      {view.unreadSections.map((section) => (
        <div key={section.sectionRef} role="status" className="tw-notice" data-tone="warning">
          {section.tooLarge ? `TEAMS ${section.sectionRef} has too many grades to show here.` : `TEAMS ${section.sectionRef} has not been read yet.`}
        </div>
      ))}

      {pendingOnce && (
        <div role="status" className="tw-notice tw-small" data-tone="info" data-teams-send-once>
          The next sync sends only {pendingOnce}, then your choice of lessons applies again. Press Sync in the extension.{' '}
          <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => sendOnce(null)}>Cancel</button>
        </div>
      )}
      <fieldset className="tw-stack" style={{ gap: 8, border: '1px solid var(--mm-tint-border)', borderRadius: 8, padding: 10, minWidth: 0 }}>
        <legend className="tw-small tw-strong">What the sync sends for {className}</legend>
        <label className="tw-row tw-small" style={labelStyle}>
          <input type="radio" name={`sync-mode-${classId}`} checked={mode === 'all'} disabled={saving} onChange={() => setMode('all')} />
          Every lesson
        </label>
        <label className="tw-row tw-small" style={labelStyle}>
          <input type="radio" name={`sync-mode-${classId}`} checked={mode === 'chosen'} disabled={saving} onChange={() => setMode('chosen')} />
          Only the lessons I check ({checkedCount} of {listed.length})
        </label>
        {mode === 'chosen' && (
          <div className="tw-row" style={{ gap: 6 }}>
            <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => setChecked(new Set(listed.map((lesson) => lesson.targetKey)))}>Check all</button>
            <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => setChecked(new Set())}>Check none</button>
            <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => setChecked(new Set(listed.filter((lesson) => lesson.state === 'toSend').map((lesson) => lesson.targetKey)))}>Check the ones with something to send</button>
          </div>
        )}
        <p className="tw-small tw-muted" style={{ margin: 0 }} data-teams-route-note>
          Each lesson below is Counted, #Count 0 or Not sent. A #Count 0 lesson is a make-up: a new TEAMS assignment for it is named "MU: ..." and never counts in the average, and parents can see it in TEAMS. A lesson that is Not sent stays in MathMaster only. To send every lesson except a few, choose Every lesson and set those few to Not sent.
        </p>
        {mode === 'chosen' && checkedCount === 0 && <div className="tw-small" role="status">Nothing is checked, so a sync changes nothing for this class.</div>}
        <div className="tw-row" style={{ gap: 6 }}>
          <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" disabled={saving || !unsaved} onClick={() => save()}>{saving ? 'Saving…' : 'Save what to sync'}</button>
          <button type="button" className="tw-btn tw-btn--sm" disabled={saving} onClick={() => load({ keepChoice: unsaved })}>Refresh</button>
        </div>
        {error && <div role="alert" className="tw-notice" data-tone="danger">{error}</div>}
        <div role="status" className={notice ? 'tw-notice' : 'tw-sr-only'} data-tone={notice?.tone}>{notice?.text}</div>
      </fieldset>

      <label className="tw-row tw-small" style={labelStyle}>
        <input type="checkbox" checked={onlyChanges} onChange={(event) => setOnlyChanges(event.target.checked)} />
        Show only lessons with something to send or to decide
      </label>
      <ul className="tw-small" aria-label={`TEAMS sync state by lesson for ${className}`} style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
        {shownLessons.map((lesson) => (
          <MirrorLesson
            key={lesson.targetKey}
            lesson={lesson}
            route={routeShown(lesson)}
            choosing={shownMode === 'chosen'}
            checked={checked.has(lesson.targetKey)}
            saving={saving}
            sendingOnce={loaded.sendOnce?.targetKey === lesson.targetKey}
            actions={lessonActions}
          />
        ))}
      </ul>
      {shownLessons.length === 0 && <p className="tw-small tw-muted" style={{ margin: 0 }}>{onlyChanges ? 'Nothing to send or to decide.' : 'No lessons in this marking period.'}</p>}

      {view.unrouted.length > 0 && (
        <div className="tw-notice tw-small" data-tone="warning" data-teams-mirror-unrouted>
          <div className="tw-strong">Not in one linked TEAMS section, so these grades cannot be sent:</div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
            {view.unrouted.map((row) => (
              <li key={row.sis} style={{ overflowWrap: 'anywhere' }}>{row.label}: {row.lessons} lesson{row.lessons === 1 ? '' : 's'}. {row.detail}.</li>
            ))}
          </ul>
        </div>
      )}

      {view.grids.length > 0 && (
        <div className="tw-row" role="group" aria-label="What the grades below show" style={{ gap: 6 }}>
          {GRID_MODES.map((option) => (
            <button key={option.id} type="button" className={`tw-btn tw-btn--sm${grid === option.id ? ' tw-btn--primary' : ''}`} aria-pressed={grid === option.id} onClick={() => setGrid(option.id)}>{option.label}</button>
          ))}
        </div>
      )}
      {view.grids.map((section) => <MirrorGrid key={section.sectionRef} section={section} grid={shownGrid} className={className} />)}
    </div>
  );
}
