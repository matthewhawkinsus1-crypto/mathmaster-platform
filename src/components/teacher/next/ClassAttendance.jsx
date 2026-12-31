/*
 * CLASS → ATTENDANCE (docs/plans/2026-12-07-teacher-view-redesign.md, section 2
 * "Run class"; audit finding 10: attendance in four places, two vocabularies).
 *
 * One screen for today and any past day, on the top bar's class: who is
 * present, late or absent, each correctable in one press; whether an absence
 * is excused is asked only of an absence. Above it, what follows from
 * attendance: students back today to check in with, and an extension a
 * correction would shorten.
 *
 * It is given what the classic Attendance History is given
 * (../AttendanceHistoryPanel.jsx, which draws this in its place when the new
 * view is on) and records the same events through the same handlers: a
 * correction is an added event, and nothing before it is edited or deleted.
 */
import { useEffect, useMemo, useState } from 'react';
import { effectiveAttendanceForClassDay, effectiveAttendanceForStudentDay } from '../../../platform/attendance/attendanceHistory.js';
import { localDateKeyOf } from '../../../platform/attendance/classMeetings.js';
import { buildReturnCheckInEvent } from '../../../platform/attendance/returnCheckIn.js';
import { subscribeAttendanceForClassDate } from '../../../platform/teacher/studentSupportStore.js';
import { studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { STUDENT_NAME_UNAVAILABLE, formatStudentName } from '../../../platform/studentName.js';
import { DAY_MARK, DAY_MARKS, dayCounts, dayMarkOf, storedMarkFor } from '../../../platform/teacher/nextView/attendanceModel.js';
import { DISTRICT_WORDS } from '../../../platform/teacher/nextView/districtWords.js';
import { districtSwitchOn } from '../../../platform/teacher/nextView/teacherPlaces.js';
import ChooseClass from './ChooseClass.jsx';
import '../teacherWorkspace.css';
import './teacherNext.css';

const idOf = (student) => String(student?.id || student?.studentId || '');
// A day key ("2026-12-09") as a day, read in no time zone but its own.
const dayWords = (dateKey, options = { weekday: 'long', month: 'long', day: 'numeric' }) => {
  const [year, month, day] = String(dateKey || '').split('-').map(Number);
  return year ? new Date(year, month - 1, day).toLocaleDateString(undefined, options) : '';
};
const cameFrom = (entry) => (entry?.event?.source === 'teams' ? `from ${DISTRICT_WORDS.gradebookName}` : entry?.markSource === 'liveQuickMark' ? 'marked in the live room' : 'corrected here');

export default function ClassAttendance({
  db = null, classes = [], allStudents = [], assignments = [], classSchedule = null, nonInstructionalKeys = null, teacherEmail = '',
  nowValue = Date.now(), onRecordCorrection = null, recentSupportEvents = [], reviewBusyKey = null, onKeepExtension = null,
  onApplyShorterExtension = null, onClassChange = null, nv,
  // One class's calendar, check-ins, extensions and stored event (../AttendanceHistoryPanel.jsx classAttendanceRules).
  rulesFor,
  // The listener; a test passes its own.
  subscribe = subscribeAttendanceForClassDate,
}) {
  const { activeClass, setProfileDrawerStudentId } = nv;
  const classRecord = classes.find((entry) => entry?.classId && entry.classId === activeClass?.classId && entry.status !== 'archived') || null;
  const classId = classRecord?.classId || null;
  const rules = useMemo(() => rulesFor({ classRecord, classes, schedule: classSchedule, nonInstructionalKeys }), [rulesFor, classRecord, classes, classSchedule, nonInstructionalKeys]);
  // The class on the screen, so its students' own extensions are read for it.
  useEffect(() => {
    if (typeof onClassChange !== 'function') return undefined;
    onClassChange(classId);
    return () => onClassChange(null);
  }, [classId, onClassChange]);

  const todayKey = localDateKeyOf(nowValue) || '';
  const [chosenDay, setChosenDay] = useState(null);
  const dateKey = chosenDay || todayKey;
  const isToday = dateKey === todayKey;
  // The day box's `max` only greys out later days: one can be typed, and an iPhone's own picker gives one. Such a day takes no marks.
  const notYet = dateKey > todayKey;
  const [day, setDay] = useState({ status: 'loading', events: [] });
  const [asked, setAsked] = useState(0);
  const [reasons, setReasons] = useState({});
  const [busy, setBusy] = useState('');
  const [failed, setFailed] = useState('');

  const meets = useMemo(() => !notYet && rules.meets(dateKey), [rules, dateKey, notYet]);
  // One class, one day, its own query: never the teacher-wide recent feed, which a busy week outgrows.
  useEffect(() => {
    setDay({ status: 'loading', events: [] });
    if (!db || !teacherEmail || !classId || !dateKey) return undefined;
    return subscribe({
      db, teacherEmail, classId, dateKey,
      onChange: (events) => setDay({ status: 'ready', events }),
      onError: () => setDay({ status: 'failed', events: [] }),
    });
  }, [db, teacherEmail, classId, dateKey, asked, subscribe]);

  const nameOf = (student) => formatStudentName(student) || STUDENT_NAME_UNAVAILABLE;
  // Named as the rows below are, from the roster; a check-in's own name only for a student no longer on it.
  const returning = (candidate) => formatStudentName(allStudents.find((student) => idOf(student) === candidate.studentId)) || candidate.studentName || STUDENT_NAME_UNAVAILABLE;
  const roster = useMemo(() => (classId ? studentsInClass({ students: allStudents, classes, classId }) : [])
    .map((student) => ({ student, id: idOf(student), name: formatStudentName(student) || '' }))
    .filter((entry) => entry.id)
    .sort((a, b) => Number(!a.name) - Number(!b.name) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id)), [allStudents, classes, classId]);
  const effective = useMemo(() => effectiveAttendanceForClassDay({ supportEvents: day.events, classId, dateKey }), [day.events, classId, dateKey]);
  const counts = useMemo(() => dayCounts(roster.map((entry) => entry.id), effective), [roster, effective]);
  const days = useMemo(() => rules.neighbours({ dateKey, todayKey }), [rules, dateKey, todayKey]);

  // With no class chosen: every class that meets today.
  const returns = useMemo(() => (classId ? [rules] : classes.filter((entry) => entry?.classId && entry.status !== 'archived').map((entry) => (
    rulesFor({ classRecord: entry, classes, schedule: classSchedule, nonInstructionalKeys })
  ))).flatMap((each) => each.returns({ students: allStudents, assignments, supportEvents: recentSupportEvents, todayKey })), [rules, rulesFor, classId, classes, allStudents, assignments, recentSupportEvents, classSchedule, nonInstructionalKeys, todayKey]);
  const reviews = useMemo(
    () => roster.flatMap(({ student }) => rules.reviews({ student, assignments, supportEvents: recentSupportEvents })),
    [roster, rules, assignments, recentSupportEvents],
  );

  const record = async (key, name, event) => {
    if (!onRecordCorrection || busy) return false;
    setBusy(key);
    setFailed('');
    try {
      await onRecordCorrection(event());
      return true;
    } catch (error) {
      console.error('Could not save attendance:', error);
      setFailed(`${name} was not saved. Check the connection and press it again.`);
      return false;
    } finally {
      setBusy('');
    }
  };
  const correct = async ({ student, id }, mark, excused = null) => {
    const current = effective[id] || null;
    const stored = storedMarkFor(mark, excused);
    if (current?.mark === stored) return;
    const saved = await record(id, `The mark for ${nameOf(student)}`, () => rules.correction({
      student, mark: stored, dateKey, reason: reasons[id] || '', actorEmail: teacherEmail, nowValue,
      priorMark: current?.mark || null, priorMarkSource: current?.markSource || null,
    }));
    if (saved) setReasons((held) => ({ ...held, [id]: '' }));
  };
  const checkIn = (candidate) => record(candidate.key, 'The check-in', () => buildReturnCheckInEvent({ candidate, actorEmail: teacherEmail, nowValue }));
  const disabled = Boolean(busy) || !onRecordCorrection;

  return (
    <div className="tn-home tn-att">
      <div className="tn-home__head">
        <h2 className="tn-home__title">Attendance</h2>
        <span className="tw-muted tw-small">{classRecord ? classRecord.name || classRecord.period : 'All classes'}</span>
      </div>
      {failed && <p role="alert" className="tn-att__failed">{failed}</p>}

      {returns.length > 0 && (
        <section aria-labelledby="tn-att-returns" className="tn-needs">
          <h3 id="tn-att-returns" className="tn-needs__title">Back from an absence today <span className="tw-muted">({returns.length})</span></h3>
          <ul className="tn-needs__list">
            {returns.map((candidate) => (
              <li key={candidate.key} className="tn-needs__row">
                <span className="tn-needs__what">
                  <button type="button" className="tw-link" onClick={() => setProfileDrawerStudentId(candidate.studentId)}><strong>{returning(candidate)}</strong></button>
                  {!classId && <span className="tw-muted"> · {candidate.className}</span>}
                  <span> · {candidate.meetingsMissed > 1 ? `missed ${candidate.meetingsMissed} class days` : 'missed the last class day'}</span>
                  <span className="tw-muted">
                    {candidate.missedWork.length ? ` · ${candidate.missedWork.map((entry) => entry.title).join(', ')}` : ' · no lesson was set that day'}
                    {candidate.extensions[0] ? ` · extension through ${dayWords(candidate.extensions[0].dateKey, { month: 'short', day: 'numeric' })}` : ''}
                  </span>
                </span>
                <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" disabled={disabled} onClick={() => checkIn(candidate)} aria-label={`Checked in with ${returning(candidate)}`}>
                  {busy === candidate.key ? 'Saving…' : 'Checked in'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {reviews.length > 0 && (
        <section aria-labelledby="tn-att-reviews" className="tn-needs">
          <h3 id="tn-att-reviews" className="tn-needs__title">Extensions to decide <span className="tw-muted">({reviews.length})</span></h3>
          <ul className="tn-needs__list">
            {reviews.map((review) => (
              <li key={review.reviewKey} className="tn-needs__row">
                <span className="tn-needs__what">
                  <strong>{nameOf(review.student)}</strong> · {review.assignment.title || 'Untitled assignment'}
                  <span className="tw-muted"> · a corrected mark would end the extension on {dayWords(review.resolution.proposed?.dateKey, { month: 'short', day: 'numeric' })}, not {dayWords(review.resolution.existing?.dateKey, { month: 'short', day: 'numeric' })}</span>
                </span>
                <span className="tw-row">
                  <button type="button" className="tw-btn tw-btn--sm tw-btn--primary" disabled={reviewBusyKey === review.reviewKey} onClick={() => onKeepExtension?.(review)}>Keep the extension</button>
                  <button type="button" className="tw-btn tw-btn--sm" disabled={reviewBusyKey === review.reviewKey} onClick={() => onApplyShorterExtension?.(review)}>Shorten it</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!classRecord ? <ChooseClass classes={classes} onSelectClass={nv.setActiveClass}>Choose a class to see its marks.</ChooseClass> : (
        <section aria-labelledby="tn-att-day" className="tn-needs">
          <div className="tn-att__day">
            <h3 id="tn-att-day" className="tn-needs__title">{isToday ? 'Today, ' : ''}{dayWords(dateKey)}</h3>
            <div className="tw-row">
              <button type="button" className="tw-btn tw-btn--sm" disabled={!days.before} onClick={() => setChosenDay(days.before)}><span aria-hidden="true">← </span>Class day before</button>
              <button type="button" className="tw-btn tw-btn--sm" disabled={!days.after} onClick={() => setChosenDay(days.after)}>Class day after<span aria-hidden="true"> →</span></button>
              <label className="tn-att__date"><span className="tw-sr-only">Day</span><input type="date" className="tw-input" value={dateKey} max={todayKey} onChange={(event) => setChosenDay(event.target.value || null)} /></label>
              {!isToday && <button type="button" className="tw-btn tw-btn--sm" onClick={() => setChosenDay(null)}>Today</button>}
            </div>
          </div>
          {!meets && <p className="tn-empty">{notYet ? 'This day has not come yet.' : `This class does not meet on ${dayWords(dateKey)}.`}</p>}
          {meets && day.status === 'loading' && <p role="status" className="tn-empty">Reading the marks…</p>}
          {meets && day.status === 'failed' && <p role="alert" className="tn-empty">The marks could not be read. <button type="button" className="tw-link" onClick={() => setAsked((value) => value + 1)}>Try again</button></p>}
          {meets && day.status === 'ready' && roster.length === 0 && <p className="tn-empty">No student is on this class&apos;s roster.</p>}
          {meets && day.status === 'ready' && roster.length > 0 && (
            <>
              <p className="tn-att__counts" role="status">
                <span><strong>{counts.present}</strong> present</span><span><strong>{counts.late}</strong> late</span><span><strong>{counts.absent}</strong> absent</span><span><strong>{counts.unmarked}</strong> not marked</span>
              </p>
              <ul className="tn-att__list" aria-label="Students">
                {roster.map((entry) => {
                  const { student, id } = entry;
                  const name = nameOf(student);
                  const current = effective[id] || null;
                  const said = dayMarkOf(current?.mark);
                  return (
                    <li key={id} className="tn-att__row" data-mark={said.mark || 'none'}>
                      <span className="tn-att__who">
                        <button type="button" className="tw-link tn-roster__name" onClick={() => setProfileDrawerStudentId(id)}>{name}</button>
                        <span className="tn-att__said">{said.words}{current ? <span className="tw-muted"> · {cameFrom(current)}</span> : null}</span>
                      </span>
                      <span className="tn-att__marks" role="group" aria-label={`Mark for ${name}`}>
                        {DAY_MARKS.map(([mark, label]) => (
                          <button key={mark} type="button" className="tn-att__mark" data-mark={mark} aria-pressed={said.mark === mark} disabled={disabled} onClick={() => { if (said.mark !== mark) correct(entry, mark); }}>{label}</button>
                        ))}
                      </span>
                      {said.mark === DAY_MARK.ABSENT && (
                        <span className="tn-att__marks tn-att__excused" role="group" aria-label={`Is ${name}'s absence excused?`}>
                          <button type="button" className="tn-att__mark" aria-pressed={said.excused === true} disabled={disabled} onClick={() => correct(entry, DAY_MARK.ABSENT, true)}>Excused</button>
                          <button type="button" className="tn-att__mark" aria-pressed={said.excused === false} disabled={disabled} onClick={() => correct(entry, DAY_MARK.ABSENT, false)}>Not excused</button>
                        </span>
                      )}
                      <details className="tn-att__more">
                        <summary aria-label={`Reason and earlier marks for ${name}`}>Reason and earlier marks</summary>
                        <div className="tn-att__more-body">
                          <label className="tw-small">Reason, kept with the next mark you press <input type="text" className="tw-input" value={reasons[id] || ''} maxLength={500} onChange={(event) => setReasons((held) => ({ ...held, [id]: event.target.value }))} /></label>
                          <EarlierMarks events={effectiveAttendanceForStudentDay({ supportEvents: day.events, studentId: id, classId, dateKey }).priorEvents} />
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
              <p className="tw-small tw-muted">The newest mark is the one that counts, and every earlier one is kept.{districtSwitchOn('gradebookSync') ? ` A mark made here does not change ${DISTRICT_WORDS.gradebookName}.` : ''}</p>
            </>
          )}
        </section>
      )}
    </div>
  );
}

function EarlierMarks({ events = [] }) {
  if (!events.length) return <p className="tw-small tw-muted">No earlier mark that day.</p>;
  return (
    <ul className="tn-att__trail">
      {events.map((entry, index) => (
        <li key={index} className="tw-small">{dayMarkOf(entry.mark).words}{entry.reason ? `: ${entry.reason}` : ''} <span className="tw-muted">· {cameFrom(entry)}</span></li>
      ))}
    </ul>
  );
}
