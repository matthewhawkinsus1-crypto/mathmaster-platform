/*
 * TODAY'S RULES, WRITTEN DOWN, ON LESSONS ALREADY GIVEN.
 *
 * Teacher settings (docs/plans/teacher-settings-design.md) will let a teacher
 * choose rules that are fixed in the code today. None of that may move a grade
 * already given. So this file holds made-up saved lessons, one student's work
 * on them, and what each is worth today, as plain numbers worked out by hand.
 * It never compares the code with its own constants: a later step that changes
 * what one of these lessons earns, allows or closes at goes red here.
 *
 * A number here changes only on the owner's word that work already given is to
 * be marked by a new rule.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { getEffectiveActivityPolicy } from '../../functions/shared/activityPolicies.mjs';
import { getQuestionCredit, recordQuestionAttempt, resolveQuestionMaximumAttempts } from '../../functions/shared/attemptPolicy.mjs';
import { normalizeRecoveryPolicy, recoveryCapFor, RECOVERY_TYPE } from '../../functions/shared/recoveryPolicy.mjs';
import { assignmentFinalCloseAt, resolveDolWindow, resolveWarmupClose } from '../../functions/shared/sectionDeadline.mjs';
import { getAssignmentLifecycle } from '../../src/assignmentLifecycle.js';
import { canonicalPresentedAssignmentGrade } from '../../src/platform/grading/canonicalGradeProjection.js';

const { serverAssignmentTrackerGrade } = createRequire(import.meta.url)('../../functions/functionsCommon.js');

const CLASS = 'class-rules-held';
const question = (questionId, questionWeight, more = {}) => ({ questionId, questionWeight, type: 'freeResponse', prompt: `Question ${questionId}`, expected: '4', ...more });
/** A lesson as it is stored: Warm-Up 1 point, Classwork 2 and 1, Practice 1, exit ticket 2 and 1. Eight in all. */
const lesson = (more = {}) => ({
  id: 'lesson-rules-held',
  schemaVersion: 5,
  title: 'A lesson given in September',
  assignedClassIds: [CLASS],
  dueAt: '2026-09-02T04:59:00Z',
  lateDueAt: '2026-09-09T04:59:00Z',
  sections: [
    { id: 'wu', role: 'warmup', title: 'Warm-Up', questions: [question('w1', 1)] },
    { id: 'cw', role: 'classwork', title: 'Classwork', questions: [question('c1', 2), question('c2', 1)] },
    { id: 'pr', role: 'practice', title: 'Practice', questions: [question('p1', 1)] },
    { id: 'ex', role: 'dol', title: 'Exit ticket', questions: [question('d1', 2), question('d2', 1)] },
  ],
  ...more,
});
const right = (tries = 1, at = '2026-09-01T15:00:00Z') => ({ status: 'correct', attemptCount: tries, totalAttempts: tries, lastAttemptAt: at });
const wrong = (tries, best = 0) => ({ status: 'expired', attemptCount: tries, totalAttempts: tries, bestPartialCredit: best, partialCredit: best, lastAttemptAt: '2026-09-01T15:00:00Z' });
// 1 + (half of 2) + 1 + nothing + nothing + 1 = 4 of 8.
const WORK = { 0: right(3), 1: wrong(3, 50), 2: right(), 4: wrong(1), 5: right() };

/** The one grade, as the server and as the screens work it out. They must agree. */
const gradeOf = async (assignment, tracker, recovery = null) => {
  const record = {
    gradesByAssignment: { [assignment.id]: tracker },
    ...(recovery ? { sectionRecoveryByAssignment: { [assignment.id]: recovery } } : {}),
  };
  const server = await serverAssignmentTrackerGrade({ assignment, gradeData: record });
  assert.equal(canonicalPresentedAssignmentGrade({ student: { id: 'student-1', ...record }, assignment }), server, 'the screens and the server agree');
  return server;
};
const exitTicketRecovery = (rawScore, cap) => ({
  dol: { section: 'dol', type: 'recovery', status: 'completed', rawScore, cap, completedAt: '2026-09-04T15:00:00Z' },
});

test('the grade: each question by its value, a right answer in full on any try, a miss at its best partial credit', async () => {
  assert.equal(await gradeOf(lesson(), WORK), 50);
  assert.equal(await gradeOf(lesson(), { ...WORK, 0: right(1) }), 50, 'a third-try answer is worth what a first-try answer is');
  assert.equal(await gradeOf(lesson(), { ...WORK, 3: right() }), 63, '5 of 8');
});

