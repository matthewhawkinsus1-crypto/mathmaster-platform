// A RECOVERY TURNS ITS SAVED ANSWERS IN WHEN ITS TIME ENDS (the owner, Q196 and Q205).
//
// The rule, and what each side says about it. The server around it runs
// against real Firestore in tests/integration/sectionRecoveryTurnIn.test.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  RECOVERY_TURN_IN_OPEN, RECOVERY_TURN_IN_RECHECK_MS, awaitsRecoveryTurnIn, buildRecoveryTurnInRow, decideRecoveryTurnIn, eachWithinTime,
  enrollRecoveryTurnIn, nextUnsettledLook,
} from '../../functions/shared/sectionRecoveryTurnIn.mjs';
import { recoveryAnswerKey, savedRecoveryResponses } from '../../functions/shared/recoveryAnswerDraft.mjs';
import { submitRecoveryAnswers } from '../../functions/shared/sectionRecoveryActions.mjs';
import {
  RECOVERY_NOTHING_SAVED_NOTICE, RECOVERY_NO_RESULT_YET_NOTICE, RECOVERY_TURNED_IN_NOTE, RECOVERY_TURNING_IN_NOTICE,
  buildStudentRecoverySummary, recoveryClosingNotice, recoveryTimeUpNotice,
} from '../../src/platform/recovery/studentRecoveryModel.js';
import { buildTeacherRecoveryAudit } from '../../src/platform/recovery/teacherRecoveryAudit.js';
import { DISPLAYED_CHECKPOINT_OUTCOMES } from '../../src/app/student/assignmentRuntimeHelpers.js';
import { TERMINAL_CHECKPOINT_STATUSES, CHECKPOINT_STATUS } from '../../functions/shared/responseCheckpointSchema.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const CLOSE = Date.parse('2026-12-22T22:01:00.000Z');
const AFTER = CLOSE + 30_000;
const context = (record, opportunity = {}) => ({ record, opportunity: { recoveryEndsAtMs: CLOSE, recoveryWindowEnded: true, ...opportunity } });
const decide = (record, opportunity) => decideRecoveryTurnIn({ context: context(record, opportunity) });
const started = enrollRecoveryTurnIn({ status: 'inProgress' });
const awaiting = enrollRecoveryTurnIn({ status: 'held', hold: { resolution: { action: 'issueReplacement' } } });

test('due: a started Recovery, and a held one with a replacement question, once time has ended', () => {
  assert.deepEqual(decide(started), { action: 'turn-in', closesAtMs: CLOSE });
  assert.deepEqual(decide(awaiting), { action: 'turn-in', closesAtMs: CLOSE });
});

test('left alone: every state with nothing for the student to answer', () => {
  ['practicing', 'unlocked', 'completed', 'held'].forEach((status) => {
    assert.equal(decide(enrollRecoveryTurnIn({ status })).action, 'retire', status);
  });
  assert.equal(decide(null).reason, 'no-recovery');
});

test('forward only: a Recovery without the mark is never turned in, whatever its row says', () => {
  assert.equal(decide({ status: 'inProgress' }).reason, 'not-enrolled');
  assert.equal(decide({ status: 'inProgress', savedAnswersTurnIn: 'true' }).reason, 'not-enrolled');
});

test('time not ended, or the date moved later: looked at again at the student\'s own close', () => {
  assert.deepEqual(decide(started, { recoveryWindowEnded: false, recoveryEndsAtMs: CLOSE + 1000 }), { action: 'look-again', at: CLOSE + 1000 });
  assert.deepEqual(decide(started, { recoveryWindowEnded: false, recoveryEndsAtMs: null }), { action: 'look-later', reason: 'no-final-date' }, 'no date: the looks that end after thirty days');
});

