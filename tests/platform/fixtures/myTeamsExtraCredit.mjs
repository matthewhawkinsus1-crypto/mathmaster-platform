/*
 * A CLASS WITH EXTRA CREDIT — synthetic, and ANSWERED BY THE SERVER'S OWN RULES.
 *
 * Like myTeamsSteps.mjs, this is a small synthetic class — a TEAMS gradebook
 * copy, the class's published lessons and its routes — handed to the server's
 * own planner (functions/shared/myTeamsGrades.mjs), so what a test or a
 * browser journey sees is what the server would send.
 *
 * Ada, 9th-grade Algebra I, three weeks into a marking period:
 *
 *   in TEAMS        Homework check 80 (Daily, the teacher's)
 *                   Unit 3 Test 55 (Test, the teacher's): low, with a retest
 *                   Bonus: Puzzle week (Daily, the teacher's own, "Extra
 *                     Credit Only" Y in TEAMS): no grade for Ada
 *                   Challenge: Systems puzzle (a MathMaster Warm-Up routed
 *                     Extra credit; the sync made it with Y): 45, below 70,
 *                     and its Warm-Up Recovery is open: still no make-up
 *                   2. Practice: Slope (closed, nothing turned in): missing
 *                                                          average 97
 *   (TEAMS's measured rule, 2026-12-06: the Challenge's 45 is extra credit,
 *   so it adds 45 to Daily's earned points and nothing to its possible:
 *   Daily (80 + 45) / 100 = 125, Test 55, 0.6 x 125 + 0.4 x 55 = 97.)
 *   not in TEAMS    Extra practice: Graphing lines (routed Extra credit,
 *                   closed, Ada's grade 0): a 0 is never sent for it
 *
 * Decision 15 is lifted: the sums with extra credit give TEAMS's 97, so the
 * projection is shown: Slope missing as 0 (Daily 125 / 200), 60.
 *
 * All invented. Nothing here reaches a Firebase project.
 */
import { planMyTeamsGrades } from '../../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../../functions/shared/teamsGradebookCopy.mjs';
import { teamsDay } from '../../../functions/shared/teamsSyncEngine.mjs';

export const TEAMS_EXTRA_NOW = Date.parse('2026-12-02T17:00:00Z');
export const TEAMS_EXTRA_CLASS_ID = 'alg1-p2';
export const TEAMS_EXTRA_SECTION = '15001/02';
export const TEAMS_EXTRA_WORK = Object.freeze({ challenge: 'a-challenge', slope: 'a-slope', graphing: 'a-graphing', unit3: 'a-unit3' });
export const TEAMS_EXTRA_NAMES = Object.freeze({
  homework: 'Homework check',
  test: 'Unit 3 Test',
  bonus: 'Bonus: Puzzle week',
  challenge: 'Challenge: Systems puzzle',
  slope: '2. Practice: Slope',
  graphing: 'Extra practice: Graphing lines',
});
const STUDENT = { studentId: 'u-ada', sisStudentId: '150021', createdAt: '2026-08-13T14:00:00Z' };
const DAY = 24 * 60 * 60 * 1000;

/**
 * The planner's two halves for Ada. `routes: false, bonusExtraCredit: false`
 * is the same class with no extra credit at all (the Challenge an ordinary
 * lesson, the Bonus ordinary work): TEAMS's average is then 60.
 * `average`: another TEAMS average for Ada (one the sums do not give).
 */
