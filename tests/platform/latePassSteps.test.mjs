// "Use a Late Pass on Lesson 4.3: up to +3" on the student's TEAMS card (Late
// Pass plan, phase 5): the ranking (functions/shared/myTeamsLatePass.mjs), the
// card's candidates (myTeamsGrades.mjs finish({ latePass })), the server's
// decision and reads (functions/lib/latePassSteps.js, deciding through
// latePassStore.mjs decideLatePassUse, the function the use itself runs), and
// the screen's words (teamsNextStepsModel.js) and wiring (StudentGradeCenter,
// UseLatePassDialog).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import {
  LATE_PASS_STEP_DROPPED,
  LATE_PASS_STEP_KIND,
  LATE_PASS_STEP_RANK,
  latePassStepKey,
  rankLatePassProspects,
  withLatePassSteps,
} from '../../functions/shared/myTeamsLatePass.mjs';
import { latePassIsAssessment, latePassUseId, spendLatePass } from '../../functions/shared/latePassStore.mjs';
import { buildMyTeamsLatePassRanking, buildMyTeamsStepsFixture, TEAMS_STEPS_NAMES, TEAMS_STEPS_NOW, TEAMS_STEPS_WORK } from './fixtures/myTeamsSteps.mjs';
import { buildTeamsNextSteps, realisticBoxes } from '../../src/platform/student/teamsNextStepsModel.js';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { practicePassRedemptionId } from '../../functions/shared/classPointRewards.mjs';
import { latePassUsesPossible } from '../../functions/shared/latePass.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { memoryDb } from './helpers/latePassMemoryDb.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const require = createRequire(import.meta.url);
const { addLatePassSteps } = require('../../functions/lib/latePassSteps.js');

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const NOW = Date.parse('2026-12-09T16:00:00Z'); // Wed 10:00 am Chicago
const TEACHER = 'teacher@school.org';
const MP3_END = '2026-12-19T05:59:59.999Z'; // Fri Dec 18, 11:59 pm Chicago

/* --------------------------------------------------------------- ranking */

// Three Daily grades of 100 points, equal weight: the average is their mean.
const KEYS = ['cw', 'pr', 'hw'];
const averageWith = (scores) => KEYS.reduce((sum, key) => sum + (scores.get(key) ?? 0), 0) / KEYS.length;
const floors = new Map([['cw', 0], ['pr', 40], ['hw', 80]]);
const IF_NOTHING = averageWith(floors); // 40
const cw = { itemKey: 'cw', name: 'Classwork', floor: 0, ceiling: 100, max: 100, assignmentId: 'a1', section: 'classwork' };
const pr = { itemKey: 'pr', name: 'Practice', floor: 40, ceiling: 100, max: 100, assignmentId: 'a1', section: 'practice' };
const rank = (candidates, moves = []) => rankLatePassProspects({ candidates, floors, averageWith, ifNothing: IF_NOTHING, moves });
const freeMove = (key, gain, raises = [], extra = {}) => ({ key, gain, unlockGain: 0, raises: raises.map((raise) => ({ key: raise })), ...extra });

test('ranking: the gain is the same projection as any step, with the lesson\'s Classwork and Practice at full marks', () => {
  const { prospects, dropped } = rank([cw, pr]);
  assert.equal(dropped.length, 0);
  assert.equal(prospects.length, 1);
  // (100 + 100 + 80) / 3 - 40 = 53.33
  assert.ok(Math.abs(prospects[0].gain - (280 / 3 - 40)) < 1e-9);
  assert.deepEqual(prospects[0].reopens, ['classwork', 'practice']);
  assert.equal(prospects[0].key, latePassStepKey('a1'));
  // Only the sections the server says would reopen: Practice already excused, Classwork alone.
  assert.ok(Math.abs(rank([cw]).prospects[0].gain - 100 / 3) < 1e-9);
  // A Warm-Up or exit ticket never counts: a pass does not reopen it.
  assert.equal(rank([{ ...cw, section: 'warmup' }, { ...pr, section: 'dol' }]).prospects.length, 0);
});

