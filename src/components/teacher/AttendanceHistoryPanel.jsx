import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { STUDENT_NAME_UNAVAILABLE, compareStudentsByName, formatStudentLabel, formatStudentName } from '../../platform/studentName';
import { studentsInClass } from '../../../functions/shared/classModel.mjs';
import { classifySchoolDay, localDateKeyOf, MEETING_STATUS, previousActualMeetingDateKey } from '../../platform/attendance/classMeetings.js';
import { resolveReturnCheckIns } from '../../platform/attendance/returnCheckIn.js';
import {
  ATTENDANCE_HISTORY_MARK,
  buildAttendanceHistoryEvent,
  effectiveAttendanceForClassDay,
  effectiveAttendanceForStudentDay,
} from '../../platform/attendance/attendanceHistory.js';
import { subscribeAttendanceForClassDate } from '../../platform/teacher/studentSupportStore.js';
import { openAttendanceCorrectionReviewsForStudent } from '../../platform/attendance/extensionReconciliation.js';

// The new teacher view's screens, inside their error boundary, from the list they are always fetched from. Not through
// teacherPanels.js: importing that here added a line to the student's first load (the files this screen needs).
const NewViewScreens = lazy(() => import('../../app/teacher/nextViewPanels.js').then((panels) => panels.NewViewScreens()));

const MARK_OPTIONS = [
  { value: ATTENDANCE_HISTORY_MARK.PRESENT, label: 'Present' },
  { value: ATTENDANCE_HISTORY_MARK.LATE, label: 'Late' },
  { value: ATTENDANCE_HISTORY_MARK.EXCUSED, label: 'Excused' },
  { value: ATTENDANCE_HISTORY_MARK.UNEXCUSED, label: 'Unexcused' },
];

const MARK_STYLE = {
  [ATTENDANCE_HISTORY_MARK.PRESENT]: { color: 'var(--mm-success-text)', background: 'var(--mm-success-bg)' },
  [ATTENDANCE_HISTORY_MARK.LATE]: { color: 'var(--mm-warning-text)', background: 'var(--mm-warning-soft)' },
  [ATTENDANCE_HISTORY_MARK.EXCUSED]: { color: 'var(--mm-primary-text)', background: 'var(--mm-primary-soft)' },
  [ATTENDANCE_HISTORY_MARK.UNEXCUSED]: { color: 'var(--mm-error-text)', background: 'var(--mm-error-subtle)' },
  // A teacher never picks this — it only ever arrives from a Live Classroom
  // quick-mark and is shown so the teacher knows it still needs classifying.
  [ATTENDANCE_HISTORY_MARK.ABSENT_UNCLASSIFIED]: { color: 'var(--mm-warning-text)', background: 'var(--mm-warning-bg)' },
};

// Display labels for every mark an effective attendance record can hold,
// including ABSENT_UNCLASSIFIED — which is deliberately absent from
// MARK_OPTIONS below since a teacher corrects TO excused/unexcused/present/
// late, never back to "unclassified".
const MARK_DISPLAY_LABEL = {
  [ATTENDANCE_HISTORY_MARK.PRESENT]: 'Present',
  [ATTENDANCE_HISTORY_MARK.LATE]: 'Late',
  [ATTENDANCE_HISTORY_MARK.EXCUSED]: 'Excused',
  [ATTENDANCE_HISTORY_MARK.UNEXCUSED]: 'Unexcused',
  [ATTENDANCE_HISTORY_MARK.ABSENT_UNCLASSIFIED]: 'Absent (not yet classified)',
};

