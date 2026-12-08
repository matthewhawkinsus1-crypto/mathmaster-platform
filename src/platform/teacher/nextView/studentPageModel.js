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
} = {}) => {
  const plan = hasSupportPlan ? { id: 'plan', label: 'Support plan', tone: 'primary' } : null;
  if (status === 'loading') return [{ id: 'checking', label: 'Checking reviews and follow-ups…', tone: 'neutral' }, plan].filter(Boolean);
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
    plan,
  ].filter(Boolean);
};

/** True when this teacher is the class's teacher of record: the only one the server shows a student's TEAMS grades to. */
export const seesTeamsGrades = ({ classes = [], classId = null, teacherEmail = '' } = {}) => Boolean(classId) && classIdsForTeacher(list(classes), teacherEmail).includes(classId);

const dayOf = (value) => {
  const at = value instanceof Date ? value : new Date(value);
  return Number.isFinite(at.getTime()) ? `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}` : '';
};

/**
 * The gradebook line for the page's head, from the student's own gradebook
 * card (normalizeMyTeamsGrades' first class). `status`: 'loading' | 'ready' |
 * 'none' (not linked, or nothing read yet) | 'failed' | 'notYours' (a
 * co-teacher or an administrator: the server shows a student's TEAMS grades
 * to the class's teacher of record only, which is a reason, not an error;
 * finding 26).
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
  // A missing average is missing, never zero (Number(null) is 0).
  const average = grades?.average === null || grades?.average === undefined || grades?.average === '' ? NaN : Number(grades.average);
  if (status !== 'ready' || !Number.isFinite(average)) return { text: `No ${words.gradebookName} average yet`, tone: 'neutral' };
  const readOn = grades.asOf ? dayOf(grades.asOf) : '';
  const stale = Boolean(readOn) && readOn !== dayOf(nowValue);
  const asOfText = stale ? new Date(grades.asOf).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';
  return {
    text: `${words.gradebookName} ${Number(average.toFixed(2))}${grades.markingPeriod ? ` · ${grades.markingPeriod}` : ''}${stale ? ` · as of ${asOfText}` : ''}`,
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