test('ranking: a pass adding less than 1 point is not offered', () => {
  const tiny = { ...pr, floor: 98, ceiling: 100 };
  const { prospects, dropped } = rankLatePassProspects({ candidates: [tiny], floors: new Map([['cw', 0], ['pr', 98], ['hw', 80]]), averageWith, ifNothing: 178 / 3, moves: [] });
  assert.equal(prospects.length, 0);
  assert.equal(dropped[0].why, LATE_PASS_STEP_DROPPED.SMALL);
});

test('ranking: a free path on the same grade wins when it gives as much (within 1 point); the pass shows only when it gives at least 1 more', () => {
  const passGain = 280 / 3 - 40;
  // A make-up on the same Classwork giving as much as the pass, less 0.5: free wins.
  const asMuch = rank([cw, pr], [freeMove('assignment|makeup|', passGain - 0.5, ['cw'])]);
  assert.equal(asMuch.prospects.length, 0);
  assert.equal(asMuch.dropped[0].why, LATE_PASS_STEP_DROPPED.FREE_GIVES_AS_MUCH);
  // A make-up capped at 70 gives much less: the pass is offered, and says what the free step gives.
  const capped = rank([cw, pr], [freeMove('assignment|makeup|', 70 / 3, ['cw'])]);
  assert.equal(capped.prospects.length, 1);
  assert.ok(Math.abs(capped.prospects[0].freeOnSameGrade - 70 / 3) < 1e-9);
  // A free step on ANOTHER grade does not count against it here.
  assert.equal(rank([cw, pr], [freeMove('recovery|x|warmup', passGain, ['wu'])]).prospects.length, 1);
});

test(`ranking: a pass must be one of the ${LATE_PASS_STEP_RANK} biggest steps, and a free step wins a tie`, () => {
  const passGain = 280 / 3 - 40;
  const bigger = (n, gain) => Array.from({ length: n }, (_, index) => freeMove(`assignment|f${index}|`, gain, [`other${index}`]));
  assert.equal(rank([cw, pr], bigger(2, passGain + 5)).prospects.length, 1);
  const crowded = rank([cw, pr], bigger(3, passGain + 5));
  assert.equal(crowded.prospects.length, 0);
  assert.equal(crowded.dropped[0].why, LATE_PASS_STEP_DROPPED.NOT_AMONG_BIGGEST);
  // Three free steps gaining exactly as much: a tie goes to free work.
  assert.equal(rank([cw, pr], bigger(3, passGain)).prospects.length, 0);
  // A Practice's unlock (the Recovery it opens) counts toward the free step's size.
  assert.equal(rank([cw, pr], bigger(3, passGain - 10).map((move) => ({ ...move, unlockGain: 11 }))).prospects.length, 0);
  assert.equal(rank([cw, pr], bigger(3, passGain - 10)).prospects.length, 1);
});

test('ranking: biggest gain first; at the same gain, the lesson whose Practice reopens comes first', () => {
  const lesson = (assignmentId, section, floor) => ({ itemKey: `${assignmentId}-${section}`, name: section, floor, ceiling: 100, max: 100, assignmentId, section });
  const keys = ['b-classwork', 'c-practice', 'd-classwork'];
  const sum = (scores) => keys.reduce((total, key) => total + (scores.get(key) ?? 0), 0) / keys.length;
  const start = new Map(keys.map((key) => [key, 0]));
  const { prospects } = rankLatePassProspects({
    candidates: [lesson('b', 'classwork', 0), lesson('c', 'practice', 0), lesson('d', 'classwork', 50)],
    floors: new Map([...start, ['d-classwork', 50]]), averageWith: sum, ifNothing: 50 / 3, moves: [],
  });
  assert.deepEqual(prospects.map((entry) => entry.assignmentId), ['c', 'b', 'd']);
});

