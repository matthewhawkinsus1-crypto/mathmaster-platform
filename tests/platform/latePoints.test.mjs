// POINTS OFF FOR LATE DAYS (functions/shared/latePoints.mjs; teacher settings,
// step 4): decided once, when the answer is marked, by the rules the lesson was
// given with. The numbers are worked out by hand.
process.env.TZ = 'America/Chicago';
import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

globalThis.__LESSON_RULES__ = true;
globalThis.__LATE_POINTS__ = true;
const { LATE_POINTS } = await import('../../functions/shared/teachingSettingsSwitch.mjs');
const { getQuestionCredit } = await import('../../functions/shared/attemptPolicy.mjs');
const { buildIngestedAttempt, buildSubmissionEnvelope, sanitizeClientAttemptRecord } = await import('../../functions/shared/submissionIngestion.mjs');
const { buildCheckpointFinalization } = await import('../../functions/shared/responseCheckpointFinalizer.mjs');
const late = { ...await import('../../functions/shared/latePoints.mjs'), ...await import('../../functions/shared/latePointsWords.mjs') };
const { latePointsAfterTime } = late;
const { answerCountsFrom } = await import('../../functions/shared/lateArrivals.mjs');
const { returnLatePoints } = await import('../../functions/shared/studentAssignmentOverrideStore.mjs');
const { LESSON_RULES_LIST, TODAY_RULES } = await import('../../functions/shared/lessonRules.mjs');
const settings = await import('../../functions/shared/teachingSettings.mjs');
const { trackerForStorage } = await import('../../functions/shared/gradeEntryStorage.mjs');
const { canonicalPresentedAssignmentGrade } = await import('../../src/platform/grading/canonicalGradeProjection.js');
const { buildSupportProjection } = await import('../../functions/shared/supportProfileModel.mjs');
const inspector = await import('../../functions/shared/responseInspector.mjs');
const { beforeLatePoints } = await import('../../functions/shared/attemptPolicy.mjs');
const require = createRequire(import.meta.url);
const common = require('../../functions/functionsCommon.js');
const runtime = require('../../functions/lib/classroomGradeRuntime.js');

beforeEach(() => { globalThis.__LESSON_RULES__ = true; globalThis.__LATE_POINTS__ = true; });
afterEach(() => { delete globalThis.__LESSON_RULES__; delete globalThis.__LATE_POINTS__; });

const at = (when) => Date.parse(`${when}-06:00`);
// Thursday 14 January 2027, 11:59 pm. Monday the 18th is a holiday; the lesson closes on Thursday the 21st.
const DUE = at('2027-01-14T23:59:00');
const TEN_A_DAY = { latePointsEachDay: 10, lateLowestCredit: 50 };
const question = (role) => ({ type: 'literal', acceptedAnswers: ['2x+1'], solveFor: 'y', activityRole: role, questionId: 'q0', id: 'q0', prompt: 'Solve for y', questionWeight: 1 });
const lesson = (role = 'classwork', rules = TEN_A_DAY, more = {}) => ({
  id: 'A1', schemaVersion: 5, title: 'Slope', assignedClassIds: ['c1'], releaseAt: '2027-01-11',
  dueAt: new Date(DUE).toISOString(), lateDueAt: new Date(at('2027-01-21T23:59:00')).toISOString(),
  sections: [{ id: 's', role, questions: [question(role)] }],
  ...(rules ? { lessonRules: { byClassId: { c1: { version: 1, givenAt: '2027-01-11T15:00:00.000Z', rules: { ...TODAY_RULES, ...rules } } } } } : {}), ...more,
});
/** One answer through the server's own marking. */
const answer = (when, { value = '2x+1', assignment = lesson(), role = assignment.sections[0].role, before = null, grade = {}, ...more } = {}) => {
  const tries = Number(before?.totalAttempts) || 0;
  const built = buildIngestedAttempt({
    envelope: buildSubmissionEnvelope({
      actionId: `try-${tries + 1}`, kind: 'ordinarySubmission', studentId: 'S1', assignmentId: 'A1', questionIndex: 0, questionId: 'q0', activityRole: role,
      capturedAt: at(when), previousTotalAttempts: tries, record: { totalAttempts: tries + 1, attemptCount: tries + 1, status: 'attempted' },
      response: { kind: 'scalar', type: 'literal', value, fields: [] },
    }),
    assignment, question: question(role), canonicalRecord: before, gradeDocument: { classId: 'c1', ...grade }, ingestedAt: at(when) + 5_000, ...more,
  });
  assert.equal(built.blocked, false, built.reason);
  return more.whole ? built : built.record;
};
const evidenceOf = (when) => answer(when, { whole: true }).gradingEvidence;
const credit = (record) => Math.round(getQuestionCredit(record) * 100);

