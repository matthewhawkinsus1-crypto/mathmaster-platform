// THE DELETION SEED'S RECORDS, AGAINST THEIR WRITERS.
//
// tests/integration/studentDeletion/studentDeletionSeed.json is read by four suites: the student deletion, the
// student purge, the break rehearsal's fall and the deletion's coverage test. A seeded record its writer could
// never have written lets a suite pass for a reason production does not have (the lesson of the K2 outage,
// tests/integration/breakRehearsal/realShapes.mjs). The seed held six such records until 2026-12-16: a roster row
// without the create's verification and joining fields, a PIN credential without the hash's algorithm and version,
// a first-try signal without its part count and difficulty band, a queued family message without its lease fields,
// an evidence event carrying an authorization context no writer puts on one, and a weekly goal the freeze refuses.
//
// So every seed record that has a builder in realShapes.mjs, or a writer's own pure builder, is held to it here:
//   - built by the writer's own code from the seed's values, and equal to the seed's record (the attempt signal,
//     the CCMR plan, the override, the weekly goal); or
//   - the same fields at every depth as the builder gives (`fieldPaths`), where the builder is a copy of a
//     callable's literal or the seed's values are placeholders (the roster row, the Google link, the PIN
//     credential, the conduct record, the family message and its contact log).
// The seed's times are placeholders ("h..." strings) where a writer puts the server's time: only field names are
// compared for those. What a writer adds beside its builder is named with each.
//
// A red test here names the record: change the seed's record to what the writer now writes (never the reverse).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildAttemptEvidenceEvent } from '../../functions/shared/attemptEvidenceEvent.mjs';
import { buildCcmrPlanRecord } from '../../functions/shared/ccmrPlan.mjs';
import { buildStudentOverrideRecord, overrideAuthorizationContext } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { freezeWeeklyPathGoalProposal } from '../../functions/shared/weeklyPathSlotAuthority.mjs';
import { buildAttemptSignalRecord } from '../../src/platform/signals/attemptSignalFacts.js';
import {
  classRecord, credentialRecord, disciplineIncident, familyMessage, parentContactForMessage, rosterRow, studentDirectoryRecord,
} from '../integration/breakRehearsal/realShapes.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SEED = JSON.parse(fs.readFileSync(path.join(repoRoot, 'tests/integration/studentDeletion/studentDeletionSeed.json'), 'utf8'));

const STUDENT = 'zz-probe-7731';
const TEACHER = 'zzp.teacher@district.example.test';
const at = new Date('2026-12-10T15:00:00.000Z');
/** The seed's one record of a collection (the path it is keyed by, and its data). */
const seeded = (collection) => {
  const found = Object.entries(SEED).filter(([, entry]) => entry.collection === collection);
  assert.equal(found.length, 1, `the seed holds one record of ${collection}`);
  return found[0][1].data;
};
/** The seed's class, as saveClass would have made it (the seed's roster row names its id, period and teacher). */
const klass = { classId: 'zzp-class-1', ...classRecord({ name: 'Algebra 1 - P3', course: 'algebra1', courseLevel: 'standard', period: '3', teacherOfRecord: TEACHER }, { at, by: 'admin-uid' }) };

/** Every field of a record, at every depth, as a sorted list of paths ('.a.b', an array's entries as '[]'). */
const fieldPaths = (value, prefix = '') => {
  if (Array.isArray(value)) return [...new Set(value.flatMap((entry) => fieldPaths(entry, `${prefix}[]`)))].sort();
  if (!value || typeof value !== 'object' || value instanceof Date) return [];
  return [...new Set(Object.entries(value).flatMap(([key, inner]) => [`${prefix}.${key}`, ...fieldPaths(inner, `${prefix}.${key}`)]))].sort();
};
/** The seed's record has the builder's fields at every depth, and beside them only what the writer adds (`writerAdds`). */
const sameFields = (record, built, what, writerAdds = []) => {
  assert.deepEqual(fieldPaths(record), [...new Set([...fieldPaths(built), ...writerAdds])].sort(), what);
};

test('the roster row: createStudentAccount\'s fields, and the linked address linkGoogleAccount adds', () => {
  const row = seeded('grades');
  const built = rosterRow({ studentId: STUDENT, firstName: row.firstName, lastName: row.lastName, klass }, { at, by: 'admin-uid', byEmail: 'principal@school.example.test' });
  sameFields(row, built, 'grades/{studentId}: functions/accountsFunctions.js createStudentAccount; linkedEmail by functions/classroomFunctions.js linkGoogleAccount', ['.linkedEmail']);
  // The class, period and teacher are the class's own (classModel's membershipFieldsFor), as the create places a student.
  assert.deepEqual([row.classId, row.classPeriod, row.assignedTeacherEmail], [built.classId, built.classPeriod, built.assignedTeacherEmail]);
});

test('the sign-in records: a Google link as linkGoogleAccount writes it, a PIN credential as studentSignIn writes a first PIN', () => {
  sameFields(seeded('studentDirectory'), studentDirectoryRecord({ email: 'a@student.example.test', studentId: STUDENT, uid: 'g-1' }, at), 'studentDirectory/{email}: functions/classroomFunctions.js linkGoogleAccount');
  const credential = seeded('studentCredentials');
  const built = credentialRecord(STUDENT, '0000', at);
  sameFields(credential, built, 'studentCredentials/{STUDENT ID}: functions/accountsFunctions.js studentSignIn, the hash by functions/lib/auth.js hashPasscode');
  assert.deepEqual([credential.studentIdKey, credential.algorithm, credential.version, credential.resetRequired], [built.studentIdKey, built.algorithm, built.version, built.resetRequired]);
});