test('placing: a Late Pass step goes after every free step that gains as much, in every order; goals and "best" are unchanged', () => {
  const answer = {
    classId: 'c1',
    moves: [
      { key: 'A', gain: 20, unlockGain: 0, effort: 1, closes: '2026-12-10' },
      { key: 'B', gain: 10, unlockGain: 0, effort: 3, closes: '2026-12-20' },
      { key: 'C', gain: 5, unlockGain: 0, effort: 2, closes: null },
    ],
    paths: { impact: ['A', 'B', 'C'], fast: ['A', 'C', 'B'], soon: ['A', 'B', 'C'] },
    goals: [{ target: 70, steps: ['A'] }],
    possible: { shown: true, best: 80 },
  };
  const step = (key, gain) => ({ key, assignmentId: key, raises: [], gain, label: key, closes: '2026-12-18', passesHeld: 2, reopens: ['classwork'] });
  const next = withLatePassSteps(answer, [step('P1', 10), step('P2', 8)]);
  assert.deepEqual(next.paths.impact, ['A', 'B', 'P1', 'P2', 'C']);
  assert.deepEqual(next.paths.fast, ['A', 'C', 'B', 'P1', 'P2']);
  assert.deepEqual(next.paths.soon, ['A', 'P1', 'P2', 'B', 'C']);
  assert.equal(next.goals, answer.goals);
  assert.equal(next.possible, answer.possible);
  const added = next.moves.find((move) => move.key === 'P1');
  assert.equal(added.kind, LATE_PASS_STEP_KIND);
  assert.deepEqual(added.open, { assignmentId: 'P1', section: null, kind: LATE_PASS_STEP_KIND });
  assert.equal(withLatePassSteps(answer, []), answer);
});

/* ------------------------------------------------ the card's candidates */

test('the card: a closed lesson\'s missing Classwork and low Practice are a Late Pass candidate; open work and teacher decisions are not', () => {
  const { classes, latePass } = buildMyTeamsLatePassRanking();
  assert.equal(latePass.lessons.length, 1);
  const [lesson] = latePass.lessons;
  assert.equal(lesson.assignmentId, TEAMS_STEPS_WORK.lesson3);
  assert.deepEqual(lesson.raises.map((raise) => [raise.name, raise.from, raise.to]), [
    [TEAMS_STEPS_NAMES.classwork3, 0, 100], [TEAMS_STEPS_NAMES.practice3, 40, 100],
  ]);
  // Bigger than any free step on the card, and each free step is still there.
  assert.ok(classes[0].moves.every((move) => move.gain + move.unlockGain < lesson.gain));
  // The open lesson (1. Practice, not closed) is never a Late Pass candidate.
  assert.ok(!latePass.lessons.some((entry) => entry.assignmentId === TEAMS_STEPS_WORK.lesson1));
  // The ordinary answer (no option, a what-if, the teacher's views) carries no ranking and no Late Pass step.
  const plain = buildMyTeamsStepsFixture();
  assert.equal(plain.latePass, undefined);
  assert.ok(!plain.classes[0].moves.some((move) => move.kind === LATE_PASS_STEP_KIND));
});

test('the card: a grade the teacher is reviewing (review hold) or decided (an integrity 0) is never a Late Pass candidate', () => {
  const lesson3 = (ranked) => [...ranked.prospects, ...ranked.dropped].find((entry) => entry.assignmentId === TEAMS_STEPS_WORK.lesson3);
  // What the lesson would gain with its Classwork alone.
  const classworkOnly = lesson3(buildMyTeamsLatePassRanking().latePass.rank((entry) => entry.section === 'classwork')).gain;
  assert.ok(classworkOnly > 0);
  for (const practice3Row of [{ holdRaise: true }, { grade: 0, verdict: true }]) {
    const ranked = buildMyTeamsLatePassRanking({ practice3Row }).latePass.rank();
    // The Practice is left out: only the Classwork counts.
    assert.equal(lesson3(ranked).gain, classworkOnly, JSON.stringify(practice3Row));
    if (ranked.prospects.length) assert.deepEqual(ranked.prospects[0].raises.map((raise) => raise.name), [TEAMS_STEPS_NAMES.classwork3]);
  }
});

/* ---------------------------------------- the server's decision and reads */

