import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { withLeftLessons } from './platform/teacher/leftTheLesson.js';
import { setRoomProjected as shareRoomProjected } from './platform/teacher/roomProjection.js';
import { liveToday, startOfDay } from './platform/teacher/liveAttendance.js';
import {
  CLASS_PERIODS,
  assignmentIsForStudent,
  getAssignmentLifecycle,
  getPeriodWindow,
} from './assignmentLifecycle';
import LiveClassMonitor from './components/teacher/LiveClassMonitor';
import NeedsAttentionQueue from './components/teacher/NeedsAttentionQueue';
import StudentSupportDashboard from './components/teacher/StudentSupportDashboard';
// Submission recovery's panel, drawn once a class and an assignment are chosen
// in its fold: on demand (app/teacher/teacherPanels.js, teacher's first load).
import { LateAnswersPanel, StudentPersistenceRecoveryPanel } from './app/teacher/teacherPanels.js';
import ClassLessonControls from './components/teacher/ClassLessonControls.jsx';
import StudentQuestionsPanel from './components/teacher/StudentQuestionsPanel.jsx';
import { projectClassLessons } from './platform/teacher/classLessonControls.js';
import { classIdsForTeacher, studentsInClass } from '../functions/shared/classModel.mjs';
import { buildStudentIdentityIndex } from './platform/studentName.js';
import './components/teacher/teacherWorkspace.css';
import { scrollMotion } from './motionPreference.js';
import { NO_CLASS_OF_YOUR_OWN } from './platform/teacher/teacherScreenClasses.js';
import TeacherOfflineNotice from './components/teacher/TeacherOfflineNotice.jsx';
// The next step before a first lesson (platform/teacher/firstDay/firstDaySwitch.js, OFF as shipped): in no file of the build while off.
const FirstDayStep = globalThis.__TEACHER_FIRST_DAY__ ? lazy(() => import('./components/teacher/firstDay/FirstDayStep.jsx')) : null;
const useRoomFor = globalThis.__TEACHER_FIRST_DAY__ ? () => useState(null) : () => null;

const formatClock = (date) => date instanceof Date ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '';