export const planExtraCreditClass = ({ now = TEAMS_EXTRA_NOW, classId = TEAMS_EXTRA_CLASS_ID, className = 'Algebra I — Period 2', work = {}, bonusExtraCredit = true, routes = true, average = null } = {}) => {
  const ids = { ...TEAMS_EXTRA_WORK, ...work };
  const day = (days) => teamsDay(now + days * DAY, 'America/Chicago');
  const key = (assignmentId, section = '') => `${classId}__${assignmentId}${section ? `__${section}` : ''}`;
  const column = (id, name, category, dueDate, extra = {}) => ({ id, name, category, markingPeriod: '3', assignedDate: dueDate, dueDate, count: 1, max: 100, source: 'teams', lessonKey: '', extraCredit: false, ...extra });
  const lesson = (targetKey, name, category, dueDate, { closed = true, grade = null, nothing = false } = {}) => ({
    key: targetKey, classId, name, category, assignedDate: day(-14), dueDate, closed, countedWeight: 1,
    rows: grade === null ? [] : [{ studentId: STUDENT.studentId, sisStudentId: STUDENT.sisStudentId, grade }],
    withheld: [], excused: [],
    unresolved: nothing ? [{ studentId: STUDENT.studentId, sisStudentId: STUDENT.sisStudentId, reason: 'No finalized canonical grade' }] : [],
  });
  const challenge = key(ids.challenge, 'warmup');
  const slope = key(ids.slope, 'practice');
  const graphing = key(ids.graphing, 'practice');
  const copy = {
    version: TEAMS_COPY_VERSION, sectionRef: TEAMS_EXTRA_SECTION, readAt: new Date(now - 20 * 3600_000).toISOString(), markingPeriod: '3', averagesRead: true,
    columns: [
      column('HW', TEAMS_EXTRA_NAMES.homework, 'Daily', day(-12)),
      column('T1', TEAMS_EXTRA_NAMES.test, 'Test', day(-8)),
      column('BN', TEAMS_EXTRA_NAMES.bonus, 'Daily', day(-5), { extraCredit: bonusExtraCredit }),
      column('CH', TEAMS_EXTRA_NAMES.challenge, 'Daily', day(-4), { source: 'created', lessonKey: challenge, extraCredit: routes }),
      column('SL', TEAMS_EXTRA_NAMES.slope, 'Daily', day(-3), { source: 'created', lessonKey: slope }),
    ],
    // Someone else has a Bonus grade, so for Ada the Bonus would be "missing"
    // if it were ordinary work.
    students: [
      { sis: STUDENT.sisStudentId, average: average ?? (routes ? 97 : 60), grades: { HW: 80, T1: 55, CH: 45 } },
      { sis: '150022', average: 90, grades: { HW: 90, T1: 90, BN: 100, CH: 100, SL: 80 } },
    ],
  };
  const extra = { post: 'extra', at: new Date(now - 3 * DAY).toISOString(), by: 'teacher@example.org' };
  return planMyTeamsGrades({
    student: STUDENT, classId, className, now,
    classState: {
      sections: [{ sectionRef: TEAMS_EXTRA_SECTION, label: '' }],
      matchesReviewedAt: new Date(now - 10 * DAY).toISOString(),
      columnMap: { [`${challenge}@${TEAMS_EXTRA_SECTION}`]: 'CH', [`${slope}@${TEAMS_EXTRA_SECTION}`]: 'SL' },
      // The Unit 3 Test is the teacher's own TEAMS assignment, matched to the lesson.
      matches: { [`${key(ids.unit3)}@${TEAMS_EXTRA_SECTION}`]: { columnId: 'T1', columnName: TEAMS_EXTRA_NAMES.test } },
      routes: routes ? { [challenge]: extra, [graphing]: extra } : {},
      // Extra credit counts only where the class's writes are on (teamsRoutesInForce).
      capabilities: { provisional: 'assignment-weight-zero', extraCreditWrites: true },
    },
    copies: [{ sectionRef: TEAMS_EXTRA_SECTION, copy }],
    targets: [
      lesson(challenge, TEAMS_EXTRA_NAMES.challenge, 'Daily', day(-4), { grade: 45 }),
      lesson(slope, TEAMS_EXTRA_NAMES.slope, 'Daily', day(-3), { nothing: true }),
      lesson(graphing, TEAMS_EXTRA_NAMES.graphing, 'Daily', day(-2), { grade: 0 }),
      lesson(key(ids.unit3), TEAMS_EXTRA_NAMES.test, 'Test', day(-8), { grade: 55 }),
    ],
  });
};

/** What getMyTeamsGrades answers for Ada: `{ classes: [one] }`. */
// What each assignment's own rules let a retest or Recovery reach (capsOfAssignment).
export const extraCreditCaps = (work = {}) => {
  const ids = { ...TEAMS_EXTRA_WORK, ...work };
  return { [ids.unit3]: { retest: 70, recovery: {} }, [ids.challenge]: { retest: null, recovery: { warmup: 85 } } };
};
export const buildMyTeamsExtraCreditFixture = (options = {}) => planExtraCreditClass(options).finish(extraCreditCaps(options.work), {});
