/*
 * THE OWNER'S RULE (23 December 2026): "No former teacher access to student
 * records." A record's access list is the student's current teacher, and every
 * place on the server that makes one is asked here with a record that still
 * names the teacher the student left.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { currentTeacherEmail, currentTeacherList, buildAuthorizationContext, reauthorizeContext, planAuthorizationBackfill } from '../../functions/shared/authorizationContext.mjs';
import { classPointsAuthorizationContext, reauthorizeClassPointsRecord } from '../../functions/shared/classPoints.mjs';
import { overrideAuthorizationContext } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { buildCcmrPlanRecord } from '../../functions/shared/ccmrPlan.mjs';
import { buildExtensionGrantRecord } from '../../functions/shared/assignmentPrivacy.mjs';
import { masteryAuthorizationSource } from '../../functions/shared/masteryHistory.mjs';
import { planSlot } from '../../scripts/lib/latePassGrant.mjs';

const require = createRequire(import.meta.url);
const { buildMergedSessionSummary } = require('../../functions/lib/studentSessionSummary.js');
const { currentTeacherListsInTransaction } = require('../../functions/lib/currentTeacher.js');

const FORMER = 'former@example.test';
const BETWEEN = 'between@example.test';
const NOW = 'now@example.test';
const OLD_CLASS = { classId: 'class-old', teacherOfRecord: FORMER };
const CLASS = { classId: 'class-now', teacherOfRecord: NOW };
const STUDENT = { classId: 'class-now', classPeriod: 'Period 2', assignedTeacherEmail: NOW };
/** A record nobody rewrote: made under FORMER, moved once to BETWEEN. */
const STALE = Object.freeze({
  studentId: 'S1', classId: 'class-now', originClassId: 'class-old', originTeacherEmail: FORMER, authorizedTeacherEmails: [BETWEEN, FORMER],
});

test('who teaches a student now: their class says, and an old class does not', () => {
  assert.equal(currentTeacherEmail({ student: STUDENT, classRecord: CLASS }), NOW);
  assert.equal(currentTeacherEmail({ student: STUDENT, classRecord: OLD_CLASS }), NOW, 'a record of the old class does not name its teacher');
  assert.equal(currentTeacherEmail({ student: STUDENT }), NOW);
  assert.equal(currentTeacherEmail({ classRecord: CLASS }), NOW, 'a class move names the class alone');
  assert.equal(currentTeacherEmail({ student: { classId: 'class-now', assignedTeacherEmail: FORMER }, classRecord: CLASS }), NOW, 'the class outranks the row\'s copy');
  assert.equal(currentTeacherEmail({ student: { classId: null, assignedTeacherEmail: ' Now@Example.test ' } }), NOW, 'no class: the teacher on the row');
  for (const nobody of [undefined, {}, { student: null, classRecord: null }, { student: { classId: 'class-now' } }, { classRecord: { classId: 'class-now', teacherOfRecord: null } }]) {
    assert.equal(currentTeacherEmail(nobody), null);
    assert.deepEqual(currentTeacherList(nobody), []);
  }
});

test('an archived class still answers with its teacher, as today: when that ends is the owner\'s to decide', () => {
  assert.deepEqual(currentTeacherList({ student: STUDENT, classRecord: { ...CLASS, status: 'archived' } }), [NOW]);
});

test('a student in no class: the class a record came from does not answer for them', () => {
  assert.deepEqual(currentTeacherList({ student: { classId: null }, classRecord: OLD_CLASS }), []);
  assert.deepEqual(currentTeacherList({ student: { assignedTeacherEmail: NOW }, classRecord: OLD_CLASS }), [NOW]);
});

test('Class Points cannot be written without saying where the student is now', () => {
  assert.throws(() => classPointsAuthorizationContext({ classRecord: OLD_CLASS, existingRecord: STALE }), /roster row/);
});

