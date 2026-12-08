/*
 * GRADING → TO REVIEW (docs/plans/2026-12-07-teacher-view-redesign.md,
 * section 2 "Grading and feedback"; audit finding 9).
 *
 * Today an integrity review is raised on Home (bottom of the page, only for
 * the class in session), and its consequence form is on the gradebook, three
 * clicks and a search away. This is the one queue: every open review across
 * the teacher's classes (or the class chosen in the top bar), each row naming
 * the student, the assignment and the class, and where one click takes it:
 * that student's work on that assignment, where the form is.
 *
 * Which reviews are open is the server's own rule (openIntegrityReviewList →
 * functions/shared/integrityReviewHolds.mjs): the TEAMS sync holds a raise
 * for exactly these. Pure: reads the support events the workspace holds.
 */
import { closeIntegrityReviewEvent, openIntegrityReviewList } from '../openIntegrityReviewList.js';
import { TEACHER_ACTION_KIND } from '../teacherActionCenter.js';
import { studentsInClass } from '../../../../functions/shared/classModel.mjs';

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => String(value ?? '').trim();

/**
 * The class each student is in, by the roster's own rule (classModel.mjs
 * studentsInClass): by `classId`, or, for a student placed by period only,
 * the one active class that meets in that period. Reading `student.classId`
 * alone lost every student placed by period (finding 12).
 */
export const classByStudentId = ({ students = [], classes = [] } = {}) => {
  const placed = new Map();
  list(classes).filter((entry) => entry?.classId && entry.status !== 'archived').forEach((entry) => {
    studentsInClass({ students, classes, classId: entry.classId, classPeriod: entry.period || null })
      .forEach((student) => { if (student?.id && !placed.has(student.id)) placed.set(student.id, entry); });
  });
  return placed;
};

/**
 * `classId`: only that class's reviews (the top bar's class); null for all.
 * A student no longer on the roster keeps their row (class unknown): an open
 * review still holds their TEAMS grade, so it must stay closable.
 */
export const integrityQueue = ({ supportEvents = [], students = [], classes = [], classId = null } = {}) => {
  const studentById = new Map(list(students).filter((student) => student?.id).map((student) => [student.id, student]));
  const classOf = classByStudentId({ students, classes });
  const classById = new Map(list(classes).filter((entry) => entry?.classId).map((entry) => [entry.classId, entry]));
  return openIntegrityReviewList(supportEvents)
    .map((review) => {
      const student = studentById.get(review.studentId) || null;
      const classRecord = classOf.get(review.studentId) || (text(student?.classId) ? classById.get(text(student.classId)) || null : null);
      const reviewClassId = classRecord?.classId || text(student?.classId) || null;
      return {
        key: review.key,
        review,
        studentId: review.studentId,
        onRoster: Boolean(student),
        assignmentId: review.assignmentId,
        assignmentTitle: review.assignmentTitle || 'Assignment',
        classId: reviewClassId,
        classPeriod: classRecord?.period || student?.classPeriod || null,
        className: classRecord?.name || '',
        markedAt: review.markedAt,
        // One click: that student's work on that assignment (the consequence form is there, closed).
        target: { classId: reviewClassId, assignmentId: review.assignmentId, studentId: review.studentId },
      };
    })
    .filter((row) => !classId || row.classId === classId);
};

/*
 * WHERE THE REVIEWS ARE READ FROM, AND WHETHER "NONE" MAY BE SAID.
 *
 *   live   the workspace's support events: the newest 750 of every kind
 *          (`liveStatus`, `liveComplete`: platform/teacher/supportEventsStatus.js)
 *   all    every review event of any age, read once by To review
 *          ({ status, events }: studentSupportStore.js loadIntegrityReviewEvents)
 *
 * The queue is built from both (an event in both counts once), so a review
 * closed a moment ago leaves at once and an old one is not lost. `complete`
 * is true only when every review event was read: the whole-history read
 * answered, or the live list did not come back full. Without it the screen
 * lists what it found and does not say "no review is open".
 */
