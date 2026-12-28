// A CLASS THAT NAMES NO DISTRICT IS SERVED BY THE TEACHER SETTINGS (the ruling
// of 2026-12-27: while one district is known, a record that names none is its).
//
// `npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs
// this file, with the district switches as shipped. Its teacher saves a
// starting value and a class choice through the real callable, and the real
// trigger puts the value on a lesson that does name its district.
//
// Every id here starts with `tnl-`: integration files share one emulator.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { db, fns, teacherRequest } from './canonicalPersistenceHarness.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

for (const name of ['__TEACHING_SETTINGS__', '__LESSON_RULES__', '__CLASS_RULES__', '__OWN_CLASS_CHOICES__']) globalThis[name] = true;

const P = 'tnl-';
const TEACHER = 'tnl.teacher@example.com';
const [CLASS, LESSON] = [`${P}class`, `${P}lesson`];
const district = resolveDistrictProfile().id;
const call = (data, email = TEACHER) => fns.teachingSettings.run(teacherRequest(data, email));
const stored = async (collection, id) => (await db.collection(collection).doc(id).get()).data();
const teardown = async () => {
  await Promise.all([db.recursiveDelete(db.collection('classTeachingSettings').doc(CLASS)), ...[['classes', CLASS], ['assignments', LESSON]].map(([name, id]) => db.collection(name).doc(id).delete())]);
};
before(async () => {
  await teardown();
  await db.collection('classes').doc(CLASS).set({ name: CLASS, period: 'Period 1', teacherOfRecord: TEACHER, status: 'active', course: 'algebra1' });
});
after(teardown);

test('its teacher saves a starting value, and a lesson given to it carries the value', async () => {
  await call({ action: 'save', level: 'class', classId: CLASS, values: { classworkPracticeTries: 'unlimited' }, baseRevision: 0 });
  assert.equal((await stored('classTeachingSettings', CLASS)).district, district, 'the new record names the district');
  assert.equal((await call({ action: 'open', classIds: [CLASS] })).classes[CLASS].values.classworkPracticeTries, 'unlimited');
  const ref = db.collection('assignments').doc(LESSON);
  await ref.set({ title: 'Slope', assignedClassIds: [CLASS], schemaVersion: 5, district });
  await fns.writeLessonRules.run({ params: { assignmentId: LESSON }, time: new Date().toISOString(), data: { before: { exists: false }, after: await ref.get() } });
  assert.equal((await ref.get()).data().lessonRules.byClassId[CLASS].rules.classworkPracticeTries, 'unlimited');
});

test('its teacher saves its weekly goal; another teacher cannot', async () => {
  const save = (email) => call({ action: 'classChoice', kind: 'weeklyGoal', classId: CLASS, value: { sessions: 3 } }, email);
  assert.deepEqual(await save(TEACHER), { saved: true });
  assert.deepEqual((await stored('settings', 'weeklyPathGoals')).byClass[CLASS], { sessions: 3 });
  await assert.rejects(save('tnl.other@example.com'), (error) => error.code === 'permission-denied');
  await call({ action: 'classChoice', kind: 'weeklyGoal', classId: CLASS, value: null });
});
