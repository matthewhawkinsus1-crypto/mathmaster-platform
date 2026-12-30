/*
 * THE TEACHER'S GOAL EVIDENCE PAGE: ITS WORDS, AND WHAT A PRINTED COPY HOLDS
 * (docs/plans/2026-12-22-teacher-goal-evidence-page.md on claude/lane-goal-setting-build; the owner's Q140).
 *
 * The report is the server's (getGoalEvidenceReport; the rule is functions/shared/goalEvidence.mjs) and is only put
 * into words here: nothing is counted again, and no percentage, average or rating is made from it.
 *
 * THE COPY IS BUILT, NOT HIDDEN (printedCopy). It holds only what the teacher chose for it, so there is nothing on it
 * for a print style, or the browser's own Print, to let through: no student unless chosen, never a student's id (it can
 * be a district number), on a copy without students no skill fewer than three chose, and no numbers, skills or levels at
 * all where they would say how each student did (copyWithoutNumbers).
 *
 * Fetched later, never in a first load, goals on or off (studentGoalPanelFirstLoad.test.mjs). Pure: no React, no network.
 */
import { studentLabelForTeks } from '../path/skillLabels.js';

export const NOT_A_RATING = 'These are goals students chose for themselves. This page is not a rating, of a student or of a teacher.';
/** On the printed copy only (the owner's Q140, item 5, in his words of Q216): this line, which names no system, and nothing more about appraisal. */
export const EVIDENCE_LINE = 'I may use this page as my own evidence for my appraisal. It is not a rating.';
export const IN_ORDER = 'Shown in the order things happened. It does not say one caused the other.';
export const SMALL_SKILLS = 'Other skills, fewer than 3 students each';
export const PAGE_NOTES = Object.freeze([
  'Assignments you have unpublished are not listed.',
  'Students who have left the class, or whose account is turned off or was combined with another, are not shown.',
  'Print a copy before students change class or the year ends: a student who moves takes their goals off this page.',
]);
/** The same two facts on a copy, whose reader may be someone else: no "you", and no "I" about an assignment. */
const COPY_NOTES = Object.freeze(['Unpublished assignments are not listed.', PAGE_NOTES[1]]);
export const NO_NAME = 'No name on file';
/** On a copy without students, a skill needs this many students to have an entry of its own (the owner's Q140, item 2). */
const COPY_FLOOR = 3;
/** On a copy without students, the class needs this many before it has numbers (the owner's Q186). */
const COPY_CLASS_FLOOR = 10;
export const TOO_FEW_STUDENTS = 'Too few students to show numbers without names.';
export const EVERY_STUDENT_ON_ONE_LINE = 'Numbers are left out because they would describe every student.';

export const INCLUDE_CHOICES = Object.freeze([['no', 'No'], ['initials', 'Initials'], ['names', 'Names']]);

const counted = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
/** "Jan 12" of a day key ("2027-01-12"), with the year when it is not `yearOf`'s. A key is a day, not a moment: UTC. */
export const dayWords = (key, { yearOf = null } = {}) => (/^\d{4}-\d{2}-\d{2}$/.test(String(key || ''))
  ? new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...(String(yearOf || '').slice(0, 4) === key.slice(0, 4) ? {} : { year: 'numeric' }) }).format(new Date(`${key}T00:00:00Z`))
  : '');
export const datesLine = ({ from, to } = {}) => (from ? `${dayWords(from, { yearOf: to })} to ${dayWords(to)}` : `Up to ${dayWords(to)}`);

/** The classes on this screen whose teacher of record is the signed-in teacher: root's own too, nobody else's. */
export const classesOfTeacher = (classes, email) => {
  const me = String(email || '').trim().toLowerCase();
  return me ? (Array.isArray(classes) ? classes : []).filter((entry) => String(entry?.teacherOfRecord || '').trim().toLowerCase() === me) : [];
};
export const classWords = (entry) => {
  const name = String(entry?.name || '').trim();
  const period = String(entry?.period || '').trim();
  return name && period && !name.includes(period) ? `${period}, ${name}` : name || period || 'This class';
};

export const countsLine = ({ studentsInClass, totals }) => `${counted(studentsInClass, 'student')} in the class. ${totals.students} set a goal in these dates.`;
/** The four numbers, which add up to the students who set a goal. */
export const totalLines = (totals) => [
  `${totals.reached} reached their goal`,
  `${totals.movedUp} moved up, but not all the way to their goal`,
  `${totals.notYet} not yet`,
  `${totals.running} still running`,
];

