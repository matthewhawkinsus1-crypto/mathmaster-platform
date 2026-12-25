/*
 * GRADING → GRADEBOOK: THE CLASS AT A GLANCE (plan section 2; audit finding
 * 8). Students down, this marking period's assignments across, the grade in
 * each cell. Read-only. A cell opens that student's work on that assignment;
 * a column heading opens the assignment in the gradebook below; a name opens
 * the student.
 *
 * The grades are the platform's presented grades (platform/teacher/nextView/
 * gradebookGridModel.js); nothing is computed here and no average is drawn.
 * One cell is in the Tab order and the arrow keys move between cells.
 */
import { useMemo, useRef, useState } from 'react';
import { buildGradebookGrid, gridCellLabel, gridKeyTarget, markOpenWork } from '../../../platform/teacher/nextView/gradebookGridModel.js';
import { canonicalPresentedAssignmentGrade } from '../../../platform/grading/canonicalGradeProjection.js';
import { assignmentIsForStudent } from '../../../assignmentLifecycle.js';
import { resolveAssignmentGradingPeriod } from '../../../platform/student/gradingPeriods.js';
import { formatStudentName, compareStudentsByName } from '../../../platform/studentName.js';
import { districtSwitchOn, placeForTab } from '../../../platform/teacher/nextView/teacherPlaces.js';
import ChooseClass from './ChooseClass.jsx';
import { StudentRecordsNote } from '../StudentRecordsGate.jsx';
import '../teacherWorkspace.css';
import './teacherNext.css';

