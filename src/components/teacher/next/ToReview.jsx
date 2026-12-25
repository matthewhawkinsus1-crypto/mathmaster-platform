/*
 * GRADING → TO REVIEW (docs/plans/2026-12-07-teacher-view-redesign.md,
 * section 2; audit finding 9).
 *
 * One queue for what waits on the teacher's judgement about student work:
 *
 *   Integrity reviews   every open one, all classes or the top bar's class.
 *                       "Open work" lands on that student's work on that
 *                       assignment, where the consequence form is (closed
 *                       until asked for). "Close review" is the classic
 *                       button: the same event Student Support records.
 *   Held Recoveries     submitted Recoveries MathMaster could not grade: the
 *                       grade waits, here and in TEAMS, until the teacher
 *                       decides. Listed once the full records are here.
 *   Late answers        answers that arrived after an assignment closed and
 *                       wait for the teacher to count them or not.
 *   Questions           what students left outside class ("Ask my teacher"):
 *                       the same panel as Home, with the same rule (a count
 *                       only while a class is in session).
 *   Not finishing       students who finished under half of the lessons
 *                       already due (useUnfinishedDueWork.js). Not drawn when
 *                       there is nobody to name and nothing was left unread.
 *   Productivity, notes the classic Student Support panel for one class,
 *                       folded: its own review and note tools, unchanged.
 *                       Opening it reads that class's session summaries
 *                       (useClassSessionSummaries.js), which the workspace
 *                       does not stream here.
 *   Completed           the Action Center's completed rows, folded.
 *   Restore work        the classic Submission recovery tool, folded.
 *
 * The late answers are asked of the server, as on the classic Home. Everything
 * else is what Home reads (the same props).
 */
