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
import { CONTRACT_SLICES, buildContractSlice } from '../../src/platform/contract/authoringContract.js';
import { READ, latePassListStatus } from '../../src/platform/rewards/latePassNotAllowed.js';
import { SCREENS_WAIT_MS, studentScreens } from '../../src/platform/district/studentScreens.js';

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
  // A student's sign-in asks for no role: one of another district asks, for a time, and no answer never stops them.
  assert.match(block, /const ofAnother = role === 'student' && district && district !== globalThis\.__SCREENS_DISTRICT__;/);
  assert.match(block, /const screens = ofAnother \? await studentScreens\(resolveSignedInRole\) : resolution\?\.screens \|\| null;/);
  assert.match(read('vite.config.js'), /'globalThis\.__SCREENS_DISTRICT__': JSON\.stringify\(SCREENS_FOLLOW_DISTRICT \? SCREENS_DISTRICT : null\)/);
  assert.match(block, /before !== undefined && JSON\.stringify\(before\) !== JSON\.stringify\(screens\)[\s\S]*window\.location\.reload\(\);\s*return;/);
  assert.match(block, /globalThis\.mathmasterDistrict = screens;/);
  // A second account on the same page during the wait keeps the page: checked after the wait, before anything of the first one's is kept.
  assert.match(block, /await studentScreens\(resolveSignedInRole\)[^\n]*\n\s*(?:\/\/[^\n]*\n\s*)*if \(resolvingRef\.current !== firebaseUser\.uid\) return;\n\s*const before = globalThis\.mathmasterDistrict;/);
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

const STUDENT = '910001';
const studentAsks = (district, record = { status: 'active', classPeriod: '3' }) => runServerCallable('resolveSignedInRole', {
  db: new FakeFirestore({ grades: { [STUDENT]: { ...record, district } } }),
  auth: fakeAdminAuth(), request: { auth: { uid: `student:${STUDENT}`, token: { role: 'student', studentId: STUDENT, district } }, data: {} },
});

test('a student: one of the current district is answered as before, one of another is told theirs', async () => {
  const plain = { role: 'student', studentId: STUDENT, classPeriod: '3' };
  assert.deepEqual(await studentAsks(CURRENT_DISTRICT_ID), plain);
  await withOther({ name: 'Later District', identity: { allowedEmailDomains: ['later.example'] } }, async () => {
    const { screens, ...rest } = await studentAsks(OTHER);
    assert.deepEqual(rest, plain);
    assert.deepEqual(screens, await screensOfAnotherDistrict(as(OTHER)));
  });
});

test('a student whose district has no record still signs in, with the usual words', async () => {
  assert.deepEqual(await studentAsks('no-such-district'), { role: 'student', studentId: STUDENT, classPeriod: '3' });
});

test('a student of another district waits a few seconds at most, and with no answer goes in with every tool hidden', { timeout: 10_000 }, async (t) => {
  assert.ok(SCREENS_WAIT_MS >= 3000 && SCREENS_WAIT_MS <= 8000);
  const theirs = { features: { lmsSync: true }, gradebook: { name: 'A Book' }, settings: {} };
  assert.equal(await studentScreens(async () => ({ role: 'student', screens: theirs })), theirs, 'an answer in time is theirs');
  const hidden = await studentScreens(() => new Promise(() => {}), 20);
  assert.deepEqual(hidden.features, Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, false])), 'every switch there is, off');
  const { gradebook, settings } = resolveDistrictProfile({ districtId: 'a-new-district', data: { 'a-new-district': { name: 'A New District' } } });
  assert.deepEqual([hidden.gradebook.name, hidden.settings], [gradebook.name, { termName: settings.termName, passingScore: settings.passingScore }]);
  assert.deepEqual(await studentScreens(async () => { throw new Error('refused'); }), hidden, 'a refusal');
  assert.deepEqual(await studentScreens(() => { throw new Error('no function'); }), hidden, 'a question that could not be asked');
  assert.deepEqual(await studentScreens(async () => ({ role: 'student' })), hidden, 'an answer that names no tools');
  let answered;
  const slow = studentScreens(() => new Promise((resolve) => { answered = resolve; }), 20);
  assert.deepEqual(await slow, hidden);
  answered({ screens: theirs });
  assert.deepEqual(await slow, hidden, 'an answer after the wait changes nothing');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let inside = null;
  const unasked = studentScreens(() => new Promise(() => {})).then((screens) => { inside = screens; });
  t.mock.timers.tick(SCREENS_WAIT_MS - 1);
  await Promise.resolve();
  assert.equal(inside, null, 'not a moment sooner');
  t.mock.timers.tick(1);
  await unasked;
  assert.deepEqual(inside, hidden, 'the wait nobody names is SCREENS_WAIT_MS');
  t.mock.timers.reset();
  assert.doesNotMatch(JSON.stringify(wordsInAPage(hidden)), /TEAMS|Google Classroom/);
});