test('a late answer earns full credit until the last late day, and no points come off by the day', async () => {
  const late = Object.fromEntries(Object.entries(WORK).map(([index, record]) => [index, { ...record, lastAttemptAt: '2026-09-08T20:00:00Z' }]));
  assert.equal(await gradeOf(lesson(), late), 50);
  const at = (now) => { const { isOpen, isLate, isPracticeOnly } = getAssignmentLifecycle(lesson(), new Date(now)); return { isOpen, isLate, isPracticeOnly }; };
  assert.equal(at('2026-09-01T15:00:00Z').isLate, false);
  assert.deepEqual([at('2026-09-08T20:00:00Z').isLate, at('2026-09-08T20:00:00Z').isPracticeOnly], [true, false]);
  assert.equal(at('2026-09-09T05:00:00Z').isPracticeOnly, true);
  assert.equal(assignmentFinalCloseAt(lesson()), Date.parse('2026-09-09T04:59:00Z'));
  assert.equal(assignmentFinalCloseAt(lesson({ lateDueAt: null })), Date.parse('2026-09-02T04:59:00Z'), 'no late day: the due date closes it');
});

test('the tries: 3 in Warm-Up, Classwork and Practice, 1 on an exit ticket, a quiz or a test, 1 where the answer is a choice', () => {
  const tries = (role, assignment = lesson(), item = question('q', 1)) => resolveQuestionMaximumAttempts({ question: item, activityPolicy: getEffectiveActivityPolicy(role, assignment) });
  assert.deepEqual(['warmup', 'classwork', 'practice', 'dol', 'quiz', 'test'].map((role) => tries(role)), [3, 3, 3, 1, 1, 1]);
  assert.equal(tries('classwork', lesson(), { type: 'multipleChoice', choices: ['4', '5'], answer: '4' }), 1);
  const open = lesson({ gradingPolicy: { attemptPolicy: 'unlimited' } });
  assert.deepEqual(['warmup', 'classwork', 'practice', 'dol'].map((role) => tries(role, open)), [1000000, 1000000, 1000000, 1], 'a lesson file that says so');
});

test('one question, answered: the third miss closes it, partial credit stops at 90, and the last try can still earn it all', () => {
  const answer = (record, isCorrect, partialCreditPercent = null) => recordQuestionAttempt({ record, isCorrect, partialCreditPercent, maximumAttempts: 3, occurredAt: '2026-09-01T15:00:00Z' }).record;
  const once = answer(null, false, 40);
  const twice = answer(once, false, 97);
  assert.deepEqual([once.status, getQuestionCredit(once)], ['attempted', 0.4]);
  assert.deepEqual([twice.status, getQuestionCredit(twice)], ['attempted', 0.9]);
  assert.deepEqual([answer(twice, false).status, getQuestionCredit(answer(twice, false))], ['expired', 0.9]);
  assert.deepEqual([answer(twice, true).status, getQuestionCredit(answer(twice, true))], ['correct', 1]);
});

test('the minutes: a Warm-Up from 7 before class to 10 in, an exit ticket of 10 that ends 5 before the bell, unless the lesson says', () => {
  const minute = 60_000;
  const window = { startMs: 0, endMs: 50 * minute };
  const minutes = (assignment) => {
    const warmup = resolveWarmupClose({ assignment, window, classId: CLASS });
    const exitTicket = resolveDolWindow({ assignment, window, classId: CLASS });
    return [warmup.opensAtMs, warmup.effectiveCloseAtMs, exitTicket.opensAtMs, exitTicket.endsAtMs].map((ms) => ms / minute);
  };
  assert.deepEqual(minutes(lesson()), [-7, 10, 35, 45]);
  assert.deepEqual(minutes(lesson({ warmup: { minutesBeforeStart: 0, closeMinutesAfterStart: 15 }, dol: { minutesBeforeEnd: 12, closeMinutesBeforeEnd: 3 } })), [0, 15, 35, 47]);
});

test('Recovery: once, on, up to 85 for a Warm-Up and 90 for an exit ticket, 100 when excused, 7 of the last 8 in 21 days', async () => {
  const policy = normalizeRecoveryPolicy(lesson());
  assert.deepEqual([policy.enabled, policy.warmup.enabled, policy.dol.enabled, policy.automaticOpportunities], [true, true, true, 1]);
  assert.deepEqual([policy.mastery.requiredCorrect, policy.mastery.windowSize, policy.mastery.lookbackDays], [7, 8, 21]);
  const cap = (section, type) => recoveryCapFor(policy, section, type);
  assert.deepEqual([cap('warmup', RECOVERY_TYPE.RECOVERY), cap('dol', RECOVERY_TYPE.RECOVERY), cap('warmup', RECOVERY_TYPE.EXCUSED_MAKE_UP), cap('dol', RECOVERY_TYPE.EXCUSED_MAKE_UP)], [85, 90, 100, 100]);
  // The exit ticket's 3 points at the recorded score, the other 5 as they were: 3 + 2.7 of 8, then 3 + 1.8 of 8.
  assert.equal(await gradeOf(lesson(), WORK, exitTicketRecovery(100, 90)), 71);
  assert.equal(await gradeOf(lesson(), WORK, exitTicketRecovery(60, 90)), 60);
  assert.equal(await gradeOf(lesson(), WORK, exitTicketRecovery(20, 90)), 50, 'it never lowers a grade');
  assert.equal(await gradeOf(lesson({ gradingPolicy: { recovery: { dol: { maxRecordedScore: 40 } } } }), WORK, exitTicketRecovery(100, 90)), 71, 'the limit it was started under, not a later one');
});
