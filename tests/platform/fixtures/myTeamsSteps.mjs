/*
 * A STUDENT WITH NEXT STEPS — synthetic, and ANSWERED BY THE SERVER'S OWN RULES.
 *
 * The other fixture (myTeamsGrades.mjs) is written by hand. This one is a
 * small synthetic class — a TEAMS gradebook copy, the class's published
 * lessons and its make-up rules — handed to the server's own planner
 * (functions/shared/myTeamsGrades.mjs). So the steps, their order, "best",
 * the goals and every what-if a browser journey sees are the ones the server
 * would send, including one make-up that raises two grades.
 *
 * Ada, three weeks into a marking period:
 *
 *   in TEAMS      Homework check 80, 1. Warm-Up 50 (Daily);
 *                 Unit 3 Test 40, Unit 3 Quiz 50 (Test)      average 57
 *   still open    1. Practice (closes in 2 days; opens the Warm-Up Recovery)
 *                 2. Exit ticket (closes tomorrow)
 *                 Unit 3 make-up (closes in 7 days): raises BOTH Unit 3
 *                 grades, to 70 at most
 *
 * `later: true` is the same class a day on, for "celebrate progress": Ada did
 * 1. Practice and scored 100, the teacher's sync put it in TEAMS, and TEAMS
 * was read again an hour ago: (80 + 50 + 100) / 3 Daily, average 64.
 * `readAt` (epoch ms) says when TEAMS was read, for a harness whose clock runs.
 *
 * All invented. Nothing here reaches a Firebase project.
 */
import { planMyTeamsGrades } from '../../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../../functions/shared/teamsGradebookCopy.mjs';
import { teamsDay } from '../../../functions/shared/teamsSyncEngine.mjs';

export const TEAMS_STEPS_NOW = Date.parse('2026-12-02T17:00:00Z');
export const TEAMS_STEPS_CLASS_ID = 'alg1-p1';
export const TEAMS_STEPS_SECTION = '15001/05';
export const TEAMS_STEPS_WORK = Object.freeze({ lesson1: 'a-lesson-1', lesson2: 'a-lesson-2', makeup: 'a-unit3-makeup' });
export const TEAMS_STEPS_NAMES = Object.freeze({
  practice: '1. Practice: Two-step equations',
  exitTicket: '2. Exit ticket: Slope from two points',
  makeup: 'Unit 3 make-up',
  test: 'Unit 3 Test',
  quiz: 'Unit 3 Quiz',
  warmup: '1. Warm-Up: Two-step equations',
  homework: 'Homework check',
});
const STUDENT = { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' };
const DAY = 24 * 60 * 60 * 1000;

const planFor = ({ now = TEAMS_STEPS_NOW, classId = TEAMS_STEPS_CLASS_ID, className = 'Algebra I — Period 1', work = {}, later = false, readAt = null } = {}) => {
  const ids = { ...TEAMS_STEPS_WORK, ...work };
  const day = (days) => teamsDay(now + days * DAY, 'America/Chicago');
  const key = (assignmentId, section = '') => `${classId}__${assignmentId}${section ? `__${section}` : ''}`;
  const column = (id, name, category, dueDate, extra = {}) => ({ id, name, category, markingPeriod: '3', assignedDate: dueDate, dueDate, count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
  const lesson = (targetKey, name, category, dueDate, { closed = false, grade = null } = {}) => ({
    key: targetKey, classId, name, category, assignedDate: day(-14), dueDate, closed, countedWeight: 1,
    rows: grade === null ? [] : [{ studentId: STUDENT.studentId, sisStudentId: STUDENT.sisStudentId, grade }],
    withheld: [], excused: [], unresolved: [],
  });
  const warmup = key(ids.lesson1, 'warmup');
  const makeup = key(ids.makeup);
  const practice = key(ids.lesson1, 'practice');
  const rule = { options: [{ assignmentId: ids.makeup, section: '', title: TEAMS_STEPS_NAMES.makeup }], need: 1, cap: 70, effect: 'raise', at: new Date(now - 2 * DAY).toISOString(), by: 'teacher@example.org' };
  const copy = {
    version: TEAMS_COPY_VERSION, sectionRef: TEAMS_STEPS_SECTION, readAt: new Date(readAt ?? now - (later ? 1 : 20) * 3600_000).toISOString(), markingPeriod: '3', averagesRead: true,
    columns: [
      column('HW', TEAMS_STEPS_NAMES.homework, 'Daily', day(-12)),
      column('T1', TEAMS_STEPS_NAMES.test, 'Test', day(-8)),
      column('T2', TEAMS_STEPS_NAMES.quiz, 'Test', day(-10)),
      column('WU', TEAMS_STEPS_NAMES.warmup, 'Daily', day(-6), { source: 'created', lessonKey: warmup }),
      ...(later ? [column('PR', TEAMS_STEPS_NAMES.practice, 'Daily', day(2), { source: 'created', lessonKey: practice })] : []),
    ],
    students: [later
      ? { sis: STUDENT.sisStudentId, average: 64, grades: { HW: 80, T1: 40, T2: 50, WU: 50, PR: 100 } }
      : { sis: STUDENT.sisStudentId, average: 57, grades: { HW: 80, T1: 40, T2: 50, WU: 50 } }],
  };
  const plan = planMyTeamsGrades({
    student: STUDENT, classId, className, now,
    classState: {
      sections: [{ sectionRef: TEAMS_STEPS_SECTION, label: '' }],
      matchesReviewedAt: new Date(now - 10 * DAY).toISOString(),
      columnMap: { [`${warmup}@${TEAMS_STEPS_SECTION}`]: 'WU', ...(later ? { [`${practice}@${TEAMS_STEPS_SECTION}`]: 'PR' } : null) },
      makeupRules: { [`${TEAMS_STEPS_SECTION}|T1`]: rule, [`${TEAMS_STEPS_SECTION}|T2`]: rule },
      // The make-up stays in MathMaster: it is not a TEAMS grade of its own.
      routes: { [makeup]: { post: 'none', at: '', by: '' } },
    },
    copies: [{ sectionRef: TEAMS_STEPS_SECTION, copy }],
    targets: [
      lesson(warmup, TEAMS_STEPS_NAMES.warmup, 'Daily', day(-6), { closed: true, grade: 50 }),
      lesson(practice, TEAMS_STEPS_NAMES.practice, 'Daily', day(2), later ? { grade: 100 } : {}),
      lesson(key(ids.lesson2, 'dol'), TEAMS_STEPS_NAMES.exitTicket, 'Daily', day(1)),
      lesson(makeup, TEAMS_STEPS_NAMES.makeup, 'Test', day(7)),
    ],
  });
  // What the lesson's own rules let its Recovery record (capsOfAssignment).
  const caps = { [ids.lesson1]: { retest: null, recovery: { warmup: 85, dol: 90 } } };
  return (options) => plan.finish(caps, options);
};

/** What getMyTeamsGrades answers for Ada: `{ classes: [one] }`. */
export const buildMyTeamsStepsFixture = (options = {}) => planFor(options)({});

/** What it answers to a what-if: `whatIf` is the request's `{ scores, moves, sandbox }`. */
export const buildMyTeamsStepsWhatIfFixture = ({ whatIf = {}, ...options } = {}) => planFor(options)({
  whatIfScores: whatIf.scores || {}, whatIfMoves: whatIf.moves || {}, sandbox: whatIf.sandbox === true,
});