const LESSON = { title: 'Lesson 4.3', assignedClassIds: ['c1'], dueAt: '2026-12-07T23:59:00-06:00' };
const QUESTIONS = [{ activityRole: 'warmup' }, { activityRole: 'classwork' }, { activityRole: 'practice' }, { activityRole: 'dol' }];
const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes('c1'),
  isAssessment: latePassIsAssessment(assignment),
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  questions: QUESTIONS,
  manuallyClosedRoles: [],
});
const programPass = (id, extra = {}) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  source: { type: 'program', id: 'late-pass-2026-27-mp3' }, expiresAt: MP3_END, awardedAt: '2026-12-07T15:00:00.000Z', history: [], ...extra,
});
const GRADE = { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: {} };
const world = (extra = {}) => ({
  'grades/s1': GRADE,
  // The marking periods, saved both ways as every teacher's save is: the district's own copy is the one read.
  'settings/gradingPeriods': {},
  [`districts/${CURRENT_DISTRICT_ID}/settings/gradingPeriods`]: {},
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'assignments/a1': LESSON,
  'assignments/a2': { ...LESSON, title: 'Lesson 4.4' },
  'assignments/a3': { ...LESSON, title: 'Lesson 4.5' },
  'rewardGrants/lp1': programPass('lp1'),
  'rewardGrants/lp2': programPass('lp2'),
  ...extra,
});
const use = (assignmentId, usedAt, extra = {}) => ({
  [`latePassUses/${latePassUseId({ studentId: 's1', classId: 'c1', assignmentId })}`]: {
    studentId: 's1', classId: 'c1', assignmentId, status: 'redeemed', usedAt: new Date(usedAt).toISOString(), windowEndsAt: new Date(usedAt + DAY).toISOString(), ...extra,
  },
});
// One closed lesson per assignment, Classwork 0 and Practice 40 of three equal grades.
const rankingFor = (assignmentIds) => {
  const candidates = assignmentIds.flatMap((assignmentId, index) => [
    { itemKey: `${assignmentId}-cw`, name: 'Classwork', floor: 0, ceiling: 100, max: 100, assignmentId, section: 'classwork' },
    { itemKey: `${assignmentId}-pr`, name: 'Practice', floor: 40 + index, ceiling: 100, max: 100, assignmentId, section: 'practice' },
  ]);
  const keys = candidates.map((entry) => entry.itemKey);
  const start = new Map(candidates.map((entry) => [entry.itemKey, entry.floor]));
  const sum = (scores) => keys.reduce((total, key) => total + (scores.get(key) ?? 0), 0) / keys.length;
  const doRank = (keep = () => true) => rankLatePassProspects({ candidates: candidates.filter(keep), floors: start, averageWith: sum, ifNothing: sum(start), moves: [] });
  return { lessons: doRank().prospects, rank: doRank };
};
const ANSWER = { classId: 'c1', moves: [], paths: { impact: [], fast: [], soon: [] }, goals: [], possible: { shown: true, best: 70 } };
const offer = (db, { assignmentIds = ['a1'], now = NOW, cache = {}, reviews = [] } = {}) => addLatePassSteps({
  db, studentId: 's1', classId: 'c1', gradeData: db.store.get('grades/s1'), classState: {}, answer: ANSWER,
  ranking: rankingFor(assignmentIds), now, cache, assess, readOpenReviews: async () => reviews,
});
const latePassMoves = (answer) => answer.moves.filter((move) => move.kind === LATE_PASS_STEP_KIND);
// What the confirm step would say for the same lesson, by the use's own path.
const checkSays = async (db, assignmentId = 'a1', now = NOW) => (await spendLatePass(db, { studentId: 's1', assignmentId, assess, check: true, nowMs: now })).allowed;

test('offered: a student with a pass and a closed lesson sees "Use a Late Pass" with the confirm step\'s own window, and nothing is written', async () => {
  const db = memoryDb(world());
  const before = JSON.stringify([...db.store]);
  const answer = await offer(db);
  const [step] = latePassMoves(answer);
  assert.ok(step, 'a Late Pass step');
  assert.equal(step.label, 'Lesson 4.3');
  assert.equal(step.closes, '2026-12-18');
  assert.equal(step.latePass.passesHeld, 2);
  assert.deepEqual(step.latePass.reopens, ['classwork', 'practice']);
  assert.equal(step.latePass.windowEndsWords, 'Thu 10:00 am');
  assert.equal(step.latePass.recoveryMayOpen, true);
  assert.ok(step.gain > 1);
  assert.equal(JSON.stringify([...db.store]), before, 'offering a step writes nothing');
  assert.equal(db.log.writes.length, 0);
  assert.equal(await checkSays(db), true);
});

