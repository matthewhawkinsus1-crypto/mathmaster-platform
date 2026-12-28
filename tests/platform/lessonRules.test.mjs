// THE RULES ON THE LESSON (functions/shared/lessonRules.mjs and
// lessonRulesStore.mjs; teacher settings, step 2): a lesson carries the rules
// its class had when it was given, and one without them has today's.
import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { FakeFirestore } from './helpers/fakeFirestore.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { setOnlyKnownDistrict } from '../../functions/shared/districtTenancy.mjs';
import { LESSON_RULES_LIST, TODAY_RULES, lessonRulesFor, lessonRulesInForce, storedLessonRules } from '../../functions/shared/lessonRules.mjs';
import { classesGivenAndTaken, writeLessonRules } from '../../functions/shared/lessonRulesStore.mjs';
import { LESSON_RULES, lessonRulesOn } from '../../functions/shared/teachingSettingsSwitch.mjs';
import { TEST_CYCLE_MODE } from '../../functions/shared/testCyclePolicy.mjs';
import { canonicalPresentedAssignmentGrade } from '../../src/platform/grading/canonicalGradeProjection.js';
import { stripAssignmentInstanceState } from '../../functions/shared/assignmentPrivacy.mjs';

const FieldPath = createRequire(new URL('../../functions/package.json', import.meta.url))('firebase-admin/firestore').FieldPath;
const GIVEN = '2027-01-11T15:00:00.000Z';
const LATE = { latePointsEachDay: 10, lateLowestCredit: 50 };
const lesson = (more = {}) => ({ title: 'Slope', district: 'north-district', assignedClassIds: ['c1'], sections: [{ role: 'classwork', questions: [] }], ...more });

/** The stand-in, with the three things this writer asks of a transaction: a read, a query on `at`, and an update by field path. */
class Db extends FakeFirestore {
  collection(path) {
    const list = super.collection(path);
    const doc = list.doc.bind(list);
    return Object.assign(list, {
      doc: (id) => { const ref = doc(id); ref.collection = (name) => this.collection(`${path}/${id}/${name}`); return ref; },
      where: (field, how, value) => {
        assert.equal(how, '>');
        return { path, get: async () => { const found = await list.get(); return { docs: found.docs.filter((entry) => entry.data()[field] > value) }; } };
      },
    });
  }

  async runTransaction(work) {
    const updates = [];
    const answer = await work({
      get: (ref) => { assert.equal(updates.length, 0, 'a transaction reads before it writes'); return ref.get(); },
      update: (ref, ...pairs) => updates.push([ref.path, pairs]),
    });
    for (const [path, pairs] of updates) {
      const next = structuredClone(this.documents.get(path));
      for (let index = 0; index < pairs.length; index += 2) {
        assert.ok(pairs[index] instanceof FieldPath, 'by field path: a class id may hold a dot');
        const [last, ...way] = [...pairs[index].segments].reverse();
        way.reverse().reduce((at, key) => (at[key] ??= {}), next)[last] = pairs[index + 1];
      }
      this.documents.set(path, next);
      this.counters.writes += 1;
    }
    return answer;
  }
}
const world = async (settings = { c1: LATE }, { all = null, stored = lesson() } = {}) => {
  const db = new Db();
  for (const id of ['c1', 'c2', 'c.3']) await db.doc(`classes/${id}`).set({ teacherOfRecord: 'Rowan.Teacher@example.test', district: 'north-district' });
  for (const [id, values] of Object.entries(settings)) await db.doc(`classTeachingSettings/${id}`).set({ values, revision: 1, updatedAt: '2027-01-04T15:00:00.000Z' });
  if (all) await db.doc('teacherTeachingSettings/rowan.teacher@example.test').set({ values: all, revision: 1, updatedAt: '2027-01-04T15:00:00.000Z' });
  if (stored) await db.doc('assignments/a1').set(stored);
  Object.assign(db.counters, { reads: 0, writes: 0 });
  return db;
};
const now = (db) => db.documents.get('assignments/a1');
const give = (db, before, after = now(db), givenAt = GIVEN) => writeLessonRules(db, { assignmentId: 'a1', before, after, givenAt });

