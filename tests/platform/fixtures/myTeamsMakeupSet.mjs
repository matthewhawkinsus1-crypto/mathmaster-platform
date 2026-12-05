/*
 * A STUDENT WITH MAKE-UPS THAT HAVE SEVERAL OPTIONS (make-up rules phase 3) —
 * synthetic, and ANSWERED BY THE SERVER'S OWN RULES, as myTeamsSteps.mjs is.
 *
 * Ada:
 *
 *   in TEAMS      Homework check 80 (Daily); Quiz 3 40, Quiz 4 45 (Test)
 *   Quiz 3        make-up: ANY ONE of Practice A or Practice B, up to 70
 *   Quiz 4        make-up: ALL of Practice A, Practice B and Practice C,
 *                 up to 70. Practice C is done (90), so 2 more to finish.
 *   still open    Practice A (closes in 3 days), Practice B (in 5 days)
 *
 * So the card says "Finish 1 more of these to raise Quiz 3 (up to 70)" and
 * "Finish 2 more of these to raise Quiz 4 (up to 70)", and its next steps
 * name each set once. The make-ups stay in MathMaster ("Not sent").
 *
 * All invented. Nothing here reaches a Firebase project.
 */
import { planMyTeamsGrades } from '../../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../../functions/shared/teamsGradebookCopy.mjs';
import { teamsDay } from '../../../functions/shared/teamsSyncEngine.mjs';

export const TEAMS_SET_NOW = Date.parse('2026-12-05T17:00:00Z');
export const TEAMS_SET_CLASS_ID = 'alg1-p1';
export const TEAMS_SET_SECTION = '15001/05';
export const TEAMS_SET_WORK = Object.freeze({ quiz3: 'a-quiz-3', quiz4: 'a-quiz-4', practiceA: 'a-practice-a', practiceB: 'a-practice-b', practiceC: 'a-practice-c' });
export const TEAMS_SET_NAMES = Object.freeze({ quiz3: 'Quiz 3', quiz4: 'Quiz 4', homework: 'Homework check', practiceA: 'Practice A: Slope', practiceB: 'Practice B: Slope review', practiceC: 'Practice C: Graphing lines' });
const STUDENT = { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' };
const DAY = 24 * 60 * 60 * 1000;

const planFor = ({ now = TEAMS_SET_NOW, classId = TEAMS_SET_CLASS_ID, className = 'Algebra I — Period 1', work = {} } = {}) => {
  const ids = { ...TEAMS_SET_WORK, ...work };
  const day = (days) => teamsDay(now + days * DAY, 'America/Chicago');
  const key = (assignmentId) => `${classId}__${assignmentId}`;
  const column = (id, name, category, dueDate, extra = {}) => ({ id, name, category, markingPeriod: '3', assignedDate: dueDate, dueDate, count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
  const lesson = (assignmentId, name, category, dueDate, { closed = true, grade = null } = {}) => ({
    key: key(assignmentId), classId, name, category, assignedDate: day(-14), dueDate, closed, countedWeight: 1,
    rows: grade === null ? [] : [{ studentId: STUDENT.studentId, sisStudentId: STUDENT.sisStudentId, grade }],
    withheld: [], excused: [], unresolved: [],
  });
  const option = (assignmentId, title) => ({ assignmentId, section: '', title });
  const rule = (options, need) => ({ options, need, cap: 70, effect: 'raise', at: new Date(now - 2 * DAY).toISOString(), by: 'teacher@example.org' });
  const A = option(ids.practiceA, TEAMS_SET_NAMES.practiceA);
  const B = option(ids.practiceB, TEAMS_SET_NAMES.practiceB);
  const C = option(ids.practiceC, TEAMS_SET_NAMES.practiceC);
  const copy = {
    version: TEAMS_COPY_VERSION, sectionRef: TEAMS_SET_SECTION, readAt: new Date(now - 20 * 3600_000).toISOString(), markingPeriod: '3', averagesRead: true,
    columns: [
      column('HW', TEAMS_SET_NAMES.homework, 'Daily', day(-12)),
      column('Q3', TEAMS_SET_NAMES.quiz3, 'Test', day(-8), { source: 'created', lessonKey: key(ids.quiz3) }),
      column('Q4', TEAMS_SET_NAMES.quiz4, 'Test', day(-6), { source: 'created', lessonKey: key(ids.quiz4) }),
    ],
    // 0.6 × 80 + 0.4 × (40 + 45) / 2 = 65
    students: [{ sis: STUDENT.sisStudentId, average: 65, grades: { HW: 80, Q3: 40, Q4: 45 } }],
  };
  const notSent = { post: 'none', at: '', by: '' };
  const plan = planMyTeamsGrades({
    student: STUDENT, classId, className, now,
    classState: {
      sections: [{ sectionRef: TEAMS_SET_SECTION, label: '' }],
      matchesReviewedAt: new Date(now - 10 * DAY).toISOString(),
      columnMap: { [`${key(ids.quiz3)}@${TEAMS_SET_SECTION}`]: 'Q3', [`${key(ids.quiz4)}@${TEAMS_SET_SECTION}`]: 'Q4' },
      makeupRules: { [`${TEAMS_SET_SECTION}|Q3`]: rule([A, B], 1), [`${TEAMS_SET_SECTION}|Q4`]: rule([A, B, C], 'all') },
      routes: { [key(ids.practiceA)]: notSent, [key(ids.practiceB)]: notSent, [key(ids.practiceC)]: notSent },
    },
    copies: [{ sectionRef: TEAMS_SET_SECTION, copy }],
    targets: [
      lesson(ids.quiz3, TEAMS_SET_NAMES.quiz3, 'Test', day(-8), { grade: 40 }),
      lesson(ids.quiz4, TEAMS_SET_NAMES.quiz4, 'Test', day(-6), { grade: 45 }),
      lesson(ids.practiceA, TEAMS_SET_NAMES.practiceA, 'Daily', day(3), { closed: false }),
      lesson(ids.practiceB, TEAMS_SET_NAMES.practiceB, 'Daily', day(5), { closed: false }),
      lesson(ids.practiceC, TEAMS_SET_NAMES.practiceC, 'Daily', day(-2), { grade: 90 }),
    ],
  });
  return (options) => plan.finish({}, options);
};

/** What getMyTeamsGrades answers for Ada: `{ classes: [one] }`. */
export const buildMyTeamsMakeupSetFixture = (options = {}) => planFor(options)({});

/** What it answers to a what-if: `whatIf` is the request's `{ scores, moves, sandbox }`. */
export const buildMyTeamsMakeupSetWhatIfFixture = ({ whatIf = {}, ...options } = {}) => planFor(options)({
  whatIfScores: whatIf.scores || {}, whatIfMoves: whatIf.moves || {}, sandbox: whatIf.sandbox === true,
});
