import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MyTeamsGrade from '../student/MyTeamsGrade.jsx';
import MyYear from '../student/MyYear.jsx';
import { normalizeMyTeamsGrades, nothingToShowReason } from '../../platform/student/myTeamsGrades.js';
import { buildTeamsGradebook } from '../../platform/student/teamsGradebookModel.js';
import { buildTeamsNextSteps } from '../../platform/student/teamsNextStepsModel.js';
import { buildTeamsOutlookView, outlookRowsFor, studentWhatIfRequest } from '../../platform/gradeTransfer/teamsOutlookModel.js';
import { getClassTeamsOutlook, getStudentTeamsGrades, setTeamsLongGameNotices } from '../../platform/gradeTransfer/teamsSyncStore.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';
import './teamsClassOutlook.css';

/*
 * THE CLASS'S TEAMS OUTLOOK, inside one class of Grade Export's "Automatic
 * TEAMS sync" (owner 2026-12-04, plan phase 6): who can still reach 70, and
 * in how many steps. One row per student on the class's TEAMS lists, in the
 * server's order: 1 to 3 steps from 70 first.
 *
 * Every number is the server's, and the same one the student's own card
 * shows (teamsOutlookModel.js reads the answer and adds none).
 *
 * "VIEW AS STUDENT" (make-up plan 2a) draws the student's own card with the
 * student's own component, from what the server answers that student. It is
 * read-only: there is no "lock it in" here (only the student can ask for
 * that), and no button that opens the student's work. The what-if asks the
 * server and changes nothing.
 *
 * It loads when opened, and is its own chunk (TeamsSyncClassCard lazy-loads it).
 */

/** One student's card, as the student sees it. */
function StudentCard({ classId, student, onBack }) {
  const [state, setState] = useState({ status: 'loading', grades: null, reason: null });
  const heading = useRef(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const load = useCallback(async () => {
    setState((current) => (current.status === 'ready' ? current : { status: 'loading', grades: null, reason: null }));
    try {
      const answer = await getStudentTeamsGrades({ classId, studentId: student.studentId });
      if (!alive.current) return;
      const grades = normalizeMyTeamsGrades(answer);
      setState(grades ? { status: 'ready', grades, reason: null } : { status: 'none', grades: null, reason: nothingToShowReason(answer) });
    } catch (error) {
      if (alive.current) setState({ status: 'error', grades: null, reason: error ? teacherErrorSentence(error) : null });
    }
  }, [classId, student.studentId]);
  // Asked once when the card opens (a development double-mount does not ask twice).
  const requested = useRef(false);
  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    load();
  }, [load]);
  // The keyboard and a screen reader land on whose card this is.
  useEffect(() => { heading.current?.focus(); }, []);

  const shown = state.grades?.classes[0] || null;
  const gradebook = useMemo(() => buildTeamsGradebook(shown, { now: new Date() }), [shown]);
  const nextSteps = useMemo(() => buildTeamsNextSteps(shown, { now: new Date() }), [shown]);
  // The student's own what-if request, answered for this student. Nothing is saved.
  const whatIf = useCallback(async (request) => normalizeMyTeamsGrades(
    await getStudentTeamsGrades({ classId, studentId: student.studentId, whatIf: studentWhatIfRequest(request) }),
  ), [classId, student.studentId]);

  return (
    <div className="tw-outlook__student" data-teams-outlook-student={student.studentId}>
      <div className="tw-row" style={{ gap: 8, alignItems: 'center' }}>
        <button type="button" className="tw-btn tw-btn--sm" data-teams-outlook-back onClick={onBack}>Back to the class list</button>
        <strong ref={heading} tabIndex={-1} style={{ outline: 'none' }}>Viewing as {student.name}</strong>
      </div>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        This is what {student.name} sees under “My TEAMS grade”. You cannot change anything here. The what-if only shows an estimate. Only the student can press “Lock it in”; you have “Send now”.
      </p>
      <div role="status" className="tw-small tw-muted">{state.status === 'loading' ? 'Loading the student’s card…' : ''}</div>
      {state.status === 'error' && (
        <div className="tw-notice" data-tone="danger" role="alert">
          The student’s card did not load{state.reason ? `: ${state.reason}` : '.'}{' '}
          <button type="button" className="tw-btn tw-btn--sm" onClick={load}>Try again</button>
        </div>
      )}
      {state.status === 'none' && (
        <div className="tw-notice" data-tone="warning" data-teams-outlook-student-none>
          {state.reason ? <>The student sees no grades, and this message: “{state.reason}”</> : 'The student sees no TEAMS grades.'}
        </div>
      )}
      {gradebook && (
        <div className="tw-outlook__student-card">
          <MyTeamsGrade
            gradebook={gradebook}
            nextSteps={nextSteps}
            classGrades={shown}
            onWhatIf={whatIf}
            onReload={load}
            headingLevel={4}
          />
          {shown?.longGame && <MyYear longGame={shown.longGame} headingLevel={4} storage={null} />}
        </div>
      )}
    </div>
  );
}

