// THE SHARED SETTINGS DOCUMENTS ARE REACHED THROUGH ONE ACCESSOR, AND NEW CODE
// DOES NOT ADD TO WHAT HAS TO MOVE (docs/plans/2026-12-10-district-settings-per-district-design.md,
// "The smallest first step"; decided by the lead, 2026-12-10).
//
// `settings/*` (the bell schedule, the grading periods, each period's course,
// the assignment folders, each class's pacing, weekly Path goals and skill
// overrides; and the platform's serverGrading) and `disciplineStatus/*` (the
// discipline form's status, and the family-texting and TEAMS-notice switches)
// are single documents for the whole deployment. Each district gets its own
// copy, under `districts/{id}/settings/{name}` and `districts/{id}/status/{name}`,
// reached through one accessor built with the light settings module
// (priorities item 13). Every reference that names the shared documents
// directly has to move onto it. This test keeps new code from adding to them.
// It changes no code. The table below is where the platform stood on
// 2026-12-10: 48 references in 22 files, the same lines a syntax-tree count
// found.
//
// THE TABLE IS A RATCHET, read with comments left out (comments are not code).
// A file's count may only go DOWN, and a file not in the table may not reach
// `settings` or `disciplineStatus` directly, in any spelling: a literal name,
// or the name held in a constant (`collection(SWITCH_PATH[0])`).
//
// WHEN THIS FAILS on a file you touched, do not raise the count. Read the
// setting through the accessor of the settings design (or, until it exists,
// through a function already in the table's files that reads it, such as
// those in src/platform/path/pathStore.js or the server's loaders), so the
// day the accessor moves to the district's own copy your code moves with it.
//
// WHEN YOU MOVE ONE OUT: lower that file's count (delete its line at 0) and
// lower PINNED_TOTAL. A count higher than the file's real count fails too, so
// the table cannot drift above the truth. The accessor's own module is added
// to EXEMPT when it is built.

import assert from 'node:assert/strict';
import test from 'node:test';
import { SETTINGS_REACH_SCANNED_ROOTS, countSharedSettingsReach, sharedSettingsReach } from './helpers/settingsReachScan.mjs';

const MOVE_INSTEAD = 'Read and write the settings through the accessor of docs/plans/2026-12-10-district-settings-per-district-design.md '
  + '(until it exists, through a function of a file already in this table), not by naming settings or disciplineStatus; see the top of this test.';

/** path -> references to a document of `settings` or `disciplineStatus`. May only shrink. */
const PINNED = Object.freeze({
  'functions/accountsFunctions.js': 1,
  'functions/authoringFunctions.js': 2,
  'functions/disciplineFunctions.js': 1,
  'functions/functionsCommon.js': 1,
  'functions/gradingFunctions.js': 10,
  'functions/lib/disciplineFormBatch.js': 3,
  'functions/lib/familyMessageOutbox.js': 1,
  'functions/lib/latePassSteps.js': 1,
  'functions/lib/teamsNoticeOutbox.js': 1,
  'functions/lib/teamsSyncScheduledTargets.js': 1,
  'functions/lib/weeklyPathFreezeInputs.js': 1,
  'functions/lib/weeklyPathServerPlan.js': 2,
  'functions/mathPathFunctions.js': 2,
  'functions/shared/latePassStore.mjs': 2,
  'functions/shared/rewardActionStore.mjs': 1,
  'functions/testCycleFunctions.js': 1,
  'src/App.jsx': 5,
  'src/app/teacher/controls/assignmentLibraryControls.js': 2,
  'src/app/teacher/controls/classSettingsControls.js': 2,
  'src/components/teacher/next/PointsAndPasses.jsx': 1,
  'src/platform/grades/responseDetailStore.js': 1,
  'src/platform/path/pathStore.js': 6,
});

/** The accessor's module: where the references are meant to be (the design's step 1). */
const EXEMPT = Object.freeze(['functions/shared/sharedSettingsDocs.mjs']);

/** The sum of the counts above. May only go down. Was 48 in 22 files on 2026-12-10 (31 in 16 server files, 17 in 6 browser files). */
const PINNED_TOTAL = 48;
const STARTED_AT = 48;

const found = Object.fromEntries(Object.entries(sharedSettingsReach()).filter(([path]) => !EXEMPT.includes(path)));

