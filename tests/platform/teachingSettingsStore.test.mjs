// TEACHER SETTINGS ON THE SERVER (functions/shared/teachingSettingsStore.mjs):
// who may save, what is refused, the record of changes, and undo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { FakeFirestore } from './helpers/fakeFirestore.mjs';
import { listTeachingSettingsChanges, openTeachingSettings, saveTeachingSettings, undoTeachingSettings } from '../../functions/shared/teachingSettingsStore.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { setOnlyKnownDistrict } from '../../functions/shared/districtTenancy.mjs';
import { noDistrictRecords } from './helpers/knownDistricts.mjs';

// The store is called directly here, and stamps with the request's district (districtStamper()); in production only
// inside a request wrapper, which hands in the one known district (release R5). Handed in for this file as it does.
test.before(() => setOnlyKnownDistrict(resolveDistrictProfile().id));
test.after(() => setOnlyKnownDistrict(null));

const ME = { email: 'Rowan.Teacher@example.test' };
const OTHER = { email: 'other.teacher@example.test' };
const NOW = Date.parse('2026-10-07T15:00:00Z');

/** One equality, over what the stand-in lists. */
const withWhere = (list) => Object.assign(list, { where: (field, _is, value) => ({ get: async () => { const found = await list.get(); return { docs: found.docs.filter((entry) => entry.data()[field] === value) }; } }) });

/** The stand-in, with transactions: reads first, writes together at the end or not at all. */
class Db extends FakeFirestore {
  collection(name) { return withWhere(super.collection(name)); }

  async runTransaction(work) {
    const writes = [];
    const answer = await work({
      get: (ref) => { assert.equal(writes.length, 0, 'a transaction reads before it writes'); return ref.get(); },
      set: (ref, data) => writes.push(() => ref.set(data)),
      update: (ref, data) => writes.push(() => ref.set(data, { merge: true })),
    });
    for (const write of writes) await write();
    return answer;
  }
}
const world = async () => {
  const db = new Db();
  await db.doc('classes/c1').set({ teacherOfRecord: 'rowan.teacher@example.test', status: 'active' });
  await db.doc('classes/c2').set({ teacherOfRecord: 'other.teacher@example.test', status: 'active' });
  await db.doc('classes/old').set({ teacherOfRecord: 'rowan.teacher@example.test', status: 'archived' });
  db.counters.writes = 0;
  return db;
};
const stored = async (db, path) => (await db.doc(path).get()).data();
const save = (db, values, extra = {}) => saveTeachingSettings(db, { level: 'class', classId: 'c1', values, baseRevision: 0, teacher: ME, nowMs: NOW, ...extra });
const refused = (code, words) => (error) => { assert.equal(error.name, 'TeachingSettingsError'); assert.equal(error.code, code); assert.match(error.message, words); return true; };

test('a save stores only what was chosen, and one line in the record', async () => {
  const db = await world();
  const saved = await save(db, { dueDays: 3, exitTicketMinutes: 8 });
  assert.deepEqual([saved.outcome, saved.values, saved.revision], ['saved', { dueDays: 3, exitTicketMinutes: 8 }, 1]);
  const record = await stored(db, 'classTeachingSettings/c1');
  assert.deepEqual([record.classId, record.values, record.revision, record.updatedByEmail], ['c1', { dueDays: 3, exitTicketMinutes: 8 }, 1, 'rowan.teacher@example.test']);
  const line = await stored(db, `classTeachingSettings/c1/changes/${saved.changeId}`);
  assert.deepEqual([line.at, line.how, line.byEmail, line.changes], ['2026-10-07T15:00:00.000Z', 'byHand', 'rowan.teacher@example.test', [{ id: 'dueDays', from: null, to: 3 }, { id: 'exitTicketMinutes', from: null, to: 8 }]]);
  // null goes back to the level above: the choice is gone, not stored as a value.
  const back = await save(db, { dueDays: null }, { baseRevision: 1 });
  assert.deepEqual(back.values, { exitTicketMinutes: 8 });
  // The same value again is no change: nothing is written.
  const writes = db.counters.writes;
  assert.equal((await save(db, { exitTicketMinutes: 8 }, { baseRevision: 2 })).outcome, 'unchanged');
  assert.equal(db.counters.writes, writes);
});