beforeEach(() => { globalThis.__LESSON_RULES__ = true; });
afterEach(() => { delete globalThis.__LESSON_RULES__; });

test('OFF as shipped: the switch is false, every lesson has the very object of today, and the trigger asks for no database', async () => {
  delete globalThis.__LESSON_RULES__;
  assert.deepEqual([LESSON_RULES, lessonRulesOn()], [false, false]);
  const carried = lesson({ lessonRules: { byClassId: { c1: { version: 1, givenAt: GIVEN, rules: { ...TODAY_RULES, ...LATE } } } } });
  assert.equal(lessonRulesFor(carried, 'c1'), TODAY_RULES);
  // No app is set up in this file: getFirestore() would throw.
  const { writeLessonRules: trigger } = createRequire(import.meta.url)('../../functions/teachingSettingsFunctions.js');
  const snapshot = (data) => ({ exists: data !== null, data: () => data ?? undefined });
  const event = { params: { assignmentId: 'a1' }, time: GIVEN, data: { before: snapshot(null), after: snapshot(lesson({ district: resolveDistrictProfile().id })) } };
  assert.equal(await trigger.run(event), undefined);
  globalThis.__LESSON_RULES__ = true;
  await assert.rejects(trigger.run(event), /default Firebase app does not exist/, 'control: on, it does ask');
});

test("today's rules, in plain numbers, and each allowed by its own list", () => {
  assert.deepEqual({ ...TODAY_RULES }, { latePointsEachDay: 0, lateLowestCredit: 0, lateDaysCounted: 'school', latePassDoes: 'reopen', latePassHours: 24, recoveryOffered: true, recoveryWarmupMost: 85, recoveryExitTicketMost: 90, classworkPracticeTries: 'three', latePassSections: 'both' });
  LESSON_RULES_LIST.forEach(({ id, today, allows }) => { assert.ok(allows(today), id); assert.ok(!allows(String(today)) || typeof today === 'string', id); });
});

test('no copy is today, the same object: no lesson, no class, nothing chosen, nothing known, a copy of another shape', () => {
  for (const [given, classId] of [[null, 'c1'], [lesson(), 'c1'], [lesson(), null], [lesson({ lessonRules: 'x' }), 'c1'], [lesson({ lessonRules: { byClassId: { c1: null } } }), 'c1'],
    [lesson({ lessonRules: { byClassId: { c1: { version: 2, rules: LATE } } } }), 'c1'], [lesson({ lessonRules: { byClassId: { c1: { version: 1, rules: LATE } } } }), 'c2'],
    [lesson({ lessonRules: { byClassId: {} } }), 'constructor']]) assert.equal(lessonRulesFor(given, classId), TODAY_RULES);
  assert.equal(lessonRulesInForce(), TODAY_RULES);
  assert.equal(lessonRulesInForce({ classValues: { dueDays: 3, latePointsEachDay: 0 }, teacherValues: { latePassHours: 24 } }), TODAY_RULES);
  assert.equal(lessonRulesInForce({ classValues: { latePointsEachDay: '10', latePassHours: 36, lateDaysCounted: true } }), TODAY_RULES);
});

test('given to a class: its rules are written, its own choice before its teacher\'s, and nothing else on the lesson changes', async () => {
  const db = await world({ c1: LATE }, { all: { latePointsEachDay: 5, latePassHours: 48 } });
  const before = structuredClone(now(db));
  assert.deepEqual(await give(db, null), { written: ['c1'] });
  const { lessonRules, ...rest } = now(db);
  assert.deepEqual(rest, before);
  assert.deepEqual(lessonRules, { byClassId: { c1: { version: 1, givenAt: GIVEN, rules: { ...TODAY_RULES, ...LATE, latePassHours: 48 } } } });
  assert.deepEqual({ ...lessonRulesFor(now(db), 'c1') }, { ...TODAY_RULES, ...LATE, latePassHours: 48 });
});