test('not offered with no pass: one read, and the confirm step agrees', async () => {
  const db = memoryDb(world({ 'rewardGrants/lp1': programPass('lp1', { status: 'redeemed' }), 'rewardGrants/lp2': programPass('lp2', { status: 'revoked' }) }));
  const answer = await offer(db);
  assert.equal(answer, ANSWER);
  assert.equal(db.log.reads, 1, 'only the passes are read');
  assert.equal(await checkSays(db), false);
});

test('not offered with no lesson a pass can reopen: no read at all, and a lesson the server refuses gives no step', async () => {
  const none = memoryDb(world());
  assert.equal(await offer(none, { assignmentIds: [] }), ANSWER);
  assert.equal(none.log.reads, 0);
  // Still open (due next week): the server says "still open", so no step.
  const open = memoryDb(world({ 'assignments/a1': { ...LESSON, dueAt: '2026-12-14T23:59:00-06:00' } }));
  assert.equal(latePassMoves(await offer(open)).length, 0);
  assert.equal(await checkSays(open), false);
  // A test: never.
  const quiz = memoryDb(world({ 'assignments/a1': { ...LESSON, sections: [{ role: 'quiz' }] } }));
  assert.equal(latePassMoves(await offer(quiz)).length, 0);
  // Under integrity review: never.
  const review = memoryDb(world());
  assert.equal(latePassMoves(await offer(review, { reviews: [{ studentId: 's1', assignmentId: 'a1' }] })).length, 0);
  // The student opened the worked solutions: never.
  const opened = memoryDb(world({ 'grades/s1/reviewMyWorkOpens/a1': { at: '2026-12-08T00:00:00Z' } }));
  assert.equal(latePassMoves(await offer(opened)).length, 0);
  assert.equal(await checkSays(opened), false);
});

test('not offered while a window is already open; offered again once it ends', async () => {
  const db = memoryDb(world(use('a2', NOW - 2 * HOUR)));
  assert.equal(latePassMoves(await offer(db)).length, 0);
  assert.equal(await checkSays(db), false);
  const later = NOW + DAY;
  assert.equal(latePassMoves(await offer(db, { now: later })).length, 1);
  assert.equal(await checkSays(db, 'a1', later), true);
});

test('not offered for a 5th use in one week; offered again on Monday', async () => {
  // Mon to Wed of this week, four uses, every window over.
  const monday = Date.parse('2026-12-07T15:00:00Z');
  const uses = Object.assign({}, ...['b1', 'b2', 'b3', 'b4'].map((id, index) => use(id, monday + index * 2 * HOUR, { windowEndsAt: new Date(monday + index * 2 * HOUR + HOUR).toISOString() })));
  const db = memoryDb(world({ ...uses, 'rewardGrants/lp3': programPass('lp3') }));
  assert.equal(latePassMoves(await offer(db)).length, 0);
  assert.equal(await checkSays(db), false);
  const nextMonday = Date.parse('2026-12-14T16:00:00Z');
  assert.equal(latePassMoves(await offer(db, { now: nextMonday })).length, 1);
  // Three uses this week: a 4th is still offered.
  const three = memoryDb(world(Object.assign({}, ...['b1', 'b2', 'b3'].map((id, index) => use(id, monday + index * 2 * HOUR, { windowEndsAt: new Date(monday + index * 2 * HOUR + HOUR).toISOString() })))));
  assert.equal(latePassMoves(await offer(three)).length, 1);
});

test('not offered with under 2 hours before the passes end; offered with 3', async () => {
  const end = Date.parse(MP3_END);
  const db = memoryDb(world());
  assert.equal(latePassMoves(await offer(db, { now: end - 90 * 60 * 1000 })).length, 0);
  assert.equal(await checkSays(db, 'a1', end - 90 * 60 * 1000), false);
  const [step] = latePassMoves(await offer(memoryDb(world()), { now: end - 3 * HOUR }));
  assert.ok(step);
  assert.equal(step.latePass.windowEndsWords, 'Fri 11:59 pm');
});

