import { useEffect, useMemo, useRef, useState } from 'react';
import { readAssignmentsView, writeAssignmentsView } from '../../../platform/student/assignmentsCenterMemory.js';
import { ALL_PERIODS_ID } from '../../../platform/student/studentAssignmentsCenterModel.js';
import { STUDENT_DESTINATION } from '../../../platform/student/navigationModel.js';
import { STUDENT_LAYOUT, useStudentFrameLayout } from '../../../platform/student/nextView/studentFrameLayout.js';
import { useGradesHidden } from '../../../platform/student/nextView/studentGradeHidden.js';
import { NEXT_TAB, NEXT_TAB_EMPTY, NEXT_TAB_ORDER, buildNextAssignments } from '../../../platform/student/nextView/studentNextWork.js';
import useMyLateAnswers from '../../../platform/student/useMyLateAnswers.js';
import BuildStamp from '../BuildStamp.jsx';
import useStudentNextLatePass from './useStudentNextLatePass.js';
import { NextChip, NextGrade, nextSupportClass } from './StudentNextParts.jsx';
import { NextLatePassDialog, NextTabs } from './StudentNextListParts.jsx';

/*
 * ASSIGNMENTS, IN THE NEW STUDENT VIEW (design screens 02 and p02; the
 * build's slice 3): "what can I work on?"
 *
 * Four tabs, one number and one button a row. Drawn only inside the new
 * view's frame (src/app/student/next/studentNextScreen.js), from the same
 * props today's Assignments takes, plus `next` (App's Late Pass, rewards,
 * student and weekly Path). Everything it says is decided in
 * studentNextWork.js.
 *
 * A laptop row opens the assignment's page wherever it is pressed: its "Open"
 * button covers the row, and the row's own button sits above it. A phone row
 * is one button.
 */
const PANEL_ID = 'student-next-assignments';