/** What a person reads of passes and grades. The modules start BEFORE the sign-in, as App.jsx does behind the sign-in screen. */
const wordsInAPage = (list, { on = true } = {}) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  globalThis.__SCREENS_FOLLOW_DISTRICT__ = ${on};
  const { describePracticePassUse } = await import('./src/platform/rewards/rewardWallet.js');
  const { rewardGuide } = await import('./src/platform/rewards/teacherRewardsModel.js');
  const { describeGradeMath } = await import('./src/platform/student/studentGradeCenterModel.js');
  const { describeWeeklyHistoryForStudent } = await import('./src/platform/mastery/progressPresentation.js');
  const { inDistrictWords } = await import('./src/platform/rewards/practicePassWords.js');
  const { REWARD_DEFINITIONS } = await import('./functions/shared/rewardGrants.mjs');
  globalThis.mathmasterDistrict = ${JSON.stringify(list)};
  const wallet = { payment: 'pass', practicePasses: { count: 2 }, classPoints: { balance: 0 } };
  const use = (teams) => describePracticePassUse({ wallet, assignmentTitle: 'Lines', teams });
  const pass = REWARD_DEFINITIONS.practicePass;
  console.log(JSON.stringify({
    uses: [use(null), use({ counts: false, sentence: 'Your class does not send grades to TEAMS.' }), use({ counts: true, sentence: 'In TEAMS this counts.' })],
    pass: globalThis.__SCREENS_FOLLOW_DISTRICT__ ? inDistrictWords(pass) : pass, guide: rewardGuide(),
    math: describeGradeMath({ score: 90, earnedWeight: 9, possibleWeight: 10, missing: 1 }),
    weeks: describeWeeklyHistoryForStudent({ weeks: [{ weekKey: '2027-01-11', closed: true, hasGoal: true, score: 80, gradeSource: 'mathmaster' }] }).rows,
  }));
