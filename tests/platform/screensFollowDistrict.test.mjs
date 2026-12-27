// THE SCREENS FOLLOW THE SIGNED-IN TEACHER'S DISTRICT (SCREENS_FOLLOW_DISTRICT; gap 5 of
// docs/plans/2026-12-26-demo-district-rehearsal.md).
//
//   - the server tells a teacher of another district which screens theirs has, and tells a teacher of the current
//     district nothing new: their sign-in's answer is what it always was;
//   - the modules that hold the list of tools read the signed-in teacher's when they start, and every gate follows;
//   - what had no gate of its own asks nothing of the server for a tool the district does not have;
//   - off, as shipped, a list left on the page changes nothing.
//
// The browser modules read the list once, as they start, so each case is a process of its own.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { FakeFirestore, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FEATURE_IDS, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInDistrictProfilesForTest } from '../../functions/shared/districtTenancy.mjs';
import { SCREENS_FOLLOW_DISTRICT } from '../../src/platform/district/browserCarriesDistrict.js';

const require = createRequire(import.meta.url);
const { screensOfAnotherDistrict } = require('../../functions/lib/districtScreens.js');
const repo = fileURLToPath(new URL('../../', import.meta.url));
const read = (file) => executableSource(readFileSync(`${repo}${file}`, 'utf8'));
const OTHER = 'later-district';
const TEACHER = 'one.teacher@later.example';
const as = (district) => ({ uid: 'uid-one', token: { email: TEACHER, email_verified: true, role: 'teacher', district } });

const withOther = async (overrides, run) => {
  const restore = standInDistrictProfilesForTest({ [OTHER]: overrides });
  try { return await run(); } finally { restore(); }
};
const signIn = (auth, district) => runServerCallable('resolveSignedInRole', {
  db: new FakeFirestore({ teacherDirectory: { [TEACHER]: { email: TEACHER, active: true, accessLevel: 'teacher', district } } }),
  auth: fakeAdminAuth(), request: { auth, data: {} },
});
const PLAIN = { role: 'teacher', email: TEACHER, accessLevel: 'teacher', rootAdmin: false, assignmentRepairer: false };

test('the switch is off as shipped', () => {
  assert.equal(SCREENS_FOLLOW_DISTRICT, false);
  assert.match(read('vite.config.js'), /'globalThis\.__SCREENS_FOLLOW_DISTRICT__': JSON\.stringify\(SCREENS_FOLLOW_DISTRICT\)/);
});

test('a teacher of the current district: the sign-in answers what it always did', async () => {
  assert.deepEqual(await signIn(as(CURRENT_DISTRICT_ID), CURRENT_DISTRICT_ID), PLAIN);
  assert.equal(await screensOfAnotherDistrict(as(CURRENT_DISTRICT_ID)), null);
  assert.equal(await screensOfAnotherDistrict({ uid: 'u', token: { email: TEACHER } }), null, 'no district on the token: the current one');
});

test('a teacher of another district is told every switch of theirs, its gradebook and the words, and nothing else of the profile', async () => {
  await withOther({ name: 'Later District', identity: { allowedEmailDomains: ['later.example'] }, settings: { passingScore: 60 } }, async () => {
    const answer = await signIn(as(OTHER), OTHER);
    const { screens, ...rest } = answer;
    assert.deepEqual(rest, PLAIN);
    assert.deepEqual(Object.keys(screens).sort(), ['features', 'gradebook', 'settings']);
    assert.deepEqual(Object.keys(screens.features).sort(), [...DISTRICT_FEATURE_IDS].sort());
    assert.ok(Object.values(screens.features).every((on) => on === false), 'a new district has none of the connected tools');
    assert.deepEqual(Object.keys(screens.settings).sort(), ['passingScore', 'termName']);
    assert.equal(screens.settings.passingScore, 60);
    assert.deepEqual(JSON.parse(JSON.stringify(screens)), screens, 'it travels as it is');
  });
});

/** What the browser's modules say in a page of its own: `list` is what the sign-in answered. */
const inAPage = (list, { on = true } = {}) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  globalThis.__SCREENS_FOLLOW_DISTRICT__ = ${on};
  globalThis.mathmasterDistrict = ${JSON.stringify(list)};
  const { districtScreenOn, teacherTabOn, CURRENT_DISTRICT_SWITCHES } = await import('./src/platform/district/districtProfile.js');
  const { laterScreenOn } = await import('./src/platform/district/districtLaterScreens.js');
  const { TEACHER_PLACES } = await import('./src/platform/teacher/nextView/teacherPlaces.js');
  const { classSettingGroups } = await import('./src/platform/teacher/nextView/classSettingsModel.js');
  const { DISTRICT_WORDS } = await import('./src/platform/teacher/nextView/districtWords.js');
  const { gradeExportWords } = await import('./src/platform/gradeTransfer/gradeExportDistrict.js');
  const { loadDisciplineActionItems } = await import('./src/platform/teacher/disciplineActionItems.js');
  const asked = [];
  const store = { listDisciplineIncidents: async () => { asked.push('list'); return {}; }, getDisciplineSettings: async () => { asked.push('settings'); return {}; } };
  const rows = await loadDisciplineActionItems({ nowMs: Date.UTC(2027, 0, 20, 18), store });
  console.log(JSON.stringify({
    switches: CURRENT_DISTRICT_SWITCHES,
    tabs: Object.fromEntries(['classroom', 'discipline', 'grades', 'gradeTransfer'].map((tab) => [tab, teacherTabOn(tab)])),
    ai: laterScreenOn('teacher.authoring.aiBuild'), sync: districtScreenOn('teacher.gradeTransfer.sync'),
    places: TEACHER_PLACES.map((place) => place.label), rows,
    settings: classSettingGroups().flatMap((group) => group.rows.map((row) => row.id)),
    words: DISTRICT_WORDS, exportWords: gradeExportWords(), asked,
  }));