test('OFF as shipped: no setting to choose, and a late answer is marked as it is today, whatever is on the lesson', () => {
  assert.equal(LATE_POINTS, false);
  const plain = answer('2027-01-19T10:00:00', { assignment: lesson('classwork', null) });
  delete globalThis.__LATE_POINTS__;
  assert.deepEqual(answer('2027-01-19T10:00:00'), plain);
  assert.ok(!('latePoints' in plain));
  // The rules on the lesson are the other half: without them, nothing either.
  globalThis.__LATE_POINTS__ = true;
  globalThis.__LESSON_RULES__ = false;
  assert.deepEqual(answer('2027-01-19T10:00:00'), plain);
});

test('two school days late at 10 a day: right, and worth 80', () => {
  // Friday the 15th and Tuesday the 19th: the weekend and Monday's holiday are not school days.
  const record = answer('2027-01-19T10:00:00');
  assert.equal(record.status, 'correct');
  assert.deepEqual(record.latePoints, { days: 2, keeps: 80, floor: 0, answeredAt: new Date(at('2027-01-19T10:00:00')).toISOString(), classId: 'c1', role: 'classwork' });
  assert.equal(credit(record), 80);
  assert.equal(late.latePointsAnswerWords(record), '2 days late: 80% credit.');
  assert.equal(credit(answer('2027-01-14T23:58:00')), 100, 'on time');
  assert.equal(credit(answer('2027-01-15T07:00:00')), 90, 'one day');
  assert.equal(credit(answer('2027-01-17T10:00:00')), 90, 'over the weekend: Friday only');
});

test('the lowest is kept, and calendar days count the weekend but never a day school is closed', () => {
  const steep = (counted, lowest = 50) => lesson('practice', { latePointsEachDay: 30, lateLowestCredit: lowest, lateDaysCounted: counted });
  assert.equal(credit(answer('2027-01-21T10:00:00', { assignment: steep('school') })), 50, 'four school days would be 0');
  assert.equal(credit(answer('2027-01-21T10:00:00', { assignment: steep('school', 0) })), 0);
  // The 15th, 16th, 17th; not the 18th.
  assert.deepEqual(answer('2027-01-18T10:00:00', { assignment: steep('calendar', 0) }).latePoints.days, 3);
  const DAY = 86_400_000;
  assert.equal(late.lateDaysBetween(DUE, DUE + 60_000 * 60), 1, 'one hour late is the next day');
  assert.equal(late.lateDaysBetween(at('2027-01-14T08:00:00'), at('2027-01-14T15:00:00')), 0, 'later on the day it was due');
  assert.equal(late.lateDaysBetween(at('2026-12-18T23:59:00'), at('2026-12-18T23:59:00') + 5 * DAY), 0, 'the winter break');
});