`], { cwd: repo, encoding: 'utf8' }));

test('no word of a Practice Pass, a grade or a week names a tool the district does not have', () => {
  const none = { features: Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, false])), gradebook: { name: '' }, settings: {} };
  const theirs = wordsInAPage(none);
  assert.doesNotMatch(JSON.stringify(theirs), /TEAMS|Google Classroom/);
  assert.match(theirs.pass.studentHowToUse, /marked Excused\. Warm-Up, Classwork, and DOL still count\.$/);
  assert.deepEqual(theirs.uses.map((use) => [use.warning, use.effects.length]), [[null, 4], [null, 4], [null, 4]]);
  assert.match(theirs.math.lines.at(-1), /aren't in this MathMaster average\.$/);
  assert.equal(theirs.weeks[0].gradeNote, null);
  const before = wordsInAPage(null, { on: false });
  assert.match(JSON.stringify(before.pass), /counts as 100/);
  assert.match(before.math.lines.at(-1), /In Google Classroom, work with nothing done shows as Missing/);
  assert.equal(before.uses[1].warning, 'Your class does not send grades to TEAMS.');
  assert.deepEqual(wordsInAPage(null), before, 'on, for the current district');
  assert.deepEqual(wordsInAPage(none, { on: false }), before, 'off, whatever is left on the page');
});

test('the screens that draw those words read them when they are drawn', () => {
  const center = read('src/components/student/rewards/StudentRewardsCenter.jsx');
  assert.equal(center.match(/\(globalThis\.__SCREENS_FOLLOW_DISTRICT__ \? inDistrictWords\(PRACTICE_PASS\) : PRACTICE_PASS\)\.student/g)?.length, 2);
  assert.match(center, /globalThis\.__SCREENS_FOLLOW_DISTRICT__ && lacksGradebook\(\) \? 'You used a Practice Pass on these\. Their Practice is marked Excused\.'/);
  assert.match(read('src/components/student/rewards/UsePracticePassDialog.jsx'), /inDistrictWords\(PRACTICE_PASS\) : PRACTICE_PASS\)\.studentDescription/);
  assert.match(read('src/components/student/MyMathPathProgress.jsx'), /!\(globalThis\.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom\(\)\) && weekly\.rows\.some/);
  assert.match(read('src/components/student/MyMathPathApp.jsx'), /globalThis\.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom\(\) \? 'The student sees their past weekly goals and grades here\.'/);
});

/** What a teacher reads in the screens' own models: each asks when it is drawn. */
const teacherWords = (list, { on = true } = {}) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  globalThis.__SCREENS_FOLLOW_DISTRICT__ = ${on};
  const { districtIdSavedMessage } = await import('./src/platform/teacher/studentDistrictIdModel.js');
  const { EXPORT_STATUS, exportStatusLabel } = await import('./src/platform/gradeTransfer/gradeTransferHistory.js');
  const { shownGuides } = await import('./src/platform/teacher/guides/guideShelf.js');
  const { collectLessonLinks } = await import('./src/platform/preflight/lessonLinksPreflight.js');
  const { normalizeLessonPublishingIntentV5 } = await import('./src/platform/authoring/lessonPublishingIntent.js');
  globalThis.mathmasterDistrict = ${JSON.stringify(list)};
  const repairs = [];
  normalizeLessonPublishingIntentV5({}, { title: 'Lines' }, repairs);
  console.log(JSON.stringify({
    id: districtIdSavedMessage({ studentName: 'A Student', previousDistrictId: '1001', districtId: '1002' }),
    exported: exportStatusLabel({ status: EXPORT_STATUS.CHANGED, lastExportedAt: '2027-01-11T12:00:00Z', changedCount: 1, idOnlyChangedCount: 1, reidentifiedCount: 1 }),
    guide: shownGuides('preview').find((entry) => entry.id === 'assign-saved-lesson').wrong.map((line) => line.see),
    links: collectLessonLinks({ classroomIntegration: { additionalLinks: [{ title: 'Video https://video.example/c', url: 'https://video.example/a' }], assignmentPost: { instructions: 'See https://video.example/b' } } }),
    repairs,
  }));
`], { cwd: repo, encoding: 'utf8' }));

test('a teacher of a district without them reads nothing of TEAMS or Google Classroom', () => {
  const none = { features: Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, false])), gradebook: { name: '' }, settings: {} };
  const theirs = teacherWords(none);
  assert.doesNotMatch(JSON.stringify(theirs), /TEAMS|Classroom/);
  assert.match(theirs.id, /A file already exported still has 1001: export it again from Grade Export\.$/);
  assert.match(theirs.exported.detail, /export again to have the corrected ID in the file\.$/);
  assert.equal(theirs.guide.length, 2);
  assert.equal(theirs.links.length, 3);
  assert.equal(theirs.repairs.length, 1);
  const before = teacherWords(null, { on: false });
  assert.match(before.id, /remove any grade that landed under district ID 1001 in TEAMS\.$/);
  assert.match(before.exported.detail, /so TEAMS gets their grades under the corrected ID\.$/);
  assert.equal(before.guide.length, 3);
  assert.equal(before.repairs.length, 2);
  assert.deepEqual(teacherWords(null), before, 'on, for the current district');
  assert.deepEqual(teacherWords(none, { on: false }), before, 'off, whatever is left on the page');
});

/**
 * Every sentence below stays word for word where the district has the tool, and is the LAST part of `gate ? without : with`,
 * so a district without it reads the other one.
 */