const LISTS = {
  'a new record': () => buildAuthorizationContext({ studentId: 'S1', classRecord: CLASS, student: STUDENT }),
  'a class move': () => reauthorizeContext(STALE, { classRecord: CLASS }),
  'the backfill of a record with no list': () => planAuthorizationBackfill({
    records: [{ id: 'e', originTeacherEmail: FORMER }], studentId: 'S1', classRecord: CLASS, student: STUDENT,
  }).updates[0].fields,
  'class points, the class handed over': () => classPointsAuthorizationContext({ classRecord: CLASS, existingRecord: STALE, studentRecord: STUDENT }),
  'class points of a class the student has left': () => classPointsAuthorizationContext({ classRecord: OLD_CLASS, existingRecord: STALE, studentRecord: STUDENT }),
  'a class points record on a handover': () => reauthorizeClassPointsRecord(STALE, { classRecord: CLASS }),
  'assignment controls': () => overrideAuthorizationContext({ existing: STALE, studentId: 'S1', classRecord: CLASS, student: STUDENT }),
  'assignment controls, from the roster row': () => overrideAuthorizationContext({ existing: STALE, studentId: 'S1', student: STUDENT }),
  'a CCMR plan': () => buildCcmrPlanRecord({ studentId: 'S1', plan: { goals: [] }, existing: STALE, classRecord: CLASS, student: STUDENT, now: 1 }).record,
  'an extension grant': () => buildExtensionGrantRecord({ studentId: 'S1', assignmentId: 'a', grantedByEmail: FORMER, teacherOfRecordEmail: NOW }),
  'mastery, from an old answer': () => masteryAuthorizationSource({ evidence: STALE, stored: STALE, current: buildAuthorizationContext({ studentId: 'S1', classRecord: CLASS }) }),
  'a session summary': () => buildMergedSessionSummary({
    studentId: 'S1', previous: STALE, observedAt: 8000, gradeData: STUDENT, live: { assignmentId: 'A1', startedAt: 1000, questionStates: 'c' },
  }),
  'a Late Pass that moved with the student': () => planSlot({
    existing: { ...STALE, classId: 'class-old', rewardCode: 'latePass', status: 'available', expiresAt: '2027-01-01T00:00:00.000Z' },
    studentId: 'S1', classId: 'class-now', classRecord: CLASS, nowIso: '2026-12-23T00:00:00.000Z', nowMs: Date.parse('2026-12-23T00:00:00.000Z'),
  }).update,
};
for (const [name, build] of Object.entries(LISTS)) {
  test(`the list names the current teacher alone: ${name}`, () => {
    assert.deepEqual(build().authorizedTeacherEmails, [NOW]);
  });
}

test('the right teacher in capitals, or named twice, is written as the rules read it; an exact list is left alone', () => {
  const record = (list) => ({ classId: CLASS.classId, originTeacherEmail: NOW, authorizedTeacherEmails: list });
  for (const [name, change] of [['a record', reauthorizeContext], ['class points', reauthorizeClassPointsRecord]]) {
    for (const list of [[NOW.toUpperCase()], [NOW, NOW], undefined]) {
      assert.deepEqual(change(record(list), { classRecord: CLASS })?.authorizedTeacherEmails, [NOW], name);
    }
    assert.equal(change(record([NOW]), { classRecord: CLASS }), null, name);
    const old = { ...record([NOW, NOW]), classId: 'class-old' };
    assert.deepEqual(change(old, { classRecord: CLASS })?.authorizedTeacherEmails, [NOW], `${name} of an earlier class`);
  }
});

test('a student with no teacher now: nobody is named, and the backfill leaves that alone', () => {
  const change = reauthorizeContext(STALE, { classRecord: null });
  assert.deepEqual(change.authorizedTeacherEmails, []);
  const plan = planAuthorizationBackfill({ records: [{ id: 'e', ...STALE, ...change }], studentId: 'S1', classRecord: null, student: { classId: null } });
  assert.equal(plan.report.toUpdate, 0);
});

test('a message recorded after the student moved is read by their teacher now', async () => {
  const documents = {
    'grades/here': { classId: 'class-now', assignedTeacherEmail: FORMER }, 'grades/also-here': { classId: 'class-now' },
    'grades/unplaced': { classId: null, assignedTeacherEmail: null }, 'classes/class-now': { teacherOfRecord: NOW },
  };
  const reads = [];
  const db = { collection: (name) => ({ doc: (id) => ({ path: `${name}/${id}` }) }) };
  const transaction = { get: async ({ path }) => { reads.push(path); return { exists: path in documents, data: () => documents[path] }; } };
  const lists = await currentTeacherListsInTransaction(db, transaction, ['here', 'also-here', 'here', 'unplaced', 'deleted', '../x', '']);
  assert.deepEqual(Object.fromEntries(lists), { here: [NOW], 'also-here': [NOW], unplaced: [], deleted: [] });
  assert.equal(reads.filter((path) => path === 'classes/class-now').length, 1, 'one read a class, not one a student');
  assert.equal(reads.length, 5);
});
