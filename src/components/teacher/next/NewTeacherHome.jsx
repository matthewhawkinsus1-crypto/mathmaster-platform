/*
 * THE NEW HOME (docs/plans/2026-12-07-teacher-view-redesign.md, section 3.7;
 * audit finding 1).
 *
 * Outside class: the day, the four daily jobs (each one click away) and the
 * short list of what needs the teacher. No student tiles.
 *
 * In class: the class in session, its lesson strip (the same
 * ClassLessonControls the class page draws), four counts, and one line for
 * each student who needs the teacher. Everyone else is one press away.
 *
 * THE LIVE ROOM is the classic Home, whole (tiles, Walkthrough, Attention,
 * Spotlight, projector tiles, attendance, Class Points): `TeacherHome` drawn
 * as it is, with every prop the workspace gives it. Nothing in it is
 * re-made here, so its privacy rules (what the projector may show) are the
 * ones already in force. A "Live view" link from another screen opens it.
 *
 * It reads what the workspace already holds on Home. Late answers are asked of
 * the server, and only while no class is in session.
 */
import { useEffect, useMemo, useState } from 'react';
import ClassLessonControls from '../ClassLessonControls.jsx';
import { ClassPointsAwardDialog } from '../../../app/teacher/teacherPanels.js';
import { drawnPanel } from '../../../app/teacher/onDemandCode.js';
import { projectClassLessons } from '../../../platform/teacher/classLessonControls.js';
import { classIdsForTeacher, studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { STUDENT_NAME_UNAVAILABLE, formatStudentName } from '../../../platform/studentName.js';
import {
  ROOM_FILTER, attentionRows, buildHomeDay, buildHomeJobs, buildHomeRoom, buildNeedsYou, classInSession, classesWithoutBells, gradingWaiting, needsYouEmptyLine, roomRowsFor,
} from '../../../platform/teacher/nextView/homeModel.js';
import { withLeftLessons } from '../../../platform/teacher/leftTheLesson.js';
import { liveToday, startOfDay, testOpenLine } from '../../../platform/teacher/liveAttendance.js';
import { walkthroughAssignmentsForClass } from '../../../platform/assignments/assignmentAvailability.js';
import { teamsHomeSummary } from '../../../platform/teacher/nextView/teamsHomeModel.js';
import { DISTRICT_WORDS } from '../../../platform/teacher/nextView/districtWords.js';
import { districtSwitchOn, isTestClass } from '../../../platform/teacher/nextView/teacherPlaces.js';
import useTeamsSyncStates from './useTeamsSyncStates.js';
import { db } from '../../../firebase.js';
import { watchWaitingQuestions } from '../../../platform/teacher/nextView/waitingReads.js';
import useWaitingRead, { useServerRead } from './useWaitingRead.js';
import useWaitedTooLong from './useWaitedTooLong.js';
import PresenceNote, { usePresenceFailed, usePresenceWaiting } from '../PresenceNote.jsx';
import { useUnreadSetting } from '../SettingUnread.jsx';
import { listLateAnswers } from '../../../services/persistenceRecoveryService.js';
import { lateAnswerStudentIds, lateWorkWaiting } from '../../../platform/teacher/lateAnswers.js';
import useRetestFollowUps from './useRetestFollowUps.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

const NO_CLASS_IDS = Object.freeze([]);

const clock = (ms) => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const greeting = (now) => {
  const hour = now.getHours();
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
};
const NEEDS_YOU_SHOWN = 5;

// The classic Home's file (the Live room; the questions panel and the alert list, taken through it): fetched
// when one of the three is first drawn, not with this Home. The panel is taken from there because, imported
// from anywhere else, the store it shares with a student's page moved into a chunk of its own on every
// student's first load.
const classicHome = () => import('../../../TeacherHome.jsx');
const TeacherHome = drawnPanel(classicHome, 'This device is offline. The live room opens here once it is back online.');
const NeedsAttentionQueue = drawnPanel(() => classicHome().then((module) => ({ default: module.NeedsAttentionQueue })), 'This device is offline. The students are listed here once it is back online.');
const StudentQuestionsPanel = drawnPanel(() => classicHome().then((module) => ({ default: module.StudentQuestionsPanel })));

export default function NewTeacherHome({ homeProps, onOpenTab, onOpenStudentWork }) {
  const {
    allStudents = [], assignments = [], classes = [], allClasses = classes, classSchedule, nowValue = Date.now(), presenceById = {},
    needsAttention = [], needsAttentionAcademicCoverage = false, studentSupportEvents = [], studentSessionSummaries = [], activeClassId = null, teacherEmail = '', isRootAdmin = false, liveFocus = null, gradingPeriodSettings = null,
    onOpenStudent, onOpenAssignment, onSelectClass, onOpenAdministration, onOpenWeeklyPath, needsAttentionCompletionCoverage, needsAttentionWeeklyLine,
    onToggleWarmup, onToggleSectionAccess, onUnlockDOL, onGrantDOLAttempt, onDolControl,
    warmupControlBusyKey, sectionAccessBusyKey, dolUnlockBusyKey, dolAttemptGrantBusyKey, dolControlBusyKey,
  } = homeProps;
  const now = nowValue instanceof Date ? nowValue : new Date(nowValue);
  const askPresenceAgain = usePresenceFailed();
  const presenceWaiting = usePresenceWaiting();
  const presenceSlow = useWaitedTooLong(presenceWaiting ? 'loading' : 'ready');
  const presenceLine = presenceWaiting && !askPresenceAgain ? <p role="status" className="tn-empty">{presenceSlow ? 'Still loading who is working…' : 'Checking who is working…'}</p> : null;
  const readBellsAgain = useUnreadSetting('classSchedule');
  const [room, setRoom] = useState(Boolean(liveFocus?.nonce));
  const [filter, setFilter] = useState(ROOM_FILTER.NEEDS_YOU);
  const [showAllNeeds, setShowAllNeeds] = useState(false);
  const [awardStudent, setAwardStudent] = useState(null);

  // "Live view" from an assignment, a class page or the gradebook lands in the room.
  useEffect(() => { if (liveFocus?.nonce) setRoom(true); }, [liveFocus?.nonce]);

  const day = useMemo(
    () => buildHomeDay({ classes, students: allStudents, classSchedule, nowValue }),
    [classes, allStudents, classSchedule, nowValue],
  );
  const current = classInSession(day, activeClassId);
  const dayStartMs = startOfDay(now);
  const monitored = useMemo(
    () => withLeftLessons(allStudents.map((student) => ({ ...student, liveStatus: liveToday(presenceById[student.id], dayStartMs) })), studentSessionSummaries, current?.startMs),
    [allStudents, presenceById, dayStartMs, studentSessionSummaries, current?.startMs],
  );
  // The same list the live room offers; it changes on the minute (a release, a cutoff), not on every tick.
  const currentClassId = current?.classId || null;
  const minute = Math.floor(now.getTime() / 60_000);
  const openToClass = useMemo(
    () => (currentClassId ? walkthroughAssignmentsForClass({ assignments, classId: currentClassId, nowValue: minute * 60_000, gradingPeriodSettings }) : []),
    [assignments, currentClassId, minute, gradingPeriodSettings],
  );
  const testLine = testOpenLine(openToClass, currentClassId, current && { start: current.startMs, end: current.endMs }, now.getTime());
  const nothingOpen = testLine ? 'test' : Boolean(currentClassId) && openToClass.length === 0;
  const roomModel = useMemo(
    () => buildHomeRoom({ students: monitored, classes, classEntry: current, supportEvents: studentSupportEvents, nowValue, nothingOpen }),
    [monitored, classes, current, studentSupportEvents, nowValue, nothingOpen],
  );
  // What waits is read with its own queries, answered by the server (useWaitingRead.js): every open
  // integrity review and every family follow-up owed, of any age. The live support history is laid over it.
  const waiting = useWaitingRead({ teacherEmail, liveEvents: studentSupportEvents, withQuestions: true });
  // Answers that arrived after the close, asked for as To review asks: this teacher's own classes, the students
  // in them now, and for the administrator the students in no class.
  const lateClassIds = classIdsForTeacher(classes.filter((entry) => entry?.classId && entry.status !== 'archived'), teacherEmail).slice(0, 30).join('|');
  const lateStudentIds = useMemo(
    () => lateAnswerStudentIds({ students: allStudents, classes, classIds: lateClassIds ? lateClassIds.split('|') : [], noClass: isRootAdmin }).join('|'),
    [allStudents, classes, lateClassIds, isRootAdmin],
  );
  const [lateAsked, setLateAsked] = useState(0);
  const late = useServerRead(
    async () => (current || !(lateClassIds || isRootAdmin) ? {} : lateWorkWaiting(await listLateAnswers({
      classIds: lateClassIds ? lateClassIds.split('|') : [], studentIds: lateStudentIds ? lateStudentIds.split('|') : [], noClass: isRootAdmin,
    }))),
    [Boolean(current), lateClassIds, lateStudentIds, isRootAdmin, lateAsked],
  );
  const lateSlow = useWaitedTooLong(late.status);
  const needsYou = useMemo(
    () => buildNeedsYou({ lateWork: late, supportEvents: waiting.events, parentContacts: waiting.contacts, needsAttention, students: allStudents, classes, allClasses, isRootAdmin }),
    [late, waiting.events, waiting.contacts, needsAttention, allStudents, classes, allClasses, isRootAdmin],
  );
  // How many questions students left, live, for the Grading card, once the server has confirmed the count
  // (a first answer from the device's cache is not one). The panel below holds the questions themselves: it
  // is drawn from the first one that waits, or when they could not be read, and stays for the visit.
  const [reported, setQuestions] = useState(null);
  // The live list ended when it was refused: Try again opens it afresh.
  const [questionsAsked, setQuestionsAsked] = useState(0);
  useEffect(() => { setQuestions(null); return watchWaitingQuestions({ db, teacherEmail, onReport: setQuestions }); }, [teacherEmail, questionsAsked]);
  const asking = reported?.count > 0 || reported?.status === 'failed';
  const [panel, setPanel] = useState(false);
  useEffect(() => { if (asking) setPanel(true); }, [asking]);
  const [attentionOpen, setAttentionOpen] = useState(false);
  const questions = waiting.questions(reported);
  // The Retest and Recovery follow-ups To review lists: read here too, so the card counts what that screen shows.
  const retests = useRetestFollowUps({ assignments, students: allStudents, classes, teacherEmail });
  const said = {
    needsYou, questions, reviews: waiting.status, reviewsComplete: waiting.eventsComplete, followUpsComplete: waiting.complete,
    slow: waiting.slow, questionsSlow: waiting.questionsSlow, retests, late: { ...late, slow: lateSlow },
    // Home holds the light roster, so a held Recovery (listed in To review) is not known here.
    heldKnown: false,
  };
  // The gradebook sync, class by class, for the teacher's own real classes: asked once Home has
  // drawn, kept for the visit and shared with the TEAMS place, and asked again when the teacher
  // comes back to the page (./useTeamsSyncStates.js).
  const syncClassIds = useMemo(
    () => classIdsForTeacher(classes.filter((entry) => entry?.status !== 'archived' && !isTestClass(entry)), teacherEmail),
    [classes, teacherEmail],
  );
  // A district with no gradebook sync is asked nothing about one (the server would refuse).
  const teamsRead = useTeamsSyncStates(districtSwitchOn('gradebookSync') ? syncClassIds : NO_CLASS_IDS);
  const teams = teamsHomeSummary({ ...teamsRead, now: now.getTime(), gradebookName: DISTRICT_WORDS.gradebookName });
  const jobs = buildHomeJobs({ day, ...said, teams }).map((job) => (job.id === 'class' && readBellsAgain ? { ...job, line: 'The bell schedule could not be read' } : job));
  const grading = gradingWaiting(said);
  const emptyLine = needsYouEmptyLine({ needsYou, grading, academicCoverage: needsAttentionAcademicCoverage, followUpsComplete: waiting.complete });
  const nameOf = (studentId) => {
    const student = allStudents.find((entry) => entry.id === studentId);
    return (student && formatStudentName(student)) || STUDENT_NAME_UNAVAILABLE;
  };

  const follow = (target) => {
    if (!target) return;
    if (target.attention) { setAttentionOpen((open) => !open); return; }
    if (target.administration) { if (onOpenAdministration) onOpenAdministration(); return; }
    if (target.live) { if (target.classId && onSelectClass) onSelectClass({ classId: target.classId, classPeriod: target.classPeriod || null }); setRoom(true); return; }
    if (target.assignmentId && target.studentId && onOpenStudentWork) { onOpenStudentWork(target.classId, target.assignmentId, target.studentId); return; }
    if (target.tab) {
      // On the item's own class (its period from the class list when the item does not carry it); `allClasses`: on none.
      const onClass = target.classId
        ? { classId: target.classId, classPeriod: target.classPeriod || classes.find((entry) => entry.classId === target.classId)?.period || null }
        : target.allClasses ? { classId: null, classPeriod: null } : null;
      onOpenTab(target.tab, onClass, target.view || null);
      return;
    }
    if (target.studentId && onOpenStudent) onOpenStudent(target.studentId);
  };

  if (room) {
    return (
      <div className="tn-home">
        <div className="tw-row" style={{ marginBottom: 10 }}>
          <button type="button" className="tw-btn tw-btn--sm" onClick={() => setRoom(false)}>
            <span aria-hidden="true">←</span> Home
          </button>
          <span className="tw-small tw-muted">Live room</span>
        </div>
        {askPresenceAgain && <PresenceNote again={askPresenceAgain} />}
        {presenceLine}
        <TeacherHome {...homeProps} />
      </div>
    );
  }

  const hasClass = classes.some((entry) => entry?.classId && entry.status !== 'archived');
  // Not while a class is running: the class is what Home is for then.
  const unbelled = current || readBellsAgain ? NO_CLASS_IDS : classesWithoutBells({ classes, classSchedule });
  const elsewhere = (current && activeClassId && current.classId !== activeClassId && classes.find((entry) => entry.classId === activeClassId)) || null;
  const classContext = current ? { classId: current.classId, classPeriod: current.classPeriod } : null;
  const lessons = current
    ? projectClassLessons({
      assignments, classContext, schedule: classSchedule, nowValue,
      roster: studentsInClass({ students: monitored, classes, classId: current.classId, classPeriod: current.classPeriod }),
    })
    : null;
  const shownRows = roomRowsFor(roomModel, filter);
  const shownNeeds = showAllNeeds ? needsYou : needsYou.slice(0, NEEDS_YOU_SHOWN);
  const filters = roomModel ? [
    [ROOM_FILTER.NEEDS_YOU, 'need you', roomModel.counts.needsYou, 'danger'],
    [ROOM_FILTER.WORKING, 'working', roomModel.counts.working, 'success'],
    [ROOM_FILTER.NOT_STARTED, 'not started', roomModel.counts.notStarted, 'warning'],
    [ROOM_FILTER.ABSENT, 'absent', roomModel.counts.absent, 'neutral'],
  ] : [];

  return (
    <div className="tn-home">
      <div className="tn-home__head">
        <h2 className="tn-home__title">{greeting(now)}</h2>
        <span className="tw-muted tw-small">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </div>

      {!hasClass && (
        <section aria-labelledby="tn-no-class" className="tn-first">
          <h3 id="tn-no-class" className="tn-needs__title">No classes yet</h3>
          <p>Rosters, pacing, grades and weekly goals all belong to a class. Only an administrator can create one.</p>
          {isRootAdmin && onOpenAdministration
            ? <button type="button" className="tw-btn tw-btn--primary" onClick={onOpenAdministration}>Open Administration</button>
            : <p>If you should have a class, reload this page. If it is still not here, ask your administrator to give you one.</p>}
        </section>
      )}

      {/* Not read, the schedule is empty: that no class meets, or that one has no bell times, is then not known. */}
      {readBellsAgain && hasClass && (
        <p role="alert" className="tw-notice" data-tone="danger">
          The bell schedule could not be read, so today&apos;s classes are not shown. <button type="button" className="tw-btn tw-btn--sm" onClick={() => readBellsAgain()}>Try again</button>
        </p>
      )}
      {day.classes.length > 0 ? (
        <nav aria-label="Today's classes" className="tn-day">
          {day.classes.map((entry) => (
            <button
              key={entry.classId || entry.period}
              type="button"
              className="tn-day__class"
              data-state={entry.isNow ? 'now' : entry.isOver ? 'over' : day.next === entry ? 'next' : 'later'}
              onClick={() => onOpenTab('classesWorkspace', { classId: entry.classId, classPeriod: entry.classPeriod })}
            >
              <span className="tn-day__name">{entry.name}</span>
              <span className="tn-day__time">
                {entry.isNow ? 'Now' : day.next === entry && day.minutesToNext !== null && day.minutesToNext <= 90 ? `in ${day.minutesToNext} min` : clock(entry.startMs)}
              </span>
            </button>
          ))}
        </nav>
      ) : hasClass && !readBellsAgain && unbelled.length < classes.length && (
        <p className="tw-muted tw-small" style={{ margin: '0 0 12px' }}>No classes meet today.</p>
      )}

      {unbelled.length > 0 && (
        <section aria-label="Classes with no bell times" className="tn-first">
          <p>{unbelled.length === 1 ? 'This class has' : 'These classes have'} no bell times yet, so Home cannot show {unbelled.length === 1 ? 'it' : 'them'} while {unbelled.length === 1 ? 'it meets' : 'they meet'}. Open a class for its students and its lessons.</p>
          <div className="tw-row">
            {unbelled.map((entry) => (
              <button key={entry.classId} type="button" className="tw-chip" onClick={() => onOpenTab('classesWorkspace', { classId: entry.classId, classPeriod: entry.period || null })}>{entry.name || entry.period}</button>
            ))}
            <button type="button" className="tw-btn tw-btn--sm" onClick={() => onOpenTab('classes')}>Set bell times</button>
          </div>
        </section>
      )}

      {/* Home follows the bell, so it can run another class than the one chosen at the top: said, with the way to that one. */}
      {elsewhere && (
        <p className="tn-elsewhere" role="note">
          <span><strong>{current.name}</strong> is in session, so Home shows it. The class at the top is {elsewhere.name || elsewhere.period}.</span>
          <button type="button" className="tw-link" onClick={() => onOpenTab('classesWorkspace', { classId: elsewhere.classId, classPeriod: elsewhere.period || null })}>Open {elsewhere.name || elsewhere.period}</button>
        </p>
      )}

      {current && roomModel && (
        <section aria-labelledby="tn-now" className="tn-now">
          <div className="tn-now__head">
            <div>
              <h3 id="tn-now" className="tn-now__title">{current.name}</h3>
              <div className="tw-small tw-muted">
                {roomModel.minutesLeft} min left · {roomModel.counts.total} student{roomModel.counts.total === 1 ? '' : 's'}
              </div>
            </div>
            <div className="tw-row">
              {day.inSession.length > 1 && day.inSession.map((entry) => (
                <button
                  key={entry.classId || entry.period}
                  type="button"
                  className="tw-chip"
                  aria-pressed={entry === current}
                  onClick={() => onSelectClass && onSelectClass({ classId: entry.classId, classPeriod: entry.classPeriod })}
                >
                  {entry.name}
                </button>
              ))}
              <button type="button" className="tw-btn tw-btn--primary" onClick={() => setRoom(true)}>Live room</button>
            </div>
          </div>

          <div className="tn-now__body">
          <div className="tn-now__lesson">
          <ClassLessonControls
            lessons={lessons}
            classContext={classContext}
            classLabel={current.name}
            schedule={classSchedule}
            nowValue={nowValue}
            onOpenAssignment={onOpenAssignment}
            handlers={{ onToggleWarmup, onToggleSectionAccess, onUnlockDOL, onGrantDOLAttempt, onDolControl }}
            busy={{ warmup: warmupControlBusyKey, section: sectionAccessBusyKey, dolUnlock: dolUnlockBusyKey, dolGrant: dolAttemptGrantBusyKey, dolControl: dolControlBusyKey }}
          />
          </div>

          <div className="tn-now__room">
          {askPresenceAgain ? <PresenceNote again={askPresenceAgain} /> : presenceLine || <>
          <div className="tn-counts" role="group" aria-label="Show students">
            {filters.map(([id, label, count, tone]) => (
              <button key={id} type="button" className="tn-count" data-tone={tone} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                <span className="tn-count__value">{count}</span>
                <span className="tn-count__label">{label}</span>
              </button>
            ))}
            <button type="button" className="tn-count" data-tone="neutral" aria-pressed={filter === ROOM_FILTER.ALL} onClick={() => setFilter(ROOM_FILTER.ALL)}>
              <span className="tn-count__value">{roomModel.rows.length}</span>
              <span className="tn-count__label">all here</span>
            </button>
          </div>

          {testLine && <p className="tn-empty">{testLine}</p>}
          {shownRows.length === 0 ? (
            <p className="tn-empty">
              {filter === ROOM_FILTER.NEEDS_YOU
                ? (roomModel.inGrace && roomModel.counts.notStarted > 0 ? 'Class just started. Nobody needs you yet.' : 'Nobody needs you right now.')
                : 'Nobody here.'}
            </p>
          ) : (
            <ul className="tn-roster" aria-label="Students">
              {shownRows.map((row) => {
                const student = row.student || allStudents.find((entry) => entry.id === row.id) || null;
                const name = row.name || (student && formatStudentName(student)) || STUDENT_NAME_UNAVAILABLE;
                return (
                  <li key={row.id} className="tn-roster__row" data-tone={row.tone}>
                    <button type="button" className="tw-link tn-roster__name" onClick={() => onOpenStudent && onOpenStudent(row.id)}>{name}</button>
                    <span className="tn-roster__status">{row.status}</span>
                    {current.classId && student && row.group !== ROOM_FILTER.ABSENT && (
                      <button type="button" className="tw-btn tw-btn--sm tn-roster__points" onClick={() => setAwardStudent({ ...student, name })} aria-label={`Give Class Points to ${name}`}>
                        + Points
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          </>}
          </div>
          </div>
        </section>
      )}

      {hasClass && <section aria-label="Daily jobs" className="tn-jobs">
        {jobs.map((job) => (
          <button key={job.id} type="button" className="tn-job" data-job={job.id} onClick={() => follow(job.target)}>
            <span className="tn-job__label">
              {job.label}
              {job.count > 0 && <span className="tn-badge tn-badge--inline">{job.count}</span>}
            </span>
            <span className="tn-job__line">{job.line}</span>
            <span className="tn-job__hint">{job.hint}</span>
          </button>
        ))}
      </section>}

      {(hasClass || needsYou.length > 0) && <section aria-labelledby="tn-needs" className="tn-needs">
        <h3 id="tn-needs" className="tn-needs__title">
          Waiting for you {needsYou.length > 0 && <span className="tw-muted">({needsYou.length})</span>}
        </h3>
        {/* "Nothing" is said only when every source of this list was read whole; else what was checked (homeModel.js needsYouEmptyLine). */}
        {emptyLine && <p className="tn-empty">{emptyLine}</p>}
        {grading.status === 'loading' && <p role="status" className="tn-empty">{waiting.slow || waiting.questionsSlow || retests.slow || lateSlow ? 'Still loading…' : 'Checking what is waiting…'}</p>}
        {grading.status === 'failed' && <p role="alert" className="tn-empty">{[grading.reviewStatus === 'failed' ? 'Reviews and follow-ups' : '', grading.questionStatus === 'failed' ? 'Questions from students' : '', grading.retestStatus === 'failed' ? 'Retest follow-ups' : '', grading.lateStatus === 'failed' ? 'Late answers' : ''].filter(Boolean).join(' and ')} could not be read. <button type="button" className="tw-link" onClick={() => { waiting.reload(); setLateAsked((value) => value + 1); if (retests.status === 'failed') retests.reload(); if (reported?.status === 'failed') setQuestionsAsked((value) => value + 1); }}>Try again</button></p>}
        <ul className="tn-needs__list">
          {shownNeeds.map((row) => (
            <li key={row.key} className="tn-needs__row">
              <span className="tn-needs__what">
                <strong>{row.title}</strong>
                {row.studentId && <span> · {nameOf(row.studentId)}</span>}
                {row.studentIds && <span>: {row.studentIds.slice(0, NEEDS_YOU_SHOWN).map(nameOf).join('; ')}{row.studentIds.length > NEEDS_YOU_SHOWN ? ` and ${row.studentIds.length - NEEDS_YOU_SHOWN} more` : ''}</span>}
                {row.detail && <span className="tw-muted"> · {row.detail}</span>}
              </span>
              <button type="button" className="tw-btn tw-btn--sm" aria-expanded={row.target.attention ? attentionOpen : undefined} onClick={() => follow(row.target)}>{row.target.attention && attentionOpen ? 'Hide' : row.action}</button>
              {/* The classic Home's own list: each student by name, why, and what to do. */}
              {row.target.attention && attentionOpen && (
                <div className="tn-needs__more">
                  <NeedsAttentionQueue
                    queue={attentionRows(needsAttention)}
                    completionCoverage={needsAttentionCompletionCoverage}
                    academicCoverage={needsAttentionAcademicCoverage}
                    weeklyLine={needsAttentionWeeklyLine}
                    onOpenStudent={onOpenStudent}
                    onOpenWeeklyPath={onOpenWeeklyPath}
                    onOpenAdministration={onOpenAdministration}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
        {needsYou.length > NEEDS_YOU_SHOWN && (
          <button type="button" className="tw-link" onClick={() => setShowAllNeeds((value) => !value)}>
            {showAllNeeds ? 'Show fewer' : `Show all ${needsYou.length}`}
          </button>
        )}
        {/* Questions students left outside class ("Ask my teacher"): folded, and only a count while a class is in session. */}
        {panel && <StudentQuestionsPanel
          key={questionsAsked}
          withheld={Boolean(current)}
          teacherEmail={teacherEmail}
          students={allStudents}
          assignments={assignments}
          onOpenStudent={onOpenStudent}
        />}
      </section>}

      {awardStudent && current?.classId && (
        <ClassPointsAwardDialog
          student={awardStudent}
          classId={current.classId}
          teacherEmail={teacherEmail}
          onClose={() => setAwardStudent(null)}
        />
      )}
    </div>
  );
}