test('at most two Late Pass steps, and never more than the passes held', async () => {
  const three = ['a1', 'a2', 'a3'];
  assert.equal(latePassMoves(await offer(memoryDb(world({ 'rewardGrants/lp3': programPass('lp3') })), { assignmentIds: three })).length, 2);
  assert.equal(latePassMoves(await offer(memoryDb(world({ 'rewardGrants/lp2': programPass('lp2', { status: 'redeemed' }) })), { assignmentIds: three })).length, 1);
});

// REVIEW ROUND 2 (#711): as many steps as uses the student can still START.
test('steps shown: only as many as uses that can still start, not passes held (one window at a time, 4 a week, the passes\' end)', async () => {
  const three = ['a1', 'a2', 'a3'];
  const lp3 = { 'rewardGrants/lp3': programPass('lp3') };
  // Friday Dec 18, 10:00 am: a 24-hour window from now runs past the passes'
  // end (11:59 pm), so a second use could never start. Three passes, one step.
  const friday = Date.parse('2026-12-18T16:00:00Z');
  assert.equal(latePassUsesPossible({ expiries: [MP3_END, MP3_END, MP3_END].map(Date.parse), nowMs: friday }), 1);
  assert.equal(latePassMoves(await offer(memoryDb(world(lp3)), { assignmentIds: three, now: friday })).length, 1);
  // Thursday Dec 17, 10:00 am: one now, one when its window closes Friday. Two.
  const thursday = Date.parse('2026-12-17T16:00:00Z');
  assert.equal(latePassMoves(await offer(memoryDb(world(lp3)), { assignmentIds: three, now: thursday })).length, 2);
  // Three uses already this week (windows over) and passes that end Sunday:
  // only a 4th can start before next week, so one step.
  const monday = Date.parse('2026-12-07T15:00:00Z');
  const sunday = '2026-12-14T05:59:59.999Z';
  const uses = Object.assign({}, ...['b1', 'b2', 'b3'].map((id, index) => use(id, monday + index * 2 * HOUR, { windowEndsAt: new Date(monday + index * 2 * HOUR + HOUR).toISOString() })));
  const endingSunday = Object.fromEntries(['lp1', 'lp2', 'lp3'].map((id) => [`rewardGrants/${id}`, programPass(id, { expiresAt: sunday })]));
  assert.equal(latePassMoves(await offer(memoryDb(world({ ...endingSunday, ...uses })), { assignmentIds: three })).length, 1);
});

// REVIEW ROUND 2 (#711): the step's roster check is the one the use makes.
test('not offered where the confirm dialog would refuse: an archived class, or a student record naming another teacher', async () => {
  const archived = memoryDb(world({ 'classes/c1': { teacherOfRecord: TEACHER, status: 'archived' } }));
  assert.equal(await checkSays(archived).catch(() => false), false, 'the use refuses an archived class');
  assert.equal(latePassMoves(await offer(archived)).length, 0);
  const otherTeacher = memoryDb(world({ 'grades/s1': { ...GRADE, assignedTeacherEmail: 'someone.else@school.org' } }));
  assert.equal(await checkSays(otherTeacher).catch(() => false), false, 'the use refuses a record under another teacher');
  assert.equal(latePassMoves(await offer(otherTeacher)).length, 0);
  const otherClass = memoryDb(world({ 'grades/s1': { ...GRADE, classId: 'c9' } }));
  assert.equal(await checkSays(otherClass).catch(() => false), false);
  assert.equal(latePassMoves(await offer(otherClass)).length, 0);
  // The same student in good standing still sees it.
  assert.equal(latePassMoves(await offer(memoryDb(world()))).length, 1);
});

test('a Practice already excused by a Practice Pass: the step counts only the Classwork it reopens', async () => {
  const both = latePassMoves(await offer(memoryDb(world())))[0];
  const waiver = {
    [`classPointRewardRedemptions/${practicePassRedemptionId({ studentId: 's1', classId: 'c1', assignmentId: 'a1' })}`]: { status: 'redeemed', studentId: 's1', classId: 'c1', assignmentId: 'a1', rewardCode: 'practicePass' },
  };
  const db = memoryDb(world(waiver));
  const [step] = latePassMoves(await offer(db));
  assert.ok(step);
  assert.deepEqual(step.latePass.reopens, ['classwork']);
  assert.ok(step.gain < both.gain);
  assert.deepEqual(step.raises.map((raise) => raise.name), ['Classwork']);
});