`], { cwd: repo, encoding: 'utf8' }));

test('the modules start on the signed-in teacher\'s own list, and every gate follows', async () => {
  const screens = await withOther({ name: 'Later District', identity: { allowedEmailDomains: ['later.example'] } }, () => screensOfAnotherDistrict(as(OTHER)));
  const theirs = inAPage(screens);
  assert.deepEqual(theirs.switches, screens.features);
  assert.deepEqual(theirs.tabs, { classroom: false, discipline: false, grades: true, gradeTransfer: true });
  assert.equal(theirs.ai, false);
  assert.equal(theirs.sync, false);
  assert.ok(!theirs.settings.some((id) => /^teams|classroom|weeklyPublish|practicePass/.test(id)), theirs.settings.join(', '));
  assert.ok(theirs.settings.includes('latePass'));
  assert.doesNotMatch(JSON.stringify([theirs.words, theirs.exportWords, theirs.places]), /TEAMS/);
  assert.deepEqual([theirs.rows, theirs.asked], [[], []], 'the Action Center asks nothing of a tracker the district does not have');
});

test('a teacher of the current district, and a page with the switch off, are as they were', () => {
  const before = inAPage(null, { on: false });
  assert.equal(before.switches.gradebookSync, resolveDistrictProfile().features.gradebookSync);
  assert.ok(before.settings.includes('practicePass'));
  assert.deepEqual(before.asked, ['list', 'settings']);
  assert.deepEqual(inAPage(null), before, 'on, for the current district');
  const none = Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, false]));
  assert.deepEqual(inAPage({ features: none, gradebook: { name: '' }, settings: {} }, { on: false }), before, 'off, whatever is left on the page');
});

test('one tool on and the rest off: that tool alone is there', () => {
  const features = { ...Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, false])), disciplineTracker: true };
  const page = inAPage({ features, gradebook: { name: '' }, settings: {} });
  assert.deepEqual(page.tabs, { classroom: false, discipline: true, grades: true, gradeTransfer: true });
  assert.deepEqual(page.asked, ['list', 'settings']);
});

test('the sign-in keeps the list before the screens are fetched, and loads the page again for another list', () => {
  const provider = read('src/auth/AuthProvider.jsx');
  const at = provider.indexOf('if (globalThis.__SCREENS_FOLLOW_DISTRICT__)');
  assert.ok(at > 0);
  const block = provider.slice(at, provider.indexOf('writeLoginHints(', at));
  assert.match(block, /const screens = resolution\?\.screens \|\| null;/);
  assert.match(block, /before !== undefined && JSON\.stringify\(before\) !== JSON\.stringify\(screens\)[\s\S]*window\.location\.reload\(\);\s*return;/);
  assert.match(block, /globalThis\.mathmasterDistrict = screens;/);
  assert.ok(provider.indexOf("status: 'ready'", at) > at, 'before the session is ready');
});

test('the screens that had no gate ask the switch', () => {
  const lacksSync = /!\(globalThis\.__SCREENS_FOLLOW_DISTRICT__ && globalThis\.mathmasterDistrict\?\.features\.gradebookSync === false\) && </g;
  for (const [file, what] of [
    ['src/app/teacher/TeacherWorkspace.jsx', '<PracticePassLimitSetting'],
    ['src/components/teacher/next/PointsAndPasses.jsx', '<Fold key={`practice:'],
    ['src/components/teacher/next/StudentPageParts.jsx', '<GradebookLine'],
    ['src/components/teacher/FamilyMessageCreator.jsx', '<button type="button" className="mm-outreach__button" onClick={pickBelowPassing}'],
  ]) {
    const source = read(file);
    const gates = [...source.matchAll(lacksSync)].map((match) => source.slice(match.index + match[0].length - 1));
    assert.ok(gates.some((after) => after.startsWith(what)), `${file}: ${what}`);
  }
  assert.match(read('src/app/teacher/useNewTeacherView.js'), /if \(globalThis\.__SCREENS_FOLLOW_DISTRICT__ && setTeacherTab && !teacherTabOn\(teacherTab\)\) setTeacherTab\('home'\);/);
  const visits = read('src/platform/gradeTransfer/teamsVisitReads.js');
  assert.match(visits, /noSync\(\) \? Promise\.resolve\(null\) : visitReads\.read\(/);
  assert.match(visits, /noSync\(\) \? async \(\) => null : getTeamsSyncMirror, classId\)/);
});
