/*
 * THE STUDENT PAGE (docs/plans/2026-12-07-teacher-view-redesign.md, section
 * 3.6; audit finding 6: one student's facts were on eight screens, and their
 * TEAMS card was three clicks and a sidebar scroll away).
 *
 * In the new view every student name opens one page: today's student profile
 * (assignments and grades, points and passes, supports, history), drawn wide,
 * with what it lacked on top: what is open about this student, their TEAMS
 * average, their family contacts and conduct records, and two buttons
 * (Contact family, + Points). This module is what those additions say.
 *
 * Pure: no React, no Firebase.
 */
// The server's own rule for which reviews are open (the module openIntegrityReviewList.js reads too; imported
// from here it stays in the files a teacher already has, where importing that list split it into a new one).
import { openIntegrityReviews } from '../../../../functions/shared/integrityReviewHolds.mjs';
import { classIdsForTeacher } from '../../../../functions/shared/classModel.mjs';
import { contactToDo } from './familiesModel.js';
import { DISTRICT_WORDS } from './districtWords.js';

const list = (value) => (Array.isArray(value) ? value : []);
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * What is open about this student: `[{ id, label, tone }]`.
 *
 * The family follow-ups are counted by FAMILIES' OWN RULE (familiesModel.js
 * contactToDo, which is the Action Center's buildTeacherActionItems), so the
 * page and the to-do cannot disagree: a follow-up raised by a support event,
 * one a confirmed integrity incident needs, and one that is a date on a
 * Parent Contact record, each closed by any of the links the Action Center
 * accepts. (The page counted the first kind only, closed one way: finding 25.)
 *
 * `status`: 'loading' | 'ready' | 'failed', of the page's own read
 * (studentPageReads.js). Loading says it is checking; failed says so, and
 * names nothing as open or as clear.
 */
export const studentFlags = ({
  student = null, studentId = student?.id, supportEvents = [], parentContacts = [], classes = [], hasSupportPlan = false, status = 'ready',
  slow = false, complete = true,
} = {}) => {
  const plan = hasSupportPlan ? { id: 'plan', label: 'Support plan', tone: 'primary' } : null;
  // A read that is only slow says so; "could not be read" is said of a failure only (re-review, finding 11).
  if (status === 'loading') return [{ id: 'checking', label: slow ? 'Reviews and follow-ups: still loading…' : 'Checking reviews and follow-ups…', tone: 'neutral' }, plan].filter(Boolean);
  if (status === 'failed') return [{ id: 'unread', label: 'Reviews and follow-ups could not be read', tone: 'warning', failed: true }, plan].filter(Boolean);
  const mine = list(supportEvents).filter((event) => event?.studentId === studentId);
  const reviews = openIntegrityReviews(mine).length;
  const followUps = contactToDo({
    supportEvents: mine,
    parentContacts: list(parentContacts).filter((contact) => contact?.studentId === studentId),
    students: student ? [student] : [],
    classes,
  }).filter((row) => row.studentId === studentId).length;
  return [
    reviews ? { id: 'integrity', label: plural(reviews, 'integrity review open', 'integrity reviews open'), tone: 'danger' } : null,
    followUps ? { id: 'family', label: plural(followUps, 'family follow-up owed', 'family follow-ups owed'), tone: 'warning' } : null,
    // A read cut at its limit: what was found is counted, and the rest is said to be unread.
    complete === true ? null : { id: 'older', label: 'Older records were not read', tone: 'neutral' },
    plan,
  ].filter(Boolean);
};

/**
 * True when the server shows this person a student's TEAMS grades in this
 * class: the class's teacher of record, OR A ROOT ADMINISTRATOR
 * (gradingFunctions.js gradeTransferClassAuthority, which getStudentTeamsGrades
 * goes through). The page told a root administrator the average was not
 * theirs to see, and asked nothing (re-review, finding 13).
 */
export const seesTeamsGrades = ({ classes = [], classId = null, teacherEmail = '', isRootAdmin = false } = {}) => (
  Boolean(classId) && (isRootAdmin === true || classIdsForTeacher(list(classes), teacherEmail).includes(classId))
);

/*
 * WHICH CLASS THE PAGE ASKS THE SERVER ABOUT, AS THE SERVER PLACES THE
 * STUDENT (re-review, finding 13). The server's rule is the student's own
 * record (functions/lib/myTeamsGrades.js loadMyTeamsPlan): the class named by
 * `classId` on it, and nothing else; a student whose record names no class
 * (placed by period only) has no TEAMS grades to show, for the teacher and
 * for the student alike (NOTHING_TO_SHOW.NO_CLASS). The page said "No TEAMS
 * average yet" of such a student, as if one were on its way. It now says
 * what the server says. The roster's rule (a period-only student belongs to
 * the one class meeting in that period) is NOT used here: asked about that
 * class, the server answers "not in this class".
 *
 *   { status: 'noClass' }             the record names no class: nothing is asked
 *   { status: 'notYours' }            not the teacher of record, nor a root administrator
 *   { status: 'ask', classId }        ask getStudentTeamsGrades for this class
 */