test('what was earned on time is never lowered, and a later try is held to its own day', () => {
  // A miss on time that had already earned 60 of its credit by its parts.
  const onTime = { status: 'attempted', attemptCount: 1, totalAttempts: 1, partialCredit: 60, bestPartialCredit: 60, lastAttemptAt: '2027-01-14T20:00:00.000Z' };
  const wrongLate = answer('2027-01-15T10:00:00', { value: 'x', before: onTime });
  assert.equal(credit(wrongLate), 60, 'a wrong late answer takes nothing away');
  assert.equal(late.latePointsAnswerWords(wrongLate), '1 day late. You keep the 60% you had already earned.');
  const rightLate = answer('2027-01-20T10:00:00', { before: wrongLate });
  assert.deepEqual([rightLate.latePoints.days, rightLate.latePoints.keeps, rightLate.latePoints.floor], [3, 70, 60]);
  assert.equal(credit(rightLate), 70);
  const steep = lesson('classwork', { latePointsEachDay: 30 });
  assert.equal(credit(answer('2027-01-20T10:00:00', { assignment: steep, before: onTime })), 60, 'right, but three days at 30 would be 10: the 60 stays');
});

test('the lesson’s other questions keep what they earned on time: the server and the screens agree', async () => {
  const assignment = lesson('classwork', TEN_A_DAY, { sections: [{ id: 's', role: 'classwork', questions: ['q0', 'q1', 'q2', 'q3'].map((id) => ({ ...question('classwork'), id, questionId: id })) }] });
  const onTime = { status: 'correct', attemptCount: 1, totalAttempts: 1, lastAttemptAt: '2027-01-14T20:00:00.000Z' };
  const tracker = { 0: answer('2027-01-19T10:00:00'), 1: onTime, 2: onTime, 3: onTime };
  // 80, 100, 100, 100.
  const record = { id: 'S1', classId: 'c1', gradesByAssignment: { A1: tracker } };
  assert.equal(await common.serverAssignmentTrackerGrade({ assignment, gradeData: record }), 95);
  assert.equal(canonicalPresentedAssignmentGrade({ student: record, assignment }), 95);
  // A teacher's own score for that question is the score, not a share of it.
  const override = { active: true, score: 100, totalAttempts: 1, variantIndex: 0, submissionId: tracker[0].lastSubmissionId };
  const corrected = { ...record, teacherGradeOverridesByAssignment: { A1: { 0: override } } };
  assert.equal(await common.serverAssignmentTrackerGrade({ assignment, gradeData: corrected }), 100);
  assert.equal(canonicalPresentedAssignmentGrade({ student: corrected, assignment }), 100);
});

test('never a student who was given time: an extension, extra time in their plan, a Late Pass, or a teacher who let it in', () => {
  const when = '2027-01-19T10:00:00';
  const override = (lateDueAt) => ({ privateOverride: { studentId: 'S1', assignmentId: 'A1', lateDueAt: new Date(at(lateDueAt)).toISOString() } });
  assert.equal(credit(answer(when, override('2027-01-19T23:59:00'))), 100, 'an extension inside the late days');
  assert.equal(credit(answer(when, override('2027-01-15T23:59:00'))), 90, 'an extension to Friday: one day late, not two');
  assert.equal(credit(answer('2027-01-25T10:00:00', override('2027-01-26T23:59:00'))), 100, 'a Late Pass moves the same date');
  assert.equal(credit(answer('2027-01-25T10:00:00')), 100, 'after the close: the teacher opened it');
  const profile = buildSupportProjection({
    revisions: [{ id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null, inclusionStatus: false, accommodations: [{ id: 'extra-time', params: { dueDateExtension: { mode: 'school-days', value: 2 } }, appliesTo: [] }], modifications: [] }],
    todayKey: '2027-01-14',
  });
  assert.equal(credit(answer(when, { grade: { profile } })), 100, 'two more school days in their plan');
  assert.equal(credit(answer('2027-01-20T10:00:00', { grade: { profile } })), 90, 'and one day past those is one day late');
});