test('reads: the class\'s facts and the assignment are cached; each card reads only the student\'s passes, uses and three documents a lesson', async () => {
  const db = memoryDb(world());
  const cache = {};
  await offer(db, { cache });
  // passes 1 + uses 1 + policy, marking periods, class 3 + assignment 1 + override, Practice Pass, solutions 3
  assert.equal(db.log.reads, 9);
  await offer(db, { cache, now: NOW + 1000 });
  assert.equal(db.log.reads - 9, 5, 'the second card reads only the student\'s own documents');
});

/* ------------------------------------------------------------ the screen */

const cardWith = (moves) => normalizeMyTeamsGrades({
  classes: [{
    classId: 'c1', className: 'Algebra I', average: 52, projected: { value: 44, shown: true }, items: [],
    possible: { shown: true, best: 69, ifNothing: 35, askTeacher: 0 },
    moves, paths: { impact: moves.map((move) => move.key), fast: moves.map((move) => move.key), soon: moves.map((move) => move.key) }, goals: [],
  }],
}).classes[0];
const PASS_MOVE = {
  key: 'latePass|a-lesson-3|', kind: 'latePass', label: '3. Graphing lines', open: { assignmentId: 'a-lesson-3', section: null, kind: 'latePass' },
  raises: [{ key: 'k1', name: '3. Classwork', from: 0, to: 100, max: 100 }], cap: null, gain: 16.2, closes: '2026-12-18', effort: 3, unlocks: [], unlockGain: 0,
  latePass: { passesHeld: 4, reopens: ['classwork', 'practice'], windowEndsWords: 'Thu 10:00 am', recoveryMayOpen: true },
};

test('the screen: "Use a Late Pass on <lesson>", "Up to +N on your average", and one button that names the lesson', () => {
  const steps = buildTeamsNextSteps(cardWith([PASS_MOVE]), { now: new Date(TEAMS_STEPS_NOW) });
  const [step] = steps.stepsFor('impact');
  assert.equal(step.label, 'Use a Late Pass on 3. Graphing lines');
  assert.equal(step.gainLabel, 'Up to +16 on your average');
  assert.match(step.closesLabel, /^Your Late Passes end /);
  assert.deepEqual(step.notes, [
    'Reopens Classwork and Practice for 24 hours, until Thu 10:00 am. Finish it and it counts as on time.',
    'Doing the Practice can unlock its Recovery too.',
    'You have 4 Late Passes. Each one can be used once.',
  ]);
  assert.deepEqual(step.action, {
    id: 'latePass', label: 'Use a Late Pass', ariaLabel: 'Use a Late Pass on 3. Graphing lines',
    target: { assignmentId: 'a-lesson-3', section: null, kind: 'latePass', title: '3. Graphing lines' }, primary: true,
  });
  // The realistic what-if has no box for it: it counts only what is open without a pass.
  assert.equal(realisticBoxes(cardWith([PASS_MOVE])).length, 0);
});

test('the screen: when the passes end before 24 hours are up, the step says the shorter window, never "24 hours"', () => {
  const short = { ...PASS_MOVE, latePass: { ...PASS_MOVE.latePass, windowEndsWords: 'Fri 11:59 pm', windowCutShort: true } };
  const [step] = buildTeamsNextSteps(cardWith([short]), { now: new Date(TEAMS_STEPS_NOW) }).stepsFor('impact');
  assert.equal(step.notes[0], 'Reopens Classwork and Practice until Fri 11:59 pm. That is less than 24 hours: your Late Passes end with the marking period. Finish it and it counts as on time.');
  assert.ok(!step.notes.some((note) => /24 hours,/.test(note)));
});

test('the screen: a goal out of reach with open work points at the Late Pass step, and only when there is one', () => {
  const withGoal = (moves) => {
    const card = cardWith(moves);
    return buildTeamsNextSteps({ ...card, next: { ...card.next, goals: [{ target: 70, reachable: false, steps: [], withOther: 0, reaches: 69 }] } }, { now: new Date(TEAMS_STEPS_NOW) });
  };
  assert.match(withGoal([PASS_MOVE]).goals[0].note, /^A Late Pass can reopen closed work and add more: see your next steps\./);
  assert.equal(withGoal([]).goals[0].note, 'Talk to your teacher about other ways to raise your grade.');
});