test('the sentences a teacher reads on the screens ask the district first', () => {
  const T = 'src/components/teacher/';
  const gate = (what) => `globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacks${what}() ? `;
  for (const [file, what, words] of [
    ['src/AssignmentQuestionEditorBase.jsx', 'Classroom', 'MathMaster will queue Google Classroom to reconcile those grades'],
    ['src/app/teacher/TeacherWorkspace.jsx', 'Classroom', 'publish the saved Google Classroom post'],
    ['src/app/teacher/TeacherWorkspace.jsx', 'Classroom', 'grade or Classroom post changed.'],
    ['src/app/teacher/gradebookTabView.jsx', 'Classroom', 'Classroom and Grade Transfer wait.'],
    ['src/app/teacher/workspaceAssignmentActions.js', 'Classroom', 'with the new weights and queued Google Classroom'],
    ['src/app/teacher/workspaceAssignmentActions.js', 'Classroom', 'using the new question weights and queued Google Classroom'],
    [`${T}AssignmentContentUpgradeModal.jsx`, 'Classroom', 'Student work and Classroom links were preserved.'],
    [`${T}AssignmentContentUpgradeModal.jsx`, 'Classroom', 'attempts, and Classroom posts.'],
    [`${T}LessonPreflightModal.jsx`, 'Classroom', 'notes and Google Classroom publishing details are ready.'],
    [`${T}RecoveryUpgradeModal.jsx`, 'Classroom', 'due date or Classroom post changed.'],
    [`${T}RetroactiveAccommodationReview.jsx`, 'Classroom', 'Google Classroom sync has not been requested.'],
    [`${T}StudentSupportDashboard.jsx`, 'Gradebook', 'typed into TEAMS for that assignment.'],
    [`${T}TestCycleControls.jsx`, 'Classroom', 'one Google Classroom grade item.'],
    [`${T}TestCycleControls.jsx`, 'Classroom', 'and Google Classroom is updated on the same grade item.'],
    [`${T}TestCycleManagement.jsx`, 'Classroom', 'Google Classroom follows the recorded grade'],
    [`${T}caseReview/CaseGradebookTab.jsx`, 'Gradebook', '(TEAMS, Skyward or similar)'],
    [`${T}DistrictIdEditor.jsx`, 'Gradebook', 'DISTRICT_ID_COPY.districtIdHelp'],
    [`${T}StudentPersistenceRecoveryPanel.jsx`, 'Classroom', 'the final Google Classroom passback is released'],
    ['src/SignInAccess.jsx', 'Classroom', 'supports, and Classroom linkage records.'],
    ['src/components/admin/CombineAccountsDialog.jsx', 'Gradebook', '. Grade exports and TEAMS use this number.'],
    [`${T}LessonPreflightModal.jsx`, 'Classroom', 'Create the missing Google Classroom publishing metadata'],
    [`${T}LessonPreflightModal.jsx`, 'Classroom', 'ONLY lessonNotesPdf and classroomIntegration'],
    [`${T}LessonPreflightModal.jsx`, 'Classroom', 'Preserve any teacher-authored Classroom wording'],
    ['src/platform/caseReview/sisGradebookImport.js', 'Gradebook', 'grade export (a TEAMS upload file)'],
    ['src/platform/supportEvidence/supportEvidenceReport.js', 'Gradebook', 'a separate gradebook entry in TEAMS'],
    ['src/platform/teacher/testCycleTeacherRows.js', 'Classroom', '(and Google Classroom)'],
    ['src/platform/recovery/teacherRecoveryAudit.js', 'Classroom', 'sent on to Classroom and Grade Transfer.'],
  ]) {
    const lines = read(file).split('\n').filter((line) => line.includes(words));
    assert.equal(lines.length, 1, `${file}: ${words}`);
    const before = lines[0].slice(0, lines[0].indexOf(words));
    const asked = before.slice(before.lastIndexOf(gate(what)) + gate(what).length);
    assert.ok(before.includes(gate(what)), `${file}: ${words}`);
    assert.doesNotMatch(asked.split(' : ')[0], /TEAMS|Classroom/, `${file}: ${words}`);
    assert.ok(asked.includes(' : '), `${file}: ${words}`);
  }
  assert.match(read('src/platform/recovery/teacherRecoveryAudit.js'), /lacksClassroom\(\) \? recommendedActionFor\([^)]*\)\.replace\('Classroom and Grade Transfer wait', 'Grade Export waits'\) : recommendedActionFor\(/);
});

test('a two-column grade file is named without TEAMS where the district has none', () => {
  assert.match(read('src/components/teacher/caseReview/CaseGradebookTab.jsx'), /Read as: \{globalThis\.__SCREENS_FOLLOW_DISTRICT__ && lacksGradebook\(\) && layout\.layout === 'mathmaster-teams' \? 'MathMaster grade file' : LAYOUT_LABEL\[layout\.layout\]\}/);
});