test('the row is not a response checkpoint: no reader of those counts it or shows it', () => {
  const row = buildRecoveryTurnInRow({ studentId: 's/1', assignmentId: 'a', section: 'dol', endsAtMs: CLOSE, now: AFTER });
  assert.equal(row.status, RECOVERY_TURN_IN_OPEN);
  assert.equal(row.candidateFinalizeAt.getTime(), CLOSE);
  assert.doesNotMatch(row.documentId, /\//);
  assert.notEqual(row.status, CHECKPOINT_STATUS.ACTIVE);
  assert.ok(!TERMINAL_CHECKPOINT_STATUSES.includes(row.status) && !DISPLAYED_CHECKPOINT_OUTCOMES.includes(row.status));
  assert.equal(buildRecoveryTurnInRow({ studentId: 's', assignmentId: 'a', section: 'dol', now: AFTER }).candidateFinalizeAt.getTime(), AFTER + RECOVERY_TURN_IN_RECHECK_MS);
});

const item = (itemId, fingerprint) => ({ itemId, pin: { fingerprint } });
const entry = (itemId, value, { section = 'dol', opportunity = 1 } = {}) => ({
  key: recoveryAnswerKey({ section, opportunity, itemId }), valueJson: JSON.stringify({ v: 1, itemId, ...value }), savedAt: 1, revision: 1,
});
const answer = (value) => ({ kind: 'opaque', type: 'stepAlgebra', value, fields: [] });

test('a large batch leaves the exit tickets their time: none is started once it is used', async () => {
  let at = 0;
  const seen = [];
  const done = await eachWithinTime(['a', 'b', 'c', 'd'], async (row) => { seen.push(row); at += 8; }, { budgetMs: 20, clock: () => at });
  assert.deepEqual(seen, ['a', 'b', 'c'], 'the one under way is finished; the next waits for the next minute');
  assert.equal(done, 3);
});

test('a Recovery still waiting after its close is looked at again: hourly for two days, daily to thirty, then settled', () => {
  const HOUR = 3_600_000;
  const look = (age, rowId = 'row') => nextUnsettledLook({ rowId, since: CLOSE, now: CLOSE + age });
  const wait = (age, rowId) => look(age, rowId) - (CLOSE + age);
  for (const rowId of ['a', 'b', 'student-1__lesson__recovery-turn-in-dol']) {
    assert.ok(wait(0, rowId) >= HOUR && wait(0, rowId) < 1.5 * HOUR, 'hourly at first');
    assert.ok(wait(48 * HOUR, rowId) >= 24 * HOUR && wait(48 * HOUR, rowId) < 36 * HOUR, 'daily after two days');
  }
  assert.notEqual(wait(0, 'student-1'), wait(0, 'student-2'), 'a class is spread out');
  assert.notEqual(look(30 * 24 * HOUR - 1), null);
  assert.equal(look(30 * 24 * HOUR), null);
  // How many looks that is, at most: the note states the cost from this.
  let [age, looks] = [0, 1];
  for (let next = look(0, ''); next !== null; next = look(age, '')) { age = next - CLOSE; looks += 1; }
  assert.equal(looks, 77);
  assert.equal(awaitsRecoveryTurnIn(started), true);
  assert.equal(awaitsRecoveryTurnIn(awaiting), true);
  assert.equal(awaitsRecoveryTurnIn({ status: 'inProgress' }), false, 'started before this shipped');
  assert.equal(awaitsRecoveryTurnIn(enrollRecoveryTurnIn({ status: 'completed' })), false);
});

test('saved answers: only this section, this try and this very question, and no verdict', () => {
  const read = (entries, items = [item('r1', 'f1'), item('r2', 'f2')]) => savedRecoveryResponses({ document: { entries }, section: 'dol', opportunity: 1, items });
  assert.equal(read([entry('r1', { fingerprint: 'f1', response: answer('x=1') })]).responses.r1.value, 'x=1');
  assert.deepEqual(read([entry('r1', { fingerprint: 'f1', response: answer('x=1') }, { section: 'warmup' })]).responses, {});
  assert.deepEqual(read([entry('r1', { fingerprint: 'f1', response: answer('x=1') }, { opportunity: 2 })]).responses, {});
  assert.deepEqual(read([entry('r1', { fingerprint: 'replaced', response: answer('x=1') })]).responses, {});
  assert.deepEqual(read([entry('r2', { fingerprint: 'f2', closed: true, response: answer('x=1') })]), { responses: {}, closed: ['r2'] });
  assert.equal(read([entry('r1', { fingerprint: 'f1', response: { ...answer('x=1'), isCorrect: true } })]).responses.r1.isCorrect, undefined);
  assert.deepEqual(savedRecoveryResponses({ document: null, section: 'dol', items: [item('r1', 'f1')] }), { responses: {}, closed: [] });
});

test('nothing saved: null, so nothing is written; the same call from Submit still settles the Recovery', () => {
  const record = { ...started, section: 'dol', type: 'recovery', cap: 90, plan: { opportunity: 1, items: [{ itemId: 'r1', storageIndex: 0, pin: null }] }, results: {}, history: [] };
  const asked = { context: { record, section: 'dol', assignmentId: 'a', policy: null, questionsByIndex: { 0: { type: 'stepAlgebra', questionFamily: { id: 'none' } } }, sectionOriginal: { score: 30, attempted: 1 } }, responses: {}, at: CLOSE };
  assert.equal(submitRecoveryAnswers({ ...asked, turnedIn: { closedAt: CLOSE } }), null);
  assert.equal(submitRecoveryAnswers(asked).changed, true);
  assert.equal(submitRecoveryAnswers(asked).record.turnedInAtClose, undefined, 'Submit never says time ended');
});

/* ---------------------------------------------------------------- words */

const question = (id) => ({ questionId: id, activityRole: 'dol', type: 'multiAnswer', prompt: 'Find the zeros.', questionFamily: { id: 'functions.identifyZeros' } });
const assignment = {
  id: 'asn', schemaVersion: 5, assignedClassIds: ['c'], releaseAt: '2026-12-10T15:00:00.000Z', dueAt: '2026-12-19T22:00:00.000Z', lateDueAt: new Date(CLOSE).toISOString(),
  dol: { instructionDate: '2026-12-18' }, sections: [{ id: 'dol', role: 'dol', title: 'DOL', questions: [question('d1'), question('d2')] }],
};
const wrong = { status: 'expired', partialCredit: 0, attemptCount: 1, totalAttempts: 1 };
const base = { section: 'dol', type: 'recovery', cap: 90, opportunitiesUsed: 1, plan: { opportunity: 1, items: [{ itemId: 'r1', storageIndex: 0, pin: null }] }, results: {}, history: [] };
const studentSees = (record, nowValue) => buildStudentRecoverySummary({ assignment, tracker: { 0: wrong, 1: wrong }, recoveryForAssignment: { dol: { ...base, ...record } }, studentId: 's', classId: 'c', nowValue })[0];
const teacherSees = (record, nowValue) => buildTeacherRecoveryAudit({ student: { id: 's', gradesByAssignment: { asn: { 0: wrong, 1: wrong } }, sectionRecoveryByAssignment: { asn: { dol: { ...base, ...record } } } }, assignment, nowValue })[0];

test('the student reads the closing time, and is promised a turn-in only where the server does it', () => {
  const now = studentSees({ status: 'inProgress', savedAnswersTurnIn: true }, CLOSE - 60_000);
  assert.equal(now.turnsInAtClose, true);
  assert.equal(now.endsAtMs, CLOSE);
  assert.match(recoveryClosingNotice(now), /^Closes .+\. When time ends, your saved answers are turned in\. A question you leave blank earns no credit\.$/);
  // A question MathMaster cannot show has no saved answer either, and is never marked wrong for it
  // (tests/browser/teacherWorkflow/recoveryHoldJourneys.mjs holds the whole page to this).
  assert.doesNotMatch(recoveryClosingNotice(now), /incorrect|wrong|no saved answer/i);
  const oldWay = studentSees({ status: 'inProgress' }, CLOSE - 60_000);
  assert.equal(oldWay.turnsInAtClose, false);
  assert.match(recoveryClosingNotice(oldWay), /^Closes .+\. Submit before then\. Saved answers are not turned in for you\.$/);
  assert.equal(recoveryClosingNotice({ endsAtLabel: null, turnsInAtClose: true }), '', 'no final date, no closing line');
});

test('time up: the page stops promising a result when the server has had its minutes', () => {
  assert.equal(recoveryTimeUpNotice({ anySaved: true }), RECOVERY_TURNING_IN_NOTICE);
  assert.equal(recoveryTimeUpNotice({ anySaved: true, settled: true }), RECOVERY_NO_RESULT_YET_NOTICE);
  assert.equal(recoveryTimeUpNotice({ settled: true }), RECOVERY_NOTHING_SAVED_NOTICE);
  // Offline since the close, the page cannot know: it says what it has, not what the server did.
  assert.doesNotMatch(RECOVERY_NO_RESULT_YET_NOTICE, /will show|turned in/);
});

test('a turned-in Recovery says so to the student and the teacher; a submitted one does not', () => {
  const done = { status: 'completed', rawScore: 50, savedAnswersTurnIn: true };
  assert.equal(studentSees({ ...done, turnedInAtClose: { closedAt: new Date(CLOSE).toISOString() } }, AFTER).note, RECOVERY_TURNED_IN_NOTE);
  assert.equal(studentSees(done, AFTER).note, null);
  assert.equal(teacherSees({ ...done, turnedInAtClose: { closedAt: new Date(CLOSE).toISOString() } }, AFTER).statusLabel, 'Completed — saved answers turned in when time ended');
  assert.equal(teacherSees(done, AFTER).statusLabel, 'Completed');
});

test('the teacher is not told "original stands" in the minutes before the turn-in has run', () => {
  const open = { status: 'inProgress', savedAnswersTurnIn: true };
  assert.equal(teacherSees(open, AFTER).statusLabel, 'Time ended — any saved answers are being turned in');
  const stands = 'Closed — not submitted by the final submission date (original stands)';
  assert.equal(teacherSees(open, CLOSE + 10 * 60_000).statusLabel, stands);
  assert.equal(teacherSees({ status: 'inProgress' }, AFTER).statusLabel, stands, 'one that closes the old way');
});

test('the page: the closing line is drawn, and time up replaces the questions only when the server turns them in', () => {
  const runner = executableSource(readFileSync(new URL('../../src/components/student/SectionRecoveryRunner.jsx', import.meta.url), 'utf8'));
  const assessment = region(runner, 'function AssessmentRunner(', 'export default function SectionRecoveryRunner');
  assert.match(assessment, /if \(timeEnded && entry\.turnsInAtClose && /);
  assert.match(assessment, /savedWhere\[item\.itemId\] === RECOVERY_ANSWER_SAVED_WHERE\.ACCOUNT/);
  assert.match(assessment, /recoveryTimeUpNotice\(\{ anySaved, settled: turnInSettled \}\)/);
  assert.match(assessment, /turnInSettled = useTimeEnded\(entry\.endsAtMs \? entry\.endsAtMs \+ RECOVERY_TURN_IN_SETTLES_MS : null\)/);
  assert.ok(assessment.indexOf('timeEnded && entry.turnsInAtClose') < assessment.indexOf('<PinnedQuestion'), 'decided before a question is drawn');
  assert.match(assessment, /recoveryClosingNotice\(\{ endsAtLabel: entry\.endsAtLabel, turnsInAtClose: entry\.turnsInAtClose \}\)/);
  // Boxed above the question it was 97 px taller, and after a saved answer a laptop (1366 x 768) read "submit" with only "Save answer" in sight.
  const closing = region(assessment, 'data-recovery-closes=""', 'recoveryClosingNotice(');
  assert.doesNotMatch(closing, /panelStyle|padding|border/, 'a line of text, not a box');
  assert.match(closing, /lineHeight: 1\.35/, 'at the page\'s own line height its second line takes Submit off the screen on question 2');
  const row = region(assessment, '</nav>', 'Question {position + 1} of');
  assert.match(row, /display: 'flex'[\s\S]*data-recovery-closes=""/, 'on the row of the question count');
  assert.match(RECOVERY_TURNING_IN_NOTICE, /being turned in/);
  assert.match(RECOVERY_NOTHING_SAVED_NOTICE, /original score stands/);
});