export default function GradebookGrid({
  classRecord = null, students = [], assignments = [], gradingPeriodSettings = null, hasRecords = true, recordsMode = hasRecords ? 'full' : 'loading-full',
  hasPracticePass = () => false, onOpenWork, onOpenAssignment, onOpenStudent, onOpenTeams = null, nowMs = Date.now(), classes = [], onSelectClass = null,
}) {
  const periods = (gradingPeriodSettings?.periods || []).filter((period) => period && !period.archived);
  // The marking period shown: the one the teacher chose here, else the current one. Not
  // copied into state at mount: the settings can arrive after the grid is drawn, and the
  // grid then stayed on "All marking periods" (finding 13).
  const [chosenPeriodId, setPeriodId] = useState(null);
  const periodId = chosenPeriodId ?? (gradingPeriodSettings?.currentPeriodId || '');
  const [focus, setFocus] = useState({ row: 0, col: 0 });
  const tableRef = useRef(null);

  const classId = classRecord?.classId || null;
  const className = classRecord?.name || '';
  // The lessons not due yet, as one text: it stays the same from one tick of the clock to the next.
  const openIds = assignments.filter((assignment) => Date.parse(assignment.dueAt || assignment.dueDate || '') > nowMs).map((assignment) => assignment.id).join(' ');
  const built = useMemo(() => buildGradebookGrid({
    students: classId ? students.slice().sort(compareStudentsByName) : [],
    assignments: classId ? assignments
      .filter((assignment) => assignmentIsForStudent(assignment, { classId }))
      .filter((assignment) => !periodId || resolveAssignmentGradingPeriod(assignment, gradingPeriodSettings)?.id === periodId) : [],
    gradeOf: (student, assignment) => canonicalPresentedAssignmentGrade({ student, assignment, practicePassRedeemed: hasPracticePass(student, assignment) === true }),
    nameOf: (student) => formatStudentName(student),
    hasRecords,
  }), [classId, students, assignments, periodId, gradingPeriodSettings, hasRecords, hasPracticePass]);
  const grid = useMemo(() => markOpenWork(built, openIds.split(' ').filter(Boolean)), [built, openIds]);

  const size = { rows: grid.rows.length, cols: grid.columns.length };
  const at = { row: Math.min(focus.row, Math.max(size.rows - 1, 0)), col: Math.min(focus.col, Math.max(size.cols - 1, 0)) };
  const onKeyDown = (event) => {
    if (event.altKey || event.metaKey) return;
    const next = gridKeyTarget(event.key, at, size, { ctrl: event.ctrlKey });
    if (!next) return;
    event.preventDefault();
    setFocus(next);
    tableRef.current?.querySelector(`[data-cell="${next.row}:${next.col}"]`)?.focus();
  };

  if (!classId) {
    return (
      <div className="tn-home">
        <h2 className="tn-home__title">Class grid</h2>
        <ChooseClass classes={classes} onSelectClass={onSelectClass}>The grid shows one class. Choose a class.</ChooseClass>
      </div>
    );
  }
  return (
    <section aria-labelledby="tn-grid-title" className="tn-grid">
      <div className="tn-home__head">
        <h2 id="tn-grid-title" className="tn-home__title">{className} at a glance</h2>
        <div className="tw-row">
          {periods.length > 1 && (
            <label className="tw-small">
              <span className="tw-sr-only">Marking period</span>
              <select className="tw-select" value={periodId} onChange={(event) => { setPeriodId(event.target.value); setFocus({ row: 0, col: 0 }); }}>
                {periods.map((period) => <option key={period.id} value={period.id}>{period.label || period.name || period.id}</option>)}
                <option value="">All marking periods</option>
              </select>
            </label>
          )}
          {onOpenTeams && <button type="button" className="tw-link tw-small" onClick={onOpenTeams}>{districtSwitchOn('gradebookSync') ? 'TEAMS for this class' : placeForTab('gradeTransfer').label}</button>}
        </div>
      </div>
      <details className="tn-help">
        <summary>How this works</summary>
        <p>Each number is the grade the gradebook shows for that student and assignment. A grey number in italics is the score so far on work that is not due yet. Press a number to open the student&apos;s work, a heading to open the assignment, a name to open the student. Nothing here changes a grade. Arrow keys move between cells.</p>
      </details>
      <p className="tw-small">A question left blank counts as 0 in these grades. TEKS &amp; Mastery looks only at the questions a student answered.</p>
      {!grid.known && <StudentRecordsNote mode={recordsMode} />}
      {grid.known && size.cols === 0 && <p className="tn-empty">{periodId ? 'No assignments in this marking period for this class.' : 'No assignments for this class.'}</p>}
      {grid.known && size.cols > 0 && size.rows === 0 && <p className="tn-empty">No students in this class.</p>}
      {grid.known && size.cols > 0 && size.rows > 0 && (
        <div className="tn-grid__scroll" role="region" aria-label={`${className || 'Class'} grades by student and assignment`} tabIndex={-1}>
          <table ref={tableRef} className="tn-grid__table" onKeyDown={onKeyDown}>
            <thead>
              <tr>
                <th scope="col" className="tn-grid__corner">Student</th>
                {grid.columns.map((column) => (
                  <th key={column.assignmentId} scope="col" className="tn-grid__col">
                    <button type="button" className="tn-grid__head" title={column.title} onClick={() => onOpenAssignment(column.assignmentId)}>{column.title}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.rows.map((row, rowIndex) => (
                <tr key={row.studentId}>
                  <th scope="row" className="tn-grid__name">
                    <button type="button" className="tw-link" onClick={() => onOpenStudent(row.studentId)}>{row.name}</button>
                  </th>
                  {row.cells.map((cell, colIndex) => (
                    <td key={cell.assignmentId} className="tn-grid__cell" data-tone={cell.tone}>
                      <button
                        type="button"
                        className="tn-grid__score"
                        data-cell={`${rowIndex}:${colIndex}`}
                        tabIndex={rowIndex === at.row && colIndex === at.col ? 0 : -1}
                        aria-label={gridCellLabel({ name: row.name, title: grid.columns[colIndex].title, cell })}
                        onFocus={() => setFocus({ row: rowIndex, col: colIndex })}
                        onClick={() => onOpenWork(cell.assignmentId, row.student)}
                      >
                        {cell.score === null ? '—' : cell.score}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