test('the scan counts every shape the code uses to reach a shared settings document, and nothing else', () => {
  assert.equal(countSharedSettingsReach('await db.collection("settings").doc("classSchedule").get();'), 1, 'the server');
  assert.equal(countSharedSettingsReach("const snap = await getDoc(doc(db, 'settings', 'courseProfiles'));"), 1, 'the browser');
  assert.equal(countSharedSettingsReach("await setDoc(doc(db, 'settings', PACING_DOC), data);"), 1, 'the browser, the document named by a constant');
  assert.equal(countSharedSettingsReach("onSnapshot(doc(db, 'settings', 'classSchedule'), next);"), 1, 'a listener');
  assert.equal(countSharedSettingsReach("const all = collection(db, 'settings');"), 1, 'a collection reference');
  assert.equal(countSharedSettingsReach('db.collection("disciplineStatus").doc("form").set(x);'), 1, 'the other collection');
  assert.equal(countSharedSettingsReach('const SWITCH_PATH = ["disciplineStatus", "teamsNotices"];\nconst ref = (db) => db.collection(SWITCH_PATH[0]).doc(SWITCH_PATH[1]);'), 1, 'the collection named by the first element of a constant array');
  assert.equal(countSharedSettingsReach("const SETTINGS = 'settings';\nconst ref = doc(db, SETTINGS, 'gradingPeriods');"), 1, 'the collection named by a constant');
  assert.equal(countSharedSettingsReach('// db.collection("settings").doc("classSchedule")\n/* doc(db, "settings", "x") */\nconst a = 1;'), 0, 'a comment');
  assert.equal(countSharedSettingsReach("setBusy('settings'); const tab = { id: 'settings' };"), 0, 'the word as a label');
  assert.equal(countSharedSettingsReach("doc(db, 'districts', id, 'settings', 'policy');"), 0, "a district's own settings document");
  assert.equal(countSharedSettingsReach("db.collection('teacherPreferences').doc(uid);"), 0, 'another collection');
  assert.equal(countSharedSettingsReach("const OTHER = ['classes', 'settings'];\ndb.collection(OTHER[0]);"), 0, 'an array that does not start with one of the two');
  assert.equal(countSharedSettingsReach("const r = schoolDoc(db, 'settings', 'x'); const s = subcollection(db, 'settings');"), 0, 'a function whose name only ends in doc or collection');
  assert.equal(countSharedSettingsReach("const SETTINGS = 'settings';\nconst r = doc(db, SETTINGS_LABELS, 'x');"), 0, 'a constant whose name only starts like one that names the collection');
});

test('the scan reads the program under src/ and functions/, and finds the shared documents reached there today', () => {
  assert.deepEqual(SETTINGS_REACH_SCANNED_ROOTS, ['src', 'functions']);
  assert.ok((found['src/App.jsx'] || 0) > 0, "the browser's app is read and found (otherwise an empty table would pass)");
  assert.equal(found['functions/lib/teamsNoticeOutbox.js'], 1, 'the reference through a constant path array is found');
});

test('no file outside the table reaches settings or disciplineStatus directly', () => {
  const added = Object.keys(found).filter((path) => !PINNED[path]);
  assert.deepEqual(added, [], `These files now reach a shared settings document directly. ${MOVE_INSTEAD}\n  ${added.map((path) => `${path} (${found[path]})`).join('\n  ')}\n`);
});

test('the table is a ratchet: each file reaches the shared documents exactly as often as its pinned count, never more', () => {
  for (const [path, pinned] of Object.entries(PINNED)) {
    const actual = found[path] || 0;
    assert.ok(actual <= pinned, `${path} reaches a shared settings document ${actual} times; its pinned count is ${pinned}. ${MOVE_INSTEAD}`);
    assert.equal(actual, pinned, `${path} now reaches a shared settings document ${actual} times, fewer than its pinned ${pinned}: lower the count here (delete the line at 0) and lower PINNED_TOTAL.`);
  }
  const total = Object.values(PINNED).reduce((sum, count) => sum + count, 0);
  assert.equal(total, PINNED_TOTAL, 'PINNED_TOTAL is the sum of the pinned counts');
  assert.ok(PINNED_TOTAL <= STARTED_AT, `the total may only go down from where it started (${STARTED_AT}, 2026-12-10)`);
});