test('left out: the Warm-Up, the exit ticket, a lesson with a Test; and a class with no rule', () => {
  const when = '2027-01-19T10:00:00';
  for (const role of ['warmup', 'dol', 'test']) assert.equal(late.latePointsForAnswer({ assignment: lesson(role), role, classId: 'c1', studentId: 'S1', previous: null, answeredAtMs: at(when) }), null, role);
  const withTest = lesson('classwork', TEN_A_DAY, { sections: [{ role: 'classwork', questions: [question('classwork')] }, { role: 'test', questions: [] }] });
  assert.ok(!('latePoints' in answer(when, { assignment: withTest })));
  assert.ok(!('latePoints' in answer(when, { assignment: lesson('classwork', null) })), 'given before, or by a class that chose nothing');
  assert.ok(!('latePoints' in answer(when, { grade: { classId: 'c2' } })), 'another class’s rule is not this student’s');
  assert.ok(!('latePoints' in answer(when, { assignment: lesson('classwork', TEN_A_DAY, { dueAt: null, lateDueAt: null }) })), 'no due date');
});

test('work sent in by itself at the close is late by when the student did it, not by when it closed', () => {
  const finalize = (acknowledged) => buildCheckpointFinalization({
    checkpoint: { studentId: 'S1', assignmentId: 'A1', questionIndex: 0, serverAcknowledgedAt: new Date(at(acknowledged)), response: { value: '2x+1' } },
    assignment: lesson(), question: question('classwork'), gradeDocument: { classId: 'c1' }, runAt: at('2027-01-22T00:05:00'),
    decision: { activityRole: 'classwork', canonicalRecord: null, submissionId: 'sub', cutoff: at('2027-01-21T23:59:00'), grading: { graded: true, isCorrect: true, score: 1, parts: [] } },
  }).record;
  assert.ok(!('latePoints' in finalize('2027-01-14T20:00:00')));
  assert.deepEqual(finalize('2027-01-15T20:00:00').latePoints, { days: 1, keeps: 90, floor: 0, answeredAt: new Date(at('2027-01-15T20:00:00')).toISOString(), classId: 'c1', role: 'classwork' });
});

test('a browser cannot say what an answer keeps', () => {
  const before = { status: 'attempted', attemptCount: 1, totalAttempts: 1, bestPartialCredit: 0, latePoints: { days: 2, keeps: 80, floor: 0 } };
  const claimed = sanitizeClientAttemptRecord({ canonicalRecord: before, maximumAttempts: 3, envelope: { kind: 'ordinarySubmission', record: { ...before, totalAttempts: 2, attemptCount: 2, status: 'correct', latePoints: { days: 0, keeps: 100, floor: 100 } } } });
  assert.deepEqual(claimed.latePoints, before.latePoints);
});