test("only the class's teacher of record: not another teacher, not the main administrator, not a class that is not there", async () => {
  const db = await world();
  for (const teacher of [OTHER, { ...OTHER, isRootAdmin: true }]) {
    await assert.rejects(save(db, { dueDays: 3 }, { teacher }), refused('permission-denied', /Only this class's teacher/));
    await assert.rejects(listTeachingSettingsChanges(db, { level: 'class', classId: 'c1', teacher }), refused('permission-denied', /Only this class's teacher/));
    await assert.rejects(undoTeachingSettings(db, { level: 'class', classId: 'c1', changeId: '000001', teacher }), refused('permission-denied', /Only this class's teacher/));
  }
  await assert.rejects(save(db, { dueDays: 3 }, { classId: 'nowhere' }), refused('permission-denied', /Only this class's teacher/));
  await assert.rejects(save(db, { dueDays: 3 }, { classId: 'old' }), refused('failed-precondition', /archived/));
  await assert.rejects(save(db, { dueDays: 3 }, { teacher: {} }), refused('permission-denied', /Sign in/));
  assert.equal(db.counters.writes, 0);
});

test('"all my classes" is keyed by who is asking, whatever is sent', async () => {
  const db = await world();
  await save(db, { dueDays: 2 }, { level: 'teacher', classId: 'c2', teacherEmail: OTHER.email });
  assert.deepEqual((await stored(db, 'teacherTeachingSettings/rowan.teacher@example.test')).values, { dueDays: 2 });
  assert.equal((await db.doc('teacherTeachingSettings/other.teacher@example.test').get()).exists, false);
  const open = await openTeachingSettings(db, { classIds: ['c1', 'c2', 'nowhere', '../x', 'c1'], teacher: ME });
  assert.deepEqual(open, { teacher: { values: { dueDays: 2 }, revision: 1 }, classes: { c1: { values: {}, revision: 0 } } });
});

test('a value that is not allowed, or not a setting, is refused in plain words and nothing is written', async () => {
  const db = await world();
  await assert.rejects(save(db, { dueDays: 900 }), refused('invalid-argument', /Days until it is due: choose a whole number from 0 to 60/));
  await assert.rejects(save(db, { dueDays: 2, quizOn: 'yes' }), refused('invalid-argument', /Quiz: choose In a new lesson/));
  await assert.rejects(save(db, { passingScore: 60 }), refused('invalid-argument', /not a setting/));
  await assert.rejects(save(db, { constructor: 1 }), refused('invalid-argument', /not a setting/));
  await assert.rejects(save(db, {}), refused('invalid-argument', /Nothing was changed/));
  await assert.rejects(save(db, { dueDays: 9 }), refused('failed-precondition', /Late work has to end after the due date/));
  await assert.rejects(save(db, { dueDays: 2 }, { level: 'school' }), refused('invalid-argument', /one class, or all/));
  assert.equal(db.counters.writes, 0);
  // The dates are read with "all my classes" beneath them.
  await save(db, { lateDays: 20 }, { level: 'teacher' });
  assert.equal((await save(db, { dueDays: 9 })).outcome, 'saved');
});

test('a save made from an old page changes nothing', async () => {
  const db = await world();
  await save(db, { dueDays: 3 });
  await assert.rejects(save(db, { dueDays: 4 }), refused('aborted', /changed somewhere else/));
  await assert.rejects(save(db, { dueDays: 4 }, { baseRevision: undefined }), refused('invalid-argument', /Open the page again/));
  assert.deepEqual((await stored(db, 'classTeachingSettings/c1')).values, { dueDays: 3 });
});

test('undo puts the old values back as a change of its own', async () => {
  const db = await world();
  await save(db, { dueDays: 3 });
  const second = await save(db, { dueDays: 5, dolQuestions: 1 }, { baseRevision: 1 });
  const undo = (changeId) => undoTeachingSettings(db, { level: 'class', classId: 'c1', changeId, teacher: ME, nowMs: NOW + 1000 });
  const undone = await undo(second.changeId);
  assert.deepEqual([undone.outcome, undone.values, undone.revision], ['undone', { dueDays: 3 }, 3]);
  const { changes } = await listTeachingSettingsChanges(db, { level: 'class', classId: 'c1', teacher: ME });
  assert.deepEqual(changes.map(({ changeId, undoes, undoneBy, byYou }) => [changeId, undoes, undoneBy, byYou]), [
    ['000003', '000002', null, true], ['000002', null, '000003', true], ['000001', null, null, true],
  ]);
  assert.doesNotMatch(JSON.stringify(changes), /@/, 'no address leaves the server');
  await assert.rejects(undo(second.changeId), refused('failed-precondition', /already undone/));
  await assert.rejects(undo('999999'), refused('not-found', /not found/));
  // An undo can be undone too.
  assert.deepEqual((await undo('000003')).values, { dueDays: 5, dolQuestions: 1 });
});

test('undo does nothing when the setting was changed again since', async () => {
  const db = await world();
  const first = await save(db, { dueDays: 3, dolQuestions: 1 });
  await save(db, { dueDays: 4 }, { baseRevision: 1 });
  const before = db.counters.writes;
  await assert.rejects(undoTeachingSettings(db, { level: 'class', classId: 'c1', changeId: first.changeId, teacher: ME }), refused('failed-precondition', /changed again since/));
  assert.equal(db.counters.writes, before);
});

test('a save that would leave any class with no sections is refused, and names the class', async () => {
  const db = await world();
  const forAll = (values, baseRevision, extra = {}) => saveTeachingSettings(db, { level: 'teacher', values, baseRevision, teacher: ME, nowMs: NOW, ...extra });
  const OTHERS_OFF = { warmupOn: false, practiceOn: false, dolOn: false };
  await db.doc('classes/c1').set({ teacherOfRecord: 'rowan.teacher@example.test', status: 'active', name: 'Algebra, Period 2' });
  await save(db, { classworkOn: false });
  // For all classes: right by itself, and wrong for that class.
  const writes = db.counters.writes;
  await assert.rejects(forAll(OTHERS_OFF, 0), refused('failed-precondition', /^Algebra, Period 2 would have no sections in a new lesson/));
  assert.equal(db.counters.writes, writes, 'nothing is written');
  // An archived class, or another teacher's, is not in the way.
  await db.doc('classTeachingSettings/old').set({ values: { classworkOn: false, warmupOn: false }, revision: 1 });
  await db.doc('classTeachingSettings/c2').set({ values: { classworkOn: false, warmupOn: false }, revision: 1 });
  await forAll({ practiceOn: false, dolOn: false }, 0);
  // Then the class: the last one it has.
  await assert.rejects(save(db, { warmupOn: false }, { baseRevision: 1 }), refused('failed-precondition', /^Algebra, Period 2 would have no sections/));
  // Undo is a save too: taking back the quiz that made it right is refused.
  const quiz = await save(db, { quizOn: true }, { baseRevision: 1 });
  await save(db, { warmupOn: false }, { baseRevision: 2 });
  await assert.rejects(undoTeachingSettings(db, { level: 'class', classId: 'c1', changeId: quiz.changeId, teacher: ME, nowMs: NOW }), refused('failed-precondition', /^Algebra, Period 2 would have no sections/));
});

test('a class of the teacher\'s that names another district is not in the way of a save for all classes; one that names the request\'s, or none, is', async () => {
  const OTHERS_OFF = { warmupOn: false, practiceOn: false, dolOn: false };
  const forAll = (db) => saveTeachingSettings(db, { level: 'teacher', values: OTHERS_OFF, baseRevision: 0, teacher: ME, nowMs: NOW });
  const withClass = async (district) => {
    const db = await world();
    await db.doc('classes/far').set({ teacherOfRecord: 'rowan.teacher@example.test', status: 'active', name: 'Geometry, Period 5', ...(district === undefined ? {} : { district }) });
    await db.doc('classTeachingSettings/far').set({ values: { classworkOn: false }, revision: 1 });
    return db;
  };
  assert.equal((await forAll(await withClass('another-district-entirely'))).outcome, 'saved');
  for (const district of [undefined, resolveDistrictProfile().id]) {
    await assert.rejects(forAll(await withClass(district)), refused('failed-precondition', /^Geometry, Period 5 would have no sections in a new lesson/));
  }
});

test('a class that came with no section left can still be changed, and does not stop its new teacher', async () => {
  const db = await world();
  await db.doc('classTeachingSettings/c1').set({ values: { warmupOn: false, classworkOn: false, practiceOn: false, dolOn: false }, revision: 1 });
  assert.equal((await save(db, { dueDays: 3 }, { baseRevision: 1 })).outcome, 'saved');
  assert.equal((await saveTeachingSettings(db, { level: 'teacher', values: { exitTicketMinutes: 8 }, baseRevision: 0, teacher: ME, nowMs: NOW })).outcome, 'saved');
  assert.equal((await save(db, { classworkOn: true }, { baseRevision: 2 })).outcome, 'saved');
});

test('a class that changed hands: the new teacher sees the changes, not whose they were', async () => {
  const db = await world();
  await save(db, { dueDays: 3 });
  await db.doc('classes/c1').set({ teacherOfRecord: OTHER.email, status: 'active' });
  const { changes } = await listTeachingSettingsChanges(db, { level: 'class', classId: 'c1', teacher: OTHER });
  assert.equal(changes[0].byYou, false);
  await assert.rejects(save(db, { dueDays: 2 }, { baseRevision: 1 }), refused('permission-denied', /Only this class's teacher/));
});

test('as shipped, on, the callable goes on to the records', async (t) => {
  t.after(noDistrictRecords());
  const backend = createRequire(import.meta.url)('../../functions/teachingSettingsFunctions.js');
  const auth = { uid: 'u1', token: { role: 'teacher', email: 'rowan.teacher@example.test', email_verified: true, district: resolveDistrictProfile().id } };
  // No database is set up here, so asking for one is the refusal that says the switch let it through.
  await assert.rejects(backend.teachingSettings.run({ auth, data: { action: 'open' } }), (error) => !/not on yet/.test(error.message));
});

test('switched off, the callable refuses before it touches a record', async (t) => {
  globalThis.__TEACHING_SETTINGS__ = false;
  t.after(() => { delete globalThis.__TEACHING_SETTINGS__; });
  // The wrapper asks which districts' records are active (claimRequired on): answered "none", with no database.
  t.after(noDistrictRecords());
  const backend = createRequire(import.meta.url)('../../functions/teachingSettingsFunctions.js');
  assert.deepEqual(Object.keys(backend), ['teachingSettings', 'writeLessonRules']);
  // Every sign-in carries its district (release R2), so the wrapper reads no record either.
  const district = resolveDistrictProfile().id;
  const auth = { uid: 'u1', token: { role: 'teacher', email: 'rowan.teacher@example.test', email_verified: true, district } };
  await assert.rejects(backend.teachingSettings.run({ auth: null, data: { action: 'open' } }), (error) => error.code === 'unauthenticated');
  // No database is set up here: had it asked for one, this would be another refusal.
  await assert.rejects(backend.teachingSettings.run({ auth, data: { action: 'open' } }), (error) => error.code === 'failed-precondition' && /not on yet/.test(error.message));
  await assert.rejects(backend.teachingSettings.run({ auth: { uid: 'u2', token: { role: 'student', studentId: '900001', district } }, data: { action: 'open' } }), (error) => error.code === 'permission-denied');
});