export default function TeamsClassOutlook({ classId, className }) {
  const [state, setState] = useState({ status: 'loading', answer: null, error: null });
  const [filter, setFilter] = useState(null);
  const [viewing, setViewing] = useState(null);
  const returnTo = useRef(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const load = useCallback(async () => {
    setState((current) => ({ ...current, status: 'loading', error: null }));
    try {
      const answer = await getClassTeamsOutlook({ classId });
      if (alive.current) setState({ status: 'ready', answer, error: null });
    } catch (error) {
      if (alive.current) setState((current) => ({ ...current, status: 'error', error: teacherErrorSentence(error, 'Try again in a moment.') }));
    }
  }, [classId]);
  // Asked once when the panel opens (a development double-mount does not ask twice).
  const requested = useRef(false);
  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    load();
  }, [load]);

  const view = useMemo(() => buildTeamsOutlookView(state.answer, { now: Date.now() }), [state.answer]);
  // The long game's notice switch (on unless turned off), saved on the class.
  const [notices, setNotices] = useState({ busy: false, on: null, error: null });
  const noticesOn = notices.on === null ? view?.longGameNotices !== false : notices.on;
  const toggleNotices = async () => {
    const on = !noticesOn;
    setNotices({ busy: true, on, error: null });
    try {
      await setTeamsLongGameNotices({ classId, on });
      if (alive.current) setNotices({ busy: false, on, error: null });
    } catch (error) {
      if (alive.current) setNotices({ busy: false, on: !on, error: teacherErrorSentence(error, 'Not saved. Try again.') });
    }
  };
  const active = view?.filters.some((entry) => entry.id === filter) ? filter : view?.defaultFilter;
  const rows = useMemo(() => outlookRowsFor(view, active), [view, active]);

  // Back from a student's card: the keyboard returns to that student's button.
  const back = useCallback(() => setViewing(null), []);
  useEffect(() => {
    if (viewing || !returnTo.current) return;
    document.querySelector(`[data-teams-outlook-view="${CSS.escape(returnTo.current)}"]`)?.focus();
    returnTo.current = null;
  }, [viewing]);

  if (viewing) return <div className="tw-outlook" data-teams-outlook={classId}><StudentCard classId={classId} student={viewing} onBack={back} /></div>;

  return (
    <div className="tw-outlook" data-teams-outlook={classId}>
      <div role="status" className="tw-small tw-muted">{state.status === 'loading' ? 'Loading the outlook…' : ''}</div>
      {state.status === 'error' && (
        <div className="tw-notice" data-tone="danger" role="alert">
          The outlook did not load: {state.error}{' '}
          <button type="button" className="tw-btn tw-btn--sm" onClick={load}>Try again</button>
        </div>
      )}
      {view?.reason && <div className="tw-notice" data-tone="warning" data-teams-outlook-reason>{view.reason}</div>}
      {view && !view.reason && (
        <>
          <p className="tw-small" style={{ margin: 0 }}>
            Each student’s TEAMS average, and the fewest steps that could bring the projected average to {view.passing}. These are the numbers the student sees. A step counts at full marks, so this is what is possible, not a promise.
          </p>
          <div className="tw-row" style={{ gap: 8, alignItems: 'center' }}>
            <div role="group" aria-label="Show" className="tw-row" style={{ gap: 6 }}>
              {view.filters.map((entry) => (
                <button key={entry.id} type="button" className="tw-chip" data-teams-outlook-filter={entry.id} aria-pressed={entry.id === active} onClick={() => setFilter(entry.id)}>
                  {entry.label} <span className="tw-chip__count">{entry.count}</span>
                </button>
              ))}
            </div>
            <span className="tw-small tw-muted" data-teams-outlook-read>{view.readLine || 'TEAMS has been read.'} This is a reading, not live.</span>
            <button type="button" className="tw-btn tw-btn--sm" data-teams-outlook-reload disabled={state.status === 'loading'} onClick={load}>Check again</button>
          </div>
          {rows.length === 0 ? (
            <p className="tw-small tw-muted" data-teams-outlook-empty style={{ margin: 0 }}>
              {view.rows.length ? `No student below ${view.passing} can reach it with the work that is open now. Choose All to see everyone.` : 'No student of this class is on its TEAMS list yet.'}
            </p>
          ) : (
            <table className="tw-outlook__table" role="table" aria-label={`TEAMS outlook for ${className}`}>
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">Student</th>
                  <th role="columnheader" scope="col" className="tw-outlook__num">TEAMS average</th>
                  <th role="columnheader" scope="col" className="tw-outlook__num" title="Missing work as 0, plus MathMaster grades not in TEAMS yet">Projected</th>
                  <th role="columnheader" scope="col" className="tw-outlook__num" title="Every step at full marks, with every cap applied">Best possible</th>
                  <th role="columnheader" scope="col" className="tw-outlook__num" title="Also using the student's Late and Practice Passes where they add the most, and doing the reopened work at full marks. The same number the student sees.">With passes</th>
                  <th role="columnheader" scope="col">Steps to {view.passing}</th>
                  <th role="columnheader" scope="col" className="tw-outlook__num">Missing</th>
                  <th role="columnheader" scope="col" className="tw-outlook__num" title="Work in MathMaster that can still raise the grade">Steps open</th>
                  <th role="columnheader" scope="col">First step</th>
                  <th role="columnheader" scope="col" title="S1: Semester 1, posted or projected. EX1: the semester exam score that brings S1 to 70. Year: what Semester 2 needs so the two semesters average 70 (credit for both).">Semester &amp; year</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {rows.map((row) => (
                  <tr key={row.studentId} role="row" data-teams-outlook-row={row.studentId} data-teams-outlook-group={row.group}>
                    <th role="rowheader" scope="row">
                      <span className="tw-outlook__name">{row.name}</span>
                      <button
                        type="button"
                        className="tw-btn tw-btn--sm tw-outlook__view"
                        data-teams-outlook-view={row.studentId}
                        aria-label={`View as student: ${row.name}`}
                        onClick={() => { returnTo.current = row.studentId; setViewing({ studentId: row.studentId, name: row.name }); }}
                      >
                        View as student
                      </button>
                    </th>
                    <td role="cell" className="tw-outlook__num" data-label="TEAMS average" data-teams-outlook-average>{row.averageText}</td>
                    <td role="cell" className="tw-outlook__num" data-label="Projected" data-teams-outlook-projected>{row.projectedText}</td>
                    <td role="cell" className="tw-outlook__num" data-label="Best possible" data-teams-outlook-best>{row.bestText}</td>
                    <td role="cell" className="tw-outlook__num" data-label="With passes" data-teams-outlook-best-passes>{row.bestWithPassesText}</td>
                    <td role="cell" data-label={`Steps to ${view.passing}`} data-teams-outlook-steps-to><span className="tw-pill" data-tone={row.stepsToTone}>{row.stepsToText}</span></td>
                    <td role="cell" className="tw-outlook__num" data-label="Missing" data-teams-outlook-missing>{row.missingText}</td>
                    <td role="cell" className="tw-outlook__num" data-label="Steps open" data-teams-outlook-steps>{row.stepsText}</td>
                    <td role="cell" className="tw-outlook__wide" data-label="First step" data-teams-outlook-top>{row.topStepText}</td>
                    <td role="cell" className="tw-outlook__wide" data-label="Semester & year" data-teams-outlook-long-game-cell>
                      <span style={{ display: 'block' }}>S1 <strong data-teams-outlook-s1>{row.longGame.s1Text}</strong>{row.longGame.s1Note ? <span className="tw-small tw-muted"> {row.longGame.s1Note}</span> : null}</span>
                      <span style={{ display: 'block' }}>EX1 for 70: <strong data-teams-outlook-exam>{row.longGame.examText}</strong></span>
                      <span style={{ display: 'block' }}>Year: <strong data-teams-outlook-year>{row.longGame.yearText}</strong></span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {view.notShownLine && <p className="tw-small tw-muted" data-teams-outlook-not-shown style={{ margin: 0 }}>{view.notShownLine}</p>}
          <div className="tw-row" style={{ gap: 8, alignItems: 'center' }} data-teams-outlook-long-game>
            <span className="tw-small" style={{ flex: '1 1 260px' }}>
              {view.reportCardRead
                ? 'S1, EX1 and Year come from TEAMS’s report card and MP3’s projected average. Year: what Semester 2 needs for (S1 + SM2) ÷ 2 ≥ 70, credit for both semesters.'
                : 'S1, EX1 and Year need TEAMS’s report card: press “Read report card” in the MathMaster TEAMS extension (it changes nothing in TEAMS).'}
            </span>
            <label className="tw-small tw-row" style={{ gap: 6, alignItems: 'center' }}>
              <input type="checkbox" data-teams-outlook-notices checked={noticesOn} disabled={notices.busy} onChange={toggleNotices} />
              Tell students below 70 the year is still winnable
            </label>
            {notices.error && <span className="tw-small" role="alert" data-tone="danger">{notices.error}</span>}
          </div>
        </>
      )}
    </div>
  );
}
