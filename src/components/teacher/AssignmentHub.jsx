import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { lessonWithClassRules } from '../../../functions/shared/classRules.mjs';
import { assignmentIsForStudent, formatDateTime, getAssignmentLifecycle } from '../../assignmentLifecycle.js';
import { studentsInClass } from '../../../functions/shared/classModel.mjs';
import { formatStudentLabel } from '../../platform/studentName.js';
import { projectCurrentAssignmentContent } from '../../platform/assignments/currentContentProjection.js';
import { resolveAssignmentGradingPeriod } from '../../platform/student/gradingPeriods.js';
import { describeClassLesson } from '../../platform/teacher/classLessonControls.js';
import { notOpenedSentence } from '../../platform/assignments/classGradeRead.js';
import { classGradeProgress, classLiveProgress, PASSING_DISPLAY_THRESHOLD } from '../../platform/teacher/assignmentProgress.js';
import { AssignmentLessonRows } from './ClassLessonControls.jsx';
import AssignmentSupportLayer from './AssignmentSupportLayer.jsx';
import { useClassPracticePasses } from '../../platform/rewards/useClassPracticePasses.js';
import { isTestCycleAssignment } from '../../platform/assessment/testCycle.js';
import { liveRecoverySections, planAssignmentRecoveryContent } from '../../../functions/shared/recoveryContentPlan.mjs';
import { normalizeRecoveryContent } from '../../../functions/shared/recoveryContent.mjs';
import { lightRecoveryKeyCheck } from '../../../functions/shared/recoveryLightKeyCheck.mjs';
import { closedRecoverySections, recoveryReadinessSummary } from '../../platform/recovery/recoveryReadinessCopy.js';
import { recoveryPlanKey } from '../../platform/recovery/recoveryPlanKey.js';
import {
  RECOVERY_ROSTER_GROUP,
  RECOVERY_ROSTER_GROUP_LABEL,
  RECOVERY_ROSTER_GROUP_ORDER,
  buildTeacherRecoveryRoster,
} from '../../platform/recovery/teacherRecoveryRoster.js';
import Dialog from '../../ui/Dialog.jsx';
import RecoveryReadinessPanel from './RecoveryReadinessPanel.jsx';
import RecoveryUpgradeModal from './RecoveryUpgradeModal.jsx';
import { otherTeachersClasses } from '../../platform/teacher/teacherScreenClasses.js';
import './teacherWorkspace.css';

// Who finished the notes (NOTES_PROGRESS), for an assignment that has them.
const NotesProgress = globalThis.__NOTES_PROGRESS__ ? lazy(() => import('./NotesProgress.jsx').catch(() => ({
  default: () => <p role="status" className="tw-small tw-muted" style={{ margin: 0 }}>Who finished the notes could not load. Close this page and open it again.</p>,
}))) : null;

/*
 * ONE ASSIGNMENT, FROM ANYWHERE.
 *
 * An assignment appears on Home, a class page, the Assignment list, the
 * Library, the Gradebook, Live Class, Grade Export, the Action Center and the
 * Find palette. Before this drawer each of those showed a different slice and
 * the rest of the assignment lived somewhere else: the ⋮ menu on an assignment
 * card had no route to its grades, its live room, its DOL or its export.
 *
 * The hub is the assignment's world, opened over whatever the teacher was
 * doing (like the student profile drawer), in progressive layers:
 *
 *   1. what it is — status, dates, sections, marking period, classes;
 *   2. where to go — Grades, Live view, Export, student preview, setup;
 *   3. right now in this class — the same Warm-Up/Classwork/Practice/DOL
 *      controls Home uses, for just this assignment;
 *   4. students — live now, and (where grades are loaded) progress and scores,
 *      each name one click from the student and their work;
 *   5. supports & evidence — students with a support profile, their individual
 *      deadlines on this assignment, one-click classroom support records, and
 *      (on request) what the evidence records show (AssignmentSupportLayer);
 *   6. Warm-Up and DOL Recovery — whether each section can be recovered, the
 *      Recovery versions this assignment carries, Prepare Recovery for a live
 *      assignment whose static questions can gain them (Recovery V2), and (on
 *      request) who in this class can recover and why not
 *      (AssignmentRecoverySection below).
 *
 * It computes nothing new: controls come from classLessonControls.js, progress
 * from assignmentProgress.js, and every change goes through the same App.jsx
 * handlers (which confirm first).
 */

const SECTION_ORDER = [['warmup', 'Warm-Up'], ['classwork', 'Classwork'], ['practice', 'Practice'], ['dol', 'DOL'], ['quiz', 'Quiz'], ['test', 'Test']];