const rowStyle = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '9px 11px', border: '1px solid var(--mm-border)', borderRadius: 9, background: 'var(--mm-surface)' };
const controlStyle = { padding: '8px 10px', borderRadius: 8, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', fontSize: 'calc(13 * var(--mm-px))' };
const smallButtonStyle = { padding: '5px 8px', borderRadius: 7, border: '1px solid var(--mm-border-strong)', background: 'var(--mm-surface)', fontWeight: 800, fontSize: 'calc(11.5 * var(--mm-px))', cursor: 'pointer' };

const markLabel = (mark) => MARK_DISPLAY_LABEL[mark] || 'Not marked';

function AuditTrail({ events }) {
  if (!events.length) return <div style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-subtle)' }}>No prior corrections.</div>;
  return (
    <div style={{ display: 'grid', gap: 4, marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--mm-border)' }}>
      {events.map((entry, index) => (
        <div key={index} style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
          {markLabel(entry.mark)}
          {entry.reason ? ` — ${entry.reason}` : ''}
          {entry.event?.source === 'teams' ? ' (from TEAMS)' : entry.markSource === 'liveQuickMark' ? ' (Live Classroom quick mark)' : ' (history correction)'}
        </div>
      ))}
    </div>
  );
}

/**
 * Teacher-facing Attendance History: pick a class and an instructional date,
 * see and correct every student's effective mark, and review the audit trail
 * behind it. Every correction is an ADDITIVE `attendanceHistory` event — the
 * prior mark is never edited or deleted, only superseded (see
 * src/platform/attendance/attendanceHistory.js).
 */
// The buttons keep the keyboard while a mark saves, and a held Enter presses again and again: one hold is one mark.
const ignoreHeldEnter = (event) => { if (event.repeat && event.key === 'Enter') event.preventDefault(); };

function ClassicAttendanceHistory({
  db = null,
  classes = [],
  allStudents = [],
  assignments = [],
  classSchedule = null,
  nonInstructionalKeys = null,
  teacherEmail = '',
  nowValue = Date.now(),
  onRecordCorrection = null,
  // The teacher-wide recent support-event feed App.jsx already subscribes
  // to. Reviews are surfaced from it (rather than the class/date-scoped
  // query above) because a review only ever exists as a REACTION to a
  // recent correction — see this component's own review-section comment.
  recentSupportEvents = [],
  reviewBusyKey = null,
  onKeepExtension = null,
  onApplyShorterExtension = null,
  initialClassId = null,
  // (classId | null) => void. The class this panel shows, so its students'
  // own extensions are read for it (platform/teacher/teacherClassControls.js).
  onClassChange = null,
}) {
  const activeClasses = classes.filter((entry) => entry?.status !== 'archived' && entry?.classId);
  const [classId, setClassId] = useState(initialClassId || activeClasses[0]?.classId || '');
  useEffect(() => {
    if (typeof onClassChange === 'function') onClassChange(classId || null);
  }, [classId, onClassChange]);
  useEffect(() => () => {
    if (typeof onClassChange === 'function') onClassChange(null);
  }, [onClassChange]);
  const [dateKey, setDateKey] = useState(localDateKeyOf(nowValue) || '');
  const [expandedStudentId, setExpandedStudentId] = useState(null);
  const [reasonByStudentId, setReasonByStudentId] = useState({});
  const [busyStudentId, setBusyStudentId] = useState(null);
  const [scopedEvents, setScopedEvents] = useState([]);
  const [loadError, setLoadError] = useState(false);

  const selectedClass = activeClasses.find((entry) => entry.classId === classId) || null;
  const classPeriod = selectedClass?.period || null;

  // A direct class+date query, not the teacher-wide bounded recent feed —
  // see subscribeAttendanceForClassDate's own comment. Re-subscribes fresh
  // on every class/date change, so a class with years of history is exactly
  // as fast to load as one from yesterday.
  useEffect(() => {
    setScopedEvents([]);
    setLoadError(false);
    if (!db || !teacherEmail || !classId || !dateKey) return undefined;
    return subscribeAttendanceForClassDate({
      db, teacherEmail, classId, dateKey,
      onChange: setScopedEvents,
      onError: () => setLoadError(true),
    });
  }, [db, teacherEmail, classId, dateKey]);

  const roster = useMemo(() => (
    classId ? studentsInClass({ students: allStudents, classes, classId }) : []
  ), [allStudents, classes, classId]);

  /*
   * OPEN ATTENDANCE-CORRECTION REVIEWS FOR EVERY STUDENT CURRENTLY VISIBLE.
   *
   * Derived fresh, the same way the return-check-in reminder is — nothing is
   * stored as "open" (see extensionReconciliation.js's own comment), so this
   * can never disagree with what a correction just changed.
   */
  const openReviewsByStudentId = useMemo(() => {
    if (!classId || !classPeriod) return {};
    const byStudent = {};
    roster.forEach((student) => {
      const studentId = String(student?.id || student?.studentId || '');
      if (!studentId) return;
      const open = openAttendanceCorrectionReviewsForStudent({
        assignments, studentId, classId, classPeriod, schedule: classSchedule, nonInstructionalKeys,
        supportEvents: recentSupportEvents,
      });
      if (open.length) byStudent[studentId] = open;
    });
    return byStudent;
  }, [assignments, roster, classId, classPeriod, classSchedule, nonInstructionalKeys, recentSupportEvents]);

  const dayMeets = useMemo(() => (
    classPeriod && dateKey
      ? classifySchoolDay({ schedule: classSchedule, classPeriod, dateKey, nonInstructionalKeys }).status === MEETING_STATUS.MEETS
      : false
  ), [classSchedule, classPeriod, dateKey, nonInstructionalKeys]);

  const effectiveByStudentId = useMemo(() => effectiveAttendanceForClassDay({
    supportEvents: scopedEvents, classId, dateKey,
  }), [scopedEvents, classId, dateKey]);

  // Named students by last name, as on Students; any with no name on file after them, by id.
  const sortedRoster = useMemo(() => [...roster].sort(compareStudentsByName), [roster]);

  const submitCorrection = async (student, mark) => {
    if (!onRecordCorrection) return;
    const id = String(student?.id || student?.studentId || '');
    if (!id) return;
    const current = effectiveByStudentId[id] || null;
    setBusyStudentId(id);
    try {
      await onRecordCorrection(buildAttendanceHistoryEvent({
        student,
        mark,
        classId,
        classPeriod,
        dateKey,
        reason: reasonByStudentId[id] || '',
        actorEmail: teacherEmail,
        nowValue,
        priorMark: current?.mark || null,
        priorMarkSource: current?.markSource || null,
      }));
      setReasonByStudentId((state) => ({ ...state, [id]: '' }));
    } catch (error) {
      console.error('Could not save the attendance correction:', error);
    } finally {
      setBusyStudentId(null);
    }
  };

  return (
    <section style={{ marginBottom: 24 }}>
      <h2 style={{ margin: '0 0 4px', fontSize: 'calc(18 * var(--mm-px))' }}>Attendance History</h2>
      <p style={{ margin: '0 0 12px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
        Correct a past attendance mark for one class and date. The newest correction is what counts; every prior mark stays in the record below it.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        <label style={{ display: 'grid', gap: 4, fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-muted)' }}>
          Class
          <select value={classId} onChange={(event) => setClassId(event.target.value)} style={controlStyle} aria-label="Class">
            <option value="">Select a class…</option>
            {activeClasses.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.name || entry.period}</option>)}
          </select>
        </label>
        <label style={{ display: 'grid', gap: 4, fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-muted)' }}>
          Instructional date
          <input type="date" value={dateKey} onChange={(event) => setDateKey(event.target.value)} style={controlStyle} aria-label="Instructional date" />
        </label>
      </div>

      {loadError && (
        <div role="alert" style={{ marginBottom: 10, padding: '9px 12px', borderRadius: 9, background: 'var(--mm-error-subtle)', color: 'var(--mm-error-text)', fontSize: 'calc(12.5 * var(--mm-px))' }}>
          Could not load attendance for this class/date. Try again in a moment.
        </div>
      )}

      {!classId || !dateKey ? (
        <div style={{ padding: 18, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>Choose a class and a date to review attendance.</div>
      ) : !dayMeets ? (
        <div style={{ padding: 18, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>This class did not meet on {dateKey}.</div>
      ) : sortedRoster.length === 0 ? (
        <div style={{ padding: 18, border: '1px dashed var(--mm-border)', borderRadius: 12, color: 'var(--mm-text-muted)' }}>No students found in this class.</div>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {sortedRoster.map((student) => {
            const id = String(student?.id || student?.studentId || '');
            // The name, or "Name unavailable" — the id is the secondary line
            // below, labelled as an id, never the name.
            const name = formatStudentName(student, { lastFirst: false, fallbackToNeutral: false }) || STUDENT_NAME_UNAVAILABLE;
            const effective = effectiveByStudentId[id] || null;
            const style = effective ? MARK_STYLE[effective.mark] || {} : { color: 'var(--mm-text-subtle)', background: 'var(--mm-surface-control)' };
            const expanded = expandedStudentId === id;
            const trail = expanded
              ? effectiveAttendanceForStudentDay({ supportEvents: scopedEvents, studentId: id, classId, dateKey }).priorEvents
              : [];
            const openReviews = openReviewsByStudentId[id] || [];

            return (
              <div key={id} style={{ display: 'grid', gap: 6 }}>
              {openReviews.map(({ assignment, resolution }) => {
                const reviewKey = `${id}:${assignment.id}:${resolution.existing?.dateKey}`;
                const busy = reviewBusyKey === reviewKey;
                return (
                  <div key={reviewKey} style={{ padding: '9px 11px', borderRadius: 9, border: '2px solid #d9a400', background: 'var(--mm-warning-bg)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-warning-text)' }}>
                      <strong>Review needed for {formatStudentLabel(student, { lastFirst: false })}</strong> · {assignment.title || 'Untitled assignment'}: a correction would shorten the extension from {resolution.existing?.dateKey} to {resolution.proposed?.dateKey}.
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onKeepExtension?.({ student, assignment, resolution, classId, classPeriod, reviewKey })}
                        style={{ ...smallButtonStyle, borderColor: '#1a73e8', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' }}
                      >
                        Keep Current Extension
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onApplyShorterExtension?.({ student, assignment, resolution, classId, classPeriod, reviewKey })}
                        style={{ ...smallButtonStyle, borderColor: '#b3261e', background: 'var(--mm-surface)', color: 'var(--mm-error-text)' }}
                      >
                        Apply Shorter Extension
                      </button>
                    </div>
                  </div>
                );
              })}
              <div style={rowStyle}>
                <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: 'calc(13 * var(--mm-px))', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</strong>
                    {id && <span style={{ fontSize: 'calc(10 * var(--mm-px))', color: 'var(--mm-text-subtle)' }}>ID {id}</span>}
                  </div>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, padding: '2px 8px', borderRadius: 999, ...style }}>
                      {effective ? markLabel(effective.mark) : 'Not marked'}
                      {effective && !effective.classified ? ' (unclassified)' : ''}
                      {effective?.event?.source === 'teams' ? ' · from TEAMS' : ''}
                    </span>
                    <button type="button" onClick={() => setExpandedStudentId(expanded ? null : id)} style={{ ...smallButtonStyle, minHeight: 24, border: 'none', background: 'none', color: 'var(--mm-primary)', textDecoration: 'underline' }}>
                      {expanded ? 'Hide history' : 'Show history'}
                    </button>
                  </div>
                  {expanded && <AuditTrail events={trail} />}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    placeholder="Reason (optional)"
                    aria-label={`Reason for ${name} (optional)`}
                    value={reasonByStudentId[id] || ''}
                    onChange={(event) => setReasonByStudentId((state) => ({ ...state, [id]: event.target.value }))}
                    style={{ ...controlStyle, width: 150 }}
                  />
                  {MARK_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      // Not `disabled`: that drops the keyboard's focus after every mark.
                      aria-disabled={busyStudentId === id || undefined}
                      onKeyDown={ignoreHeldEnter}
                      onClick={() => { if (busyStudentId !== id) submitCorrection(student, option.value); }}
                      aria-pressed={effective?.mark === option.value}
                      style={{ ...smallButtonStyle, background: effective?.mark === option.value ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', borderColor: effective?.mark === option.value ? '#1a73e8' : 'var(--mm-border)', opacity: busyStudentId === id ? 0.55 : 1 }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/*
 * ONE CLASS'S ATTENDANCE RULES, for the new view's screen: the platform's own
 * functions, asked of a class record. A bell schedule, a check-in, an
 * extension and a stored mark are each asked for by the CLASS's period (never
 * a student's), and that is answered here, beside the screen that already
 * does it, so the new screen names no period of its own.
 */
export const classAttendanceRules = ({ classRecord = null, classes = [], schedule = null, nonInstructionalKeys = null } = {}) => {
  const classId = classRecord?.classId || null;
  const classPeriod = classRecord?.period || null;
  const calendar = { schedule, classPeriod, nonInstructionalKeys };
  const meets = (dateKey) => Boolean(classPeriod) && classifySchoolDay({ ...calendar, dateKey }).status === MEETING_STATUS.MEETS;
  return {
    meets,
    /** The class days on either side of the one shown; `after` never past today. */
    neighbours: ({ dateKey, todayKey }) => {
      let after = null;
      for (let day = new Date(`${dateKey}T12:00:00Z`); !after && day.toISOString().slice(0, 10) < todayKey;) {
        day.setUTCDate(day.getUTCDate() + 1);
        if (meets(day.toISOString().slice(0, 10))) after = day.toISOString().slice(0, 10);
      }
      return { before: previousActualMeetingDateKey({ ...calendar, fromDateKey: dateKey }), after };
    },
    /** Students back today after an absence, not checked in with yet (the rule the Action Center and Live Class use). */
    returns: ({ students = [], assignments = [], supportEvents, todayKey }) => (!classId || !meets(todayKey) ? [] : resolveReturnCheckIns({
      roster: studentsInClass({ students, classes, classId }), supportEvents, assignments, classId, ...calendar, todayDateKey: todayKey,
    }).filter((candidate) => candidate.status === 'open').map((candidate) => ({ ...candidate, className: classRecord.name || classPeriod || '' }))),
    /** Extensions a corrected mark would shorten, for this student: what Keep and Shorten are given. */
    reviews: ({ student, assignments = [], supportEvents }) => {
      const studentId = String(student?.id || student?.studentId || '');
      if (!studentId || !classPeriod) return [];
      return openAttendanceCorrectionReviewsForStudent({ assignments, studentId, classId, ...calendar, supportEvents })
        .map(({ assignment, resolution }) => ({ student, assignment, resolution, classId, classPeriod, reviewKey: `${studentId}:${assignment.id}:${resolution.existing?.dateKey}` }));
    },
    /** The event a corrected mark adds. */
    correction: (mark) => buildAttendanceHistoryEvent({ ...mark, classId, classPeriod }),
  };
};

/** `nv`: what the new view's screens read (null in the classic view, which draws the screen above as it always was). */
export default function AttendanceHistoryPanel({ nv = null, ...props }) {
  return nv ? <Suspense fallback={null}><NewViewScreens w={nv} part="attendance" given={{ ...props, rulesFor: classAttendanceRules }} /></Suspense> : <ClassicAttendanceHistory {...props} />;
}