test('the attempt signal: the browser\'s own builder gives the seed\'s record from the seed\'s values', () => {
  const { recordedAt, ...signal } = seeded('grades/attemptSignals');
  assert.ok(recordedAt, 'the store adds recordedAt');
  assert.deepEqual(buildAttemptSignalRecord({
    studentId: signal.studentId, assignmentId: signal.assignmentId, questionIndex: signal.questionIndex, activityRole: signal.activityRole,
    fact: { kind: signal.kind, attemptNumber: signal.attemptNumber, partCount: signal.partCount, difficultyBand: signal.difficultyBand },
    duringClass: signal.duringClass, supports: signal.supports,
  }), signal, 'grades/{id}/attemptSignals/{id}: src/platform/signals/attemptSignalFacts.js buildAttemptSignalRecord');
});

test('the override and the CCMR plan: the server\'s builders give the seed\'s records from the seed\'s values', () => {
  const { updatedAt, ...override } = seeded('studentAssignmentOverrides');
  assert.ok(updatedAt, 'the store adds updatedAt');
  assert.deepEqual(buildStudentOverrideRecord({
    studentId: override.studentId, assignmentId: override.assignmentId, override: { dolExtraAttempts: override.dolExtraAttempts },
    authorization: overrideAuthorizationContext({ studentId: override.studentId, classRecord: klass }), revision: override.revision, source: override.source, updatedBy: override.updatedBy,
  }), override, 'studentAssignmentOverrides/{id}: functions/shared/studentAssignmentOverrides.mjs buildStudentOverrideRecord');

  const plan = seeded('studentCcmrPlans');
  assert.deepEqual(buildCcmrPlanRecord({
    studentId: plan.studentId, plan: { goals: plan.goals.map(({ framework }) => ({ framework })), testDate: plan.testDate, testFramework: plan.testFramework }, classRecord: klass, now: plan.createdAt,
  }).record, plan, 'studentCcmrPlans/{studentId}: functions/shared/ccmrPlan.mjs buildCcmrPlanRecord');
});

test('the kept records: a conduct record as recordDisciplineIncident writes it, a family message as it is queued, its contact log as the outbox logs it', () => {
  const incident = seeded('disciplineIncidents');
  const builtIncident = disciplineIncident({ klass, studentId: STUDENT, tapId: 'tap-1', teacherUid: 'teacher-uid' }, at);
  sameFields(incident, builtIncident.record, 'disciplineIncidents/{classId}_{tapId}: functions/disciplineFunctions.js recordDisciplineIncident');
  const message = seeded('familyMessages');
  const builtMessage = familyMessage({ klass, studentId: STUDENT, studentName: message.studentName, incidentIds: [builtIncident.id], messageKey: message.messageKey }, at);
  sameFields(message, builtMessage, 'familyMessages/{id}: functions/lib/familyMessageOutbox.js queueFamilyMessages');
  sameFields(seeded('parentContactLogs'), parentContactForMessage(builtMessage, at), 'parentContactLogs/{id}: functions/shared/familyMessages.mjs parentContactForFamilyMessage; createdAtServer by the outbox');
});

test('the weekly goal: the freeze accepts the seed\'s record and gives it back unchanged', () => {
  const week = seeded('weeklyPathGoalSnapshots');
  const { createdAt, updatedAt, assignmentState, ...goal } = week;
  // What resolveWeeklyPathGoalSnapshot adds beside the frozen proposal.
  assert.deepEqual([typeof createdAt, typeof updatedAt, assignmentState], ['number', 'number', 'assigned']);
  const frozen = freezeWeeklyPathGoalProposal(goal, { studentId: goal.studentId, classId: goal.classId, courseId: goal.courseId, now: createdAt, requestedSessions: goal.requestedSessions });
  assert.deepEqual(frozen, goal, 'weeklyPathGoalSnapshots/{id}: functions/shared/weeklyPathSlotAuthority.mjs freezeWeeklyPathGoalProposal');
  // The freeze's own refusals, which the old record met: a due date inside its week, and as many sessions as asked.
  const start = Date.parse(`${goal.weekKey}T00:00:00Z`);
  assert.ok(goal.dueAt > start && goal.dueAt < start + 7 * 86_400_000, 'the due date is inside the goal\'s week');
  assert.equal(goal.sessions.length, goal.requestedSessions);
});

test('the evidence event: only fields a grading event carries, and no authorization context', () => {
  const event = seeded('grades/evidenceEvents');
  const built = buildAttemptEvidenceEvent({
    studentId: STUDENT, assignment: { id: 'a-1', title: 'A' }, question: { id: 'Q1', type: 'literal', teks: 'A.5A' }, questionIndex: 0, activityRole: 'practice',
    attemptRecord: { totalAttempts: 1 }, attemptResult: { isCorrect: true }, occurredAt: at.getTime(),
  });
  // One way (the Path's sessions write a shorter event than an assignment's grading): every top-level field of the
  // seed's is one the builder writes.
  assert.deepEqual(Object.keys(event).filter((key) => !Object.hasOwn(built, key)), [], 'grades/{id}/evidenceEvents/{id}: functions/shared/attemptEvidenceEvent.mjs buildAttemptEvidenceEvent');
  for (const key of ['authorizedTeacherEmails', 'classId', 'originClassId', 'originTeacherEmail']) assert.equal(Object.hasOwn(event, key), false, `no writer puts ${key} on an evidence event`);
  assert.equal(event.studentId, STUDENT);
});
