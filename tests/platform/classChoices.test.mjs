// ONLY A CLASS'S OWN TEACHER CHANGES ITS PATH, PACING AND SKILLS (Q587, the
// owner's T15): functions/shared/classChoicesStore.mjs, off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { FakeFirestore } from './helpers/fakeFirestore.mjs';
import { saveClassChoice } from '../../functions/shared/classChoicesStore.mjs';
import { bindSharedSettingsServer } from '../../functions/shared/sharedSettingsDocs.mjs';
import { OWN_CLASS_CHOICES, ownClassChoicesOn } from '../../functions/shared/teachingSettingsSwitch.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const ME = { email: 'Rowan.Teacher@example.test' };
class Db extends FakeFirestore {
  async runTransaction(work) {
    const writes = [];
    const answer = await work({
      get: (ref) => { assert.equal(writes.length, 0, 'a transaction reads before it writes'); return ref.get(); },
      set: (ref, data) => writes.push(() => ref.set(data)),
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
  await db.doc('settings/classPacing').set({ byClass: { c1: { week: 1 }, c2: { week: 9 } } });
  await db.doc('settings/skillOverrides').set({ overrides: [{ classId: 'c2', skillId: 's9', action: 'hide' }, { classId: 'c1', skillId: 's1', action: 'open' }, { classId: '', skillId: 's5', action: 'open' }] });
  db.counters.writes = 0;
  return db;
};
const stored = async (db, path) => (await db.doc(path).get()).data();
const refused = (code) => (error) => { assert.equal(error.name, 'TeachingSettingsError'); assert.equal(error.code, code); return true; };

test('off as shipped', () => {
  assert.equal(OWN_CLASS_CHOICES, false);
  assert.equal(ownClassChoicesOn(), false);
  assert.match(read('functions/teachingSettingsFunctions.js'), /if \(!ownClassChoicesOn\(\)\) throw[\s\S]*classChoicesStore/);
});

test('a save changes that class and no other', async () => {
  const db = await world();
  await saveClassChoice(db, { kind: 'pacing', classId: 'c1', value: { week: 4 }, teacher: ME });
  assert.deepEqual(await stored(db, 'settings/classPacing'), { byClass: { c2: { week: 9 }, c1: { week: 4 } } });
  await saveClassChoice(db, { kind: 'pacing', classId: 'c1', value: null, teacher: ME });
  assert.deepEqual(await stored(db, 'settings/classPacing'), { byClass: { c2: { week: 9 } } });
  // Nothing stored yet.
  await saveClassChoice(db, { kind: 'weeklyGoal', classId: 'c1', value: { sessions: 3 }, teacher: ME });
  assert.deepEqual(await stored(db, 'settings/weeklyPathGoals'), { byClass: { c1: { sessions: 3 } } });
});

test('skill choices: the class\'s own list is replaced, and a choice sent for another class is not', async () => {
  const db = await world();
  await saveClassChoice(db, { kind: 'skills', classId: 'c1', value: [{ classId: 'c2', skillId: 's2', action: 'priority', createdAt: '2026-10-01T00:00:00.000Z' }], teacher: ME });
  const { overrides } = await stored(db, 'settings/skillOverrides');
  assert.deepEqual(overrides.map((entry) => [entry.classId, entry.skillId, entry.action]), [['c2', 's9', 'hide'], ['', 's5', 'open'], ['c1', 's2', 'priority']]);
});

test('only the class\'s own teacher, and nothing is written when it is refused', async () => {
  const db = await world();
  const save = (extra) => saveClassChoice(db, { kind: 'pacing', classId: 'c1', value: {}, teacher: ME, ...extra });
  await assert.rejects(save({ classId: 'c2' }), refused('permission-denied'));
  await assert.rejects(save({ classId: 'nobody' }), refused('permission-denied'));
  await assert.rejects(save({ teacher: {} }), refused('permission-denied'));
  await assert.rejects(save({ classId: 'old' }), refused('failed-precondition'));
  for (const extra of [{ kind: 'serverGrading' }, { kind: 'toString' }, { classId: '' }, { classId: 'a/b' }, { classId: '__proto__' }, { value: [] }, { value: 'x' }, { value: { note: 'x'.repeat(20_001) } }, { kind: 'skills', value: {} }, { kind: 'skills', value: [{ skillId: 's1', action: 'delete' }] }]) {
    await assert.rejects(save(extra), refused('invalid-argument'), JSON.stringify(extra).slice(0, 60));
  }
  assert.equal(db.counters.writes, 0);
});

test('a district\'s own copy keeps to its own content', async () => {
  const db = await world();
  await db.doc('districts/a/settings/classPacing').set({ byClass: { c1: { week: 1 } } });
  bindSharedSettingsServer(() => ({ dualWrite: true, readDistrict: true, district: () => 'a', sharedDistrict: 'a' }));
  try {
    await saveClassChoice(db, { kind: 'pacing', classId: 'c1', value: { week: 4 }, teacher: ME });
  } finally { bindSharedSettingsServer(null); }
  assert.deepEqual(await stored(db, 'districts/a/settings/classPacing'), { byClass: { c1: { week: 4 } } });
  assert.deepEqual(await stored(db, 'settings/classPacing'), { byClass: { c2: { week: 9 }, c1: { week: 4 } } });
  // Another district's save reaches its own copy alone: the shared documents are not its own to change (the second settings release).
  bindSharedSettingsServer(() => ({ dualWrite: true, readDistrict: true, district: () => 'b', sharedDistrict: 'a' }));
  try {
    await saveClassChoice(db, { kind: 'pacing', classId: 'c1', value: { week: 7 }, teacher: ME });
  } finally { bindSharedSettingsServer(null); }
  assert.deepEqual(await stored(db, 'districts/b/settings/classPacing'), { byClass: { c1: { week: 7 } } });
  assert.deepEqual(await stored(db, 'settings/classPacing'), { byClass: { c2: { week: 9 }, c1: { week: 4 } } });
});

test('the screens name the class they change', () => {
  const panel = read('src/components/teacher/PacingControls.jsx');
  assert.equal(panel.split('...(globalThis.__OWN_CLASS_CHOICES__ ? [classId] : [])').length - 1, 3);
  const controls = read('src/app/teacher/controls/pathPacingControls.js');
  const own = controls.slice(controls.indexOf('if (globalThis.__OWN_CLASS_CHOICES__) {'), controls.indexOf('  return [handleSavePacing,'));
  for (const kind of ['pacing', 'weeklyGoal', 'skills']) assert.match(own, new RegExp(`save\\('${kind}', `));
  assert.doesNotMatch(own, /saveClassPacing|saveWeeklyGoalSettings|saveSkillOverrides/, 'never the whole document');
});