test('nothing chosen: nothing is written, and the lesson reads as today', async () => {
  const db = await world({});
  assert.deepEqual(await give(db, null), { written: [] });
  assert.equal(db.counters.writes, 0);
  assert.equal(lessonRulesFor(now(db), 'c1'), TODAY_RULES);
});

test('a rule changed later never touches a lesson already given: not by an edit, a second delivery, or a late one', async () => {
  const db = await world();
  await give(db, null);
  const held = structuredClone(now(db));
  await db.doc('classTeachingSettings/c1').set({ values: { latePointsEachDay: 40 }, revision: 2, updatedAt: '2027-01-12T09:00:00.000Z' });
  Object.assign(db.counters, { reads: 0, writes: 0 });
  assert.deepEqual(await give(db, held, { ...held, title: 'Slope, again' }), { written: [] });
  assert.deepEqual(db.counters.reads, 0, 'an edit reads nothing at all');
  assert.deepEqual(await give(db, null), { written: [] });
  assert.deepEqual(now(db), held);

  // The event is delivered a day late, after two changes: the rules are those of the moment it was given.
  const late = await world({});
  await late.doc('classTeachingSettings/c1').set({ values: { latePointsEachDay: 40, latePassHours: 72 }, revision: 3, updatedAt: '2027-01-12T09:00:00.000Z' });
  const line = (revision, at, changes) => late.doc(`classTeachingSettings/c1/changes/00000${revision}`).set({ revision, at, changes });
  await line(1, '2027-01-04T15:00:00.000Z', [{ id: 'latePointsEachDay', from: null, to: 10 }]);
  await line(2, '2027-01-11T16:00:00.000Z', [{ id: 'latePointsEachDay', from: 10, to: 20 }, { id: 'latePassHours', from: null, to: 72 }]);
  await line(3, '2027-01-12T09:00:00.000Z', [{ id: 'latePointsEachDay', from: 20, to: 40 }]);
  await give(late, null);
  assert.deepEqual({ ...lessonRulesFor(now(late), 'c1') }, { ...TODAY_RULES, latePointsEachDay: 10 });
});

test('a second class gets its own rules that day; the first keeps its own; an old lesson keeps today for the class that had it', async () => {
  const db = await world({ c1: LATE, 'c.3': { latePassHours: 72 } }, { stored: lesson({ assignedClassIds: ['c1', 'c.3'] }) });
  // c1 had the lesson before any of this: it has no copy, and gets none.
  assert.deepEqual(await give(db, lesson()), { written: ['c.3'] });
  assert.equal(lessonRulesFor(now(db), 'c1'), TODAY_RULES);
  assert.equal(lessonRulesFor(now(db), 'c.3').latePassHours, 72);
});

test('taken off a class and given again: the rules its work was done under stay', async () => {
  const db = await world({ c1: LATE }, { stored: lesson({ assignedClassIds: [] }) });
  assert.deepEqual(await give(db, lesson()), { written: ['c1'] });
  assert.equal(lessonRulesFor(now(db), 'c1'), TODAY_RULES);
  db.documents.set('assignments/a1', { ...now(db), assignedClassIds: ['c1'] });
  assert.deepEqual(await give(db, lesson({ assignedClassIds: [] })), { written: [] });
  assert.equal(lessonRulesFor(now(db), 'c1'), TODAY_RULES);
});