export const reviewSource = ({ live = [], liveStatus = 'loading', liveComplete = false, all = null } = {}) => {
  const allStatus = ['ready', 'failed'].includes(all?.status) ? all.status : 'loading';
  const byId = new Map();
  [...(allStatus === 'ready' ? list(all.events) : []), ...(liveStatus === 'ready' ? list(live) : [])]
    .forEach((event, index) => { if (event) byId.set(event.id || `#${index}`, event); });
  const status = allStatus === 'ready' || liveStatus === 'ready' ? 'ready'
    : allStatus === 'failed' && liveStatus === 'failed' ? 'failed' : 'loading';
  return {
    events: [...byId.values()],
    status,
    complete: allStatus === 'ready' || (liveStatus === 'ready' && liveComplete === true),
    // Still asking for the older ones: the screen says so beside what it already lists.
    checkingOlder: status === 'ready' && allStatus === 'loading' && liveComplete !== true,
  };
};

/** The event that closes a review with no consequence, as Student Support records it. */
export const closeReviewRecord = (row, { studentName = null } = {}) => ({
  classId: row.classId,
  classPeriod: row.classPeriod,
  source: 'supportDashboard',
  ...closeIntegrityReviewEvent(row.review),
  studentName,
});

/** "Dec 5" for a mark's ISO time; '' when there is none. */
export const markedOn = (iso, locale = undefined) => {
  const time = Date.parse(text(iso));
  return Number.isFinite(time) ? new Date(time).toLocaleDateString(locale, { month: 'short', day: 'numeric' }) : '';
};

/*
 * THE REST OF THE ACTION CENTER, WHERE IT BELONGS (audit finding 3: 149 of
 * 152 rows were grade-export bookkeeping).
 *
 * The new view shows To review at the Action Center's address. From the
 * Action Center's own open items (teacherActionCenter.js, unchanged):
 *
 *   retests     retest and Recovery follow-ups: grading work, listed here
 *   elsewhere   what belongs to another place, as a count and one link each:
 *               family follow-ups (Families), returns from absence (Class →
 *               Attendance), conduct items (Class → Conduct)
 *   bookkeeping grade-export chores: counted, and pointed at TEAMS, not
 *               listed as work (plan question 6, ASSUMED)
 *
 * Nothing is dropped: every open item is in exactly one of the three.
 */
const ELSEWHERE = Object.freeze([
  { id: 'family', label: ['family follow-up', 'family follow-ups'], tab: 'parentContacts', action: 'Open Contact', kinds: [TEACHER_ACTION_KIND.PARENT_FOLLOW_UP, TEACHER_ACTION_KIND.FAMILY_MESSAGE] },
  { id: 'returns', label: ['student back from an absence', 'students back from an absence'], tab: 'attendanceHistory', action: 'Open Attendance', kinds: [TEACHER_ACTION_KIND.RETURN_FROM_ABSENCE, TEACHER_ACTION_KIND.EXTENSION_RECONCILIATION] },
  { id: 'conduct', label: ['conduct item', 'conduct items'], tab: 'discipline', action: 'Open Conduct', kinds: [TEACHER_ACTION_KIND.DISCIPLINE_FORM, TEACHER_ACTION_KIND.PRINCIPAL_REPORT] },
]);

export const actionQueue = ({ items = [], classId = null } = {}) => {
  const open = list(items).filter((item) => item && item.status === 'open' && (!classId || item.classId === classId));
  const placed = new Set();
  const take = (kinds) => open.filter((item) => kinds.includes(item.kind) && !placed.has(item) && placed.add(item));
  const retests = take([TEACHER_ACTION_KIND.RETEST_RECOVERY]);
  const bookkeeping = take([TEACHER_ACTION_KIND.GRADE_UPLOAD]);
  const elsewhere = ELSEWHERE.map((group) => {
    const found = take(group.kinds);
    return { id: group.id, count: found.length, label: found.length === 1 ? group.label[0] : group.label[1], tab: group.tab, action: group.action };
  });
  // A kind added to the Action Center later is not lost: it is listed with the retests until it has a home.
  const unplaced = open.filter((item) => !placed.has(item));
  return {
    retests: [...retests, ...unplaced],
    elsewhere: elsewhere.filter((group) => group.count > 0),
    bookkeeping: bookkeeping.length,
    total: open.length,
  };
};