test('time given afterwards counts the days again: all of it back, part of it, or nothing, and never more taken', () => {
  const sentAtTheClose = { ...answer('2027-01-19T10:00:00'), lastAttemptAt: '2027-01-22T05:59:00.000Z' };
  const tracker = { 0: answer('2027-01-15T10:00:00'), 1: answer('2027-01-20T10:00:00'), 2: { status: 'correct', lastAttemptAt: '2027-01-13T10:00:00Z' }, 3: sentAtTheClose };
  const give = (until, more = {}) => {
    const written = {};
    const update = (_ref, ...args) => { for (let index = 0; index < args.length; index += 2) written[args[index].segments[2]] = args[index + 1].days === undefined ? null : args[index + 1]; };
    const returned = returnLatePoints({ transaction: { update }, gradeRef: {}, gradeData: { gradesByAssignment: { A1: tracker } }, assignment: lesson(), untilMsOf: () => (until === null ? null : at(until)), ...more });
    assert.equal(returned, Object.keys(written).length);
    return Object.fromEntries(Object.entries(written).map(([index, late]) => [index, late && [late.days, late.keeps, late.floor, late.role]]));
  };
  assert.deepEqual(give('2027-01-14T23:59:00'), {}, 'no more time: nothing written');
  assert.deepEqual(give('2027-01-10T23:59:00'), {}, 'an earlier date takes nothing more');
  // To Friday: the 20th was three days late and is now two; the one sent in at the close goes by when it was done.
  assert.deepEqual(give('2027-01-15T23:59:00'), { 0: null, 1: [2, 80, 0, 'classwork'], 3: [1, 90, 0, 'classwork'] });
  assert.deepEqual(give('2027-01-19T23:59:00'), { 0: null, 1: [1, 90, 0, 'classwork'], 3: null });
  assert.deepEqual(give(null), { 0: null, 1: null, 3: null }, 'the due date taken off');
  assert.deepEqual(give('2027-01-19T23:59:00', { onlyIndices: [0, 3] }), { 0: null, 3: null });
  // What it had already earned stays the least it keeps, and the credit goes up, never down.
  const partly = { ...tracker[1], latePoints: { ...tracker[1].latePoints, floor: 60 } };
  const [[, late]] = latePointsAfterTime({ assignment: lesson(), tracker: { 1: partly }, untilMsOf: () => at('2027-01-19T23:59:00') });
  assert.equal(credit({ ...partly, latePoints: late }), 90);
  // Marked again after time was given, it has none.
  const again = answer('2027-01-20T11:00:00', { value: 'x', before: { ...tracker[0], status: 'attempted', attemptCount: 1 }, privateOverride: { lateDueAt: new Date(at('2027-01-21T23:59:00')).toISOString() } });
  assert.ok(!('latePoints' in again));
});

test('the day an answer counts as given on is main’s own rule for late arrivals', async () => {
  const counts = async (captured, now, { saved = null, close = '2027-01-21T23:59:00' } = {}) => {
    const from = await answerCountsFrom({ capturedAt: captured && at(captured), now: at(now), finalCloseAtMs: at(close), savedBy: async (ms) => saved !== null && at(saved) <= ms });
    return new Date(from - 6 * 3_600_000).toISOString().slice(0, 16);
  };
  assert.equal(await counts('2027-01-14T20:00:00', '2027-01-14T20:00:05'), '2027-01-14T20:00');
  assert.equal(await counts('2027-01-14T23:58:00', '2027-01-15T00:05:00'), '2027-01-14T23:58', 'a slow connection');
  assert.equal(await counts('2027-01-14T20:00:00', '2027-01-19T10:00:00'), '2027-01-19T10:00', 'days after: when it arrived');
  assert.equal(await counts('2027-01-14T20:00:00', '2027-01-19T10:00:00', { saved: '2027-01-14T20:00:30' }), '2027-01-14T20:00', 'the server held it that day');
  assert.equal(await counts('2027-01-14T20:00:00', '2027-01-19T10:00:00', { saved: '2027-01-15T08:00:00' }), '2027-01-15T23:59', 'the server held it the next day');
  assert.equal(await counts('2027-01-14T20:00:00', '2027-01-20T00:05:00'), '2027-01-19T23:59', 'the allowance at the end of any day');
  assert.equal(await counts('2027-01-19T20:00:00', '2027-01-22T00:04:00'), '2027-01-21T23:59', 'taken for the final close: never counted after it');
  assert.equal(await counts(null, '2027-01-19T10:00:00'), '2027-01-19T10:00');
  assert.equal(await counts('1970-01-02T00:00:00', '2027-01-19T10:00:00', { saved: '2027-01-15T08:00:00' }), '2027-01-15T23:59', 'a clock that is years behind');
  assert.equal(await counts('2027-03-01T00:00:00', '2027-01-19T10:00:00'), '2027-01-19T10:00', 'never later than now');
});

