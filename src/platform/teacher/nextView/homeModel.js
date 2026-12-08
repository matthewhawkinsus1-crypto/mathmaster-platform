/*
 * WHAT THE NEW HOME SAYS (docs/plans/2026-12-07-teacher-view-redesign.md,
 * section 3.7; audit finding 1).
 *
 * The classic Home drew a tile for every student of every class when no class
 * was in session: 191 tiles, 36 screens, "191 need a look". This module
 * decides what a teacher is told instead, from data the workspace already
 * holds on Home (the roster, presence, the bell schedule, support events, the
 * needs-attention queue). It reads nothing and writes nothing.
 *
 *   the day     today's classes in bell order, which one is on, which is next
 *   the room    for the class in session: four counts and the students who
 *               need the teacher, one line each
 *   needs you   the short list a person must act on, each row naming where
 *               one click takes it
 *
 * "Not started" is the room's most useful fact a few minutes in, and noise at
 * the bell: all 30 students have not started in the first minute. Until
 * NOT_STARTED_GRACE_MS of the period has passed it is counted, not listed.
 */
import { LIVE_FLAGS, LIVE_SEVERITY, summarizeLiveClass } from '../../../livePresence.js';
import { getPeriodWindow } from '../../../assignmentLifecycle.js';
import { studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { attendanceByStudentForDay, attendanceIsAbsent } from '../liveAttendance.js';
import { openIntegrityReviewList } from '../openIntegrityReviewList.js';
import { SUPPORT_EVENT_KIND } from '../supportEventKinds.js';
import { supportEventIsActive } from '../studentSupportSignals.js';
import { isTestClass } from './teacherPlaces.js';
import { WAITING } from '../../supports/waitingQuestions.js';
import { DISTRICT_WORDS } from './districtWords.js';

export const NOT_STARTED_GRACE_MS = 5 * 60 * 1000;

const list = (value) => (Array.isArray(value) ? value : []);
const ms = (value) => (value instanceof Date ? value.getTime() : Number(value));

/**
 * Today's classes in bell order. Test classes are left out unless one is the
 * only class meeting (a teacher trying the platform before school starts).
 */
export const buildHomeDay = ({ classes = [], students = [], classSchedule = null, nowValue = Date.now() } = {}) => {
  const now = ms(nowValue);
  const meeting = list(classes)
    .filter((entry) => entry?.status !== 'archived')
    .map((entry) => {
      const window = getPeriodWindow(classSchedule, entry.period, nowValue);
      if (!window) return null;
      const startMs = window.start.getTime();
      const endMs = window.end.getTime();
      return {
        classId: entry.classId || null,
        classPeriod: entry.period,
        name: entry.name || entry.period,
        period: entry.period,
        startMs,
        endMs,
        isNow: now >= startMs && now <= endMs,
        isOver: now > endMs,
        isTest: isTestClass(entry),
        studentCount: studentsInClass({ students, classes, classId: entry.classId || null, classPeriod: entry.period }).length,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.startMs - b.startMs || Number(a.isTest) - Number(b.isTest) || a.name.localeCompare(b.name));
  const real = meeting.filter((entry) => !entry.isTest);
  const today = real.length ? real : meeting;
  const inSession = today.filter((entry) => entry.isNow);
  const next = today.find((entry) => entry.startMs > now) || null;
  return {
    classes: today,
    inSession,
    next,
    minutesToNext: next ? Math.max(0, Math.round((next.startMs - now) / 60000)) : null,
  };
};

/** The class Home shows as in session: the one the teacher chose if it is on, else the first one on. */
export const classInSession = (day, activeClassId = null) => (
  day.inSession.find((entry) => entry.classId && entry.classId === activeClassId) || day.inSession[0] || null
);

export const ROOM_FILTER = Object.freeze({ NEEDS_YOU: 'needsYou', WORKING: 'working', NOT_STARTED: 'notStarted', ABSENT: 'absent', ALL: 'all' });

/**
 * The room, for one class in session. `students` carry `liveStatus` (the
 * presence document), as the classic Live Class is given them.
 */
export const buildHomeRoom = ({
  students = [], classes = [], classEntry = null, supportEvents = [], nowValue = Date.now(), dateKey = null,
} = {}) => {
  if (!classEntry) return null;
  const now = ms(nowValue);
  const roster = studentsInClass({ students, classes, classId: classEntry.classId, classPeriod: classEntry.classPeriod });
  const attendance = attendanceByStudentForDay({
    supportEvents, classId: classEntry.classId, classPeriod: classEntry.classPeriod, ...(dateKey ? { dateKey } : {}),
  });
  const absentIds = new Set(roster.filter((student) => attendanceIsAbsent(attendance?.[student.id])).map((student) => student.id));
  const present = roster.filter((student) => !absentIds.has(student.id));
  const summary = summarizeLiveClass(present, { nowValue: now });
  const inGrace = now - classEntry.startMs < NOT_STARTED_GRACE_MS;

  const rows = summary.rows.map((row) => {
    const notStarted = row.flags.includes(LIVE_FLAGS.NOT_STARTED);
    const asked = row.flags.includes(LIVE_FLAGS.HELP_REQUESTED);
    const stuck = row.flags.includes(LIVE_FLAGS.STUCK);
    const needsYou = asked || stuck || (row.severity === LIVE_SEVERITY.ALERT && !(notStarted && inGrace));
    const group = needsYou ? ROOM_FILTER.NEEDS_YOU : notStarted ? ROOM_FILTER.NOT_STARTED : ROOM_FILTER.WORKING;
    return {
      id: row.id,
      name: row.name,
      nameMissing: row.nameMissing,
      status: row.headline,
      tone: asked || (needsYou && !stuck) ? 'danger' : needsYou || row.severity === LIVE_SEVERITY.WATCH ? 'warning' : 'ok',
      group,
      asked,
      answered: row.counts?.answered ?? 0,
      accuracy: row.counts?.accuracy ?? null,
    };
  });
  const absentRows = roster.filter((student) => absentIds.has(student.id)).map((student) => ({
    id: student.id, name: null, student, status: 'Absent', tone: 'muted', group: ROOM_FILTER.ABSENT,
  }));
  const count = (group) => rows.filter((row) => row.group === group).length;
  return {
    classEntry,
    minutesLeft: Math.max(0, Math.round((classEntry.endMs - now) / 60000)),
    inGrace,
    rows,
    absentRows,
    counts: {
      total: roster.length,
      needsYou: count(ROOM_FILTER.NEEDS_YOU),
      working: count(ROOM_FILTER.WORKING),
      notStarted: count(ROOM_FILTER.NOT_STARTED),
      absent: absentRows.length,
    },
  };
};

export const roomRowsFor = (room, filter) => {
  if (!room) return [];
  if (filter === ROOM_FILTER.ABSENT) return room.absentRows;
  if (filter === ROOM_FILTER.ALL) return room.rows;
  return room.rows.filter((row) => row.group === filter);
};

/*
 * NEEDS YOU: the rows a person must act on. Each names a `target` the screen
 * turns into one click:
 *
 *   { tab }                       open that screen
 *   { tab, classId }              ... on that class
 *   { studentId }                 open that student
 *   { assignmentId, classId, studentId }   open that student's work
 *
 * Counted from what Home already holds. Grade-export bookkeeping is not here
 * (audit finding 3: 149 of 152 Action Center rows were that).
 */
export const NEEDS_YOU_KIND = Object.freeze({
  INTEGRITY: 'integrity', FAMILY: 'family', RETURN: 'return', ATTENTION: 'attention',
});

export const buildNeedsYou = ({ supportEvents = [], needsAttention = [], students = [], classes = [] } = {}) => {
  const events = list(supportEvents);
  const classIdOf = (studentId) => list(students).find((student) => student?.id === studentId)?.classId || null;
  const classNameOf = (classId) => list(classes).find((entry) => entry?.classId === classId)?.name || '';
  const rows = [];

  openIntegrityReviewList(events).forEach((review) => {
    const classId = classIdOf(review.studentId);
    rows.push({
      key: `integrity:${review.key}`,
      kind: NEEDS_YOU_KIND.INTEGRITY,
      title: 'Integrity review',
      studentId: review.studentId,
      detail: [review.assignmentTitle, classNameOf(classId)].filter(Boolean).join(' · '),
      action: 'Review',
      target: { assignmentId: review.assignmentId, classId, studentId: review.studentId },
    });
  });

  // One row per student with a family follow-up still open, newest first.
  const resolvedIds = new Set(events.map((event) => event?.resolvesEventId).filter(Boolean));
  const followUps = new Map();
  events
    .filter((event) => event?.kind === SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP && supportEventIsActive(event) && !resolvedIds.has(event.id))
    .forEach((event) => { if (event.studentId && !followUps.has(event.studentId)) followUps.set(event.studentId, event); });
  followUps.forEach((event, studentId) => {
    rows.push({
      key: `family:${studentId}`,
      kind: NEEDS_YOU_KIND.FAMILY,
      title: 'Family follow-up',
      studentId,
      detail: classNameOf(event.classId || classIdOf(studentId)),
      action: 'Contact',
      target: { tab: 'parentContacts', classId: event.classId || classIdOf(studentId), studentId },
    });
  });

  const attention = list(needsAttention);
  if (attention.length) {
    rows.push({
      key: 'attention',
      kind: NEEDS_YOU_KIND.ATTENTION,
      title: `${attention.length} student${attention.length === 1 ? '' : 's'} to check on`,
      studentId: null,
      detail: 'Falling behind, missing work or a weekly goal at risk',
      action: 'See who',
      target: { tab: 'students' },
    });
  }
  return rows;
};

/*
 * WHAT WAITS IN GRADING, as Home's card and the Grading place both count it:
 * integrity reviews (from the support events the workspace holds) and the
 * questions students left ("Ask my teacher", a live list of its own).
 *
 * `questions` is the questions panel's report ({ status, count, more });
 * `reviews` is whether the support history has arrived ('loading' | 'ready' |
 * 'failed', platform/teacher/supportEventsStatus.js). Until a source has
 * arrived the card says it is checking; if one could not be read the card
 * says so. "Nothing waiting" is said only when every source was read and
 * holds nothing (review of #750: the card said it with questions waiting).
 */
export const FAMILIES_CARD_HOLDS = 'Follow-ups, failure notices, reward requests';
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const gradingWaiting = ({ needsYou = [], questions = null, reviews = WAITING.READY, reviewsComplete = true } = {}) => {
  const known = (value) => (Object.values(WAITING).includes(value) ? value : WAITING.LOADING);
  const reviewStatus = known(reviews);
  const questionStatus = known(questions?.status);
  const integrity = reviewStatus === WAITING.READY ? list(needsYou).filter((row) => row.kind === NEEDS_YOU_KIND.INTEGRITY).length : 0;
  const questionCount = questionStatus === WAITING.READY ? Math.max(0, Number(questions.count) || 0) : 0;
  // The support history is the newest events only (studentSupportStore.js
  // SUPPORT_EVENTS_LIMIT). When it came back full, an older open review may
  // not be in it: the count is "N or more", and none found is not "none".
  const olderUnread = reviewStatus === WAITING.READY && reviewsComplete !== true;
  const parts = [
    integrity ? `${integrity}${olderUnread ? '+' : ''} integrity review${integrity === 1 ? '' : 's'}` : '',
    !integrity && olderUnread ? 'No recent integrity review (older ones: open To review)' : '',
    questionCount ? `${questionCount}${questions.more ? '+' : ''} ${questionCount === 1 ? 'question' : 'questions'} from students` : '',
    reviewStatus === WAITING.LOADING ? 'Checking reviews…' : '',
    reviewStatus === WAITING.FAILED ? 'Reviews could not be read' : '',
    questionStatus === WAITING.LOADING ? 'Checking questions…' : '',
    questionStatus === WAITING.FAILED ? 'Questions could not be read' : '',
  ].filter(Boolean);
  // A failure in either source is what the card says first; else loading while either is out.
  const status = [reviewStatus, questionStatus].includes(WAITING.FAILED) ? WAITING.FAILED
    : [reviewStatus, questionStatus].includes(WAITING.LOADING) ? WAITING.LOADING : WAITING.READY;
  return {
    status,
    reviewStatus,
    questionStatus,
    reviewsComplete: reviewStatus === WAITING.READY && !olderUnread,
    integrity: reviewStatus === WAITING.READY ? integrity : null,
    questions: questionStatus === WAITING.READY ? questionCount : null,
    count: integrity + questionCount,
    line: parts.length ? parts.join(' · ') : 'Nothing waiting',
    nothingWaiting: status === WAITING.READY && !olderUnread && integrity + questionCount === 0,
  };
};

/*
 * WHAT "NEEDS YOU" SAYS WHEN ITS LIST IS EMPTY (review of #750, finding 1).
 *
 * "Nothing is waiting for you." is a claim about every source of the list.
 * Home reads the light roster, not each student's grades
 * (`academicCoverage` false: 'home' is not one of the full-record screens),
 * so the students who are falling behind are not known here; and the support
 * history may be only its newest part. The sentence is said only when every
 * source was read whole; otherwise what was checked is named, and where the
 * rest is. Null while a source is still loading or failed (the screen says
 * that itself) or when the list has rows.
 */
export const needsYouEmptyLine = ({ needsYou = [], grading = null, academicCoverage = false } = {}) => {
  if (list(needsYou).length || !grading || grading.status !== WAITING.READY || grading.count > 0) return null;
  if (grading.nothingWaiting && academicCoverage === true) return 'Nothing is waiting for you.';
  const checked = grading.reviewsComplete
    ? 'No integrity review, family follow-up or question from a student is waiting.'
    : 'No question from a student is waiting, and no integrity review or family follow-up in the recent history (older ones are under Grading and Families).';
  return academicCoverage === true
    ? checked
    : `${checked} Students who are falling behind are not checked on Home: open Students to see them.`;
};

/**
 * The four daily jobs, each one click from Home (owner decision 2). A `line`
 * is a fact the teacher can act on; a job with nothing waiting says what it
 * holds instead of a zero.
 */
export const buildHomeJobs = ({ day, needsYou = [], questions = null, reviews = WAITING.READY, reviewsComplete = true, teams = null } = {}) => {
  const current = day?.inSession?.[0] || null;
  const next = day?.next || null;
  const grading = gradingWaiting({ needsYou, questions, reviews, reviewsComplete });
  const family = needsYou.filter((row) => row.kind === NEEDS_YOU_KIND.FAMILY).length;
  return [
    {
      id: 'class',
      label: 'Run class',
      line: current ? `${current.name} is in session` : next ? `Next: ${next.name}` : 'No more classes today',
      hint: 'Attendance, live lesson, Warm-Ups, who is stuck',
      count: 0,
      target: current ? { live: true, classId: current.classId, classPeriod: current.classPeriod } : { tab: 'classesWorkspace', classId: next?.classId || null, classPeriod: next?.classPeriod || null },
    },
    {
      id: 'grading',
      label: 'Grading',
      line: grading.line,
      status: grading.status,
      hint: 'Gradebook, student work, regrades, Recovery',
      count: grading.count,
      // Something waits: the queue. Nothing known to wait: the gradebook.
      target: { tab: grading.count > 0 ? 'actionCenter' : 'grades' },
    },
    {
      id: 'teams',
      label: DISTRICT_WORDS.gradebookName,
      // Live once Home has asked each class (teamsHomeModel.js); until a caller gives it, the plain name.
      line: teams?.line || 'Sync and Grade Export',
      status: teams?.status || 'ready',
      hint: 'Sync, differences, routes, make-ups, Outlook, files',
      count: teams?.count || 0,
      target: { tab: 'gradeTransfer' },
    },
    {
      id: 'families',
      label: 'Families & rewards',
      // Follow-ups come from the same history as the reviews: unread is not
      // "nothing". And the card is never "Nothing waiting": reward requests,
      // failure notices and follow-ups set by a contact's date are not read on
      // Home (finding 2), so with no follow-up to count it says what it holds.
      line: family ? `${family}${reviewsComplete === true ? '' : '+'} follow-up${family === 1 ? '' : 's'}`
        : reviews === WAITING.LOADING ? 'Checking…' : reviews === WAITING.FAILED ? 'Follow-ups could not be read' : FAMILIES_CARD_HOLDS,
      hint: 'Contact, failure notices, Class Points, passes',
      count: family,
      target: { tab: 'parentContacts' },
    },
  ];
};