const levelsWords = (levels) => levels.map(({ level, students }) => `${students} ${level || 'with a level no longer on record'}`).join(', ');
/** Class work as its record says it: never "I" about an assignment, whose record does not say who gave it. */
export const classWorkLine = (entry, { yearOf = null } = {}) => {
  const day = dayWords(entry.day, { yearOf });
  if (entry.kind === 'myRecommendation') return `${day}: I recommended it on My Path to ${counted(entry.students, 'student')}`;
  return `${day}: ${entry.title || 'An assignment with no title'}, ${entry.dated} (${entry.questions} of ${counted(entry.of, 'question')})`;
};
export const skillEntry = (skill, { yearOf = null } = {}) => ({
  standard: skill.standard,
  heading: `${skill.standard} ${studentLabelForTeks(skill.standard)}`,
  students: counted(skill.students, 'student'),
  started: levelsWords(skill.started),
  classWork: skill.classWork.map((entry) => classWorkLine(entry, { yearOf })),
  now: levelsWords(skill.now),
});

const RESULTS = Object.freeze({
  reached: 'Reached', movedUp: 'Moved up, but not all the way', notYet: 'Not yet', active: 'Still running', switched: 'Ended when two accounts were combined',
});
const change = ({ started, now, status }) => {
  if (status === 'switched') return started || '';
  if (!now) return `${started}, level now no longer on record`;
  return now === started ? `${started}, no change` : `${started} to ${now}`;
};
/** "Rosa Maria Lopez" is "R. M. L." */
export const initialsOf = (name) => (String(name || '').match(/[\p{L}\p{N}][^\s-]*/gu) || []).map((word) => `${[...word][0].toUpperCase()}.`).join(' ') || NO_NAME;
/** A student's goal as a row: no student id in it, here or on a copy. */
export const studentRow = (row, { as = 'names', yearOf = null } = {}) => ({
  who: as === 'initials' ? initialsOf(row.name) : row.name || NO_NAME,
  skill: row.standard,
  set: dayWords(row.setOn, { yearOf }),
  change: change(row),
  result: RESULTS[row.status] || '',
});

/** What a limit or a missing date left out, said plainly. */
export const limitLines = ({ limits = {}, undatedClassWork = false } = {}) => [
  limits.goals ? 'This class has more than 500 goals, so no totals, skills or students are shown: any 500 of them would be an arbitrary 500.' : null,
  limits.recommendations ? 'This class has more than 500 My Path recommendations, so none are listed.' : null,
  limits.assignments ? 'This class has more than 200 assignments, so the class work may be incomplete.' : null,
  undatedClassWork ? 'An assignment on one of these skills has no date on record, so it is not listed.' : null,
].filter(Boolean);

/**
 * WHY A COPY WITHOUT STUDENTS HAS NO NUMBERS, SKILLS OR LEVELS, in the words it says instead, on the copy and beside the
 * choice on the screen (the owner's Q186 and Q206); null when it has them. A reader who knows the class would know who each number is: a class under 10, only 1 or 2 students with
 * a goal, or every student of the class on the same one of the four lines.
 */
export const copyWithoutNumbers = ({ studentsInClass, totals }) => {
  if (!totals) return null;
  if (studentsInClass < COPY_CLASS_FLOOR || (totals.students > 0 && totals.students < COPY_FLOOR)) return TOO_FEW_STUDENTS;
  const lines = [totals.reached, totals.movedUp, totals.notYet, totals.running];
  return lines.includes(studentsInClass) ? EVERY_STUDENT_ON_ONE_LINE : null;
};

/** Everything on a printed copy. `include`: 'no' (always the starting choice), 'initials' or 'names'. */
export const printedCopy = (report, { classLabel, include = 'no', notes = '' }) => {
  const yearOf = report.dates.to;
  const withStudents = include === 'initials' || include === 'names';
  const noNumbers = withStudents ? null : copyWithoutNumbers(report);
  const skills = noNumbers ? [] : report.skills || [];
  const shown = withStudents ? skills : skills.filter((skill) => skill.students >= COPY_FLOOR);
  return {
    title: `Goals: ${classLabel}`,
    dates: datesLine(report.dates),
    notARating: NOT_A_RATING,
    counts: noNumbers || (report.totals ? countsLine(report) : null),
    totals: report.totals && !noNumbers ? totalLines(report.totals) : [],
    skills: shown.map((skill) => skillEntry(skill, { yearOf })),
    // The same words for one such skill or ten: a count, a code or a level could point to one child.
    smallSkills: shown.length < skills.length ? SMALL_SKILLS : null,
    inOrder: shown.length ? IN_ORDER : null,
    students: withStudents ? (report.students || []).map((row) => studentRow(row, { as: include, yearOf })) : [],
    // Each says what is missing from the numbers or the class work: with neither there, nothing is.
    limits: noNumbers ? [] : limitLines(report),
    pageNotes: COPY_NOTES,
    notes: String(notes).trim(),
    evidence: EVIDENCE_LINE,
  };
};