test('the three graders give one credit, and a record stored in two parts keeps its late points on the summary', () => {
  const records = [undefined, { days: 2, keeps: 80, floor: 0 }, { days: 9, keeps: 10, floor: 45 }, { days: 1, keeps: 'x', floor: null }, { days: 1, keeps: 400, floor: 400 }]
    .flatMap((latePoints) => [['correct', 100], ['expired', 60], ['attempted', 0]].map(([status, best]) => ({ status, attemptCount: 1, totalAttempts: 1, bestPartialCredit: best, partialCredit: best, ...(latePoints ? { latePoints } : {}) })));
  const read = records.map((record) => [getQuestionCredit(record), common.getQuestionCredit(record), runtime.getQuestionCredit(record)].map((value) => Math.round(value * 1e6) / 1e6));
  read.forEach((credits, index) => assert.equal(new Set(credits).size, 1, `${JSON.stringify(records[index])}: ${credits}`));
  assert.deepEqual(read.map(([value]) => value), [1, 0.6, 0, 0.8, 0.48, 0, 0.45, 0.45, 0, 0, 0, 0, 1, 0.6, 0]);
  const whole = { ...answer('2027-01-19T10:00:00'), questionDetails: 'x', partGrades: [{ id: 'a' }] };
  const { summaries, details } = trackerForStorage({ 0: whole }, { splitAll: true });
  assert.ok(details[0], 'it was split');
  assert.equal(credit(summaries[0]), 80);
});

test('correcting a grade by replaying it keeps its late points, and the teacher reads both numbers', () => {
  const record = answer('2027-01-19T10:00:00');
  assert.equal(inspector.scoreAfterLate(100, record), 80);
  assert.equal(inspector.correctedGradeFromReplay({ replayScore: inspector.scoreAfterLate(100, record), standingScore: inspector.effectiveQuestionScore(record) }).apply, false, 'nothing to correct');
  // The replay itself, as the teacher's callable runs it.
  const replayed = inspector.replayStoredResponse({ question: question('classwork'), record, gradingEvidence: evidenceOf('2027-01-19T10:00:00'), assignment: lesson(), questionIndex: 0, studentId: 'S1', classId: 'c1' });
  assert.deepEqual([replayed.available, replayed.originalScore, replayed.currentScore, replayed.discrepancy], [true, 80, 80, false]);
  // Marked wrong by a bad key, then replayed right: 80, not 100.
  const missed = answer('2027-01-19T10:00:00', { value: 'x' });
  assert.deepEqual(inspector.correctedGradeFromReplay({ replayScore: inspector.scoreAfterLate(100, missed), standingScore: inspector.effectiveQuestionScore(missed) }), { apply: true, score: 80 });
  assert.equal(inspector.scoreAfterLate(100, { status: 'correct' }), 100);
});