test('the screen: a Late Pass step only OPENS the confirm dialog; the pass is spent only by its "Use my Late Pass" button', () => {
  const center = executableSource(readFileSync(new URL('../../src/components/student/StudentGradeCenter.jsx', import.meta.url), 'utf8'));
  const handler = center.slice(center.indexOf('const openTeamsWork'), center.indexOf('const go = resolveTeamsTarget'));
  assert.match(handler, /TEAMS_LATE_PASS_KIND[\s\S]*setLatePassFor\(\{ assignmentId: action\.target\.assignmentId/);
  assert.doesNotMatch(handler, /onUse\s*\(|spend\w*\s*\(/i, 'the step never spends');
  assert.match(center, /<UseLatePassDialog\s+start=\{latePassFor\}/);
  // The card is asked again only after a pass was used ("Not now" reads nothing).
  assert.match(center, /if \(latePassUsed\.current\) \{ latePassUsed\.current = false; teams\?\.reload\?\.\(\); \}/);
  assert.match(center, /lazy\(\(\) => import\('\.\/rewards\/UseLatePassDialog\.jsx'\)\)/, 'the dialog loads only when a step is pressed');
  const dialog = executableSource(readFileSync(new URL('../../src/components/student/rewards/UseLatePassDialog.jsx', import.meta.url), 'utf8'));
  // Opened on a lesson: the server's check runs, then the confirm step; onUse only from the "Use my Late Pass" press.
  const effect = dialog.slice(dialog.indexOf('const checkedStart'), dialog.indexOf('const use = async'));
  assert.match(effect, /check\(\)/);
  assert.doesNotMatch(effect, /onUse|use\(\)/);
  assert.match(dialog, /onClick=\{use\}[\s\S]{0,120}Use my Late Pass/);
  // The same callables My Rewards uses, from the Grades screen's own (lazy) chunk.
  assert.match(center, /onCheck: \(\{ assignmentId \}\) => checkLatePassUse\(\{ assignmentId \}\)/);
  assert.match(center, /onUse: \(\{ assignmentId \}\) => spendLatePass\(\{ assignmentId \}\)/);
});

// Owner 2026-12-05 (decision 4): "View as student shows exactly what the
// student sees", so the teacher's View as student now carries the step and
// "With your passes" too. Never a what-if, and the class list never asks for
// the step (its own "With passes" column decides through decideClassPasses).
test('the server: the student\'s card and the teacher\'s View as student ask for Late Pass steps; never a what-if or the class list', () => {
  const lib = executableSource(readFileSync(new URL('../../functions/lib/myTeamsGrades.js', import.meta.url), 'utf8'));
  const body = lib.slice(lib.indexOf('async function getMyTeamsGrades'), lib.indexOf('async function requestMyTeamsSend'));
  // A what-if returns its own finish (the long game may wrap it), with no `latePass`.
  assert.match(body, /if \(whatIf\) return (?:withLongGame\()?plan\.finish\(\{ whatIfScores: [^\n]*sandbox: whatIf\.sandbox === true \}\)/);
  assert.ok(body.indexOf('if (whatIf) return') < body.indexOf('latePassSteps.add'), 'a what-if answers before any step is asked for');
  assert.match(body, /plan\.finish\(latePassSteps \? \{ latePass: true \} : \{\}\)/);
  // The ranking and the pass plan never reach the browser.
  assert.match(body, /const \{ latePass: ranking, passes, \.\.\.answer \}/);
  const outlook = executableSource(readFileSync(new URL('../../functions/lib/classTeamsOutlook.js', import.meta.url), 'utf8'));
  const list = outlook.slice(outlook.indexOf('async function getClassTeamsOutlook'), outlook.indexOf('async function getStudentTeamsGrades'));
  assert.doesNotMatch(list, /latePassSteps/);
  const asStudent = outlook.slice(outlook.indexOf('async function getStudentTeamsGrades'));
  assert.match(asStudent, /onlyInClassId, latePassSteps,/);
});