const greetingFor = (date) => {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

// Landing tab for teachers: today's classes at a glance, so a period's
// status and roster are one click away instead of hunting through the
// class-period dropdown on Grades or scrolling the full Classes grid.
export default function TeacherHome({ allStudents = [], studentIdentityIndex = null, assignments = [], classSchedule, nowValue = Date.now(), presenceById = {}, onSelectPeriod, onOpenStudent, onUnlockDOL = null, dolUnlockBusyKey = null, onGrantDOLAttempt = null, dolAttemptGrantBusyKey = null, onToggleWarmup = null, warmupControlBusyKey = null, onToggleSectionAccess = null, sectionAccessBusyKey = null, needsAttention = [], needsAttentionCompletionCoverage = true, needsAttentionAcademicCoverage = true, needsAttentionWeeklyLine = '', onOpenWeeklyPath = null, onOpenAdministration = null, learningProfilesByStudentId = {}, activeClassId = null, classes = [], noClassOfTheirs = false, teacherUid = '', teacherEmail = '', teacherLabel = 'Your teacher', isRootAdmin = false, studentSupportEvents = [], studentSessionSummaries = [], onRecordStudentSupportEvent = null, onRecommendPersonalPath = null, pathInterventionBusyStudentId = null, liveTeachingSession = null, onTeachAssignment = null, onResumeTeaching = null, onEndLiveTeaching = null, onDolControl = null, dolControlBusyKey = null, onOpenAssignment = null, onSelectClass = null, liveFocus = null, gradingPeriodSettings = null, onLiveClassChange = null, onInspectResponse = null }) {
  const now = nowValue instanceof Date ? nowValue : new Date(nowValue);
  // Read here and not among the props above: a prop named there stays in every teacher's first load, switch off or on.
  const firstDay = globalThis.__TEACHER_FIRST_DAY__ ? arguments[0] : null;
  // The class whose live room the teacher opened from the step's card, to take attendance: with no bell times no class
  // is ever in session, and this view has no other place for it.
  const roomFor = useRoomFor();
  const [recoveryClassId, setRecoveryClassId] = useState('');
  // The live tiles are on the projector (LiveClassMonitor's Large room tiles).
  const [roomProjected, setRoomProjected] = useState(false);
  // The page is told too (platform/teacher/roomProjection.js): a student's
  // drawer opened over projected tiles withholds what the room must not read,
  // and Home leaving the screen ends the projection.
  const reportRoomProjected = useCallback((projected) => {
    setRoomProjected(Boolean(projected));
    shareRoomProjected(projected);
  }, []);
  useEffect(() => () => shareRoomProjected(false), []);
  const [recoveryAssignmentId, setRecoveryAssignmentId] = useState('');

  // A new teacher, before their first class: no room to watch, no periods to choose. The class bar says so.
  const noClassYet = !allStudents.length && !classes.some((entry) => entry?.status !== 'archived');
  // Period labels stand in for classes only in a school that has none.
  const classOptions = classes.length || noClassOfTheirs || noClassYet
    ? classes.filter((entry) => entry?.status !== 'archived')
    : CLASS_PERIODS.map((period) => ({ classId: null, name: period, period }));

  // Recovery is a grade-writing surface, so its selector mirrors the server's
  // teacher-of-record boundary instead of listing every class the client can read.
  // Root administration retains school-wide recovery access.
  const recoveryAllowedClassIds = isRootAdmin
    ? null
    : new Set(classIdsForTeacher(classOptions, teacherEmail));
  const recoveryClassOptions = classOptions.filter((entry) => (
    Boolean(entry?.classId)
    && (isRootAdmin || recoveryAllowedClassIds.has(entry.classId))
  ));
  const lateClassIds = classIdsForTeacher(classOptions, teacherEmail).filter(Boolean).slice(0, 30);
  const todaysClasses = classOptions
    .map((classRecord) => {
      const period = classRecord.period;
      const window = getPeriodWindow(classSchedule, period, nowValue);
      if (!window) return null;
      const context = { classId: classRecord.classId || null, classPeriod: period };
      const classStudents = studentsInClass({ students: allStudents, classes, ...context });
      const classAssignments = assignments.filter((assignment) => assignmentIsForStudent(assignment, context));
      const openCount = classAssignments.filter((assignment) => getAssignmentLifecycle(assignment, nowValue).isOpen).length;
      const isNow = now >= window.start && now <= window.end;
      return { ...classRecord, period, window, studentCount: classStudents.length, openCount, isNow };
    })
    .filter(Boolean)
    .sort((a, b) => a.window.start.getTime() - b.window.start.getTime()
      || String(a.name || a.period).localeCompare(String(b.name || b.period)));

  // A real class entity is authoritative. When two classes share a period, the
  // selected class stays isolated instead of treating the period label as identity.
  //
  // "Live view" from an assignment asks for one class by name; that request
  // wins for this visit, even for a class that is not in session (homework
  // monitoring, a class that meets later today).
  const focusRecord = liveFocus?.classId
    ? classOptions.find((entry) => entry.classId === liveFocus.classId) || null
    : null;
  const focusedClass = focusRecord
    ? todaysClasses.find((entry) => entry.classId === focusRecord.classId) || {
      ...focusRecord,
      period: focusRecord.period,
      window: getPeriodWindow(classSchedule, focusRecord.period, nowValue),
      studentCount: studentsInClass({ students: allStudents, classes, classId: focusRecord.classId }).length,
      openCount: 0,
      isNow: false,
    }
    : null;
  const classesInSession = todaysClasses.filter((entry) => entry.isNow);
  const currentClass = focusedClass
    || todaysClasses.find((entry) => entry.isNow && entry.classId === activeClassId)
    || todaysClasses.find((entry) => entry.isNow)
    || null;
  const periodInSession = currentClass?.period || 'all';
  const classIdInSession = currentClass?.classId || (globalThis.__TEACHER_FIRST_DAY__ && firstDay.firstStep && !currentClass ? roomFor[0] : null);
  const classContextInSession = currentClass
    ? { classId: classIdInSession, classPeriod: periodInSession }
    : null;
  const liveClassLabel = currentClass?.name || periodInSession;
  // Home follows the class in session (or a "Live view"), whatever class the bar has chosen: say so when they differ.
  const chosenElsewhere = currentClass && activeClassId && activeClassId !== classIdInSession
    ? classOptions.find((entry) => entry.classId === activeClassId)
    : null;

  // Live Classroom can show a class other than the one the teacher is working
  // in (the class in session, or a "Live view" focus). Its students' own
  // controls ("Extension through …") are read for that class too
  // (platform/teacher/teacherClassControls.js).
  useEffect(() => {
    if (typeof onLiveClassChange === 'function') onLiveClassChange(classIdInSession);
  }, [classIdInSession, onLiveClassChange]);
  useEffect(() => () => {
    if (typeof onLiveClassChange === 'function') onLiveClassChange(null);
  }, [onLiveClassChange]);

  // The live period is a useful default, not an access requirement. Once a
  // teacher chooses a class, keep that choice for this Teacher Home session.
  const currentClassCanUseRecovery = Boolean(
    currentClass?.classId
    && recoveryClassOptions.some((entry) => entry.classId === currentClass.classId),
  );

  useEffect(() => {
    if (currentClassCanUseRecovery) {
      setRecoveryClassId((selected) => selected || currentClass.classId);
    }
  }, [currentClass?.classId, currentClassCanUseRecovery]);

  const recoveryClass = recoveryClassOptions.find((entry) => entry.classId === recoveryClassId) || null;
  const recoveryAssignments = recoveryClass
    ? assignments.filter((assignment) => assignmentIsForStudent(assignment, { classId: recoveryClassId }))
    : [];

  const selectRecoveryClass = (classId) => {
    setRecoveryClassId(classId);
    setRecoveryAssignmentId('');
  };

  // The roster is the source of truth for who is in the class; presence only
  // says what they are doing right now. Joining here means a student with no
  // presence document still appears, as "Not started".
  // Memoized so the identity lookups below (studentIdentityIndexFor caches one
  // index per roster array) are not rebuilt on renders that changed nothing.
  const classStartMs = currentClass?.window ? currentClass.window.start.getTime() : null;
  // A record left from an earlier day is not today's (platform/teacher/liveAttendance.js).
  const dayStartMs = startOfDay(nowValue);
  const monitoredStudents = useMemo(() => withLeftLessons(allStudents.map((student) => ({
    ...student,
    liveStatus: liveToday(presenceById[student.id], dayStartMs),
  })), studentSessionSummaries, classStartMs), [allStudents, presenceById, dayStartMs, studentSessionSummaries, classStartMs]);
  const hasClassInSession = Boolean(currentClass);
  const supportRoster = useMemo(() => (hasClassInSession
    ? studentsInClass({
      students: monitoredStudents,
      classes,
      classId: classIdInSession,
      classPeriod: periodInSession,
    })
    : []), [hasClassInSession, monitoredStudents, classes, classIdInSession, periodInSession]);
  // studentId -> roster row, for screens that name a student from a stored id
  // (Submission recovery). App hands down the one it builds from the compact
  // roster; otherwise one is built here from the roster already in hand.
  const identityIndex = useMemo(() => (
    studentIdentityIndex instanceof Map ? studentIdentityIndex : buildStudentIdentityIndex(allStudents)
  ), [studentIdentityIndex, allStudents]);

  // One projection of today's Warm-Up / Classwork / Practice / DOL for the class
  // in session — the same one the class page and the Assignment Hub render —
  // grouped today first, with earlier lessons folded away but still reachable.
  const classLessons = classContextInSession
    ? projectClassLessons({ assignments, classContext: classContextInSession, schedule: classSchedule, nowValue, roster: supportRoster })
    : null;
  const liveRef = useRef(null);
  useEffect(() => {
    if (liveFocus?.nonce && liveRef.current?.scrollIntoView) liveRef.current.scrollIntoView({ behavior: scrollMotion(), block: 'start' });
  }, [liveFocus?.nonce]);

  const timeRange = (window) => (window ? `${formatClock(window.start)} – ${formatClock(window.end)}` : 'Not meeting today');
  // `firstStep`: until their classes have had a first lesson, one next step, and nothing about work that cannot
  // exist yet. A class in session keeps its live room: attendance is taken there.
  const alerts = (
    <NeedsAttentionQueue
      queue={needsAttention}
      // With no class of their own there is no path completion to wait for, and no class to choose.
      completionCoverage={needsAttentionCompletionCoverage || noClassOfTheirs}
      academicCoverage={needsAttentionAcademicCoverage}
      weeklyLine={needsAttentionWeeklyLine}
      onOpenStudent={onOpenStudent}
      onOpenWeeklyPath={onOpenWeeklyPath}
      onOpenAdministration={onOpenAdministration}
    />
  );
  const attentionQueue = globalThis.__TEACHER_FIRST_DAY__ && firstDay.firstStep ? (
    <>
      <Suspense fallback={null}><FirstDayStep step={firstDay.firstStep} isRootAdmin={isRootAdmin} onOpenAdministration={onOpenAdministration} onOpenLibrary={firstDay.onOpenLibrary} onOpenDemo={firstDay.onOpenDemo}
        attendanceFor={currentClass ? [] : classOptions.filter((entry) => entry.classId && studentsInClass({ students: allStudents, classes, classId: entry.classId }).length)}
        openRoom={roomFor[0]} onOpenRoom={roomFor[1]}
      /></Suspense>
      {needsAttention.length > 0 && alerts}
    </>
  ) : alerts;
  // Teaching right now: the class and its live room lead the page.
  const teachingNow = Boolean(currentClass?.isNow);

  return (
    <div style={{ textAlign: 'left' }}>
      <TeacherOfflineNotice />
      <div className="tw-row" style={{ justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <h2 style={{ margin: 0 }}>{greetingFor(now)}</h2>
        <span className="tw-muted" style={{ fontSize: 'calc(14 * var(--mm-px))' }}>
          {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · {todaysClasses.length} class{todaysClasses.length === 1 ? '' : 'es'} today
        </span>
      </div>

      {/*
        TODAY'S CLASSES FIRST, AS A STRIP. The class a teacher is standing in
        front of is the first thing on the page, and every other class of the
        day is one click from its own page. (This list used to be the last
        thing on a page several thousand pixels long.)
      */}
      {todaysClasses.length > 0 && (
        <nav aria-label="Today's classes" className="tw-row" style={{ gap: 6, marginBottom: 14 }}>
          {todaysClasses.map(({ classId, name, period, window, studentCount, isNow }) => (
            <button
              type="button"
              key={classId || period}
              className="tw-chip"
              aria-pressed={Boolean(currentClass && (currentClass.classId || currentClass.period) === (classId || period))}
              onClick={() => onSelectPeriod({ classId: classId || null, classPeriod: period })}
              title={`${name || period} · ${studentCount} student${studentCount === 1 ? '' : 's'} · open the class page`}
            >
              {isNow && <span className="tw-pill" data-tone="primary">NOW</span>}
              <span>{name || period}</span>
              <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>{formatClock(window.start)}</span>
            </button>
          ))}
        </nav>
      )}

      {/*
        WHAT NEEDS ATTENTION, BEFORE THE COUNTS. A teacher sitting down asks
        "what needs my attention right now?", not "how many students do I
        have?". While a class is IN SESSION the answer is that class — its
        lesson controls and the live room come first, and this queue follows
        them (in the light live roster it holds only non-academic alerts).
      */}
      {!teachingNow && attentionQueue}

      {/* Questions students left outside class time ("Ask my teacher", D6):
          folded, and answered here. While a class is in session or the room
          tiles are projected, only how many are waiting shows (TT26): one
          click would otherwise put a student's name and words on the board. */}
      <StudentQuestionsPanel
        withheld={teachingNow || roomProjected}
        teacherEmail={teacherEmail}
        students={allStudents}
        assignments={assignments}
        onOpenStudent={onOpenStudent}
      />

      {/* Answers that arrived after their assignment closed, for this teacher's
          own classes (and the administrator's students in no class): drawn only
          when some wait, and never to the room. */}
      {!teachingNow && !roomProjected && (lateClassIds.length > 0 || isRootAdmin) && (
        <LateAnswersPanel quiet classIds={lateClassIds} noClass={isRootAdmin} students={allStudents} classes={classes} identityIndex={identityIndex} assignments={assignments} />
      )}

      {currentClass ? (
        <section aria-labelledby="home-class-now" className="tw-card" style={{ marginBottom: 16, padding: '14px 16px' }}>
          <div className="tw-row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
              <div className="tw-small tw-muted" style={{ fontWeight: 900, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                {currentClass.isNow ? 'In session now' : 'Viewing'}
              </div>
              <h2 id="home-class-now" style={{ margin: 0, fontSize: 'calc(20 * var(--mm-px))' }}>
                <button type="button" className="tw-link" style={{ fontSize: 'calc(20 * var(--mm-px))' }} onClick={() => onSelectPeriod({ classId: currentClass.classId || null, classPeriod: currentClass.period })}>{liveClassLabel}</button>
              </h2>
              <div className="tw-small tw-muted">{timeRange(currentClass.window)} · {currentClass.studentCount} student{currentClass.studentCount === 1 ? '' : 's'}</div>
              {chosenElsewhere && <p role="note" className="tw-small" style={{ margin: '4px 0 0', fontWeight: 800 }}>These controls and the live room are for {liveClassLabel}, not {chosenElsewhere.name || chosenElsewhere.period}, the class you chose.</p>}
            </div>
            {/*
              Two classes can share a period (a real class and a QA class, or
              a split section). Home used to pick one silently; now the teacher
              sees both and chooses.
            */}
            {(classesInSession.length > 1 || (focusedClass && !focusedClass.isNow && classesInSession.length > 0)) && onSelectClass && (
              <div className="tw-row" role="group" aria-label="Classes in session">
                <span className="tw-small tw-muted">In session:</span>
                {classesInSession.map((entry) => (
                  <button
                    key={entry.classId || entry.period}
                    type="button"
                    className="tw-chip"
                    aria-pressed={(entry.classId || entry.period) === (currentClass.classId || currentClass.period)}
                    onClick={() => onSelectClass({ classId: entry.classId || null, classPeriod: entry.period })}
                  >
                    {entry.name || entry.period}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ClassLessonControls
            lessons={classLessons}
            classContext={classContextInSession}
            classLabel={liveClassLabel}
            schedule={classSchedule}
            nowValue={nowValue}
            onOpenAssignment={onOpenAssignment}
            handlers={{
              onToggleWarmup,
              onToggleSectionAccess,
              onUnlockDOL,
              onGrantDOLAttempt,
              onDolControl,
            }}
            busy={{
              warmup: warmupControlBusyKey,
              section: sectionAccessBusyKey,
              dolUnlock: dolUnlockBusyKey,
              dolGrant: dolAttemptGrantBusyKey,
              dolControl: dolControlBusyKey,
            }}
          />
        </section>
      ) : !(globalThis.__TEACHER_FIRST_DAY__ && firstDay.firstStep && !currentClass) && (!noClassYet || noClassOfTheirs) && (
        <div className="tw-card tw-card--muted" style={{ marginBottom: 16 }}>
          <strong>No class is in session right now.</strong>
          {noClassOfTheirs ? <div className="tw-small tw-muted">{globalThis.__DISTRICT_SETUP_SCREENS__ && arguments[0].administersDistrict ? 'You teach no class. Your district\u2019s classes are in Administration.' : NO_CLASS_OF_YOUR_OWN}</div> : <div className="tw-small tw-muted">Choose a class above to open its page, or pick one in the class bar to see its lessons and live room here.</div>}
        </div>
      )}

      {/* Live tiles sit directly under today's lesson controls: during a
          period this is the thing the teacher is actually looking at. An
          assignment's "Live view" lands here, scrolled into view and focused. */}
      <div ref={liveRef} id="home-live-class" style={{ scrollMarginTop: 12 }}>
        {!(globalThis.__TEACHER_FIRST_DAY__ && firstDay.firstStep && !currentClass && !roomFor[0]) && !noClassYet && <LiveClassMonitor
          students={monitoredStudents}
          assignments={assignments.filter((assignment) => getAssignmentLifecycle(assignment, nowValue).isOpen)}
          timerAssignments={assignments}
          classPeriods={CLASS_PERIODS}
          initialClassPeriod={periodInSession}
          nowValue={nowValue}
          onOpenStudent={onOpenStudent}
          learningProfilesByStudentId={learningProfilesByStudentId}
          activeClassId={classIdInSession}
          classes={classes}
          classSchedule={classSchedule}
          onProjectingChange={reportRoomProjected}
          supportEvents={studentSupportEvents}
          onRecordSupportEvent={onRecordStudentSupportEvent}
          onRecommendPersonalPath={onRecommendPersonalPath}
          pathInterventionBusyStudentId={pathInterventionBusyStudentId}
          onOpenWeeklyPath={onOpenWeeklyPath}
          teacherUid={teacherUid}
          teacherEmail={teacherEmail}
          teacherLabel={teacherLabel}
          gradingPeriodSettings={gradingPeriodSettings}
          liveTeachingSession={liveTeachingSession}
          onTeachAssignment={onTeachAssignment}
          onResumeTeaching={onResumeTeaching}
          onEndLiveTeaching={onEndLiveTeaching}
          focusAssignmentId={liveFocus?.assignmentId || null}
          focusKey={liveFocus?.nonce || null}
          // A student's current question in the Response Inspector, as the
          // gradebook opens it (TeacherWorkspace's one inspector).
          onInspectResponse={onInspectResponse}
        />}
      </div>

      {teachingNow && attentionQueue}

      {currentClass && (
        <StudentSupportDashboard
          students={supportRoster}
          profilesByStudentId={learningProfilesByStudentId}
          needsAttention={needsAttention}
          academicCoverage={needsAttentionAcademicCoverage}
          supportEvents={studentSupportEvents}
          sessionSummaries={studentSessionSummaries}
          classId={classIdInSession}
          classPeriod={periodInSession}
          nowValue={nowValue}
          onOpenStudent={onOpenStudent}
          onRecordEvent={onRecordStudentSupportEvent}
        />
      )}

      {/* Recovery is permanent teacher work, not a live-period control. The
          selected IDs remain server-authorized by each recovery callable. */}
      {!(globalThis.__TEACHER_FIRST_DAY__ && firstDay.firstStep && !currentClass) && <details className="tw-disclosure" style={{ marginBottom: 16 }}>
        <summary>Submission recovery <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>restore a student&apos;s saved work for any active class</span></summary>
        <div className="tw-disclosure__body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <label style={{ display: 'grid', gap: 6, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-muted)' }}>
            Class
            <select
              value={recoveryClassId}
              onChange={(event) => selectRecoveryClass(event.target.value)}
              style={{ minHeight: 40, minWidth: 220, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--mm-border)', fontWeight: 700 }}
            >
              <option value="">Select a class…</option>
              {recoveryClassOptions.map((entry) => (
                <option key={entry.classId} value={entry.classId}>{entry.name || entry.period || entry.classId}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'grid', gap: 6, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-muted)' }}>
            Assignment
            <select
              value={recoveryAssignmentId}
              disabled={!recoveryClassId}
              onChange={(event) => setRecoveryAssignmentId(event.target.value)}
              style={{ minHeight: 40, minWidth: 260, padding: '6px 8px', borderRadius: 8, border: '1px solid var(--mm-border)', fontWeight: 700 }}
            >
              <option value="">Select an assignment…</option>
              {recoveryAssignments.map((assignment) => (
                <option key={assignment.id} value={assignment.id}>{assignment.title || assignment.id}</option>
              ))}
            </select>
          </label>
        </div>
        {recoveryAssignmentId && (
          <StudentPersistenceRecoveryPanel
            key={`${recoveryClassId}::${recoveryAssignmentId}`}
            assignmentId={recoveryAssignmentId}
            classId={recoveryClassId}
            assignmentTitle={recoveryAssignments.find((assignment) => assignment.id === recoveryAssignmentId)?.title || ''}
            className={recoveryClass?.name || recoveryClass?.period || ''}
            studentIdentityIndex={identityIndex}
          />
        )}
        </div>
      </details>}
    </div>
  );
}

// For the new teacher view's Home (components/teacher/next/NewTeacherHome.jsx),
// which draws the same panel and takes it from here with this screen.
export { NeedsAttentionQueue, StudentQuestionsPanel };
