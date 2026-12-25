import { useState } from 'react';
import {
  CLASS_PERIODS,
  assignmentIsForStudent,
  formatDateTime,
  getAssignmentLifecycle,
  getPeriodWindow,
} from './assignmentLifecycle';
import { OFFLINE_AFTER_MS } from './livePresence';
import { compareStudentsByName, formatStudentName } from './platform/studentName';
import { studentsInClass } from '../functions/shared/classModel.mjs';
import ClassOverviewPanel from './components/teacher/ClassOverviewPanel.jsx';
import PresenceNote, { usePresenceFailed } from './components/teacher/PresenceNote.jsx';
import ClassLessonControls from './components/teacher/ClassLessonControls.jsx';
import { projectClassLessons } from './platform/teacher/classLessonControls.js';
import { groupAssignmentList } from './platform/teacher/assignmentListGroups.js';
import './components/teacher/teacherWorkspace.css';

const formatClock = (date) => date instanceof Date ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '';

// A dedicated per-class landing view: pick a period, see its roster and
// what's due today without first drilling through the class-period and
// assignment dropdowns on the Grades tab. It deliberately does not
// duplicate that gradebook detail (attempts, activity breakdowns, IEP
// report generation, ...) — "View full gradebook" hands off to the
// existing Grades tab already wired for that.
export default function ClassesWorkspace({ classes = [], allStudents = [], assignments = [], classSchedule, nowValue = Date.now(), presenceById = {}, onViewGradebook, onUnlockDOL = null, dolUnlockBusyKey = null, onGrantDOLAttempt = null, dolAttemptGrantBusyKey = null, onToggleWarmup = null, warmupControlBusyKey = null, onToggleSectionAccess = null, sectionAccessBusyKey = null, onDolControl = null, dolControlBusyKey = null,
  onOpenAssignment = null, onOpenLive = null, onOpenExport = null, initialPeriod = null, initialClassId = null, onSelectClass = null, gradingPeriodSettings = null,
  learningProfilesByStudentId = {}, masteryProfilesByStudentId = {}, evidenceByStudentId = {},
  needsAttentionCount = 0, onOpenStudent = null,
  onLoadDeliveredRigor = null, rigorLoading = false, academicDataLoaded = true }) {
  const askPresenceAgain = usePresenceFailed();
  const classOptions = classes.length
    ? classes.filter((entry) => entry?.status !== 'archived').map((entry) => ({ ...entry, key: entry.classId }))
    // No class records: only the periods students are in. An empty one is a class that does not exist.
    : CLASS_PERIODS.filter((period) => allStudents.some((student) => student?.classPeriod === period)).map((period) => ({ key: period, classId: '', name: period, period }));
  const initialKey = initialClassId
    || classOptions.find((entry) => entry.period === initialPeriod)?.key
    || null;
  const [selectedClassKey, setSelectedClassKey] = useState(() => initialKey);
  // The class bar above this page chooses a class too. Follow it: read only as the
  // page opened, a class chosen there left this page on the list, or on another class.
  const [followedClassId, setFollowedClassId] = useState(initialClassId);
  if (followedClassId !== initialClassId) {
    setFollowedClassId(initialClassId);
    setSelectedClassKey(initialClassId);
  }
  const selectedClass = classOptions.find((entry) => entry.key === selectedClassKey) || null;
  // The choice is lifted, not just held here. This component unmounts whenever
  // the teacher visits another tab, so a class kept only in local state is a
  // class the teacher has to pick again every single time they come back — the
  // reason class context did not persist anywhere in the teacher experience.
  const chooseClass = (key) => {
    setSelectedClassKey(key);
    const record = classOptions.find((entry) => entry.key === key) || null;
    onSelectClass?.(record ? { classId: record.classId || null, classPeriod: record.period || null } : { classId: null, classPeriod: null });
  };
  const selectedPeriod = selectedClass?.period || null;

  if (!selectedClass) {
    return (
      <div style={{ textAlign: 'left' }}>
        <h2 style={{ marginTop: 0 }}>Classes</h2>
        {classOptions.length === 0 && <p><strong>No classes yet.</strong> Rosters, pacing, grades and weekly goals all belong to a class. Only an administrator can create one.</p>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 190px), 1fr))', gap: '14px' }}>
          {classOptions.map((classRecord) => {
            const period = classRecord.period;
            const periodStudents = studentsInClass({ students: allStudents, classes, classId: classRecord.classId || null, classPeriod: period });
            const periodAssignments = assignments.filter((assignment) => assignmentIsForStudent(assignment, { classId: classRecord.classId || null, classPeriod: period }));
            const openCount = periodAssignments.filter((assignment) => getAssignmentLifecycle(assignment, nowValue).isOpen).length;
            return (
              <button
                type="button"
                key={classRecord.key}
                onClick={() => chooseClass(classRecord.key)}
                style={{ textAlign: 'left', padding: '18px', borderRadius: '12px', border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', cursor: 'pointer' }}
              >
                <div style={{ fontWeight: 900, fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{classRecord.name || period}</div>{!classRecord.name?.includes(period) && <div style={{ marginTop: 2, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{period}</div>}
                <div style={{ marginTop: '8px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{periodStudents.length} student{periodStudents.length === 1 ? '' : 's'}</div>
                <div style={{ marginTop: '3px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{openCount} active assignment{openCount === 1 ? '' : 's'}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // One shared membership rule. This file used to carry its own copy, which
  // matched a student on period even when they HAD a classId — putting a
  // recently-moved student on two rosters at once.
  const periodStudents = studentsInClass({
    students: allStudents, classes, classId: selectedClass.classId || null, classPeriod: selectedPeriod,
  }).slice().sort(compareStudentsByName);
  const periodAssignments = assignments.filter((assignment) => assignmentIsForStudent(assignment, { classId: selectedClass.classId || null, classPeriod: selectedPeriod }));
  const currentAssignments = periodAssignments.filter((assignment) => getAssignmentLifecycle(assignment, nowValue).isOpen);
  // Library copies are never "for" a class, so the groups are current,
  // scheduled and closed-by-marking-period.
  const assignmentGroups = groupAssignmentList({ assignments: periodAssignments, nowValue, gradingPeriodSettings });
  // Today's Warm-Up/DOL/section controls come from the one shared projection.
  // "Warm-Ups today" and "DOL today" now count only lessons whose Warm-Up or
  // DOL belongs to TODAY — they used to count every lesson the class ever had.
  const classContext = { classId: selectedClass.classId || null, classPeriod: selectedPeriod };
  const classLessons = projectClassLessons({ assignments: periodAssignments, classContext, schedule: classSchedule, nowValue, roster: periodStudents });
  const inclusionCount = periodStudents.filter((student) => student.profile?.inclusionStatus).length;
  const scheduleWindow = getPeriodWindow(classSchedule, selectedPeriod, nowValue);
  const nowMs = nowValue instanceof Date ? nowValue.getTime() : Number(nowValue);
  const studentIsActive = (student) => {
    const presence = presenceById?.[student.id];
    const updatedAt = Number(presence?.updatedAt || 0);
    return Boolean(presence?.assignmentId && updatedAt && nowMs - updatedAt <= OFFLINE_AFTER_MS);
  };
  const activeStudentCount = periodStudents.filter(studentIsActive).length;

  const startedCount = (assignment) => periodStudents.filter((student) => student.gradesByAssignment?.[assignment.id] !== undefined).length;
  const activeOnAssignmentCount = (assignment) => periodStudents.filter((student) => {
    const presence = presenceById?.[student.id];
    const updatedAt = Number(presence?.updatedAt || 0);
    return Boolean(
      presence?.assignmentId === assignment.id
      && updatedAt
      && nowMs - updatedAt <= OFFLINE_AFTER_MS
    );
  }).length;

  return (
    <div style={{ textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
        <div>
          <button type="button" onClick={() => chooseClass(null)} style={{ border: 'none', background: 'transparent', color: 'var(--mm-primary)', fontWeight: 'bold', cursor: 'pointer', padding: 0, marginBottom: '6px' }}>&larr; All Classes</button>
          <h2 style={{ margin: 0 }}>{selectedClass.name || selectedPeriod}</h2>{!selectedClass.name?.includes(selectedPeriod) && <div style={{ marginTop: 3, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{selectedPeriod}</div>}
        </div>
        <div className="tw-row">
          {onOpenLive && <button type="button" className="tw-btn" onClick={() => onOpenLive(classContext)}>Live view</button>}
          {onOpenExport && selectedClass.classId && <button type="button" className="tw-btn" onClick={() => onOpenExport(selectedClass.classId)}>Export grades</button>}
          <button
            type="button"
            className="tw-btn tw-btn--primary"
            onClick={() => onViewGradebook(selectedClass.classId || selectedPeriod)}
          >
            View Full Gradebook &rarr;
          </button>
        </div>
      </div>

      {/*
        BEFORE THE TILES. The tiles below are counts — orientation. This is the
        answer, and a teacher who reads only the first sentence of it has still
        learned the most useful thing on the page.
      */}
      {academicDataLoaded ? (
        <ClassOverviewPanel
          className={selectedClass.name || selectedPeriod}
          // classOverview resolves each name itself (first/last, googleName,
          // legacy fields). Overwriting displayName with a formatted label here
          // turned "Name unavailable" into a stored-looking name and rebuilt
          // every student object on each render.
          students={periodStudents}
          profilesByStudentId={learningProfilesByStudentId}
          masteryProfilesByStudentId={masteryProfilesByStudentId}
          evidenceByStudentId={evidenceByStudentId}
          openAssignments={currentAssignments.length}
          needsAttentionCount={needsAttentionCount}
          onOpenStudent={onOpenStudent}
          onLoadDeliveredRigor={onLoadDeliveredRigor ? () => onLoadDeliveredRigor(periodStudents.map((student) => student.id)) : null}
          rigorLoading={rigorLoading}
        />
      ) : (
        <section style={{ border: '1px solid var(--mm-border)', borderRadius: 11, background: 'var(--mm-surface-sunken)', marginBottom: 20, padding: '14px 16px' }}>
          <strong>Class right now</strong>
          <p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
            This page shows who is here now. For grades, gaps and past work, open the full Gradebook.
          </p>
        </section>
      )}

      {askPresenceAgain && <PresenceNote again={askPresenceAgain} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '12px', marginBottom: '22px' }}>
        <div style={{ padding: '14px', borderRadius: '10px', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' }}>
          <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>Students</div>
          <div style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900 }}>{periodStudents.length}</div>
        </div>
        <div style={{ padding: '14px', borderRadius: '10px', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' }}>
          <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>Students active now</div>
          <div style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900 }}>{askPresenceAgain ? '—' : activeStudentCount}</div>
        </div>
        <div style={{ padding: '14px', borderRadius: '10px', background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)' }}>
          <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>Warm-Ups today</div>
          <div style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900 }}>{classLessons.counts.warmupsToday}</div>
        </div>
        <div style={{ padding: '14px', borderRadius: '10px', background: 'var(--mm-accent-soft)', color: 'var(--mm-accent-text)' }}>
          <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>DOL today</div>
          <div style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900 }}>{classLessons.counts.dolsToday}</div>
        </div>
        <div style={{ padding: '14px', borderRadius: '10px', background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' }}>
          <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>Inclusion supports</div>
          <div style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900 }}>{inclusionCount}</div>
        </div>
      </div>

      <div style={{ padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--mm-border)', marginBottom: '22px', color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))' }}>
        <strong>Today&apos;s schedule: </strong>
        {scheduleWindow ? `${formatClock(scheduleWindow.start)} – ${formatClock(scheduleWindow.end)}${scheduleWindow.modified ? ' (modified today)' : ''}` : 'No schedule set for today.'}
      </div>

      <h3 style={{ margin: '0 0 10px' }}>Today&apos;s lessons</h3>
      <div style={{ marginBottom: 22 }}>
        <ClassLessonControls
          lessons={classLessons}
          classContext={classContext}
          classLabel={selectedClass.name || selectedPeriod}
          schedule={classSchedule}
          nowValue={nowValue}
          onOpenAssignment={onOpenAssignment}
          handlers={{ onToggleWarmup, onToggleSectionAccess, onUnlockDOL, onGrantDOLAttempt, onDolControl }}
          busy={{ warmup: warmupControlBusyKey, section: sectionAccessBusyKey, dolUnlock: dolUnlockBusyKey, dolGrant: dolAttemptGrantBusyKey, dolControl: dolControlBusyKey }}
        />
      </div>
      {/*
        THIS CLASS'S ASSIGNMENTS, CURRENT FIRST (the Assignments tab's grouping).
        Open work due soonest first, then scheduled; this marking period's
        closed work and earlier periods are folded — reachable for grades and
        export, never in the way.
      */}
      <h3 style={{ margin: '0 0 10px' }}>Assignments</h3>
      {assignmentGroups.length === 0 ? <p style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(13 * var(--mm-px))', marginBottom: 22 }}>Nothing is assigned to {selectedClass.name || selectedPeriod} yet.</p> : (
        <div className="tw-stack" style={{ gap: 10, marginBottom: 22 }}>
          {assignmentGroups.map((group) => {
            const rows = (
              <div style={{ display: 'grid', gap: '10px' }}>
                {group.assignments.map((assignment) => {
                  const lifecycle = getAssignmentLifecycle(assignment, nowValue);
                  return (
                    <div key={assignment.id} style={{ padding: '12px 14px', borderRadius: '9px', border: '1px solid var(--mm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <div>
                        {onOpenAssignment
                          ? <button type="button" className="tw-link" onClick={() => onOpenAssignment(assignment.id, selectedClass.classId || null)}>{assignment.title}</button>
                          : <strong>{assignment.title}</strong>}
                        <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
                          {lifecycle.isScheduled
                            ? `Opens ${formatDateTime(assignment.releaseAt)}`
                            : lifecycle.isClosed
                              ? `Closed ${formatDateTime(assignment.lateDueAt || assignment.dueAt || assignment.dueDate)}`
                              : lifecycle.isLate
                                ? `Late window until ${formatDateTime(assignment.lateDueAt)}`
                                : `Due ${formatDateTime(assignment.dueAt || assignment.dueDate)}`}
                        </div>
                      </div>
                      {!lifecycle.isScheduled && (
                        <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
                          {academicDataLoaded
                            ? `${startedCount(assignment)}/${periodStudents.length} started`
                            : lifecycle.isOpen && !askPresenceAgain ? `${activeOnAssignmentCount(assignment)}/${periodStudents.length} active now` : ''}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
            return group.folded ? (
              <details key={group.id} className="tw-disclosure">
                <summary>{group.label} <span className="tw-pill">{group.assignments.length}</span><span className="tw-small tw-muted" style={{ fontWeight: 600 }}>{group.hint}</span></summary>
                <div className="tw-disclosure__body">{rows}</div>
              </details>
            ) : (
              <section key={group.id} aria-label={`${group.label} assignments`}>
                <div className="tw-small tw-strong" style={{ marginBottom: 6 }}>{group.label} <span className="tw-pill">{group.assignments.length}</span></div>
                {rows}
              </section>
            );
          })}
        </div>
      )}

      <h3 style={{ margin: '0 0 10px' }}>Roster</h3>
      {periodStudents.length === 0 ? <p style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(13 * var(--mm-px))' }}>No students are assigned to {selectedPeriod} yet.</p> : (
        <div style={{ display: 'grid', gap: '8px' }}>
          {periodStudents.map((student) => {
            const presence = presenceById?.[student.id];
            const active = studentIsActive(student);
            return (
              <div key={student.id} style={{ padding: '10px 14px', borderRadius: '8px', border: `1px solid ${active ? '#81c995' : 'var(--mm-border-soft)'}`, background: active ? 'var(--mm-success-subtle)' : 'var(--mm-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 'bold' }}>{formatStudentName(student)}</span><span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>ID {student.id}</span>
                    {!askPresenceAgain && <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, padding: '3px 7px', borderRadius: '999px', background: active ? 'var(--mm-success-bg)' : 'var(--mm-surface-control)', color: active ? 'var(--mm-success-text)' : 'var(--mm-text-muted)' }}>{active ? 'ACTIVE' : 'NOT ACTIVE'}</span>}
                    {student.profile?.inclusionStatus && <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, padding: '3px 7px', borderRadius: '999px', background: 'var(--mm-accent-soft)', color: 'var(--mm-accent-text)' }}>INCLUSION</span>}
                  </div>
                  {active && <div style={{ marginTop: 4, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{presence.assignmentTitle || 'Assignment'} · {String(presence.activityRole || 'activity').toUpperCase()} · Q{Number(presence.sectionQuestionIndex ?? presence.questionIndex ?? 0) + 1}</div>}
                </div>
                <button type="button" onClick={() => onViewGradebook(selectedClass.classId || selectedPeriod, student)} style={{ padding: '7px 12px', border: '1px solid #1a73e8', borderRadius: '7px', background: 'var(--mm-surface)', color: 'var(--mm-primary)', fontWeight: 'bold', cursor: 'pointer', fontSize: 'calc(12 * var(--mm-px))' }}>View Grades</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
