// THE BUILT-IN AI PROPOSES A TEACHER'S SETTINGS, AND THE TEACHER DECIDES
// (docs/plans/teacher-settings-design.md, step 6): off as shipped; it proposes
// and cannot save; nothing about a student's plan; only the caller's classes;
// every change recorded and undone. The AI is a stand-in: nothing here calls a
// provider, needs a key or touches the network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { FakeFirestore } from './helpers/fakeFirestore.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtStamper, setOnlyKnownDistrict } from '../../functions/shared/districtTenancy.mjs';

const switches = await import('../../functions/shared/teachingSettingsSwitch.mjs');
// Read with every rule in the list, so a rule added later is held too.
for (const name of ['__LESSON_RULES__', '__CLASS_RULES__', '__LATE_POINTS__']) globalThis[name] = true;
const { TEACHING_SETTINGS_LIST } = await import('../../functions/shared/teachingSettings.mjs');
const {
  PROPOSAL_LIMITS, aiMayPropose, buildProposalRequest, proposalAnswerWords, proposalOnScreen, readProposal, settingsForAi, studentNameIn, wordsProblem,
} = await import('../../functions/shared/teachingSettingsProposal.mjs');
const { listTeachingSettingsChanges, openTeachingSettings, saveProposedTeachingSettings, saveTeachingSettings, undoTeachingSettings } = await import('../../functions/shared/teachingSettingsStore.mjs');
const functionsRequire = createRequire(new URL('../../functions/index.js', import.meta.url));
const { proposeTeachingSettings } = functionsRequire('./lib/teachingSettingsProposalRun.js');
const config = functionsRequire('./lib/config.js');

const DISTRICT = resolveDistrictProfile().id;
test.before(() => setOnlyKnownDistrict(DISTRICT));
test.after(() => { setOnlyKnownDistrict(null); for (const name of ['__LESSON_RULES__', '__CLASS_RULES__', '__LATE_POINTS__']) delete globalThis[name]; });

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const ME = { email: 'rowan.teacher@example.test' };
const CLASSES = [{ classId: 'c-one', name: 'Period 1', course: 'algebra1', values: {} }, { classId: 'c-two', name: 'Period 2', course: 'algebra1', values: { lateDays: 10 } }];
const answer = (extra) => ({ answer: 'changes', classes: ['all'], changes: [], about: 'none', settings: [], reason: 'none', ...extra });
const readAnswer = (extra) => readProposal(JSON.stringify(answer(extra)), { classes: CLASSES });