import { useMemo, useState, useSyncExternalStore } from 'react';
// Through the classic Home's module, as the new Home takes it (see NewTeacherHome.jsx).
import { StudentQuestionsPanel } from '../../../TeacherHome.jsx';
import StudentSupportDashboard from '../StudentSupportDashboard.jsx';
import { LateAnswersPanel, StudentPersistenceRecoveryPanel } from '../../../app/teacher/teacherPanels.js';
import { assignmentIsForStudent } from '../../../assignmentLifecycle.js';
import { classIdsForTeacher, studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { STUDENT_NAME_UNAVAILABLE, buildStudentIdentityIndex, formatStudentName } from '../../../platform/studentName.js';
import { rosterStudentNameForStorage } from '../../../platform/teacher/teacherRosterSummary.js';
import { buildHomeDay, classInSession, gradingWaiting } from '../../../platform/teacher/nextView/homeModel.js';
import { actionQueue, closeReviewRecord, completedActions, heldRecoveries, integrityQueue, markedOn } from '../../../platform/teacher/nextView/toReviewModel.js';
import { districtSwitchOn, placeForTab } from '../../../platform/teacher/nextView/teacherPlaces.js';
import { dueWorkLine } from '../../../platform/teacher/nextView/unfinishedDueWork.js';
import useClassSessionSummaries from './useClassSessionSummaries.js';
import useUnfinishedDueWork from './useUnfinishedDueWork.js';
import useWaitingRead from './useWaitingRead.js';
import { StudentRecordsNote } from '../StudentRecordsGate.jsx';
import { failedRead, subscribeFailedReads } from '../../../platform/teacher/failedReads.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

const COMPLETED_SHOWN = 25;

export default function ToReview({ homeProps, studentControls = null, onOpenStudentWork, actionItems = [], actionItemsLoading = false, recordsMode = 'full', onOpenAction, onOpenTab }) {
  const {
    allStudents = [], assignments = [], classes = [], classSchedule, nowValue = Date.now(), activeClassId = null,
    studentSupportEvents = [], needsAttention = [], needsAttentionAcademicCoverage = false, learningProfilesByStudentId = {},
    teacherEmail = '', isRootAdmin = false, onOpenStudent, onRecordStudentSupportEvent,
  } = homeProps;
  const [reported, setQuestions] = useState(null);
  // The panel's live list ended when it was refused: Try again draws the panel afresh.
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [closing, setClosing] = useState('');
  const [toolsOpen, setToolsOpen] = useState(false);
  const [allCompleted, setAllCompleted] = useState(false);
  const [allUnfinished, setAllUnfinished] = useState(false);
  const [recoveryClassId, setRecoveryClassId] = useState(activeClassId || '');
  const [recoveryAssignmentId, setRecoveryAssignmentId] = useState('');

  const classRecord = classes.find((entry) => entry.classId === activeClassId) || null;
  // Every event that opens or closes a review, of any age, asked of the server with its own query and a limit
  // (the read Home's count is made from: useWaitingRead.js); the live list is laid over it.
  const source = useWaitingRead({ teacherEmail, liveEvents: studentSupportEvents, withQuestions: true });
  const questions = source.questions(reported);
  // The Retest and Recovery follow-ups are the workspace's read; null unless it failed.
  const askRetestsAgain = useSyncExternalStore(subscribeFailedReads, () => failedRead('retests'), () => null);
  const recordsFailed = recordsMode === 'failed';
  const queue = useMemo(
    () => integrityQueue({ supportEvents: source.events, students: allStudents, classes, classId: activeClassId }),
    [source.events, allStudents, classes, activeClassId],
  );
  const day = useMemo(() => buildHomeDay({ classes, students: allStudents, classSchedule, nowValue }), [classes, allStudents, classSchedule, nowValue]);
  const inSession = Boolean(classInSession(day, activeClassId));
  const reviews = source.status;
  const waiting = gradingWaiting({ needsYou: queue.map(() => ({ kind: 'integrity' })), questions, reviews, reviewsComplete: source.eventsComplete });
  const actions = useMemo(() => actionQueue({ items: actionItems, classId: activeClassId }), [actionItems, activeClassId]);
  const completed = useMemo(() => completedActions({ items: actionItems, classId: activeClassId }), [actionItems, activeClassId]);
  const sessions = useClassSessionSummaries({ teacherEmail, classId: classRecord?.classId || null, open: toolsOpen });
  const nameOf = (studentId) => {
    const student = allStudents.find((entry) => entry.id === studentId);
    return (student && formatStudentName(student)) || STUDENT_NAME_UNAVAILABLE;
  };
  const classRoster = useMemo(
    () => (classRecord ? studentsInClass({ students: allStudents, classes, classId: classRecord.classId, classPeriod: classRecord.period || null }) : []),
    [classRecord, allStudents, classes],
  );
  const held = useMemo(
    () => (actionItemsLoading ? [] : heldRecoveries({ students: allStudents, assignments, classes, classId: activeClassId })),
    [actionItemsLoading, allStudents, assignments, classes, activeClassId],
  );
  const identityIndex = useMemo(() => buildStudentIdentityIndex(allStudents), [allStudents]);

  const closeReview = async (row) => {
    if (!onRecordStudentSupportEvent || closing) return;
    setClosing(row.key);
    try {
      await onRecordStudentSupportEvent(closeReviewRecord(row, {
        studentName: rosterStudentNameForStorage({ studentId: row.studentId, students: allStudents, historicalName: row.review.studentName }),
      }));
    } finally {
      setClosing('');
    }
  };

  // Restore work: the classes this teacher may recover for, as the classic Home lists them.
  const ownClassIds = new Set(classIdsForTeacher(classes, teacherEmail));
  const recoveryClasses = classes.filter((entry) => entry?.classId && entry.status !== 'archived' && (isRootAdmin || ownClassIds.has(entry.classId)));
  // Late answers: the class in the top bar, or every class of this teacher's own and, for the administrator, the students in none.
  const lateClassIds = classRecord ? [classRecord.classId] : recoveryClasses.filter((entry) => ownClassIds.has(entry.classId)).map((entry) => entry.classId).slice(0, 30);
  const { rows: unfinished, unread: excusedUnread } = useUnfinishedDueWork({
    ready: needsAttentionAcademicCoverage, students: allStudents, classes, classIds: lateClassIds, assignments, nowValue, studentControls,
  });
  const recoveryClass = recoveryClasses.find((entry) => entry.classId === recoveryClassId) || null;
  const recoveryAssignments = recoveryClass
    ? assignments.filter((assignment) => assignmentIsForStudent(assignment, { classId: recoveryClass.classId }))
    : [];

  return (
    <div className="tn-home">
      <div className="tn-home__head">
        <h2 className="tn-home__title">To review</h2>
        <span className="tw-muted tw-small">{classRecord ? classRecord.name : 'All classes'}</span>
      </div>

      <section aria-labelledby="tn-review-integrity" className="tn-needs">
        <h3 id="tn-review-integrity" className="tn-needs__title">
          Integrity reviews {reviews === 'ready' && <span className="tw-muted">({queue.length}{source.eventsComplete ? '' : '+'})</span>}
        </h3>
        <details className="tn-help">
          <summary>How this works</summary>
          <p>A review you opened and have not closed. {districtSwitchOn('gradebookSync') && 'While it is open, TEAMS does not raise that student\u2019s grade for that assignment. '}Open the work to decide; apply a 0 there, or close the review here with no consequence.</p>
        </details>
        {reviews === 'loading' && <p role="status" className="tn-empty">{source.slow ? 'Still loading…' : 'Checking reviews…'}</p>}
        {reviews === 'failed' && <p role="alert" className="tn-empty">Reviews could not be read. <button type="button" className="tw-link" onClick={source.reload}>Try again</button></p>}
        {/* "None" only when the server answered and the read was not cut at its limit. */}
        {reviews === 'ready' && source.eventsComplete && queue.length === 0 && <p className="tn-empty">No integrity review is open{classRecord ? ' in this class' : ''}.</p>}
        {reviews === 'ready' && !source.eventsComplete && (
          <p role="status" className="tn-empty">{queue.length === 0 ? 'None is open among the newest records. ' : ''}The oldest review records were not read, so an older review may be missing.</p>
        )}
        <ul className="tn-needs__list">
          {queue.map((row) => (
            <li key={row.key} className="tn-needs__row">
              <span className="tn-needs__what">
                <button type="button" className="tw-link" onClick={() => onOpenStudent && onOpenStudent(row.studentId)}><strong>{nameOf(row.studentId)}</strong></button>
                <span> · {row.assignmentTitle}</span>
                <span className="tw-muted">{row.className ? ` · ${row.className}` : ''}{markedOn(row.markedAt) ? ` · marked ${markedOn(row.markedAt)}` : ''}</span>
              </span>
              <span className="tw-row">
                <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" onClick={() => onOpenStudentWork(row.target.classId, row.target.assignmentId, row.target.studentId)}>Open work</button>
                <button type="button" className="tw-btn tw-btn--sm" disabled={Boolean(closing) || !onRecordStudentSupportEvent} onClick={() => closeReview(row)}>
                  {closing === row.key ? 'Closing…' : 'Close review'}
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {(held.length > 0 || actionItemsLoading) && (
        <section aria-labelledby="tn-review-held" className="tn-needs">
          <h3 id="tn-review-held" className="tn-needs__title">Held Recoveries {!actionItemsLoading && <span className="tw-muted">({held.length})</span>}</h3>
          {recordsFailed ? <StudentRecordsNote mode={recordsMode} /> : actionItemsLoading && <p role="status" className="tn-empty">Checking Recoveries…</p>}
          {held.length > 0 && <p className="tw-small tw-muted" style={{ margin: 0 }}>The Recovery is done, but MathMaster could not grade a question in it. The first grade stands, and is not sent, until you decide.</p>}
          <ul className="tn-needs__list">
            {held.map((row) => (
              <li key={row.key} className="tn-needs__row">
                <span className="tn-needs__what">
                  <button type="button" className="tw-link" onClick={() => onOpenStudent && onOpenStudent(row.studentId)}><strong>{nameOf(row.studentId)}</strong></button>
                  <span> · {row.assignmentTitle} · {row.work}</span>
                  <span className="tw-muted">{row.className ? ` · ${row.className}` : ''}</span>
                </span>
                <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" onClick={() => onOpenStudentWork(row.classId, row.assignmentId, row.studentId)}>Open work</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <LateAnswersPanel classIds={lateClassIds} noClass={isRootAdmin && !classRecord} students={allStudents} classes={classes} identityIndex={identityIndex} assignments={assignments} />

      <section aria-labelledby="tn-review-questions" className="tn-needs">
        <h3 id="tn-review-questions" className="tn-needs__title">Questions from students</h3>
        {/* The questions' own status: the reviews' is said in their own section above (finding 10). */}
        {waiting.questionStatus === 'loading' && <p role="status" className="tn-empty">{source.questionsSlow ? 'Still loading…' : 'Checking questions…'}</p>}
        {waiting.questionStatus === 'failed' && <p role="alert" className="tn-empty">Questions could not be read. <button type="button" className="tw-link" onClick={() => { source.reload(); if (reported?.status === 'failed') setQuestionsAsked((value) => value + 1); }}>Try again</button></p>}
        {waiting.questionStatus === 'ready' && waiting.questions === 0 && <p className="tn-empty">No question is waiting.</p>}
        <StudentQuestionsPanel
          withheld={inSession}
          key={questionsAsked}
          teacherEmail={teacherEmail}
          students={allStudents}
          assignments={assignments}
          onOpenStudent={onOpenStudent}
          onWaiting={setQuestions}
        />
      </section>

      {(actions.retests.length > 0 || askRetestsAgain || (actionItemsLoading && !recordsFailed)) && (
        <section aria-labelledby="tn-review-retests" className="tn-needs">
          <h3 id="tn-review-retests" className="tn-needs__title">Retest and Recovery follow-ups {!askRetestsAgain && (actions.retests.length > 0 || !actionItemsLoading) && <span className="tw-muted">({actions.retests.length})</span>}</h3>
          {askRetestsAgain && <p role="alert" className="tn-empty">Retest and Recovery follow-ups could not be read. <button type="button" className="tw-link" onClick={() => askRetestsAgain()}>Try again</button></p>}
          {!askRetestsAgain && actionItemsLoading && actions.retests.length === 0 && <p role="status" className="tn-empty">Checking follow-ups…</p>}
          <ul className="tn-needs__list">
            {actions.retests.map((item) => (
              <li key={item.id} className="tn-needs__row">
                <span className="tn-needs__what">
                  <strong>{item.studentName || item.title}</strong>
                  <span>{item.studentName ? ` · ${item.title}` : ''}</span>
                  <span className="tw-muted">{item.classLabel ? ` · ${item.classLabel}` : ''}{item.summary ? ` · ${item.summary}` : ''}</span>
                </span>
                <button type="button" className="tw-btn tw-btn--sm" onClick={() => onOpenAction(item)}>Open</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(unfinished.length > 0 || excusedUnread) && (
        <section aria-labelledby="tn-review-unfinished" className="tn-needs">
          <h3 id="tn-review-unfinished" className="tn-needs__title">Not finishing enough work {unfinished.length > 0 && <span className="tw-muted">({unfinished.length}{excusedUnread ? '+' : ''})</span>}</h3>
          {excusedUnread && <p role="status" className="tn-empty">Not checked: excused work could not be read.</p>}
          {unfinished.length > 0 && <p className="tw-small tw-muted" style={{ margin: 0 }}>Counts only lessons already due.</p>}
          {unfinished.length > 0 && <ul className="tn-needs__list">
            {(allUnfinished ? unfinished : unfinished.slice(0, COMPLETED_SHOWN)).map((row) => (
              <li key={row.studentId} className="tn-needs__row">
                <span className="tn-needs__what">
                  <button type="button" className="tw-link" onClick={() => onOpenStudent && onOpenStudent(row.studentId)}><strong>{nameOf(row.studentId)}</strong></button>
                  <span> · {dueWorkLine(row)}</span>
                </span>
              </li>
            ))}
          </ul>}
          {unfinished.length > COMPLETED_SHOWN && (
            <button type="button" className="tw-link" onClick={() => setAllUnfinished((value) => !value)}>
              {allUnfinished ? 'Show fewer' : `Show all ${unfinished.length}`}
            </button>
          )}
        </section>
      )}

      {(actions.elsewhere.length > 0 || actions.bookkeeping > 0) && (
        <section aria-labelledby="tn-review-elsewhere" className="tn-needs">
          <h3 id="tn-review-elsewhere" className="tn-needs__title">Waiting in other places</h3>
          <ul className="tn-needs__list">
            {actions.elsewhere.map((group) => (
              <li key={group.id} className="tn-needs__row">
                <span className="tn-needs__what"><strong>{group.count}</strong> {group.label}</span>
                <button type="button" className="tw-btn tw-btn--sm" onClick={() => onOpenTab(group.tab)}>{group.action}</button>
              </li>
            ))}
            {actions.bookkeeping > 0 && (
              <li className="tn-needs__row">
                <span className="tn-needs__what tw-muted">{actions.bookkeeping} grade-export record{actions.bookkeeping === 1 ? '' : 's'} not marked uploaded (bookkeeping for the CSV files)</span>
                <button type="button" className="tw-btn tw-btn--sm" onClick={() => onOpenTab('gradeTransfer')}>Open {placeForTab('gradeTransfer').label}</button>
              </li>
            )}
          </ul>
        </section>
      )}

      <details className="tn-fold" onToggle={(event) => setToolsOpen(event.currentTarget.open)}>
        <summary>Productivity review and notes <span className="tw-small tw-muted tn-fold__rule">{classRecord ? classRecord.name : 'choose a class in the top bar'}</span></summary>
        {/* Not drawn before the sessions are read: its "No recent session meets the threshold" is a claim about them. */}
        {classRecord && (sessions.status === 'idle' || sessions.status === 'loading') && <p role="status" className="tn-empty">Reading recent sessions…</p>}
        {classRecord && sessions.status === 'failed' && <p role="alert" className="tn-empty">Recent sessions could not be read, so the productivity review below is not complete. <button type="button" className="tw-link" onClick={sessions.reload}>Try again</button></p>}
        {!classRecord && <p className="tn-empty">These tools work on one class. Choose a class in the top bar.</p>}
        {classRecord && (sessions.status === 'ready' || sessions.status === 'failed') && (
          <StudentSupportDashboard
            students={classRoster}
            profilesByStudentId={learningProfilesByStudentId}
            needsAttention={needsAttention}
            supportEvents={studentSupportEvents}
            sessionSummaries={sessions.summaries}
            sessionsRead={sessions.status === 'ready'}
            classId={classRecord.classId}
            classPeriod={classRecord.period || null}
            nowValue={nowValue}
            onOpenStudent={onOpenStudent}
            onRecordEvent={onRecordStudentSupportEvent}
          />
        )}
      </details>

      {(completed.rows.length > 0 || completed.bookkeeping > 0) && (
        <details className="tn-fold">
          <summary>Completed <span className="tw-small tw-muted tn-fold__rule">{completed.rows.length}</span></summary>
          <ul className="tn-needs__list">
            {(allCompleted ? completed.rows : completed.rows.slice(0, COMPLETED_SHOWN)).map((item) => (
              <li key={item.id} className="tn-needs__row">
                <span className="tn-needs__what">
                  <strong>{item.studentId ? nameOf(item.studentId) : item.studentName || item.title}</strong>
                  <span>{item.studentId || item.studentName ? ` · ${item.title}` : ''}</span>
                  <span className="tw-muted">{item.classLabel ? ` · ${item.classLabel}` : ''}{item.summary ? ` · ${item.summary}` : ''}</span>
                </span>
                <button type="button" className="tw-btn tw-btn--sm" onClick={() => onOpenAction(item)}>Open</button>
              </li>
            ))}
          </ul>
          {completed.rows.length > COMPLETED_SHOWN && (
            <button type="button" className="tw-link" onClick={() => setAllCompleted((value) => !value)}>
              {allCompleted ? 'Show fewer' : `Show all ${completed.rows.length}`}
            </button>
          )}
          {completed.bookkeeping > 0 && <p className="tn-empty">{completed.bookkeeping} grade-export record{completed.bookkeeping === 1 ? ' was' : 's were'} marked uploaded.</p>}
        </details>
      )}

      <details className="tn-fold">
        <summary>Restore a student&apos;s saved work <span className="tw-small tw-muted tn-fold__rule">a tool, for when work went missing</span></summary>
        <div className="tw-row" style={{ alignItems: 'end' }}>
          <label className="tw-small" style={{ display: 'grid', gap: 4, fontWeight: 800 }}>
            Class
            <select className="tw-select" value={recoveryClassId} onChange={(event) => { setRecoveryClassId(event.target.value); setRecoveryAssignmentId(''); }}>
              <option value="">Select a class…</option>
              {recoveryClasses.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.name || entry.period || entry.classId}</option>)}
            </select>
          </label>
          <label className="tw-small" style={{ display: 'grid', gap: 4, fontWeight: 800 }}>
            Assignment
            <select className="tw-select" value={recoveryAssignmentId} disabled={!recoveryClass} onChange={(event) => setRecoveryAssignmentId(event.target.value)}>
              <option value="">Select an assignment…</option>
              {recoveryAssignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.title || assignment.id}</option>)}
            </select>
          </label>
        </div>
        {recoveryClass && recoveryAssignmentId && (
          <StudentPersistenceRecoveryPanel
            key={`${recoveryClass.classId}::${recoveryAssignmentId}`}
            assignmentId={recoveryAssignmentId}
            classId={recoveryClass.classId}
            assignmentTitle={recoveryAssignments.find((assignment) => assignment.id === recoveryAssignmentId)?.title || ''}
            className={recoveryClass.name || recoveryClass.period || ''}
            studentIdentityIndex={identityIndex}
          />
        )}
      </details>
    </div>
  );
}