export default function StudentNextAssignments({
  dashboard, gradeCenter, gradingPeriodSettings = null, supportPresentation = {},
  onNavigate = null, onContinue = null, onOpenResult = null, onPractice = null,
  recoveryByAssignment = {}, studentId = null, onOpenRecovery = null, reopenedByAssignment = {},
  initialAttention = null, onInitialAttentionShown = null, next = null, watchLateAnswers = undefined,
}) {
  const waitingAnswers = useMyLateAnswers(studentId, watchLateAnswers);
  const layout = useStudentFrameLayout();
  const phone = layout === STUDENT_LAYOUT.PHONE;
  const nowValue = dashboard?.nowValue;
  const latePass = useStudentNextLatePass(next, nowValue);
  const [hidden] = useGradesHidden(next?.student?.id);

  // As the student left them, when they come Back (assignmentsCenterMemory.js).
  const [remembered] = useState(() => readAssignmentsView(studentId));
  const [search, setSearch] = useState(remembered.search || '');
  const [periodId, setPeriodId] = useState(remembered.periodId || null);
  const [tab, setTab] = useState(NEXT_TAB_ORDER.includes(remembered.category) ? remembered.category : NEXT_TAB.TO_DO);
  const [attention, setAttention] = useState(remembered.attention || initialAttention || null);
  useEffect(() => { onInitialAttentionShown?.(); }, [onInitialAttentionShown]);
  useEffect(() => { writeAssignmentsView(studentId, { search, category: tab, periodId, attention }); }, [studentId, search, tab, periodId, attention]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [spending, setSpending] = useState(null);
  const searchRef = useRef(null);

  const view = useMemo(() => buildNextAssignments({
    dashboard, gradeCenter, gradingPeriodSettings, search, periodId, recoveryByAssignment, reopenedByAssignment, attention, nowValue,
    tab, reopenable: latePass.candidates, windows: latePass.windows, passesHeld: latePass.passesHeld,
    weeklyPath: next?.weeklyPath || null, hideCountdowns: supportPresentation.hideCountdowns === true, waitingAnswers,
  }), [dashboard, gradeCenter, gradingPeriodSettings, search, periodId, recoveryByAssignment, reopenedByAssignment, attention, nowValue, tab, latePass.candidates, latePass.windows, latePass.passesHeld, next?.weeklyPath, supportPresentation.hideCountdowns, waitingAnswers]);
  const { tabs, activeTab, periodOptions, activePeriodId, visibleEntries, isSearching, attention: shown } = view;
  const across = isSearching || Boolean(shown);
  const periodLabel = periodOptions.find((option) => option.id === activePeriodId)?.label || 'All marking periods';

  const open = (row) => (row.weeklyPath ? onNavigate?.(STUDENT_DESTINATION.MATH_PATH) : onOpenResult?.(row.assignmentId));
  const press = (row) => {
    if (row.weeklyPath) return open(row);
    if (row.action.kind === 'continue') return onContinue?.(row.assignmentId, row.continueQuestionIndex ?? undefined);
    if (row.action.kind === 'recovery') return row.recovery[0] && onOpenRecovery ? onOpenRecovery(row.recovery[0]) : onOpenResult?.(row.assignmentId);
    if (row.action.kind === 'latePass') return setSpending({ assignmentId: row.assignmentId, title: row.title });
    if (row.action.kind === 'tryAgain') return onPractice?.(row.assignmentId);
    return onOpenResult?.(row.assignmentId);
  };

  const filters = (
    <div className="svn-filters" id="svn-filters">
      <label className="svn-sr" htmlFor="svn-search">Search assignments</label>
      <input ref={searchRef} id="svn-search" className="svn-input" type="search" value={search} placeholder="Search assignments" onChange={(event) => setSearch(event.target.value)} />
      <label className="svn-sr" htmlFor="svn-period">Marking period</label>
      <select id="svn-period" className="svn-input" value={activePeriodId || ALL_PERIODS_ID} onChange={(event) => setPeriodId(event.target.value)}>
        {periodOptions.map((option) => <option key={option.id} value={option.id}>{option.label}{option.archived ? ' (closed)' : ''}</option>)}
        <option value={ALL_PERIODS_ID}>All marking periods</option>
      </select>
    </div>
  );

  return (
    <div className={nextSupportClass(supportPresentation)} data-student-next="assignments">
      {/* The frame's top bar shows the place's name; this is its heading. */}
      <h1 className="svn-sr">Assignments</h1>
      <div className="svn-bar">
        {!across && <NextTabs label="Assignments" tabs={tabs} active={activeTab} onSelect={setTab} panelId={PANEL_ID} className="svn-tabs--four" />}
        {phone ? (
          <button
            type="button" className="svn-button svn-button--wide" aria-expanded={filtersOpen || Boolean(search)} aria-controls="svn-filters"
            onClick={() => { if (!search) setFiltersOpen(!filtersOpen); }}
          >
            Search · {periodLabel}
          </button>
        ) : filters}
        {phone && (filtersOpen || Boolean(search)) && filters}
      </div>
      {across && (
        <div className="svn-across">
          <p role="status">
            {isSearching
              ? `${visibleEntries.length} result${visibleEntries.length === 1 ? '' : 's'}, from every tab and marking period.`
              : `${shown.label}: ${shown.count}, from every tab and marking period.`}
          </p>
          <button type="button" className="svn-button" onClick={() => { setSearch(''); setAttention(null); setFiltersOpen(false); }}>Show everything</button>
        </div>
      )}
      {!across && activeTab === NEXT_TAB.CAN_REOPEN && visibleEntries.length > 0 && (
        <p className="svn-note">
          {latePass.passesHeld > 0
            ? `A Late Pass can reopen this work. You have ${latePass.passesHeld}.${latePass.windows.length ? ' Finish your open one first.' : ''}`
            : 'A Late Pass can reopen this work. You do not have one right now.'}
        </p>
      )}
      <section id={PANEL_ID} className="svn-card svn-card--flush" {...(across ? { 'aria-label': 'Assignments found' } : { role: 'tabpanel', 'aria-labelledby': `${PANEL_ID}-tab-${activeTab}` })}>
        {visibleEntries.length === 0 ? (
          <p className="svn-empty">{isSearching ? 'No assignment has that name. Try part of the title.' : NEXT_TAB_EMPTY[activeTab]}</p>
        ) : phone ? (
          <ul className="svn-list">
            {visibleEntries.map((row) => (
              <li key={row.assignmentId}>
                <button type="button" className="svn-prow" data-next-row={row.assignmentId} onClick={() => open(row)}>
                  <span className="svn-prow__main"><span className="svn-title">{row.title}</span><NextChip chip={row.phoneChip || row.chip} /></span>
                  {row.grade && row.grade.kind !== 'none' && <NextGrade grade={row.grade} hidden={hidden} />}
                  <span className="svn-chev" aria-hidden="true">›</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <table className="svn-table">
            <thead>
              <tr>
                <th scope="col">Assignment</th><th scope="col">Due</th><th scope="col">Status</th><th scope="col">Done</th>
                <th scope="col" className="svn-num">Grade so far</th><th scope="col"><span className="svn-sr">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleEntries.map((row, index) => (
                <tr key={row.assignmentId} className="svn-row" data-next-row={row.assignmentId} onClick={(event) => { if (!event.target.closest('button')) open(row); }}>
                  <th scope="row" className="svn-title">{row.title}</th>
                  <td className="svn-muted">{row.dueText}</td>
                  <td><NextChip chip={row.chip} /></td>
                  <td className="svn-muted svn-nowrap">{row.doneText}</td>
                  <td className="svn-num">{row.grade ? <NextGrade grade={row.grade} hidden={hidden} /> : <span className="svn-muted" aria-hidden="true">—</span>}</td>
                  <td className="svn-actions">
                    {row.action && (
                      <button type="button" className={`svn-button${index === 0 && activeTab === NEXT_TAB.TO_DO && !across ? ' svn-button--primary' : ''}`} aria-label={`${row.action.label}: ${row.title}`} onClick={() => press(row)}>
                        {row.action.label}
                      </button>
                    )}
                    <button type="button" className="svn-button svn-button--open" aria-label={`Open ${row.title}`} onClick={() => open(row)}><span aria-hidden="true">›</span></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <BuildStamp />
      <NextLatePassDialog start={spending} latePass={latePass} nowValue={nowValue} onClose={() => setSpending(null)} />
    </div>
  );
}