test('given, taken off and given again: whatever order the events come in, the first giving\'s rules are the lesson\'s', async () => {
  const [first, off, again] = ['2027-01-11T15:00:00.000Z', '2027-01-12T15:00:00.000Z', '2027-01-13T15:00:00.000Z'];
  const on = lesson();
  const none = lesson({ assignedClassIds: [] });
  const EVENTS = { 1: [null, on, first], 2: [on, none, off], 3: [none, on, again] };
  const run = async (order, choose, stored = on) => {
    const db = await world({}, { stored });
    await choose(db);
    for (const step of order) await give(db, ...EVENTS[step]);
    return lessonRulesFor(now(db), 'c1').latePointsEachDay;
  };
  const ORDERS = ['123', '132', '213', '231', '312', '321'];
  // Chosen before the lesson was first given.
  const before = (db) => db.doc('classTeachingSettings/c1').set({ values: LATE, revision: 1, updatedAt: '2027-01-04T15:00:00.000Z' });
  // Chosen while the class did not have it: its first work was done under today's rules.
  const between = async (db) => {
    await db.doc('classTeachingSettings/c1').set({ values: LATE, revision: 1, updatedAt: '2027-01-12T20:00:00.000Z' });
    await db.doc('classTeachingSettings/c1/changes/000001').set({ revision: 1, at: '2027-01-12T20:00:00.000Z', changes: [{ id: 'latePointsEachDay', from: null, to: 10 }, { id: 'lateLowestCredit', from: null, to: 50 }] });
  };
  for (const order of ORDERS) {
    assert.equal(await run(order, before), 10, `chosen before, events ${order}`);
    assert.equal(await run(order, between), 0, `chosen between, events ${order}`);
  }
  // The first event is slow: the class is already off the lesson when it is handled.
  const slow = await world({}, { stored: none });
  await before(slow);
  await give(slow, ...EVENTS[1]);
  await give(slow, ...EVENTS[2]);
  slow.documents.set('assignments/a1', { ...now(slow), assignedClassIds: ['c1'] });
  await give(slow, ...EVENTS[3]);
  assert.equal(lessonRulesFor(now(slow), 'c1').latePointsEachDay, 10);
  // The same event again writes nothing.
  const { writes } = slow.counters;
  await give(slow, ...EVENTS[1]);
  assert.equal(slow.counters.writes, writes);
});