const statusPill = (lifecycle, assigned) => {
  if (!assigned) return { label: 'Not assigned', tone: 'neutral' };
  if (lifecycle.isScheduled) return { label: 'Scheduled', tone: 'primary' };
  if (lifecycle.isLate) return { label: 'Late window', tone: 'warning' };
  if (lifecycle.isClosed) return { label: 'Closed · practice only', tone: 'neutral' };
  return { label: 'Open', tone: 'success' };
};

// Who-has-done-what lists name each student, or say "Name unavailable · ID x"
// so two nameless students stay distinguishable and no id reads as a name.
// Module-level so the support layer's memos see a stable function.
const hubStudentName = (student) => formatStudentLabel(student);

function NameList({ rows, onOpenStudent, onOpenStudentWork, detail }) {
  if (!rows.length) return <div className="tw-small tw-muted">Nobody.</div>;
  return (
    <ul className="tw-small" style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 4 }}>
      {rows.map((row) => (
        <li key={row.id} className="tw-row" style={{ gap: 6 }}>
          {onOpenStudent ? <button type="button" className="tw-link" onClick={() => onOpenStudent(row.id)}>{row.name}</button> : <span>{row.name}</span>}
          {detail && <span className="tw-muted">{detail(row)}</span>}
          {onOpenStudentWork && <button type="button" className="tw-btn tw-btn--sm tw-btn--quiet" onClick={() => onOpenStudentWork(row.id)}>Work</button>}
        </li>
      ))}
    </ul>
  );
}

function StatGroup({ items, openKey, setOpenKey, label }) {
  return (
    <div className="tw-stats" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className="tw-stat"
          data-tone={item.tone}
          aria-pressed={openKey === item.key}
          aria-expanded={openKey === item.key}
          onClick={() => setOpenKey(openKey === item.key ? null : item.key)}
        >
          <div className="tw-stat__value">{item.value}</div>
          <div className="tw-stat__label">{item.label}</div>
        </button>
      ))}
    </div>
  );
}

/*
 * WARM-UP AND DOL RECOVERY, FOR ONE ASSIGNMENT.
 *
 * Readiness is the planner's (functions/shared/recoveryContentPlan.mjs) on the
 * stored assignment, counted as students have it NOW: a static question whose
 * Recovery versions are not stored yet is not ready, and Prepare Recovery
 * offers to add them (RecoveryUpgradeModal: the server's dry run, approved by
 * the teacher). Pre-Flight and the server run the same planner.
 *
 * Who can recover is read only when the teacher asks (it decides every
 * student's Recovery, which is too much to redo on every live refresh), from
 * the class's grade records, as of the moment it was read.
 */
