// THE BUILT-IN AI PROPOSES, THE TEACHER DECIDES: the two callables over the real
// database (teacher settings, step 6). The AI is a stand-in; nothing here calls
// a provider or needs a key.
//
// `npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs
// this file. Every id here starts with `tsa-`: integration files share one emulator.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { db, fns, teacherRequest } from './canonicalPersistenceHarness.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const functionsRequire = createRequire(new URL('../../functions/index.js', import.meta.url));
const config = functionsRequire('./lib/config.js');
const { proposeTeachingSettings } = functionsRequire('./lib/teachingSettingsProposalRun.js');

const TEACHER = 'tsa.teacher@example.com';
const CLASSES = ['tsa-one', 'tsa-two'];
const district = resolveDistrictProfile().id;
const PROVIDER = db.collection('platformSettings').doc('aiProvider');
const call = (data, email = TEACHER) => fns.teachingSettings.run(teacherRequest(data, email));
const words = 'Take late work for nine days in every class I teach.';
const teardown = async () => {
  await Promise.all(CLASSES.flatMap((id) => [db.recursiveDelete(db.collection('classTeachingSettings').doc(id)), db.collection('classes').doc(id).delete()]));
  await Promise.all([db.collection('grades').doc('tsa-student').delete(), db.collection('assignmentAiUsage').doc('tsa-uid').delete(), PROVIDER.delete()]);
};
before(async () => {
  for (const name of ['__TEACHING_SETTINGS__', '__TEACHING_SETTINGS_AI__']) globalThis[name] = true;
  await teardown();
  await Promise.all(CLASSES.map((id, index) => db.collection('classes').doc(id).set({ name: `Period ${index + 1}`, teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', district })));
  await db.collection('grades').doc('tsa-student').set({ classId: CLASSES[0], firstName: 'Jamal', lastName: 'Rivera', district });
  await PROVIDER.set({ provider: 'anthropic' });
});
after(async () => { await teardown(); for (const name of ['__TEACHING_SETTINGS__', '__TEACHING_SETTINGS_AI__']) delete globalThis[name]; });

const ask = async (said) => {
  const sent = [];
  const was = config.ANTHROPIC_KEY_BOUND;
  config.ANTHROPIC_KEY_BOUND = true;
  try {
    const answer = { answer: 'changes', classes: ['c1', 'c2'], changes: [{ setting: 'lateDays', value: '9' }], about: 'none', settings: [], reason: 'none' };
    const result = await proposeTeachingSettings({
      db, stamp: (_place, record) => ({ ...record, district }), district, uid: 'tsa-uid', email: TEACHER, words: said, readKey: () => 'made-up',
      ask: async (request) => { sent.push(request); return { text: JSON.stringify(answer), model: 'stand-in', usage: { inputTokens: 10, outputTokens: 5 }, costMicros: 140 }; },
    });
    return { result, sent };
  } catch (error) { return { error, sent }; } finally { config.ANTHROPIC_KEY_BOUND = was; }
};

test('a teacher\'s words become a list, the button saves it for both classes, and each is undone', async () => {
  const { result, error, sent } = await ask(words);
  assert.ifError(error);
  assert.deepEqual([result.outcome, [...result.classIds].sort(), result.values], ['changes', CLASSES, { lateDays: 9 }]);
  assert.doesNotMatch(JSON.stringify(sent), /Jamal|Rivera|tsa/);
  assert.deepEqual((await call({ action: 'open', classIds: CLASSES })).classes['tsa-one'], { values: {}, revision: 0 }, 'asking saved nothing');

  const targets = result.classIds.map((classId) => ({ classId, baseRevision: 0 }));
  await assert.rejects(call({ action: 'saveProposed', targets, teacherRevision: 0, values: result.values }, 'tsa.other@example.com'), (refusal) => refusal.code === 'permission-denied');
  await call({ action: 'saveProposed', targets, teacherRevision: 0, values: result.values });
  for (const classId of CLASSES) {
    const { changes: [line] } = await call({ action: 'changes', level: 'class', classId });
    assert.deepEqual([line.how, line.changes], ['withAi', [{ id: 'lateDays', from: null, to: 9 }]]);
    await call({ action: 'undo', level: 'class', classId, changeId: line.changeId });
    assert.deepEqual((await call({ action: 'open', classIds: [classId] })).classes[classId].values, {});
  }
  // Read before the undo: neither class is saved.
  await assert.rejects(call({ action: 'saveProposed', targets, teacherRevision: 0, values: result.values }), (refusal) => refusal.code === 'aborted');
});

test('words with a student\'s name are not sent', async () => {
  const { error, sent } = await ask('Give Jamal nine days for late work.');
  assert.match(error.message, /name of a student in your classes, so nothing was sent/);
  assert.equal(sent.length, 0);
});

test('switched off, both refuse', async () => {
  globalThis.__TEACHING_SETTINGS_AI__ = false;
  try {
    for (const work of [() => fns.proposeTeachingSettings.run(teacherRequest({ words }, TEACHER)), () => call({ action: 'saveProposed', targets: [{ classId: null, baseRevision: 0 }], teacherRevision: 0, values: { lateDays: 9 } })]) {
      await assert.rejects(work(), (refusal) => refusal.code === 'failed-precondition' && /not on yet/.test(refusal.message));
    }
  } finally { globalThis.__TEACHING_SETTINGS_AI__ = true; }
});
