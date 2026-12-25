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
import { studentsInClass, unplaceableStudents } from '../../../../functions/shared/classModel.mjs';
import { attendanceByStudentForDay, attendanceIsAbsent, calmWhenNothingOpen } from '../liveAttendance.js';
// The two halves of openIntegrityReviewList.js: that file is the classic Home's, which this Home does not fetch.
import { openIntegrityReviews } from '../../../../functions/shared/integrityReviewHolds.mjs';
import { integrityReviewRows } from '../studentSupportSignals.js';
import { WAITING, openFollowUps, waitingWord } from './waitingModel.js';
import { districtSwitchOn, isTestClass } from './teacherPlaces.js';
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

/** The classes whose period has no bell time on any day: Home can never show one in session. */
export const classesWithoutBells = ({ classes = [], classSchedule = null } = {}) => {
  const days = [classSchedule, ...Object.values(classSchedule?.daySchedules || {}), ...Object.values(classSchedule?.modifiedSchedules || {})];
  const timed = (period) => days.some((day) => { const bell = day?.periods?.[period]; return bell?.start && bell.end && bell.enabled !== false; });
  return list(classes).filter((entry) => entry?.status !== 'archived' && !isTestClass(entry) && !timed(entry?.period));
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
  students = [], classes = [], classEntry = null, supportEvents = [], nowValue = Date.now(), dateKey = null, nothingOpen = false,
} = {}) => {
  if (!classEntry) return null;
  const now = ms(nowValue);
  const roster = studentsInClass({ students, classes, classId: classEntry.classId, classPeriod: classEntry.classPeriod });
  const attendance = attendanceByStudentForDay({
    supportEvents, classId: classEntry.classId, classPeriod: classEntry.classPeriod, ...(dateKey ? { dateKey } : {}),
  });
  const absentIds = new Set(roster.filter((student) => attendanceIsAbsent(attendance?.[student.id])).map((student) => student.id));
  const present = roster.filter((student) => !absentIds.has(student.id));
  const summary = calmWhenNothingOpen(summarizeLiveClass(present, { nowValue: now }), nothingOpen);
  const inGrace = now - classEntry.startMs < NOT_STARTED_GRACE_MS;

  const rows = summary.rows.map((row) => {
    const notStarted = row.flags.includes(LIVE_FLAGS.NOT_STARTED);
    const asked = row.flags.includes(LIVE_FLAGS.HELP_REQUESTED);
    const stuck = row.flags.includes(LIVE_FLAGS.STUCK);
    const needsYou = asked || stuck || (row.severity === LIVE_SEVERITY.ALERT && !(notStarted && inGrace));
    // Worked in this class and left the lesson, or nothing for the class to open: neither working nor not started, so only "all" lists them.
    const group = needsYou ? ROOM_FILTER.NEEDS_YOU : notStarted ? ROOM_FILTER.NOT_STARTED : row.leftLesson || row.nothingOpen ? ROOM_FILTER.ALL : ROOM_FILTER.WORKING;
    return {
      id: row.id,
      name: row.name,
      nameMissing: row.nameMissing,
      status: row.leftLesson ? `${row.headline} · ${row.leftLesson.answered} answered` : row.headline,
      tone: asked || (needsYou && !stuck) ? 'danger' : needsYou || row.severity === LIVE_SEVERITY.WATCH ? 'warning' : 'ok',
      group,
      notStarted,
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
      // Every row that reads "Not started", those who need you too: the box and the labels agree.
      notStarted: rows.filter((row) => row.notStarted).length,
      absent: absentRows.length,
    },
  };
};

export const roomRowsFor = (room, filter) => {
  if (!room) return [];
  if (filter === ROOM_FILTER.ABSENT) return room.absentRows;
  if (filter === ROOM_FILTER.ALL) return room.rows;
  if (filter === ROOM_FILTER.NOT_STARTED) return room.rows.filter((row) => row.notStarted);
  return room.rows.filter((row) => row.group === filter);
};

/*
 * NEEDS YOU: the rows a person must act on. Each names a `target` the screen
 * turns into one click:
 *
 *   { tab }                       open that screen
 *   { tab, classId }              ... on that class
 *   { studentId }                 open that student
 *   { administration }            open Administration (a root administrator's), where classes are given
 *   { assignmentId, classId, studentId }   open that student's work
 *
 * Counted from what Home already holds. Grade-export bookkeeping is not here
 * (audit finding 3: 149 of 152 Action Center rows were that).
 */
export const NEEDS_YOU_KIND = Object.freeze({
  LATE: 'late', INTEGRITY: 'integrity', FAMILY: 'family', RETURN: 'return', ATTENTION: 'attention', ROSTER: 'roster',
});

/** The alerts Home counts and lists: the students on no roster have a line of their own there, and so has a teacher with no class. */
const SAID_ON_HOME = ['unplaceableStudents', 'noClasses'];
export const attentionRows = (queue) => list(queue).filter((alert) => !SAID_ON_HOME.includes(alert.rule));

/*
 * `supportEvents` and `parentContacts` are the waiting reads' (./waitingModel.js
 * waitingSources): every event that opens or closes a review or a follow-up,
 * and every dated Parent Contact record, of any age. The live support history
 * (the newest 750 events of every kind) is not what is counted here: an older
 * open review or follow-up was in neither the count nor the rows.
 *
 * `lateWork`: answers that arrived after the close ({ count, more }, lateAnswers.js), one row for all of
 * them, first, so a long list never folds it away: they are not in the grade until the teacher decides.
 */
export const buildNeedsYou = ({ supportEvents = [], parentContacts = [], needsAttention = [], students = [], classes = [], allClasses = classes, isRootAdmin = false, lateWork = null } = {}) => {
  const events = list(supportEvents);
  const classIdOf = (studentId) => list(students).find((student) => student?.id === studentId)?.classId || null;
  const classNameOf = (classId) => list(classes).find((entry) => entry?.classId === classId)?.name || '';
  const rows = [];

  if (lateWork?.count > 0) {
    rows.push({
      key: 'late',
      kind: NEEDS_YOU_KIND.LATE,
      // The heading To review lists them under.
      title: `Answers that arrived after the close (${lateWork.count}${lateWork.more ? '+' : ''})`,
      studentId: null,
      detail: 'Not in the grade until you count them',
      action: 'Open To review',
      // On every class: the count is of all of them, and To review lists only one while one is chosen.
      target: { tab: 'actionCenter', allClasses: true },
    });
  }

  integrityReviewRows(events, openIntegrityReviews(events)).forEach((review) => {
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

  // One row per follow-up still owed, by the one rule Families → Contact lists them with (openFollowUps).
  openFollowUps({ events, contacts: parentContacts, students, classes }).forEach((item) => {
    const classId = item.classId || classIdOf(item.studentId);
    rows.push({
      key: `family:${item.id}`,
      kind: NEEDS_YOU_KIND.FAMILY,
      title: 'Family follow-up',
      studentId: item.studentId,
      detail: [classNameOf(classId), item.dueAt ? `due ${String(item.dueAt).slice(0, 10)}` : ''].filter(Boolean).join(' · '),
      action: 'Contact',
      target: { tab: 'parentContacts', classId, studentId: item.studentId },
    });
  });

  // Students on no roster (their period belongs to two classes): no screen lists them, so this row is the only word of them.
  // Told by every class of the school: the other class may be a colleague's. The rows above are of this teacher's own classes.
  const unplacedIds = unplaceableStudents({ students, classes: allClasses }).map((student) => student.id);
  const unplaced = unplacedIds.length;
  if (unplaced) {
    rows.push({
      key: 'roster',
      kind: NEEDS_YOU_KIND.ROSTER,
      title: `${unplaced} student${unplaced === 1 ? ' is' : 's are'} not on any class roster`,
      studentId: null,
      studentIds: unplacedIds,
      detail: `Two classes share their period. ${isRootAdmin ? 'Give them a class in Administration' : 'Ask your administrator to give them a class'} and they will appear again`,
      // Only a root administrator has Administration; for anyone else the button would do nothing.
      ...(isRootAdmin ? { action: 'Administration', target: { administration: true } } : { action: 'Open Students', target: { tab: 'students', allClasses: true } }),
    });
  }

  // The students on no roster have their own line above.
  const attention = attentionRows(needsAttention);
  if (attention.length) {
    // Students, not alerts: one alert can name several students, two can name the same one, and one about the platform names none.
    const about = new Set(attention.flatMap((alert) => (alert.students?.length ? alert.students : [alert]).map((entry) => entry.studentId)).filter(Boolean)).size;
    rows.push({
      key: 'attention',
      kind: NEEDS_YOU_KIND.ATTENTION,
      title: about ? `${about} student${about === 1 ? '' : 's'} to check on` : 'Something to check',
      studentId: null,
      detail: about ? 'Falling behind, missing work or a weekly goal at risk' : 'About the platform, not a student',
      // Names and reasons stay behind a press: Home is often on the projector.
      action: about ? 'See who' : 'See what',
      target: { attention: true },
    });
  }
  return rows;
};

/*
 * WHAT WAITS IN GRADING, as Home's card and the Grading place both count it:
 * integrity reviews (from the waiting reads, ./waitingReads.js) and the
 * questions students left ("Ask my teacher", a live list of its own, said
 * only once the server has confirmed it).
 *
 * `questions` is the questions panel's report ({ status, count, more });
 * `reviews` is the waiting reads' status ('loading' | 'ready' | 'failed').
 * Until a source has arrived the card says it is checking (after a wait:
 * still loading, `slow` and `questionsSlow`); "could not be read" is said
 * only of a read that failed. "Nothing waiting" is said only when every
 * source was read and holds nothing.
 *
 * `reviewsComplete` false: the read was cut at its limit, so the count is
 * "N or more" and none found is not "none".
 *
 * `retests`: the Retest and Recovery follow-ups To review lists ({ status,
 * count, slow }, counted by toReviewModel.js retestFollowUps from Home's own
 * read). They are part of the count and of "Nothing waiting": the card said
 * it while To review listed them (re-review, finding 2).
 */
const NO_RETESTS = Object.freeze({ status: WAITING.READY, count: 0, slow: false });
/* `late`: the answers that arrived after the close ({ status, count, more, slow }), counted as To review lists them. */
const NO_LATE = Object.freeze({ status: WAITING.READY, count: 0, more: false, slow: false });
export const FAMILIES_CARD_HOLDS = 'Follow-ups, failure notices, reward requests';
// For a district without failure notices (the failureNotices switch).
const FAMILIES_CARD_HOLDS_PLAIN = 'Follow-ups, reward requests';

export const gradingWaiting = ({
  needsYou = [], questions = null, reviews = WAITING.READY, reviewsComplete = true, slow = false, questionsSlow = false, retests = NO_RETESTS, late = NO_LATE,
  // Held Recoveries are read from each student's grades: false where only the light roster is held.
  heldKnown = true,
} = {}) => {
  const known = (value) => (Object.values(WAITING).includes(value) ? value : WAITING.LOADING);
  const reviewStatus = known(reviews);
  const questionStatus = known(questions?.status);
  const integrity = reviewStatus === WAITING.READY ? list(needsYou).filter((row) => row.kind === NEEDS_YOU_KIND.INTEGRITY).length : 0;
  const questionCount = questionStatus === WAITING.READY ? Math.max(0, Number(questions.count) || 0) : 0;
  const retestStatus = known(retests?.status);
  const retestCount = retestStatus === WAITING.READY ? Math.max(0, Number(retests.count) || 0) : 0;
  const lateStatus = known(late?.status);
  const lateCount = lateStatus === WAITING.READY ? Math.max(0, Number(late.count) || 0) : 0;
  const olderUnread = reviewStatus === WAITING.READY && reviewsComplete !== true;
  const parts = [
    integrity ? `${integrity}${olderUnread ? '+' : ''} integrity review${integrity === 1 ? '' : 's'}` : '',
    !integrity && olderUnread ? 'No open integrity review among the newest records (the oldest were not read)' : '',
    questionCount ? `${questionCount}${questions.more ? '+' : ''} ${questionCount === 1 ? 'question' : 'questions'} from students` : '',
    reviewStatus === WAITING.LOADING ? (slow ? 'Reviews: still loading…' : 'Checking reviews…') : '',
    reviewStatus === WAITING.FAILED ? 'Reviews could not be read' : '',
    questionStatus === WAITING.LOADING ? (questionsSlow ? 'Questions: still loading…' : 'Checking questions…') : '',
    questionStatus === WAITING.FAILED ? 'Questions could not be read' : '',
    retestCount ? `${retestCount} retest or Recovery follow-up${retestCount === 1 ? '' : 's'}` : '',
    retestStatus === WAITING.LOADING ? (retests?.slow ? 'Retests: still loading…' : 'Checking retests…') : '',
    retestStatus === WAITING.FAILED ? 'Retest follow-ups could not be read' : '',
    lateCount ? `Late answers: ${lateCount}${late.more ? '+' : ''}` : '',
    lateStatus === WAITING.LOADING ? (late?.slow ? 'Late answers: still loading…' : 'Checking late answers…') : '',
    lateStatus === WAITING.FAILED ? 'Late answers could not be read' : '',
  ].filter(Boolean);
  // A failure in either source is what the card says first; else loading while either is out.
  const statuses = [reviewStatus, questionStatus, retestStatus, lateStatus];
  const status = statuses.includes(WAITING.FAILED) ? WAITING.FAILED : statuses.includes(WAITING.LOADING) ? WAITING.LOADING : WAITING.READY;
  return {
    status,
    reviewStatus,
    questionStatus,
    reviewsComplete: reviewStatus === WAITING.READY && !olderUnread,
    integrity: reviewStatus === WAITING.READY ? integrity : null,
    questions: questionStatus === WAITING.READY ? questionCount : null,
    retestStatus,
    retests: retestStatus === WAITING.READY ? retestCount : null,
    lateStatus,
    count: integrity + questionCount + retestCount + lateCount,
    line: parts.length ? parts.join(' · ') : heldKnown ? 'Nothing waiting' : 'No review, question or retest waiting',
    nothingWaiting: heldKnown && status === WAITING.READY && !olderUnread && integrity + questionCount + retestCount + lateCount === 0,
  };
};

/*
 * WHAT "NEEDS YOU" SAYS WHEN ITS LIST IS EMPTY (review of #750, finding 1;
 * re-review, finding 1).
 *
 * "Nothing is waiting for you." is a claim about every source of the list.
 * Home reads the light roster, not each student's grades
 * (`academicCoverage` false: 'home' is not one of the full-record screens),
 * so the students who are falling behind are not known here. The integrity
 * reviews and the family follow-ups (a follow-up raised by a support event
 * and one that is a date on a Parent Contact record alike) are read with
 * their own queries; `followUpsComplete` false, or the reviews cut at their
 * limit, means the oldest records were not read, and the sentence says so.
 * Null while a source is still loading or failed (the screen says that
 * itself) or when the list has rows.
 */
export const needsYouEmptyLine = ({ needsYou = [], grading = null, academicCoverage = false, followUpsComplete = true } = {}) => {
  if (list(needsYou).length || !grading || grading.status !== WAITING.READY || grading.count > 0) return null;
  const whole = grading.reviewsComplete && followUpsComplete === true;
  if (grading.nothingWaiting && whole && academicCoverage === true) return 'Nothing is waiting for you.';
  const checked = whole
    ? 'No integrity review, family follow-up or question from a student is waiting.'
    : 'No question from a student is waiting, and no integrity review or family follow-up among the records read (the oldest were not read: see Grading and Families).';
  return academicCoverage === true
    ? checked
    : `${checked} Students who are falling behind are not checked on Home: open Students to see them.`;
};

/** Where Home's gradebook card goes: the one class it counts, all classes when it counts several, else the tab as it is. */
export const teamsCardTarget = (attention = []) => {
  const ids = [...new Set(list(attention))];
  if (ids.length === 1) return { tab: 'gradeTransfer', classId: ids[0] };
  return ids.length > 1 ? { tab: 'gradeTransfer', allClasses: true } : { tab: 'gradeTransfer' };
};

/**
 * The four daily jobs, each one click from Home (owner decision 2). A `line`
 * is a fact the teacher can act on; a job with nothing waiting says what it
 * holds instead of a zero.
 */
export const buildHomeJobs = ({
  day, needsYou = [], questions = null, reviews = WAITING.READY, reviewsComplete = true, followUpsComplete = true, slow = false, questionsSlow = false,
  retests = NO_RETESTS, late = NO_LATE, teams = null,
  // The district's feature switches; left out, the current district's. Tests pass another district's.
  switches = undefined, heldKnown = true,
} = {}) => {
  const gradebookSync = districtSwitchOn('gradebookSync', switches);
  const failureNotices = districtSwitchOn('failureNotices', switches);
  const current = day?.inSession?.[0] || null;
  const next = day?.next || null;
  const grading = gradingWaiting({ needsYou, questions, reviews, reviewsComplete, slow, questionsSlow, retests, late, heldKnown });
  const family = needsYou.filter((row) => row.kind === NEEDS_YOU_KIND.FAMILY).length;
  return [
    {
      id: 'class',
      label: 'Run class',
      line: current ? `${current.name} is in session` : next ? `Next: ${next.name}` : day?.classes?.length ? 'No more classes today' : 'No class on the bell schedule today',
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
      // Always the queue the line counts (To review), with something waiting or with nothing: a card that
      // said "open To review" opened the gradebook. On every class: the line counts all of them, and To
      // review lists only one while one is chosen.
      target: { tab: 'actionCenter', allClasses: true },
    },
    // A district with no gradebook sync keeps the card for MathMaster's own grade files, and nothing of a sync.
    !gradebookSync ? {
      id: 'teams', label: 'Grade export', line: 'Grade files (CSV)', status: 'ready', hint: 'Download the grade files', count: 0, target: { tab: 'gradeTransfer' },
    } : {
      id: 'teams',
      label: DISTRICT_WORDS.gradebookName,
      // Live once Home has asked each class (teamsHomeModel.js); until a caller gives it, the plain name.
      line: teams?.line || 'Sync and Grade Export',
      status: teams?.status || 'ready',
      hint: 'Sync, differences, routes, make-ups, Outlook, files',
      count: teams?.count || 0,
      // The card opens on what it counts (re-review, finding 14: it opened on the top bar's class, which
      // need not be one of them): the one class that needs the teacher, or all classes when several do.
      target: teamsCardTarget(teams?.attention),
    },
    {
      id: 'families',
      label: 'Families & rewards',
      // The follow-ups owed, by Families → Contact's own rule and from the same reads (./waitingModel.js
      // openFollowUps). The card is never "Nothing waiting": reward requests and failure notices are not
      // read on Home, so with no follow-up to count it says what it holds.
      line: family ? `${family}${followUpsComplete === true ? '' : '+'} follow-up${family === 1 ? '' : 's'}`
        : reviews === WAITING.LOADING ? waitingWord(reviews, slow) : reviews === WAITING.FAILED ? 'Follow-ups could not be read' : failureNotices ? FAMILIES_CARD_HOLDS : FAMILIES_CARD_HOLDS_PLAIN,
      hint: failureNotices ? 'Contact, failure notices, Class Points, passes' : 'Contact, Class Points, passes',
      count: family,
      target: { tab: 'parentContacts' },
    },
  ];
};