function AssignmentRecoverySection({
  assignment,
  classContext = null,
  classLabel = '',
  gradeStudents = null,
  // How many of the class's records those left out (classGradeRead.js).
  notOpened = 0,
  onLoadClassGrades = null,
  schedule = null,
  nowValue = Date.now(),
  nameOf,
  onOpenStudent = null,
  onRecoveryUpgraded = null,
}) {
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [rosterBusy, setRosterBusy] = useState(false);
  const [rosterError, setRosterError] = useState('');
  const [openKey, setOpenKey] = useState(null);
  // A Prepare Recovery that added everything it could takes its own button
  // away (nothing is preparable any more), so its dialog closes with no opener
  // to hand focus back to, and focus fell to the page. It lands on this
  // section's heading instead, where the readiness it just changed is read.
  const headingRef = useRef(null);
  const upgradeWasOpen = useRef(false);
  useEffect(() => {
    const closed = upgradeWasOpen.current && !upgradeOpen;
    upgradeWasOpen.current = upgradeOpen;
    if (!closed || typeof document === 'undefined') return;
    const active = document.activeElement;
    if (!active || active === document.body) headingRef.current?.focus();
  }, [upgradeOpen]);
  // What the plan depends on, in a key that survives live refreshes (which
  // hand this drawer a new assignment object every few seconds) and moves when
  // a question is edited (recoveryPlanKey.js, TT02).
  const planKey = useMemo(() => recoveryPlanKey(assignment), [assignment]);
  const plan = useMemo(() => {
    try {
      return planAssignmentRecoveryContent({ assignment, gradeSample: lightRecoveryKeyCheck });
    } catch {
      return null;
    }
  }, [planKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!plan) return null;
  const sections = liveRecoverySections(plan);
  const present = Object.values(sections).filter((entry) => entry.status !== 'notPresent');
  if (!present.length) return null;
  const fullyReadyNow = present.every((entry) => ['ready', 'off', 'liveChallenge', 'secure'].includes(entry.status));
  const preparable = plan.rows.filter((row) => row.status === 'add' || row.status === 'replace');
  const content = normalizeRecoveryContent(assignment?.recoveryContent);
  const lastPrepared = content?.history?.length ? content.history[content.history.length - 1] : null;
  const preparedOn = lastPrepared?.at ? new Date(lastPrepared.at) : null;
  const versionLine = content?.version
    ? `Recovery version ${content.version}${preparedOn && Number.isFinite(preparedOn.getTime()) ? ` · prepared ${preparedOn.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}` : ''} · ${Object.keys(content.bindings || {}).length} question${Object.keys(content.bindings || {}).length === 1 ? '' : 's'} with Recovery versions`
    : null;

  const snapshotCurrent = snapshot && snapshot.assignmentId === assignment.id && snapshot.classId === (classContext?.classId || null);
  // Past its final deadline no student can take a Recovery, so nothing here
  // reads "Ready", unless the class just read has a student who still can
  // (one given more time).
  const studentStillCan = snapshotCurrent && Object.values(snapshot.roster.sections).some(({ counts }) => (
    counts[RECOVERY_ROSTER_GROUP.PRACTICING] || counts[RECOVERY_ROSTER_GROUP.UNLOCKED] || counts[RECOVERY_ROSTER_GROUP.IN_PROGRESS]));
  const closed = getAssignmentLifecycle(assignment, nowValue).isClosed && !studentStillCan;
  const readRoster = async () => {
    if (!classContext) return;
    setRosterBusy(true);
    setRosterError('');
    try {
      const loaded = gradeStudents ? { students: gradeStudents, notOpened } : onLoadClassGrades ? await onLoadClassGrades(classContext.classId) : null;
      const students = loaded?.students;
      if (!students) throw new Error('Student records are not available here.');
      const roster = buildTeacherRecoveryRoster({
        assignment: globalThis.__CLASS_RULES__ ? lessonWithClassRules(assignment, classContext.classId) : assignment,
        students,
        classId: classContext.classId,
        classPeriod: classContext.classPeriod || null,
        schedule,
        nameOf,
        nowValue,
      });
      setSnapshot({ assignmentId: assignment.id, classId: classContext.classId, at: Date.now(), roster, notOpened: loaded.notOpened || 0 });
      setOpenKey(null);
    } catch (error) {
      setRosterError(error?.message || 'Could not read student Recovery.');
    } finally {
      setRosterBusy(false);
    }
  };

  const rosterItems = (section) => {
    const entry = snapshot?.roster?.sections?.[section];
    if (!entry) return [];
    return RECOVERY_ROSTER_GROUP_ORDER
      .filter((group) => entry.counts[group] > 0 || [RECOVERY_ROSTER_GROUP.PRACTICING, RECOVERY_ROSTER_GROUP.UNLOCKED, RECOVERY_ROSTER_GROUP.COMPLETED].includes(group))
      .map((group) => ({
        key: `${section}:${group}`,
        label: RECOVERY_ROSTER_GROUP_LABEL[group],
        value: entry.counts[group] || 0,
        tone: group === RECOVERY_ROSTER_GROUP.HELD || group === RECOVERY_ROSTER_GROUP.UNAVAILABLE
          ? (entry.counts[group] ? 'danger' : undefined)
          : group === RECOVERY_ROSTER_GROUP.COMPLETED || group === RECOVERY_ROSTER_GROUP.UNLOCKED ? 'success' : undefined,
        rows: entry.groups[group],
      }));
  };
  const allRosterItems = ['warmup', 'dol'].flatMap(rosterItems);
  const openRoster = allRosterItems.find((item) => item.key === openKey);
  const clock = (ms) => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <section className="tw-stack" style={{ gap: 8 }} aria-labelledby="assignment-hub-recovery" data-assignment-hub-recovery={assignment.id}>
      <h3 id="assignment-hub-recovery" ref={headingRef} tabIndex={-1} className="tw-card__title">
        Warm-Up &amp; DOL Recovery
        <span className="tw-small tw-muted" style={{ fontWeight: 600 }}> · {recoveryReadinessSummary(closed ? closedRecoverySections(sections) : sections)}</span>
      </h3>
      <RecoveryReadinessPanel sections={sections} fullyReady={fullyReadyNow} context="live" closed={closed} title="Recovery readiness" />
      {versionLine && <div className="tw-small tw-muted" data-recovery-content-version={content.version}>{versionLine}</div>}
      {preparable.length > 0 && (
        <div className="tw-notice" data-recovery-preparable={preparable.length}>
          <div>
            MathMaster can add Recovery versions for {preparable.length === 1 ? 'one question' : `${preparable.length} questions`} ({preparable.map((row) => row.label).join(', ')}) without changing any question or any student&apos;s work. Review exactly what would change before anything is saved.
          </div>
          <div className="tw-row" style={{ marginTop: 8 }}>
            <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" data-recovery-prepare="true" onClick={() => setUpgradeOpen(true)}>Prepare Recovery…</button>
          </div>
        </div>
      )}
      {classContext && (
        <div className="tw-stack" style={{ gap: 6 }}>
          {snapshotCurrent ? (
            <>
              {['warmup', 'dol'].filter((section) => snapshot.roster.sections[section]).map((section) => (
                <div key={section} className="tw-stack" style={{ gap: 4 }}>
                  <div className="tw-small" style={{ fontWeight: 800 }}>{section === 'dol' ? 'DOL' : 'Warm-Up'} Recovery · {classLabel}</div>
                  <StatGroup items={rosterItems(section)} openKey={openKey} setOpenKey={setOpenKey} label={`${section === 'dol' ? 'DOL' : 'Warm-Up'} Recovery by student`} />
                </div>
              ))}
              {!Object.keys(snapshot.roster.sections).length && <div className="tw-small tw-muted">No student in {classLabel} has a Warm-Up or DOL Recovery to show yet.</div>}
              {openRoster && <div className="tw-card tw-card--muted"><NameList rows={openRoster.rows} detail={(row) => row.reasonText} onOpenStudent={onOpenStudent} /></div>}
              <div className="tw-small tw-muted">
                As of {clock(snapshot.at)} · <button type="button" className="tw-link" disabled={rosterBusy} onClick={readRoster}>{rosterBusy ? 'Refreshing…' : 'Refresh'}</button>
                {snapshot.notOpened > 0 && <div role="status">{notOpenedSentence(snapshot.notOpened)}</div>}
              </div>
            </>
          ) : (
            <div className="tw-row">
              <button type="button" className="tw-btn tw-btn--sm" disabled={rosterBusy || (!gradeStudents && !onLoadClassGrades)} onClick={readRoster}>
                {rosterBusy ? 'Reading…' : `Show who can recover in ${classLabel}`}
              </button>
            </div>
          )}
          {rosterError && <span className="tw-small" role="alert">Could not read: {rosterError}</span>}
        </div>
      )}
      {upgradeOpen && (
        <RecoveryUpgradeModal
          assignment={assignment}
          onClose={() => setUpgradeOpen(false)}
          onUpgraded={onRecoveryUpgraded}
        />
      )}
    </section>
  );
}