test('it ships off, for the server and the build, and needs the settings themselves on', () => {
  assert.equal(switches.TEACHING_SETTINGS_AI, false, "turning it on is the owner's decision");
  assert.equal(switches.teachingSettingsAiOn(), false);
  globalThis.__TEACHING_SETTINGS_AI__ = true;
  assert.equal(switches.teachingSettingsAiOn(), false, 'not without TEACHING_SETTINGS');
  globalThis.__TEACHING_SETTINGS__ = true;
  assert.equal(switches.teachingSettingsAiOn(), true);
  delete globalThis.__TEACHING_SETTINGS_AI__;
  delete globalThis.__TEACHING_SETTINGS__;
  assert.match(read('vite.config.js'), /^\s*'globalThis\.__TEACHING_SETTINGS_AI__': JSON\.stringify\(TEACHING_SETTINGS_AI\),$/m);
  const page = read('src/components/teacher/startingValues/StartingValuesPage.jsx');
  assert.match(page, /const ProposeSettings = globalThis\.__TEACHING_SETTINGS_AI__ \? lazy\(/);
  assert.match(page, /\{globalThis\.__TEACHING_SETTINGS_AI__ && <Suspense/);
});

test('it is offered the settings list itself, and never a setting about a student\'s plan', () => {
  assert.ok(TEACHING_SETTINGS_LIST.length > 30, 'the class rules and late points are read too');
  assert.deepEqual(settingsForAi().map(({ id }) => id), TEACHING_SETTINGS_LIST.map(({ id }) => id), 'today none is about a plan');
  const entry = TEACHING_SETTINGS_LIST[0];
  assert.equal(aiMayPropose({ ...entry, aboutPlans: true }), false, 'marked');
  for (const sentence of ["Full credit when a student's plan gives the notes filled in.", 'For a student with accommodations.', 'Students with an IEP or a 504.']) {
    assert.equal(aiMayPropose({ ...entry, sentence }), false, sentence);
  }
  assert.equal(aiMayPropose(null), false);
  assert.deepEqual(settingsForAi([entry, { ...entry, id: 'x', aboutPlans: true }]).map(({ id }) => id), [entry.id]);
});

test('a word that may be a student\'s name is not sent, and in doubt it is one', () => {
  const names = ['Jamal', 'O’Neil', 'José Álvarez', 'Will Grace', 'May', 'Li', 'My Day'];
  for (const [words, found] of [
    ['give jamal two more days', 'jamal'], ["Jamal's work", "Jamal's"], ['Jamals work for nine days', 'Jamals'], ['take off less for O\'Neil', "O'Neil"], ['jose needs a week', 'jose'],
    // Ordinary words that are names: wherever they stand, with a capital or without.
    ['Grace gets nine days of late work', 'Grace'], ['give grace nine days', 'grace'], ['ask about Will today', 'Will'], ['late work will be taken', 'will'], ['May is short.', 'May'],
    ['late days for Li', 'Li'], ['give li a week', 'li'], ['LI needs a week', 'LI'],
    // Words no request can do without: a name only with a capital.
    ['Day gets a week', 'Day'], ['give My nine days', 'My'], ['give my classes nine days', ''], ['a day late', ''],
    ['late work is taken for a week', ''], ['Give Period 1 a week.', ''],
  ]) assert.equal(studentNameIn(words, names), found, words);
  assert.match(wordsProblem('My classes get a week', names), /“My” is also the name of a student.*nothing was sent.*small letter/);
  assert.match(wordsProblem('give jamal two more days', names), /“jamal” is the name of a student in your classes, so nothing was sent/);
  assert.match(wordsProblem('ask a.b@school.org'), /Nothing was sent/);
  assert.match(wordsProblem('   '), /Say what you want/);
  assert.match(wordsProblem('x'.repeat(PROPOSAL_LIMITS.wordsMax + 1)), /500 characters/);
  assert.equal(wordsProblem('Give my Algebra 1 classes a week for late work and take 5 points off each day.', names), null);
});

test('what is sent: the list, this teacher\'s choices and class names; no id of a class, and no student', () => {
  const request = buildProposalRequest({ words: ' one more day ', classes: [...CLASSES, { classId: 'c-3', name: 'Jamal tutoring', values: {} }], teacherValues: { dueDays: 3 }, names: ['Jamal'] });
  const facts = JSON.parse(request.user.split('\n')[1]);
  assert.deepEqual(facts.classes, [{ key: 'c1', name: 'Period 1', course: 'algebra1' }, { key: 'c2', name: 'Period 2', course: 'algebra1', itsOwn: { lateDays: '10' } }, { key: 'c3', name: 'Class 3' }]);
  assert.equal(facts.settings.find(({ id }) => id === 'dueDays').nowForAllClasses, '3');
  assert.equal(facts.settings.length, TEACHING_SETTINGS_LIST.length);
  assert.doesNotMatch(request.user + JSON.stringify(request.schema), /c-one|c-two|Jamal|rowan/i);
  assert.ok(request.user.endsWith('"one more day"'));
});

test('an answer is a list the settings allow, or it is a question, or it is nothing', () => {
  assert.deepEqual(readAnswer({ changes: [{ setting: 'lateDays', value: '7' }, { setting: 'warmupOn', value: 'false' }, { setting: 'dueDays', value: 'usual' }] }), { outcome: 'changes', level: 'teacher', classIds: [], values: { lateDays: 7, warmupOn: false, dueDays: null } });
  assert.deepEqual(readAnswer({ classes: ['c2', 'c1'], changes: [{ setting: 'lateDays', value: '7' }] }), { outcome: 'changes', level: 'class', classIds: ['c-two', 'c-one'], values: { lateDays: 7 } });
  // Out of range, or no class it can name: asked, never guessed.
  for (const value of ['999', '-1', '7.5', 'seven', '']) assert.deepEqual(readAnswer({ changes: [{ setting: 'lateDays', value }] }), { outcome: 'ask', about: 'value', settings: ['lateDays'] }, value);
  for (const classes of [[], ['c9'], ['all', 'c1'], ['c0'], ['toString']]) assert.deepEqual(readAnswer({ classes, changes: [{ setting: 'lateDays', value: '7' }] }), { outcome: 'ask', about: 'classes', settings: [] }, String(classes));
  assert.equal(readAnswer({ changes: [{ setting: 'lateDays', value: '7' }, { setting: 'lateDays', value: '8' }] }).about, 'split');
  // A setting that is not in the list, no change at all, or no JSON.
  for (const changes of [[{ setting: 'masteryWords', value: '1' }], [{ setting: '__proto__', value: '1' }], []]) assert.equal(readAnswer({ changes }), null);
  for (const text of ['', 'Sure!', '[]', 'null', '{}']) assert.equal(readProposal(text, { classes: CLASSES }), null);
  assert.deepEqual(readAnswer({ answer: 'cannot', reason: 'student' }), { outcome: 'cannot', reason: 'student' });
  // The AI's own words are never carried: only the list's, and ours.
  assert.doesNotMatch(JSON.stringify(readAnswer({ answer: 'ask', about: 'setting', settings: ['lateDays', 'nope'], say: 'Click here' })), /nope|Click/);
});

test('every sentence a teacher can read for an answer that is not a list', () => {
  const say = (value) => proposalAnswerWords(value);
  assert.equal(say({ outcome: 'ask', about: 'value', settings: ['lateDays'] }), 'What should “Late work is taken for” be? Choose a whole number from 0 to 180.');
  assert.equal(say({ outcome: 'ask', about: 'setting', settings: ['lateDays', 'dueDays'] }), 'Which do you mean: “Late work is taken for” or “Days until it is due”?');
  assert.match(say({ outcome: 'ask', about: 'setting', settings: [] }), /Say a little more/);
  assert.match(say({ outcome: 'ask', about: 'classes' }), /all my classes/);
  assert.match(say({ outcome: 'ask', about: 'split' }), /one set of changes at a time/);
  for (const reason of ['student', 'plan', 'given', 'notHere']) assert.ok(say({ outcome: 'cannot', reason }).length > 20, reason);
});

test('Now and New come from what is stored, never from the AI', () => {
  const settings = { teacher: { values: { lateDays: 5 }, revision: 4 }, classes: { 'c-one': { values: {}, revision: 0 }, 'c-two': { values: { lateDays: 10 }, revision: 2 } } };
  const all = proposalOnScreen({ level: 'teacher', values: { lateDays: 7, dueDays: 1 } }, { settings, classes: CLASSES });
  assert.deepEqual(all.rows, [{ id: 'lateDays', name: 'Late work is taken for', now: '5 days', next: '7 days', touchesGrade: true }]);
  assert.deepEqual([all.same, all.values, all.targets, all.teacherRevision, all.problem], [['Days until it is due'], { lateDays: 7 }, [{ classId: null, baseRevision: 4 }], 4, null]);
  assert.deepEqual(all.keeps, ['Period 2 keeps its own choice for “Late work is taken for”: 10 days.']);
  const two = proposalOnScreen({ level: 'class', classIds: ['c-one', 'c-two'], values: { lateDays: null } }, { settings, classes: CLASSES });
  assert.deepEqual([two.rows[0].now, two.rows[0].next], ['Period 1: 5 days. Period 2: 10 days', '5 days']);
  assert.deepEqual(two.targets, [{ classId: 'c-one', baseRevision: 0 }, { classId: 'c-two', baseRevision: 2 }]);
  // What the page would refuse is refused here, in its words.
  assert.match(proposalOnScreen({ level: 'teacher', values: { dueDays: 9 } }, { settings, classes: CLASSES }).problem, /Late work has to end after the due date/);
});

// ---------------------------------------------------------------- saving, once the teacher presses the button

class Db extends FakeFirestore {
  collection(name) { return Object.assign(super.collection(name), { where: (field, _is, value) => ({ get: async () => ({ docs: (await super.collection(name).get()).docs.filter((entry) => entry.data()[field] === value) }) }) }); }

  async runTransaction(work) {
    const writes = [];
    const result = await work({
      get: (ref) => { assert.equal(writes.length, 0, 'a transaction reads before it writes'); return ref.get(); },
      set: (ref, data) => writes.push(() => ref.set(data)),
      update: (ref, data) => writes.push(() => ref.set(data, { merge: true })),
    });
    for (const write of writes) await write();
    return result;
  }
}
const school = async () => {
  const db = new Db();
  for (const [id, email] of [['c-one', ME.email], ['c-two', ME.email], ['theirs', 'other@example.test']]) await db.doc(`classes/${id}`).set({ name: id, teacherOfRecord: email, status: 'active' });
  db.counters.writes = 0;
  return db;
};
const target = (classId, baseRevision = 0) => ({ classId, baseRevision });
const make = (db, extra = {}) => saveProposedTeachingSettings(db, { targets: [target('c-one'), target('c-two')], teacherRevision: 0, values: { lateDays: 9 }, teacher: ME, ...extra });
const refused = (code) => (error) => { assert.equal(error.name, 'TeachingSettingsError', error.stack); assert.equal(error.code, code, error.message); return true; };

test('made changes reach every class named, each with a line the teacher reads and undoes', async () => {
  const db = await school();
  assert.deepEqual((await make(db)).saved.map(({ classId, values }) => [classId, values]), [['c-one', { lateDays: 9 }], ['c-two', { lateDays: 9 }]]);
  for (const classId of ['c-one', 'c-two']) {
    const { changes: [line] } = await listTeachingSettingsChanges(db, { level: 'class', classId, teacher: ME });
    assert.deepEqual([line.how, line.byYou, line.changes], ['withAi', true, [{ id: 'lateDays', from: null, to: 9 }]]);
    await undoTeachingSettings(db, { level: 'class', classId, changeId: line.changeId, teacher: ME });
  }
  const { classes } = await openTeachingSettings(db, { classIds: ['c-one', 'c-two'], teacher: ME });
  assert.deepEqual([classes['c-one'].values, classes['c-two'].values], [{}, {}]);
  // By hand is still by hand; and all classes at once is the teacher's own record.
  await saveTeachingSettings(db, { level: 'class', classId: 'c-one', values: { dueDays: 2 }, baseRevision: 2, teacher: ME });
  assert.equal((await listTeachingSettingsChanges(db, { level: 'class', classId: 'c-one', teacher: ME })).changes[0].how, 'byHand');
  await make(db, { targets: [target(null)] });
  assert.deepEqual((await openTeachingSettings(db, { teacher: ME })).teacher.values, { lateDays: 9 });
});

test('all of it or none of it, and never a class of someone else\'s', async () => {
  const db = await school();
  await assert.rejects(make(db, { targets: [target('c-one'), target('theirs')] }), refused('permission-denied'));
  await assert.rejects(make(db, { teacher: { email: 'other@example.test' } }), refused('permission-denied'));
  // One class was changed since: neither is saved.
  await saveTeachingSettings(db, { level: 'class', classId: 'c-two', values: { dueDays: 2 }, baseRevision: 0, teacher: ME });
  await assert.rejects(make(db), refused('aborted'));
  // So with the choice for all classes, which "Now" also came from.
  await saveTeachingSettings(db, { level: 'teacher', values: { dueDays: 3 }, baseRevision: 0, teacher: ME });
  await assert.rejects(make(db, { targets: [target('c-one')] }), refused('aborted'));
  // Values that do not go together in one of the classes.
  await assert.rejects(make(db, { targets: [target('c-one'), target('c-two', 1)], teacherRevision: 1, values: { lateDays: 2 } }), refused('failed-precondition'));
  for (const [extra, code] of [
    [{ values: { lateDays: 999 } }, 'invalid-argument'], [{ values: { nope: 1 } }, 'invalid-argument'], [{ values: {} }, 'invalid-argument'], [{ targets: [] }, 'invalid-argument'], [{ targets: null }, 'invalid-argument'],
    [{ targets: [target('c-one'), target('c-one')] }, 'invalid-argument'], [{ targets: [target(null), target('c-one')] }, 'invalid-argument'], [{ targets: [{ baseRevision: 0 }] }, 'invalid-argument'], [{ teacherRevision: undefined }, 'invalid-argument'],
  ]) await assert.rejects(make(db, extra), refused(code), JSON.stringify(extra));
  assert.deepEqual((await openTeachingSettings(db, { classIds: ['c-one'], teacher: ME })).classes['c-one'], { values: {}, revision: 0 });
});

test('a setting about a plan is refused when it is saved too', () => {
  assert.match(read('functions/shared/teachingSettingsStore.mjs'), /Object\.keys\(values\)\.some\(\(id\) => !aiMayPropose\(teachingSetting\(id\)\)\)\) fail\(/);
});

// ---------------------------------------------------------------- asking, on the server

const WORDS = 'Take late work for nine days in Period 1.';
const world = ({ setting = { provider: 'anthropic' }, more = {} } = {}) => {
  const base = documentDb({
    'classes/c-one': { name: 'Period 1', course: 'algebra1', teacherOfRecord: ME.email, status: 'active' },
    'classes/old': { name: 'Old', teacherOfRecord: ME.email, status: 'archived' },
    'classes/far': { name: 'Far', teacherOfRecord: ME.email, status: 'active', district: 'far-isd' },
    'classes/theirs': { name: 'Theirs', teacherOfRecord: 'other@example.test', status: 'active' },
    'grades/s1': { classId: 'c-one', firstName: 'Jamal', lastName: 'Rivera' },
    ...(setting ? { 'platformSettings/aiProvider': setting } : {}),
    ...more,
  });
  let drawn = 0;
  const wrap = (ref) => ({ ...ref, create: (data) => ref.set(data) });
  return { ...base, dump: base.dump, collection: (name) => { const at = base.collection(name); return { ...at, doc: (id) => wrap(at.doc(id === undefined ? `line${(drawn += 1)}` : id)) }; } };
};
const stored = (db, where) => Object.fromEntries(db.dump())[where];
const reply = (extra) => ({ text: JSON.stringify(answer(extra)), model: 'stand-in', usage: { inputTokens: 100, outputTokens: 20 }, costMicros: 800 });
const run = async (db, { ask, words = WORDS, bound = true } = {}) => {
  const asked = [];
  const was = config.ANTHROPIC_KEY_BOUND;
  config.ANTHROPIC_KEY_BOUND = bound;
  try {
    const result = await proposeTeachingSettings({
      db, stamp: districtStamper(), district: DISTRICT, uid: 'uid-1', email: ME.email, words, readKey: () => 'made-up',
      ask: async (request) => { asked.push(request); return (ask || (() => reply({ classes: ['c1'], changes: [{ setting: 'lateDays', value: '9' }] })))(request); },
    });
    return { result, asked };
  } catch (error) { return { error, asked }; } finally { config.ANTHROPIC_KEY_BOUND = was; }
};
const month = (db) => db.dump().find(([where]) => where.startsWith('aiUsageMonths/'))?.[1];

test('a request is answered with a list, is paid for, and changes no setting', async () => {
  const db = world();
  const { result, error, asked } = await run(db);
  assert.ifError(error);
  assert.deepEqual(result, { outcome: 'changes', level: 'class', classIds: ['c-one'], values: { lateDays: 9 } });
  assert.equal(asked.length, 1);
  assert.doesNotMatch(JSON.stringify(asked), /Jamal|Rivera|rowan|Old|Far|Theirs|s1"/, 'no student, no address, and only the classes still going, in this district');
  assert.deepEqual(db.dump().filter(([where]) => /TeachingSettings/.test(where)), []);
  assert.deepEqual([month(db).reservedMicros, month(db).settledMicros], [0, 800]);
  assert.equal(stored(db, 'assignmentAiUsage/uid-1').settingsDayCount, 1);
  assert.doesNotMatch(JSON.stringify(db.dump()), /nine days/, 'the words are kept nowhere');
});

test('nothing is sent when it must not be', async () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const [why, db, options, code] of [
    ['no words', world(), { words: ' ' }, 'invalid-argument'],
    ["a student's name", world(), { words: 'give jamal nine days' }, 'invalid-argument'],
    ['AI is paused', world({ more: { 'platformSettings/aiKillSwitch': { allowed: false } } }), {}, 'failed-precondition'],
    ["today's other companies", world({ setting: null }), {}, 'failed-precondition'],
    ['no key is bound', world(), { bound: false }, 'failed-precondition'],
    ["the day's limit", world({ more: { 'assignmentAiUsage/uid-1': { settingsDayKey: today, settingsDayCount: PROPOSAL_LIMITS.perDay } } }), {}, 'resource-exhausted'],
    ['no budget left', world({ more: { [`aiUsageBudgets/${DISTRICT}`]: { monthlyBudgetMicros: 10 } } }), {}, 'resource-exhausted'],
  ]) {
    const { error, asked } = await run(db, options);
    assert.equal(error?.code, code, `${why}: ${error?.stack}`);
    assert.equal(asked.length, 0, why);
    assert.ok(!month(db)?.reservedMicros, `${why}: nothing is held`);
  }
});

test('the teacher\'s words, a name and the provider\'s words are never logged', async (t) => {
  const logger = functionsRequire('firebase-functions/logger');
  const said = [];
  for (const level of ['debug', 'info', 'log', 'warn', 'error', 'write']) t.mock.method(logger, level, (...parts) => { said.push(parts.map((part) => (part instanceof Error ? part.stack : JSON.stringify(part))).join(' ')); });
  for (const level of ['debug', 'info', 'log', 'warn', 'error']) t.mock.method(console, level, (...parts) => { said.push(parts.map(String).join(' ')); });
  await run(world());
  await run(world(), { words: 'give jamal nine days' });
  await run(world(), { ask: () => ({ ...reply(), text: `no list: ${WORDS}` }) });
  await run(world(), { ask: () => { throw Object.assign(new Error(`provider said ${WORDS}`), { code: 'unavailable', status: 500 }); } });
  // And when the request cannot be counted.
  const db = world();
  await run({ ...db, runTransaction: async (work) => { if (/countRequest/.test(new Error().stack)) throw new Error('busy'); return db.runTransaction(work); } });
  assert.ok(said.some((line) => /settings request to the AI failed/.test(line)) && said.some((line) => /could not be counted/.test(line)), 'the two failures are logged');
  assert.doesNotMatch(said.join('\n'), /nine days|jamal|rowan|provider said|Period 1/i);
});

test('a failure says nothing was changed, in our words, and gives the money back', async () => {
  const db = world();
  const { error } = await run(db, { ask: () => { throw Object.assign(new Error('provider said sk-secret'), { code: 'unavailable', details: null }); } });
  assert.equal(error.code, 'unavailable');
  assert.match(error.message, /Nothing was changed/);
  assert.doesNotMatch(error.message, /secret/);
  assert.deepEqual([month(db).reservedMicros, month(db).settledMicros], [0, 0]);
  const bad = await run(world(), { ask: () => ({ ...reply(), text: 'Sure! I changed it.' }) });
  assert.match(bad.error.message, /could not be used\. Nothing was changed/);
});

test('the callables refuse while it is off, and the district\'s AI switch covers the new one', () => {
  const source = read('functions/teachingSettingsFunctions.js');
  assert.match(source, /await requireDistrictFeature\("aiAssist", request\.auth\);\n[^\n]*\n  if \(!teachingSettingsAiOn\(\)\) throw new HttpsError\("failed-precondition", "This is not on yet\."\);/);
  assert.match(source, /action === "saveProposed" && !teachingSettingsAiOn\(\)\) throw/);
  assert.doesNotMatch(read('functions/lib/teachingSettingsProposalRun.js'), /saveTeachingSettings|saveProposedTeachingSettings/, 'asking cannot save');
});
