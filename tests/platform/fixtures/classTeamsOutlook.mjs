/*
 * A CLASS FOR THE TEACHER'S TEAMS OUTLOOK — synthetic, and ANSWERED BY THE
 * SERVER'S OWN RULES.
 *
 * A small invented class (a TEAMS gradebook copy, the class's published
 * lessons, its make-up rules and its roster) handed to the server's own
 * planners: functions/shared/classTeamsOutlook.mjs for the list, and
 * functions/shared/myTeamsGrades.mjs for one student's card. So every row,
 * its order and every "View as student" card a test or a browser journey
 * sees are the ones the server would send.
 *
 * The class, three weeks into a marking period. In TEAMS: Homework check,
 * Notebook check and 1. Warm-Up (Daily); Unit 3 Test and Unit 3 Quiz (Test).
 * Still open: 1. Practice, 2. Exit ticket, and a Unit 3 make-up that raises
 * both Unit 3 grades to 70 at most.
 *
 *   Cara   69   has finished the exit ticket: Practice alone reaches 70
 *   Hugo   65   Practice and the exit ticket reach 70
 *   Ada    60   three steps reach 70
 *   Gia    37   four steps reach 70
 *   Dev    37   Notebook check missing (the teacher's own): 70 is out of reach
 *   Eli    —    TEAMS shows no average yet: no estimate
 *   Ben    90   passing
 *   Fay         on the TEAMS list, but another student of the same teacher
 *               carries her district ID: not shown
 *   (150099)    on the TEAMS list, not in the MathMaster class: not shown
 *   Hana        in the MathMaster class, not on the TEAMS list: no row
 *
 * All invented. Nothing here reaches a Firebase project.
 */
import { planClassTeamsOutlook } from '../../../functions/shared/classTeamsOutlook.mjs';
import { NO_GRADE_REASON, NOTHING_TO_SHOW, planMyTeamsGrades, withPassesAnswer } from '../../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../../functions/shared/teamsGradebookCopy.mjs';
import { teamsDay } from '../../../functions/shared/teamsSyncEngine.mjs';
import { teamsRosterIndex } from '../../../functions/shared/teamsSyncServer.mjs';

export const OUTLOOK_NOW = Date.parse('2026-12-02T17:00:00Z');
export const OUTLOOK_CLASS_ID = 'alg1-p1';
export const OUTLOOK_SECTION = '15001/05';
export const OUTLOOK_TEACHER = 'teacher@example.org';
export const OUTLOOK_WORK = Object.freeze({ lesson1: 'a-lesson-1', lesson2: 'a-lesson-2', makeup: 'a-unit3-makeup', lesson0: 'a-lesson-0' });
export const OUTLOOK_NAMES = Object.freeze({
  practice: '1. Practice: Two-step equations',
  exitTicket: '2. Exit ticket: Slope from two points',
  makeup: 'Unit 3 make-up',
  test: 'Unit 3 Test',
  quiz: 'Unit 3 Quiz',
  warmup: '1. Warm-Up: Two-step equations',
  homework: 'Homework check',
  notebook: 'Notebook check',
  // `passes: true` only: a lesson that closed last week.
  lesson0: '0. Solving one-step equations',
  classwork0: '0. Classwork: One-step equations',
  practice0: '0. Practice: One-step equations',
});
// `passes: true`: the students who missed lesson 0 (no Classwork, no
// Practice). Everyone else has 100 on both.
const MISSED_LESSON0 = Object.freeze(['u-dev', 'u-gia']);

const JOINED = '2026-08-13T14:00:00Z';
// `teams`: the student's TEAMS row. `warmup`: their final Warm-Up grade in
// MathMaster. `exitTicket`: their score so far on the open exit ticket.
const STUDENTS = Object.freeze([
  { id: 'u-ada', sis: '150001', firstName: 'Ada', lastName: 'Lovelace', teams: { average: 60, grades: { HW: 80, NB: 80, T1: 40, T2: 50, WU: 50 } }, warmup: 50 },
  { id: 'u-ben', sis: '150002', firstName: 'Ben', lastName: 'Ortiz', teams: { average: 90, grades: { HW: 95, NB: 92, T1: 85, T2: 88, WU: 90 } }, warmup: 90 },
  { id: 'u-cara', sis: '150003', firstName: 'Cara', lastName: 'Nguyen', teams: { average: 69, grades: { HW: 70, NB: 72, T1: 72, T2: 70, WU: 60 } }, warmup: 60, exitTicket: 100 },
  { id: 'u-dev', sis: '150004', firstName: 'Dev', lastName: 'Patel', teams: { average: 37, grades: { HW: 30, T1: 35, T2: 45, WU: 40 } }, warmup: 40 },
  { id: 'u-eli', sis: '150005', firstName: 'Eli', lastName: 'Brooks', teams: { average: null, grades: {} } },
  { id: 'u-fay', sis: '150006', firstName: 'Fay', lastName: 'Kim', teams: { average: 55, grades: { HW: 60, NB: 60, T1: 50, T2: 45, WU: 55 } }, warmup: 55 },
  { id: 'u-gia', sis: '150007', firstName: 'Gia', lastName: 'Russo', teams: { average: 37, grades: { HW: 40, NB: 45, T1: 30, T2: 40, WU: 30 } }, warmup: 30 },
  { id: 'u-hana', sis: '150008', firstName: 'Hana', lastName: 'Sato' },
  { id: 'u-hugo', sis: '150009', firstName: 'Hugo', lastName: 'Diaz', teams: { average: 65, grades: { HW: 60, NB: 65, T1: 66, T2: 64, WU: 70 } }, warmup: 70 },
]);
/** The students the list shows, by account id. */
export const OUTLOOK_STUDENTS = Object.freeze(Object.fromEntries(STUDENTS.map((student) => [student.firstName.toLowerCase(), student.id])));
const DAY = 24 * 60 * 60 * 1000;