test('late is not a gap in what a student knows: skills read the answer at full credit', () => {
  const record = answer('2027-01-19T10:00:00');
  assert.equal(getQuestionCredit(beforeLatePoints(record)), 1);
  assert.equal(getQuestionCredit(beforeLatePoints({ status: 'attempted', bestPartialCredit: 40 })), 0.4);
  for (const file of ['src/masteryEngine.js', 'src/platform/ccmr/assessmentEvidence.js']) assert.doesNotMatch(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'), /getQuestionCredit\((record|normalized)\)/, file);
});

test('the words on the lesson: its rule and when it was given, and nothing on a lesson with today’s rules', () => {
  assert.equal(late.lessonLateRuleWords(lesson(), 'c1'), 'Each school day late, an answer keeps 10% less of the credit it earned. It always keeps at least 50% of that credit.');
  assert.equal(late.lessonLateRuleWords(lesson('classwork', null), 'c1'), '');
  assert.equal(late.lessonLateRuleWords(lesson(), 'c2'), '');
  assert.equal(late.lessonRulesGivenWords(lesson(), 'c1'), 'Your teacher’s rules when this lesson was given on Jan 11.');
  delete globalThis.__LATE_POINTS__;
  assert.equal(late.lessonLateRuleWords(lesson(), 'c1'), '');
});

test('the open page takes the server’s late points for the same try, and nothing else', async () => {
  const { withServerLatePoints } = await import('../../src/platform/persistence/serverLatePoints.js');
  const server = answer('2027-01-19T10:00:00');
  const { latePoints, ...mine } = server;
  const page = { A1: { 0: { ...mine, note: 'the page’s own' }, 1: { status: 'correct', attemptCount: 1, totalAttempts: 1 } }, A2: {} };
  const next = withServerLatePoints(page, { A1: { 0: server } });
  assert.deepEqual(next.A1[0], { ...mine, note: 'the page’s own', latePoints });
  assert.equal(next.A1[1], page.A1[1]);
  assert.equal(withServerLatePoints(next, { A1: { 0: server } }), next, 'the same snapshot again moves nothing');
  assert.ok(!('latePoints' in withServerLatePoints(next, { A1: { 0: mine } }).A1[0]), 'given back');
  const ahead = { A1: { 0: { ...mine, totalAttempts: 2, attemptCount: 2 } } };
  assert.equal(withServerLatePoints(ahead, { A1: { 0: server } }), ahead, 'a try the server has not marked yet');
});

test('the choices: three, at today’s value, with the ids and limits the lesson copies by', () => {
  const mine = settings.TEACHING_SETTINGS_LIST.filter((entry) => entry.group === 'late');
  assert.deepEqual(mine.map(({ id, inventory, today, touchesGrade }) => [id, inventory, today, touchesGrade]), [['latePointsEachDay', 'S3', 0, true], ['lateLowestCredit', 'S4', 0, true], ['lateDaysCounted', 'S5', 'school', true]]);
  for (const { id, today } of mine) {
    const rule = LESSON_RULES_LIST.find((entry) => entry.id === id);
    assert.equal(rule.today, today);
    for (const value of [-1, 0, 1, 50, 100, 101, 1.5, '10', 'school', 'calendar', 'other', null]) assert.equal(settings.teachingSettingAllows(id, value), rule.allows(value), `${id}: ${value}`);
  }
  assert.ok(settings.TEACHING_SETTING_GROUPS.some((group) => group.id === 'late'));
});

test('the rule in words, before the work', () => {
  assert.equal(late.latePointsRuleWords({ ...TODAY_RULES, ...TEN_A_DAY }), 'Each school day late, an answer keeps 10% less of the credit it earned. It always keeps at least 50% of that credit.');
  assert.equal(late.latePointsRuleWords({ ...TODAY_RULES, latePointsEachDay: 1, lateDaysCounted: 'calendar' }), 'Each day late, weekends too, an answer keeps 1% less of the credit it earned. It can go down to 0%.');
  assert.equal(late.latePointsRuleWords(TODAY_RULES), '');
  assert.equal(late.latePointsAnswerWords({ status: 'correct' }), '');
  // Partly right: what it earned and what it keeps, both said.
  const partly = { status: 'attempted', attemptCount: 1, totalAttempts: 1, bestPartialCredit: 60, latePoints: { days: 1, keeps: 90, floor: 0 } };
  assert.equal(late.latePointsAnswerWords(partly), '1 day late: 54% credit, from the 60% it earned.');
  // Worth 60, five days at 10 with the lowest at 50: half of what it earned, as the rule says.
  assert.equal(late.latePointsAnswerWords({ ...partly, latePoints: { days: 5, keeps: 50, floor: 0 } }), '5 days late: 30% credit, from the 60% it earned.');
});

test('the build folds it out while it is off, and says how the switches stand', () => {
  const config = readFileSync(new URL('../../vite.config.js', import.meta.url), 'utf8');
  assert.match(config, /'globalThis\.__LATE_POINTS__': JSON\.stringify\(LATE_POINTS\)/);
  assert.match(config, /'globalThis\.__LESSON_RULES__': JSON\.stringify\(LESSON_RULES\)/);
});
