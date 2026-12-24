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
import { openIntegrityReviews } from '../../../../functions/shared/integrityReviewHolds.mjs';
import { closeIntegrityReviewEvent, integrityReviewRows } from '../studentSupportSignals.js';
import { TEACHER_ACTION_KIND, buildTeacherActionItems } from '../teacherActionCenter.js';
import { recoveryHoldFor } from '../../grading/canonicalGradeProjection.js';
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
  return integrityReviewRows(supportEvents, openIntegrityReviews(supportEvents))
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

const HELD_WORK = Object.freeze({ warmup: 'Warm-Up', dol: 'DOL' });

/**
 * Every Recovery held for the teacher: submitted, and MathMaster could not
 * grade it well enough to score. The rule is the grade export's own
 * (recoveryHoldFor), so a row here is a grade TEAMS is waiting for. One the
 * teacher answered with a replacement question waits for the student, and is
 * not listed. Needs the students' full records.
 */
export const heldRecoveries = ({ students = [], assignments = [], classes = [], classId = null } = {}) => {
  const classOf = classByStudentId({ students, classes });
  const assignmentById = new Map(list(assignments).map((assignment) => [assignment.id, assignment]));
  return list(students).flatMap((student) => {
    const classRecord = classOf.get(student?.id) || null;
    const studentClassId = classRecord?.classId || text(student?.classId) || null;
    if (classId && studentClassId !== classId) return [];
    return Object.keys(student?.sectionRecoveryByAssignment || {}).flatMap((assignmentId) => {
      const assignment = assignmentById.get(assignmentId);
      const records = student.sectionRecoveryByAssignment[assignmentId];
      const sections = (assignment ? recoveryHoldFor({ student, assignment })?.sections || [] : [])
        .filter((section) => records[section]?.hold?.resolution?.action !== 'issueReplacement');
      return sections.length ? [{
        key: `${student.id}|${assignmentId}`,
        studentId: student.id,
        assignmentId,
        assignmentTitle: assignment.title || 'Assignment',
        classId: studentClassId,
        className: classRecord?.name || '',
        work: sections.map((section) => HELD_WORK[section]).join(' and '),
      }] : [];
    });
  });
};

/*
 * WHERE THE REVIEWS ARE READ FROM: the waiting reads (./waitingReads.js),
 * which ask the server for every event that opens or closes a review, of any
 * age, with a limit, and are shared with Home; the workspace's live list is
 * laid over the answer (./waitingModel.js waitingSources), so a review closed
 * a moment ago leaves at once. "No review is open" is said only when the read
 * answered and was not cut at its limit.
 */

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

/**
 * The Action Center's completed rows (its Status: Completed), newest first;
 * the grade-export chores as a count, as the open ones are.
 */
export const completedActions = ({ items = [], classId = null } = {}) => {
  const done = list(items).filter((item) => item && item.status === 'completed' && (!classId || item.classId === classId));
  const when = (item) => Date.parse(text(item.dueAt || item.createdAt)) || 0;
  const rows = done.filter((item) => item.kind !== TEACHER_ACTION_KIND.GRADE_UPLOAD).sort((a, b) => when(b) - when(a));
  return { rows, bookkeeping: done.length - rows.length };
};

/**
 * The Retest and Recovery follow-ups, by the one rule this screen lists them
 * with (the Action Center's open rows, actionQueue's `retests`). Home's
 * Grading card counts these, from its own read of the Test Cycle records
 * (./retestRead.js), so the card and this screen cannot disagree.
 */
export const retestFollowUps = ({ retestRecoveryActions = [], students = [], classes = [], classId = null } = {}) => (
  actionQueue({ items: buildTeacherActionItems({ students: list(students), classes: list(classes), retestRecoveryActions: list(retestRecoveryActions) }), classId }).retests
);