/**
 * The class as the server's stores hold it: the sync state, the gradebook
 * copy, the published lessons, the roster (grades/{id} records) and each
 * assignment's own make-up caps.
 */
export const buildClassOutlookSchool = ({ now = OUTLOOK_NOW, classId = OUTLOOK_CLASS_ID, className = 'Algebra I — Period 1', work = {}, passes = false } = {}) => {
  const ids = { ...OUTLOOK_WORK, ...work };
  const day = (days) => teamsDay(now + days * DAY, 'America/Chicago');
  const key = (assignmentId, section = '') => `${classId}__${assignmentId}${section ? `__${section}` : ''}`;
  const column = (id, name, category, dueDate, extra = {}) => ({ id, name, category, markingPeriod: '3', assignedDate: dueDate, dueDate, count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
  const rowsOf = (field) => STUDENTS.filter((student) => typeof student[field] === 'number')
    .map((student) => ({ studentId: student.id, sisStudentId: student.sis, grade: student[field] }));
  const lesson = (targetKey, name, category, dueDate, { closed = false, rows = [], unresolved = [] } = {}) => ({
    key: targetKey, classId, name, category, assignedDate: day(-14), dueDate, closed, countedWeight: 1, rows, withheld: [], excused: [], unresolved,
  });
  const warmup = key(ids.lesson1, 'warmup');
  const makeup = key(ids.makeup);
  const rule = { options: [{ assignmentId: ids.makeup, section: '', title: OUTLOOK_NAMES.makeup }], need: 1, cap: 70, effect: 'raise', at: new Date(now - 2 * DAY).toISOString(), by: OUTLOOK_TEACHER };
  const copy = {
    version: TEAMS_COPY_VERSION, sectionRef: OUTLOOK_SECTION, readAt: new Date(now - 20 * 3600_000).toISOString(), markingPeriod: '3', averagesRead: true,
    columns: [
      column('HW', OUTLOOK_NAMES.homework, 'Daily', day(-12)),
      column('NB', OUTLOOK_NAMES.notebook, 'Daily', day(-9)),
      column('T1', OUTLOOK_NAMES.test, 'Test', day(-8)),
      column('T2', OUTLOOK_NAMES.quiz, 'Test', day(-10)),
      column('WU', OUTLOOK_NAMES.warmup, 'Daily', day(-6), { source: 'created', lessonKey: warmup }),
    ],
    students: [
      ...STUDENTS.filter((student) => student.teams).map((student) => ({ sis: student.sis, average: student.teams.average, grades: student.teams.grades })),
      // In TEAMS, with no MathMaster account in this class.
      { sis: '150099', average: 81, grades: { HW: 80, NB: 85, T1: 80, T2: 80, WU: 82 } },
    ],
  };
  return {
    now,
    classId,
    className,
    teacherOfRecord: OUTLOOK_TEACHER,
    classState: {
      sections: [{ sectionRef: OUTLOOK_SECTION, label: '' }],
      matchesReviewedAt: new Date(now - 10 * DAY).toISOString(),
      columnMap: { [`${warmup}@${OUTLOOK_SECTION}`]: 'WU' },
      makeupRules: { [`${OUTLOOK_SECTION}|T1`]: rule, [`${OUTLOOK_SECTION}|T2`]: rule },
      // The make-up stays in MathMaster: it is not a TEAMS grade of its own.
      routes: { [makeup]: { post: 'none', at: '', by: '' } },
    },
    copies: [{ sectionRef: OUTLOOK_SECTION, copy }],
    targets: [
      lesson(warmup, OUTLOOK_NAMES.warmup, 'Daily', day(-6), { closed: true, rows: rowsOf('warmup') }),
      lesson(key(ids.lesson1, 'practice'), OUTLOOK_NAMES.practice, 'Daily', day(2)),
      lesson(key(ids.lesson2, 'dol'), OUTLOOK_NAMES.exitTicket, 'Daily', day(1), { rows: rowsOf('exitTicket') }),
      lesson(makeup, OUTLOOK_NAMES.makeup, 'Test', day(7)),
      ...(passes ? ['classwork', 'practice'].map((section) => lesson(key(ids.lesson0, section), OUTLOOK_NAMES[`${section}0`], 'Daily', day(-5), {
        closed: true,
        rows: STUDENTS.filter((student) => student.teams && !MISSED_LESSON0.includes(student.id)).map((student) => ({ studentId: student.id, sisStudentId: student.sis, grade: 100 })),
        // Nothing turned in on a closed lesson: the sync's "no grade" row.
        unresolved: MISSED_LESSON0.map((studentId) => ({ studentId, reason: NO_GRADE_REASON })),
      })) : []),
    ],
    // grades/{id}, as the class's roster query returns them.
    roster: [
      ...STUDENTS.map((student) => ({ id: student.id, classId, sisStudentId: student.sis, firstName: student.firstName, lastName: student.lastName, createdAt: JOINED, assignedTeacherEmail: OUTLOOK_TEACHER })),
      // An old account combined into Ada's: it holds no district ID.
      { id: 'u-ada-old', classId, sisStudentId: '150001', firstName: 'Ada', lastName: 'Lovelace', mergedInto: 'u-ada', assignedTeacherEmail: OUTLOOK_TEACHER },
    ],
    // Another class of the same teacher: a student there carries Fay's number.
    otherClassRoster: [
      { id: 'u-fay-twin', classId: 'alg1-p4', sisStudentId: '0150006', firstName: 'Faye', lastName: 'Kimura', createdAt: JOINED, assignedTeacherEmail: OUTLOOK_TEACHER },
    ],
    // What each assignment's own rules let its Recovery record (capsOfAssignment).
    caps: { [ids.lesson1]: { retest: null, recovery: { warmup: 85, dol: 90 } } },
    assignmentIds: ids,
  };
};

/*
 * `passes: true`: every student holds 2 Late Passes, no Practice Pass and
 * too few Class Points to buy one, and the passes' rules allow lesson 0. The
 * decision stands in for the server's reads (functions/lib/latePassSteps.js
 * decideClassPasses, unit-tested in tests/platform/teamsBestWithPasses.test.mjs);
 * the plan and every number are the server's own (finish({ passes }),
 * withPassesAnswer).
 */
export const OUTLOOK_LATE_PASSES = 2;
const standInDecision = (passPlan) => {
  if (!passPlan?.lessons?.length) return null;
  const allowed = new Map(passPlan.lessons.map((lesson) => [lesson.assignmentId, { label: OUTLOOK_NAMES.lesson0, late: lesson.sections, practice: false }]));
  return { ...passPlan.plan({ allowed, latePasses: OUTLOOK_LATE_PASSES, practicePasses: 0 }), practiceToBuy: 0 };
};

/** What getClassTeamsOutlook answers for the class. */
export const buildClassTeamsOutlookFixture = (options = {}) => {
  const school = buildClassOutlookSchool(options);
  const plan = planClassTeamsOutlook({
    classId: school.classId, className: school.className, classState: school.classState, copies: school.copies, targets: school.targets,
    roster: school.roster, sharedWith: [...school.roster, ...school.otherClassRoster], now: school.now,
  });
  if (!options.passes) return plan.finish(school.caps);
  const decided = new Map(plan.passPlans(school.caps).map(({ studentId, passPlan }) => [studentId, standInDecision(passPlan)]).filter(([, value]) => value));
  return plan.finish(school.caps, { passes: decided });
};

/**
 * What getStudentTeamsGrades answers for one student of the class (what
 * getMyTeamsGrades answers that student): `{ classes: [one] }`, or
 * `{ classes: [], reason }`; null for a student who is not in the class.
 * `whatIf` is the request's `{ scores, moves, sandbox }`.
 */
export const buildStudentTeamsGradesFixture = ({ studentId = '', whatIf = null, ...options } = {}) => {
  const school = buildClassOutlookSchool(options);
  const record = school.roster.find((entry) => entry.id === studentId && !entry.mergedInto);
  if (!record) return null;
  // The district ID is the student's alone, or nothing is shown.
  if (!teamsRosterIndex(school.roster, { sharedWith: [...school.roster, ...school.otherClassRoster] }).has(record.id)) {
    return { classes: [], reason: NOTHING_TO_SHOW.SHARED_DISTRICT_ID };
  }
  const plan = planMyTeamsGrades({
    student: { studentId: record.id, sisStudentId: record.sisStudentId, createdAt: record.createdAt },
    classId: school.classId, className: school.className, classState: school.classState, copies: school.copies, targets: school.targets, now: school.now,
  });
  if (plan.nothing) return { classes: [], reason: plan.nothing };
  if (whatIf) return plan.finish(school.caps, { whatIfScores: whatIf.scores || {}, whatIfMoves: whatIf.moves || {}, sandbox: whatIf.sandbox === true });
  if (!options.passes) return plan.finish(school.caps);
  // Exactly what the student's own card says (getMyTeamsGrades with "With your passes").
  const { passes: passPlan, classes } = plan.finish(school.caps, { passes: true });
  return { classes: [withPassesAnswer(classes[0], standInDecision(passPlan))] };
};
