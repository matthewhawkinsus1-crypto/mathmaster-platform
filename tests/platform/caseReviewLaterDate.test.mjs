// A report names a reason for a student's later last day only when a record
// does (caseReview/laterDate.js).
import test from 'node:test';
import assert from 'node:assert/strict';

import { analyzeAssignmentCompletion, extensionRowsFor, summarizeCompletion } from '../../src/platform/caseReview/completionAnalysis.js';
import { buildNarrativeFacts } from '../../src/platform/caseReview/narrativeFacts.js';

const DAY = 86400000;
const T0 = Date.parse('2026-09-14T14:00:00Z');
const iso = (ms) => new Date(ms).toISOString();
const CLASS_FINAL = T0 + DAY;
const LATE = T0 + 5 * DAY;
const row = (finalAtMs) => ({
  assignmentId: 'a1', title: 'Lesson 1', status: 'in-progress', statusLabel: 'In progress', completedLate: false,
  releaseAtMs: T0 - DAY, classFinalAtMs: CLASS_FINAL, effectiveDueAtMs: T0, effectiveFinalAtMs: finalAtMs, attendanceFinalAtMs: finalAtMs,
});
const event = (kind, beforeMs, afterMs, atMs, revision) => ({
  kind, assignmentId: 'a1', revision, at: iso(atMs),
  before: { lateDueAt: beforeMs ? iso(beforeMs) : null }, after: { lateDueAt: iso(afterMs) },
});
const passGrant = { rewardCode: 'latePass', status: 'redeemed', awardedAt: iso(T0), redeemedAt: iso(T0 + 2 * DAY), redemption: { targetId: 'a1' } };

const completionFor = ({ lateDueAt = LATE, extension = null, ...rest } = {}) => analyzeAssignmentCompletion({
  row: row(lateDueAt),
  studentOverride: { lateDueAt: iso(lateDueAt), ...(extension ? { extension } : {}) },
  overrideEvents: [],
  rewardGrants: [],
  ...rest,
});
const sentences = (completion) => buildNarrativeFacts({
  summary: { assigned: 0 },
  completion: { assignments: [completion] },
  assignments: [{ assignmentId: 'a1', title: 'Lesson 1', status: 'in-progress', attendanceExtension: completion.reopened.attendanceExtension, laterDate: completion.reopened.laterDate, questions: [] }],
}).filter((fact) => fact.category === 'deadlines').map((fact) => fact.text);

test('a Late Pass is named as a Late Pass, with when it was received and used', () => {
  const completion = completionFor({ overrideEvents: [event('latePass', null, LATE, T0 + 2 * DAY, 1)], rewardGrants: [passGrant] });
  assert.equal(completion.reopened.attendanceExtension, null);
  assert.deepEqual(extensionRowsFor([completion]), []);
  const [text, ...others] = sentences(completion);
  assert.deepEqual(others, []);
  assert.match(text, /^A Late Pass the student received on .+ and used on .+ set the last day to turn in Lesson 1 to .+\.$/);
  assert.doesNotMatch(text, /attendance|absent|extension/i);
  assert.equal(summarizeCompletion([completion]).attendanceExtensions, 0);
});

test('a Late Pass the student ended early says so', () => {
  const ended = T0 + 3 * DAY;
  const completion = completionFor({
    lateDueAt: ended,
    overrideEvents: [event('latePass', null, LATE, T0 + 2 * DAY, 1), event('latePassFinished', LATE, ended, ended, 2)],
    rewardGrants: [passGrant],
  });
  assert.match(sentences(completion)[0], /^A Late Pass used on .+ for Lesson 1 was ended by the student on .+\. The last day to turn in became .+\.$/);
});

test('with neither on record, a later last day was set and no reason is given', () => {
  for (const overrideEvents of [[event('teacherExtension', null, LATE, T0, 1)], [], undefined]) {
    const completion = completionFor({ overrideEvents });
    assert.equal(completion.reopened.attendanceExtension, null);
    assert.match(sentences(completion)[0], /^A later last day to turn in Lesson 1 was set: .+\.$/);
  }
});

test('a recorded extension or grant is still an attendance extension', () => {
  const stub = { grantedAt: T0, meetingsGranted: 2 };
  for (const extra of [
    { extension: stub },
    { extension: stub, overrideEvents: [event('attendanceExtension', null, LATE, T0, 1)] },
    { extensionGrants: [{ assignmentId: 'a1', grantedAtMs: T0, lateDueAt: iso(LATE), meetingsGranted: 2 }] },
  ]) {
    const completion = completionFor(extra);
    assert.equal(completion.reopened.laterDate, null);
    assert.match(sentences(completion)[0], /^An attendance extension set/);
  }
});

test('an extension followed by a Late Pass: each states its own date', () => {
  const first = T0 + 3 * DAY;
  const completion = completionFor({
    extension: { grantedAt: T0, meetingsGranted: 2 },
    extensionGrants: [{ assignmentId: 'a1', grantedAtMs: T0, lateDueAt: iso(first) }],
    overrideEvents: [event('attendanceExtension', null, first, T0, 1), event('latePass', first, LATE, T0 + 2 * DAY, 2)],
    rewardGrants: [passGrant],
  });
  assert.equal(completion.reopened.attendanceExtension.finalAtMs, first);
  const texts = sentences(completion);
  assert.equal(texts.length, 2);
  assert.match(texts[0], /^An attendance extension set/);
  assert.match(texts[1], /^A Late Pass/);
});

test('an old extension record with no history and a later Late Pass claims no date for the extension', () => {
  const completion = completionFor({ extension: { grantedAt: T0 }, overrideEvents: undefined, rewardGrants: [passGrant] });
  assert.equal(completion.reopened.attendanceExtension.finalAtMs, null);
  assert.equal(sentences(completion)[0], 'An attendance extension is recorded for Lesson 1.');
});