test('without Google Classroom a teacher is offered no post, no topic and no sync', () => {
  const hidden = '{!(globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom()) && ';
  const preflight = read('src/components/teacher/LessonPreflightModal.jsx');
  for (const what of ['<div><strong>Classroom topic:', '<div><strong>Assignment post:', 'publishingIntent.classroomPackage?.resourcesPost?.enabled !== false && <div>', '(\n      <details style={{ ...fieldsetStyle, padding: 0 }}>']) assert.ok(preflight.includes(hidden + what), what);
  // The box's first two pieces are the sentence about the post; the other district's own stand in their place, and the rest follows.
  assert.match(preflight, /const NotesOnlyBox = [^\n]*\.\.\.\(lacksClassroom\(\)\n {2}\? \[createElement\('strong', null, 'Student notes\.'\), ' MathMaster saves the notes plan with this lesson\.[^\n]*, \.\.\.children\.slice\(2\)\]\n {2}: children\)\);/);
  assert.match(preflight, /const LessonPlanBox = globalThis\.__SCREENS_FOLLOW_DISTRICT__ \? NotesOnlyBox : 'div';/);
  assert.match(preflight, /<LessonPlanBox [^\n]*>\n {8}<strong>Google Classroom post and student notes\.<\/strong> MathMaster saves [^\n{]*\n {8}\{/);
  assert.match(preflight, /\{\(globalThis\.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom\(\) \? publishingIntent\.lessonResources\?\.notesPdf\?\.enabled : publishingIntent\.classroomPackage \|\| /);
  const review = read('src/components/teacher/RetroactiveAccommodationReview.jsx');
  for (const what of ['<p>Classroom sync:', '<p>Classroom delivery:']) assert.ok(review.includes(hidden + what), what);
  assert.match(review.slice(review.indexOf(`${hidden}<button`)).split('\n')[0], /Request Google Classroom sync<\/button>\}$/);
});

test('these texts lose only their part about Google Classroom', () => {
  // The Recovery report's sentences are the server's: the screen swaps the end of one, so that end must be the server's own words.
  const end = 'Classroom posts and gradebook columns are untouched, and no Classroom grade sync is requested.';
  const report = read('src/components/teacher/RecoveryUpgradeModal.jsx');
  assert.ok(report.includes(`{globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom() ? statement.replace('${end}', 'and gradebook columns are untouched.') : statement}`));
  const sentences = read('functions/shared/recoveryContentUpgrade.mjs').split('\n').filter((line) => line.includes('Classroom'));
  assert.equal(sentences.length, 1);
  assert.ok(sentences[0].includes(`'Due dates, class assignments, ${end}'`));
  // The notes request ends with the authoring rules, one text for every district: their one mention is taken out.
  const mention = 'must never be published to students or Google Classroom.';
  const rules = buildContractSlice({ sections: CONTRACT_SLICES.publishingPackage, courseId: null });
  assert.equal(rules.split(mention).length, 2);
  assert.doesNotMatch(rules.replace(' or Google Classroom.', '.'), /Classroom|TEAMS/);
  assert.match(read('src/components/teacher/LessonPreflightModal.jsx'), /globalThis\.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom\(\) \? rules\.replace\(' or Google Classroom\.', '\.'\) : rules,/);
  // What a teacher's list of refused Late Passes says when it could not be read.
  globalThis.__SCREENS_FOLLOW_DISTRICT__ = true;
  try {
    const failed = () => latePassListStatus({ makeups: { status: READ.FAILED }, teams: { status: READ.FAILED } }).failed;
    assert.deepEqual(failed(), ["this class's TEAMS make-up rules", "this class's TEAMS marking-period dates"]);
    globalThis.mathmasterDistrict = { features: { gradebookSync: false } };
    assert.deepEqual(failed(), ["this class's make-up rules", "this class's marking-period dates"]);
  } finally { delete globalThis.__SCREENS_FOLLOW_DISTRICT__; delete globalThis.mathmasterDistrict; }
  // Two accounts made one: what stays with the retired one.
  assert.match(read('src/components/admin/CombineAccountsDialog.jsx'), /\{!\(globalThis\.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom\(\)\) && <> and \{stays\.classroomRosterLinks \|\| 0\} Google Classroom link/);
});