export const teamsGradesPlan = ({ student = null, classes = [], teacherEmail = '', isRootAdmin = false } = {}) => {
  const classId = String(student?.classId ?? '').trim();
  if (!classId) return { status: 'noClass' };
  return seesTeamsGrades({ classes, classId, teacherEmail, isRootAdmin }) ? { status: 'ask', classId } : { status: 'notYours' };
};

/** What a refused or failed read of the gradebook line is: the server's two refusals are reasons, not errors. */
export const teamsGradesFailure = (error) => {
  if (!/permission-denied/.test(String(error?.code || ''))) return 'failed';
  return /not in this class/i.test(String(error?.message || '')) ? 'notInClass' : 'notYours';
};

/*
 * THE AVERAGE, AS IT IS SHOWN (re-review, finding 13). A failing average is
 * never shown as a number that reads as passing: 69.996 was drawn "70", in
 * red. Below the pass mark the number has one decimal place, cut and not
 * rounded (69.996 is "69.9"), so it cannot reach the pass mark; at or above
 * it, the number as before (two places at most).
 */
export const shownAverage = (average, passingGrade = DISTRICT_WORDS.passingGrade) => (
  average < passingGrade ? (Math.floor(average * 10) / 10).toFixed(1) : String(Number(average.toFixed(2)))
);

const dayOf = (value) => {
  const at = value instanceof Date ? value : new Date(value);
  return Number.isFinite(at.getTime()) ? `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}` : '';
};

/**
 * The gradebook line for the page's head, from the student's own gradebook
 * card (normalizeMyTeamsGrades' first class). `status`: 'loading' | 'ready' |
 * 'none' (not linked, or nothing read yet) | 'failed' | 'notYours' (a
 * co-teacher: the server shows a student's TEAMS grades to the class's
 * teacher of record and to a root administrator, which is a reason, not an
 * error; finding 26) | 'noClass' | 'notInClass' (teamsGradesPlan above).
 *
 * THE NUMBER IS THE SERVER'S, AS IT IS (finding 24). It was rounded here: a
 * 69.5 read as a green "TEAMS 70" while the Outlook, the student's own card
 * and the failure notices all read 69.5, below passing. The tone is from the
 * number itself. A copy that was not read today says when it was read: a
 * stale copy during finals must be seen to be stale.
 */
export const gradebookLine = ({ status = 'loading', grades = null, words = DISTRICT_WORDS, nowValue = Date.now() } = {}) => {
  if (status === 'loading') return { text: `Checking ${words.gradebookName}…`, tone: 'neutral' };
  if (status === 'failed') return { text: `${words.gradebookName} average could not be read`, tone: 'warning' };
  if (status === 'notYours') return { text: `${words.gradebookName} average: shown to the class's teacher of record only`, tone: 'neutral' };
  if (status === 'noClass') return { text: `No ${words.gradebookName} average: this student's record names no class (placed by period only)`, tone: 'neutral' };
  if (status === 'notInClass') return { text: `No ${words.gradebookName} average: the student's record is not in this class`, tone: 'neutral' };
  // A missing average is missing, never zero (Number(null) is 0).
  const average = grades?.average === null || grades?.average === undefined || grades?.average === '' ? NaN : Number(grades.average);
  if (status !== 'ready' || !Number.isFinite(average)) return { text: `No ${words.gradebookName} average yet`, tone: 'neutral' };
  const readOn = grades.asOf ? dayOf(grades.asOf) : '';
  const stale = Boolean(readOn) && readOn !== dayOf(nowValue);
  const asOfText = stale ? new Date(grades.asOf).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';
  return {
    text: `${words.gradebookName} ${shownAverage(average, words.passingGrade)}${grades.markingPeriod ? ` · ${grades.markingPeriod}` : ''}${stale ? ` · as of ${asOfText}` : ''}`,
    tone: average < words.passingGrade ? 'danger' : 'success',
    average,
    asOf: grades.asOf || null,
    stale,
  };
};

/** The school days the family and conduct section asks for: the last `days`, as date keys. */
export const conductWindow = (nowMs = Date.now(), days = 120) => {
  const key = (ms) => {
    const date = new Date(ms);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  return { fromDateKey: key(nowMs - days * 24 * 60 * 60 * 1000), toDateKey: key(nowMs) };
};