test('the event is tried again if it fails, and one class with an id no document can have does not stop the others', async () => {
  const source = readFileSync(new URL('../../functions/teachingSettingsFunctions.js', import.meta.url), 'utf8');
  assert.match(source, /writeLessonRules = onDocumentWritten\(\s*\{ document: "assignments\/\{assignmentId\}", retry: true \}/);
  assert.deepEqual(classesGivenAndTaken(null, { assignedClassIds: ['.', '..', '__x__', 'c1'] }).given, ['c1']);
});

test('nothing is written for a lesson with a Test, one that is gone, or a class of another district', async () => {
  const testLesson = lesson({ sections: [{ role: 'Test' }] });
  const cycle = lesson({ sections: [], assessmentPolicy: { mode: TEST_CYCLE_MODE } });
  for (const stored of [testLesson, cycle, null]) {
    const db = await world({ c1: LATE }, { stored });
    assert.deepEqual(await give(db, null, lesson()), { written: [] });
    assert.equal(db.counters.writes, 0);
  }
  assert.equal(lessonRulesFor({ ...testLesson, lessonRules: { byClassId: { c1: { version: 1, rules: LATE } } } }, 'c1'), TODAY_RULES, 'nor read, if one got there');
  const db = await world();
  await db.doc('classes/c1').set({ teacherOfRecord: 'rowan.teacher@example.test', district: 'south-district' });
  assert.deepEqual(await give(db, null), { written: [] });
  assert.equal(now(db).district, 'north-district');
});

// A lesson or a class that names no district is the one known district's; once a second is known it is no district's.
// In production the trigger's wrapper hands the one known district in; here the test does, and takes it away.
test('a lesson or a class that names no district: the one known district\'s while one is known, no district\'s once a second is', async (t) => {
  t.after(() => setOnlyKnownDistrict(null));
  const ONLY = resolveDistrictProfile().id;
  const tried = async ({ ofClass, ofLesson }) => {
    const stored = lesson();
    if (ofLesson === undefined) delete stored.district; else stored.district = ofLesson;
    const db = await world({ c1: LATE }, { stored });
    await db.doc('classes/c1').set({ teacherOfRecord: 'rowan.teacher@example.test', ...(ofClass === undefined ? {} : { district: ofClass }) });
    return give(db, null);
  };
  setOnlyKnownDistrict(ONLY);
  for (const [ofClass, ofLesson] of [[undefined, undefined], [undefined, ONLY], [ONLY, undefined], [ONLY, ONLY]]) {
    assert.deepEqual(await tried({ ofClass, ofLesson }), { written: ['c1'] }, `one known district: class ${ofClass}, lesson ${ofLesson}`);
  }
  for (const [ofClass, ofLesson] of [[undefined, 'north-district'], ['north-district', undefined], [ONLY, 'north-district']]) {
    assert.deepEqual(await tried({ ofClass, ofLesson }), { written: [] }, `the other names another district: class ${ofClass}, lesson ${ofLesson}`);
  }
  // A second district is known: the wrapper hands none in.
  setOnlyKnownDistrict(null);
  for (const [ofClass, ofLesson] of [[undefined, undefined], [undefined, ONLY], [ONLY, undefined]]) {
    assert.deepEqual(await tried({ ofClass, ofLesson }), { written: [] }, `a second district known: class ${ofClass}, lesson ${ofLesson}`);
  }
  assert.deepEqual(await tried({ ofClass: ONLY, ofLesson: ONLY }), { written: ['c1'] }, 'both named and the same: as ever');
  // The districts could not be read: the event fails and is tried again, and nothing is taken as "one" or "none".
  setOnlyKnownDistrict(null, { unavailable: 'Try again in a moment.' });
  await assert.rejects(tried({ ofClass: undefined, ofLesson: ONLY }), /Try again in a moment/);
});

test('which classes a write gave the lesson to, and took it from', () => {
  assert.deepEqual(classesGivenAndTaken(null, { assignedClassIds: ['a', 'b', 'a', '', null, 'x/y'] }), { given: ['a', 'b'], taken: [] });
  assert.deepEqual(classesGivenAndTaken({ assignedClassIds: ['a', 'b'] }, { assignedClassIds: ['b', 'c'] }), { given: ['c'], taken: ['a'] });
  assert.deepEqual(classesGivenAndTaken({ assignedClassPeriods: ['Period 1'] }, {}), { given: [], taken: [] });
});

test('a copy of a lesson leaves the rules behind: they are those of the class it is given to', async () => {
  const db = await world();
  await give(db, null);
  assert.ok(storedLessonRules(now(db), 'c1'));
  assert.ok(!('lessonRules' in stripAssignmentInstanceState(now(db))));
});

test('every grade is equal, with a copy and without: on the server and on the screens', async () => {
  const { serverAssignmentTrackerGrade } = createRequire(import.meta.url)('../../functions/functionsCommon.js');
  const asked = (questionId, questionWeight) => ({ questionId, questionWeight, type: 'freeResponse', prompt: questionId, expected: '4' });
  const plain = lesson({ id: 'a1', schemaVersion: 5, dueAt: '2027-01-12T04:59:00Z', lateDueAt: '2027-01-19T04:59:00Z',
    sections: [{ id: 'cw', role: 'classwork', questions: [asked('c1', 2), asked('c2', 1)] }, { id: 'pr', role: 'practice', questions: [asked('p1', 1)] }] });
  // One on time, one three days late, one missed at half credit: 3.5 of 4.
  const right = (at) => ({ status: 'correct', attemptCount: 1, totalAttempts: 1, lastAttemptAt: at });
  const work = { 0: right('2027-01-11T15:00:00Z'), 1: { status: 'expired', attemptCount: 3, totalAttempts: 3, bestPartialCredit: 50, partialCredit: 50, lastAttemptAt: '2027-01-11T15:00:00Z' }, 2: right('2027-01-15T15:00:00Z') };
  const db = await world({ c1: { ...LATE, latePassDoes: 'both' } }, { stored: plain });
  await give(db, null);
  assert.ok(storedLessonRules(now(db), 'c1'), 'this lesson does carry rules');
  const record = { id: 'student-1', classId: 'c1', gradesByAssignment: { a1: work } };
  for (const assignment of [plain, now(db)]) {
    assert.equal(await serverAssignmentTrackerGrade({ assignment, gradeData: record }), 88);
    assert.equal(canonicalPresentedAssignmentGrade({ student: record, assignment }), 88);
  }
});