export default function AssignmentHub({
  open = false,
  assignment = null,
  initialClassId = null,
  // The classes this teacher's screens offer, and every class: a lesson only other teachers' classes have is assigned.
  classes = [],
  allClasses = classes,
  students = [],
  presenceById = {},
  classSchedule,
  nowValue = Date.now(),
  gradingPeriodSettings = null,
  hasGradeRecords = false,
  // (classId) => Promise<student grade records>. Lets the hub show progress on
  // the lightweight live screens without sending the teacher to Grades.
  onLoadClassGrades = null,
  handlers = {},
  busy = {},
  onClose,
  onOpenGrades = null,
  onOpenStudentWork = null,
  onOpenLive = null,
  onOpenExport = null,
  onOpenStudent = null,
  onPreview = null,
  onOpenTestCycleResults = null,
  onPrint = null,
  onEditDates = null,
  onEditSetup = null,
  onEditQuestions = null,
  onOpenClass = null,
  // The signed-in teacher: the one-click support records are filed in their
  // name. Without it the Supports layer is not shown.
  teacherEmail = '',
  // (classId | null) => void. The class this drawer shows, so its students'
  // own controls (individual deadlines) are read for it
  // (platform/teacher/teacherClassControls.js).
  onClassChange = null,
  // (result) => Promise. After Prepare Recovery saved: refresh the assignment
  // list so this drawer shows the new Recovery version.
  onRecoveryUpgraded = null,
}) {
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const assignedClasses = useMemo(() => (classes || [])
    .filter((entry) => entry?.status !== 'archived' && entry?.classId)
    .filter((entry) => assignmentIsForStudent(assignment, { classId: entry.classId })), [classes, assignment]);
  const [classId, setClassId] = useState(null);
  const [liveKey, setLiveKey] = useState(null);
  const [gradeKey, setGradeKey] = useState(null);
  // Grade records fetched on request, per class: { students, notOpened, at, loading, error }.
  const [loadedGrades, setLoadedGrades] = useState({});

  // Reset only when a DIFFERENT assignment or class is asked for. Live data
  // refreshes hand this drawer new object identities every few seconds; keying
  // on ids keeps the teacher's chosen class and open lists where they are.
  const assignedClassKey = assignedClasses.map((entry) => entry.classId).join('|');
  useEffect(() => {
    if (!open) return;
    const preferred = assignedClasses.find((entry) => entry.classId === initialClassId) || assignedClasses[0] || null;
    setClassId(preferred?.classId || null);
    setLiveKey(null);
    setGradeKey(null);
  }, [open, assignment?.id, initialClassId, assignedClassKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (typeof onClassChange === 'function') onClassChange(open ? classId : null);
  }, [open, classId, onClassChange]);
  // Gone from the page (the workspace left for a preview, or Live Teaching):
  // no class. The hub mounts only when first opened (app/teacher/
  // teacherPanels.js), so it no longer clears the class as it mounts closed.
  useEffect(() => () => {
    if (typeof onClassChange === 'function') onClassChange(null);
  }, [onClassChange]);

  // Focus moves to the drawer when it OPENS (or shows another assignment) —
  // not on every parent render, which during class is about once a second and
  // would pull focus out of a date field or timer menu mid-use.
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open, assignment?.id]);

  // Escape (via Dialog) closes only the top layer: a student opened from this
  // hub, or a "Close the DOL now?" confirmation, sits above it and handles its
  // own. Dialog orders the Dialogs; the confirmation is not one, so DOM order
  // (it renders after the hub) decides.
  const closeIfTopLayer = () => {
    const modals = [...document.querySelectorAll('[aria-modal="true"]')];
    if (modals.length && modals[modals.length - 1] !== panelRef.current) return;
    onCloseRef.current?.();
  };

  // A student excused from Practice by a Practice Pass is not "not finished".
  // Called before the early return below: hooks run on every render.
  const hasPracticePass = useClassPracticePasses(open && assignment ? classId : null);

  if (!open || !assignment) return null;

  const classRecord = assignedClasses.find((entry) => entry.classId === classId) || null;
  const classContext = classRecord ? { classId: classRecord.classId, classPeriod: classRecord.period || null } : null;
  const classLabel = classRecord ? (classRecord.name || classRecord.period) : '';
  const lifecycle = getAssignmentLifecycle(assignment, nowValue);
  const othersClasses = assignedClasses.length ? [] : otherTeachersClasses({ assignedClassIds: assignment.assignedClassIds, classes, allClasses });
  const status = statusPill(lifecycle, assignedClasses.length > 0 || othersClasses.length > 0);
  const period = resolveAssignmentGradingPeriod(assignment, gradingPeriodSettings || {});
  const roleCounts = projectCurrentAssignmentContent(assignment).entries.reduce((counts, entry) => ({ ...counts, [entry.logicalRole]: (counts[entry.logicalRole] || 0) + 1 }), {});
  const sections = SECTION_ORDER.filter(([key]) => roleCounts[key]).map(([key, label]) => `${label} ${roleCounts[key]}`);
  const roster = classContext ? studentsInClass({ students, classes, classId: classContext.classId }) : [];
  const lesson = classContext ? describeClassLesson({ assignment, classContext, schedule: classSchedule, nowValue, roster }) : null;
  const nameOf = hubStudentName;
  const live = classContext ? classLiveProgress({ assignment, roster, presenceById, nowValue, nameOf }) : null;
  const fetched = classContext ? loadedGrades[classContext.classId] || null : null;
  const grades = !classContext
    ? null
    : hasGradeRecords
      ? classGradeProgress({ assignment, roster, hasGradeRecords, nameOf, hasPracticePass })
      : fetched?.students
        ? classGradeProgress({ assignment, roster: fetched.students, hasGradeRecords: true, nameOf, hasPracticePass })
        : null;
  const loadGrades = async () => {
    if (!onLoadClassGrades || !classContext) return;
    const key = classContext.classId;
    setLoadedGrades((current) => ({ ...current, [key]: { ...current[key], loading: true, error: null } }));
    try {
      const { students, notOpened } = await onLoadClassGrades(key);
      setLoadedGrades((current) => ({ ...current, [key]: { students, notOpened, at: Date.now(), loading: false, error: null } }));
      // "Show progress" takes itself away once the grades show, and focus fell to the page. It lands on the section's
      // heading, where the numbers it asked for are read (as Recovery's does, above).
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) document.getElementById('assignment-hub-progress')?.focus();
      });
    } catch (error) {
      setLoadedGrades((current) => ({ ...current, [key]: { ...current[key], loading: false, error: error?.message || 'Could not load grades.' } }));
    }
  };
  // A lesson whose final deadline has passed is visited for its grades, work
  // and export; re-opening its Warm-Up or DOL today is the exception, so it
  // folds below the grades instead of leading the drawer.
  const pastLesson = lifecycle.isClosed;
  const clock = (ms) => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const openWork = onOpenStudentWork && classContext ? (studentId) => onOpenStudentWork(classContext.classId, assignment.id, studentId) : null;

  const liveItems = live ? [
    { key: 'working', label: 'Working now', value: live.workingHere.length, tone: live.workingHere.length ? 'success' : undefined, rows: live.workingHere, detail: (row) => (row.question ? `${String(row.role || '').replace('warmup', 'Warm-Up')} · Q${row.question}` : '') },
    { key: 'stuck', label: 'Stuck (3+ tries)', value: live.stuck.length, tone: live.stuck.length ? 'danger' : undefined, rows: live.stuck, detail: (row) => (row.question ? `Q${row.question}` : '') },
    { key: 'elsewhere', label: 'On other work', value: live.elsewhere.length, rows: live.elsewhere },
    { key: 'offline', label: 'Not signed in', value: live.notConnected.length + live.away.length, rows: [...live.notConnected, ...live.away] },
  ] : [];
  const gradeItems = grades ? [
    { key: 'notStarted', label: 'Not started', value: grades.notStarted.length, tone: grades.notStarted.length ? 'warning' : undefined, rows: grades.notStarted },
    { key: 'inProgress', label: 'In progress', value: grades.inProgress.length, rows: grades.inProgress, detail: (row) => `${row.attempted}/${row.total} answered` },
    { key: 'complete', label: 'Complete', value: grades.complete.length, tone: 'success', rows: grades.complete, detail: (row) => (row.score === null ? '' : `${row.score}%`) },
    { key: 'below', label: `Below ${PASSING_DISPLAY_THRESHOLD}%`, value: grades.belowThreshold.length, tone: grades.belowThreshold.length ? 'danger' : undefined, rows: grades.belowThreshold, detail: (row) => (row.state === 'complete' ? `${row.score}%` : `${row.creditOnAttempted}% on ${row.attempted} answered`) },
  ] : [];
  const openLive = liveItems.find((item) => item.key === liveKey);
  const openGrade = gradeItems.find((item) => item.key === gradeKey);

  return (
    <div className="tw-drawer-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}>
      <Dialog as="aside" ref={panelRef} className="tw-drawer" onClose={closeIfTopLayer} initialFocusRef={closeRef} aria-labelledby="assignment-hub-title" data-assignment-hub={assignment.id}>
        {/* role="none": the top of a dialog, not the page's banner (a page has one; the app's own header is it). */}
        <header className="tw-drawer__header" role="none">
          <div className="tw-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ minWidth: 0, flex: '1 1 auto' }}>
              <div className="tw-small tw-muted" style={{ fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Assignment</div>
              <h2 id="assignment-hub-title" className="tw-drawer__title">{assignment.title || 'Untitled assignment'}</h2>
            </div>
            <button ref={closeRef} type="button" className="tw-btn tw-btn--sm" onClick={onClose} aria-label="Close assignment details">Close</button>
          </div>
          <div className="tw-row" style={{ gap: 6 }}>
            <span className="tw-pill" data-tone={status.tone}>{status.label}</span>
            <span className="tw-pill" data-tone={period.isCurrent ? 'primary' : 'neutral'}>{period.isCurrent ? period.label : `Previous: ${period.label}`}</span>
            {sections.length > 0 && <span className="tw-small tw-muted">{sections.join(' · ')}</span>}
          </div>
          <div className="tw-small tw-muted">
            {lifecycle.releaseAt ? `Opens ${formatDateTime(assignment.releaseAt || assignment.releaseDate)} · ` : ''}
            Due {formatDateTime(assignment.dueAt || assignment.dueDate)}
            {lifecycle.lateDueAt && lifecycle.dueAt && lifecycle.lateDueAt.getTime() !== lifecycle.dueAt.getTime() ? ` · Late until ${formatDateTime(assignment.lateDueAt || assignment.lateDueDate)}` : ''}
          </div>
          {assignedClasses.length > 1 && (
            <div className="tw-row" role="group" aria-label="Class">
              {assignedClasses.map((entry) => (
                <button key={entry.classId} type="button" className="tw-chip" aria-pressed={entry.classId === classId} onClick={() => { setClassId(entry.classId); setLiveKey(null); setGradeKey(null); }}>
                  {entry.name || entry.period}
                </button>
              ))}
            </div>
          )}
          {assignedClasses.length === 1 && classRecord && (
            <div className="tw-small">
              Class: {onOpenClass
                ? <button type="button" className="tw-link" onClick={() => onOpenClass({ classId: classRecord.classId, classPeriod: classRecord.period || null })}>{classLabel}</button>
                : <strong>{classLabel}</strong>}
            </div>
          )}
        </header>

        <div className="tw-drawer__body">
          <nav className="tw-row" aria-label="Go to">
            {onOpenGrades && classContext && <button type="button" className="tw-btn tw-btn--primary" onClick={() => onOpenGrades(classContext.classId, assignment.id)}>Grades{assignedClasses.length > 1 ? ` · ${classLabel}` : ''}</button>}
            {onOpenLive && classContext && <button type="button" className="tw-btn" onClick={() => onOpenLive(classContext, assignment.id)}>Live view</button>}
            {onOpenExport && assignedClasses.length > 0 && <button type="button" className="tw-btn" onClick={() => onOpenExport({ classIds: classContext ? [classContext.classId] : [], assignmentId: assignment.id })}>Export grades</button>}
            {/* A Test Cycle's grades live in its results: release, corrections,
                retests and the recorded grade. One click from the assignment. */}
            {onOpenTestCycleResults && isTestCycleAssignment(assignment) && <button type="button" className="tw-btn tw-btn--primary" onClick={() => onOpenTestCycleResults(assignment)}>Test results &amp; release</button>}
            {onPreview && <button type="button" className="tw-btn" onClick={() => onPreview(assignment)}>View as student</button>}
            {/* In the flow, not a floating popover: a popover anchored to a
                button that wraps to the left edge was cut off on tablets. */}
            <details className="tw-more">
              <summary className="tw-btn">More…</summary>
              <div className="tw-more__items">
                {onEditDates && <button type="button" className="tw-btn tw-btn--sm" onClick={() => onEditDates(assignment)}>Dates &amp; classes</button>}
                {onPrint && <button type="button" className="tw-btn tw-btn--sm" onClick={() => onPrint(assignment)}>Print / answer key</button>}
                {onEditSetup && <button type="button" className="tw-btn tw-btn--sm" onClick={() => onEditSetup(assignment)}>Review / edit setup</button>}
                {onEditQuestions && <button type="button" className="tw-btn tw-btn--sm" onClick={() => onEditQuestions(assignment)}>Edit questions</button>}
              </div>
            </details>
          </nav>

          {othersClasses.length > 0 && (
            <div className="tw-notice">Assigned to {othersClasses.map((entry) => entry.name || entry.period || 'a class').join(', ')}, taught by another teacher. Its students, grades and live activity are for that teacher, and only a teacher of a class that has it can change it.</div>
          )}
          {!assignedClasses.length && !othersClasses.length && (
            <div className="tw-notice">This is a Library copy — it is not assigned to a class yet, so there are no students, grades or live activity. Use “Dates &amp; classes” to assign it.</div>
          )}

          {(() => {
            const controls = classContext && (pastLesson ? (
              <details className="tw-disclosure" aria-label={`Open ${assignment.title} again today`}>
                <summary>Use it again today <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>open its Warm-Up or DOL for {classLabel}</span></summary>
                <div className="tw-disclosure__body">
                  <AssignmentLessonRows lesson={lesson} classContext={classContext} classLabel={classLabel} schedule={classSchedule} nowValue={nowValue} handlers={handlers} busy={busy} />
                </div>
              </details>
            ) : (
              <section className="tw-stack" style={{ gap: 8 }} aria-labelledby="assignment-hub-now">
                <h3 id="assignment-hub-now" className="tw-card__title">Right now in {classLabel}</h3>
                <AssignmentLessonRows lesson={lesson} classContext={classContext} classLabel={classLabel} schedule={classSchedule} nowValue={nowValue} handlers={handlers} busy={busy} />
              </section>
            ));

            const liveSection = live && (!pastLesson || live.workingHere.length > 0) && (
              <section className="tw-stack" style={{ gap: 8 }} aria-labelledby="assignment-hub-live">
                <h3 id="assignment-hub-live" className="tw-card__title">Students · live now <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>{live.total} in class</span></h3>
                <StatGroup items={liveItems} openKey={liveKey} setOpenKey={setLiveKey} label="Live student counts" />
                {openLive && <div className="tw-card tw-card--muted"><NameList rows={openLive.rows} detail={openLive.detail} onOpenStudent={onOpenStudent} /></div>}
              </section>
            );

            const classProgress = classContext && (
              <section className="tw-stack" style={{ gap: 8 }} aria-labelledby="assignment-hub-progress">
                <h3 id="assignment-hub-progress" tabIndex={-1} className="tw-card__title">
                  Progress &amp; grades
                  {grades?.average !== null && grades?.average !== undefined && <span className="tw-small tw-muted" style={{ fontWeight: 600 }}> · average {grades.average}% for the {grades.averageOf} who finished</span>}
                </h3>
                {grades ? (
                  <>
                    <StatGroup items={gradeItems} openKey={gradeKey} setOpenKey={setGradeKey} label="Assignment progress counts" />
                    {openGrade && <div className="tw-card tw-card--muted"><NameList rows={openGrade.rows} detail={openGrade.detail} onOpenStudent={onOpenStudent} onOpenStudentWork={openWork} /></div>}
                    {!hasGradeRecords && fetched?.at && (
                      <div className="tw-small tw-muted">
                        As of {clock(fetched.at)} · <button type="button" className="tw-link" disabled={fetched.loading} onClick={loadGrades}>{fetched.loading ? 'Refreshing…' : 'Refresh'}</button>
                        {fetched.notOpened > 0 && <div role="status">{notOpenedSentence(fetched.notOpened)}</div>}
                      </div>
                    )}
                  </>
                ) : onLoadClassGrades ? (
                  <div className="tw-notice">
                    <div>This live screen keeps grades out of memory so it stays fast during class. Load them for {classLabel} when you need them.</div>
                    <div className="tw-row" style={{ marginTop: 8 }}>
                      <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" disabled={Boolean(fetched?.loading)} onClick={loadGrades}>
                        {fetched?.loading ? 'Loading…' : `Show progress for ${classLabel}`}
                      </button>
                      {fetched?.error && <span className="tw-small" role="alert">Could not load: {fetched.error}</span>}
                    </div>
                  </div>
                ) : (
                  <div className="tw-notice">
                    Completion and scores load with the gradebook, so this live screen stays fast during class.
                    {onOpenGrades && <> <button type="button" className="tw-link" onClick={() => onOpenGrades(classContext.classId, assignment.id)}>Open grades for {classLabel}</button></>}
                  </div>
                )}
              </section>
            );

            const progressSection = globalThis.__NOTES_PROGRESS__ && classContext && assignment.classworkNotes?.on === true
              ? <>{classProgress}<Suspense fallback={null}><NotesProgress key={`${assignment.id}|${classContext.classId}`} assignmentId={assignment.id} classId={classContext.classId} classLabel={classLabel} roster={roster} nameOf={nameOf} /></Suspense></>
              : classProgress;

            const gradeRecordsById = hasGradeRecords
              ? Object.fromEntries(roster.map((student) => [student.id, student]))
              : fetched?.students
                ? Object.fromEntries(fetched.students.map((student) => [student.id, student]))
                : null;
            const supportsSection = classContext && teacherEmail && (
              <AssignmentSupportLayer
                assignment={assignment}
                classContext={classContext}
                roster={roster}
                gradeRecordsById={gradeRecordsById}
                teacherEmail={teacherEmail}
                nameOf={nameOf}
                onOpenStudent={onOpenStudent}
                nowValue={nowValue}
              />
            );

            const recoverySection = !isTestCycleAssignment(assignment) && (
              <AssignmentRecoverySection
                assignment={assignment}
                classContext={classContext}
                classLabel={classLabel}
                gradeStudents={hasGradeRecords ? roster : fetched?.students || null}
                notOpened={hasGradeRecords ? 0 : fetched?.notOpened || 0}
                onLoadClassGrades={onLoadClassGrades}
                schedule={classSchedule}
                nowValue={nowValue}
                nameOf={nameOf}
                onOpenStudent={onOpenStudent}
                onRecoveryUpgraded={onRecoveryUpgraded}
              />
            );

            // Recovery follows the core layers and Supports: it never changes
            // what the hub leads with.
            return pastLesson
              ? <>{progressSection}{liveSection}{controls}{supportsSection}{recoverySection}</>
              : <>{controls}{liveSection}{progressSection}{supportsSection}{recoverySection}</>;
          })()}
        </div>
      </Dialog>
    </div>
  );
}
