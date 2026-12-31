// A DISTRICT WITHOUT TEAMS, WALKED THROUGH
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, sections 2.3
// and 2.4).
//
// A made-up district: no gradebook system, so its gradebook is the file
// export (`csv-export`); no family messaging system; rosters read from files
// in report mode; the discipline tracker on. This walks what its teachers
// would be offered in the new teacher view and holds that it hangs together:
//
//   - its profile validates;
//   - its places are the core ones, with MathMaster's own grade files where a
//     gradebook sync would be, and no screen, Find result or Home card for
//     anything it does not have;
//   - no vendor's name is on anything it is shown;
//   - the server refuses what its switches say it does not have, and
//     "Message a family" offers email alone;
//   - its gradebook connector writes its grade file.
//
// WHAT THIS DOES NOT COVER, because it is not built:
//   - the Grade Export screen's own text and the manifest in its zip still
//     say "TEAMS" (the design document, section 2.4);
//   - the Google Classroom screens are not gated for a district with no LMS
//     (another lane's work), so nothing here is said about that tab;
//   - a district is not usable on this deployment by adding a profile
//     (tenancy). This is the profile, checked ahead of time.

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { districtConnectors } from '../../functions/shared/districtConnectorCatalog.mjs';
import { DISTRICT_FEATURE_FUNCTIONS, DistrictFeatureOffError, assertDistrictFeatureOn, standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';
import { DISTRICT_FEATURES, DISTRICT_FEATURE_IDS, NO_CONNECTOR, buildDistrictProfile, districtConnectorId, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_SCREENS, districtScreenOn, teacherTabOn } from '../../src/platform/district/districtProfile.js';
import { districtWords } from '../../src/platform/teacher/nextView/districtWords.js';
import { buildHomeJobs } from '../../src/platform/teacher/nextView/homeModel.js';
import { ALL_TEACHER_PLACES, PHONE_BAR_PLACES, findScreens, hasScreen, landingTabFor, teacherPlacesFor } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

/** The made-up district. Everything it does not say is the platform default. */
const DISTRICT = buildDistrictProfile('made-up-district', {
  name: 'Made-up District',
  shortName: 'Made-up',
  state: 'TX',
  gradebook: { adapter: 'csv-export' },
  rostering: { source: 'roster-file' },
  features: { disciplineTracker: true },
});
const PLACES = teacherPlacesFor(DISTRICT.features);
const place = (id) => PLACES.find((entry) => entry.id === id);
const labelsOf = (id) => place(id).tabs.map((entry) => entry.label);
// A vendor's name, or the current district's own word for its gradebook.
const A_VENDOR = /TEAMS|Frontline|SchoolStatus/i;
// The Classroom tab is another lane's to gate; this walkthrough says nothing about it either way.
const NOT_THIS_WALKTHROUGH = new Set(['classroom']);

test('the district\'s profile validates: a file export for a gradebook, no messaging, no LMS, rosters from files in report mode', () => {
  assert.deepEqual(districtConnectors.districtProblems(DISTRICT), []);
  assert.doesNotThrow(() => districtConnectors.validateDistrict(DISTRICT));
  assert.deepEqual(['gradebook', 'messaging', 'lms', 'rostering', 'identity'].map((slot) => districtConnectorId(slot, DISTRICT)), ['csv-export', NO_CONNECTOR, NO_CONNECTOR, 'roster-file', 'google']);
  assert.equal(DISTRICT.rostering.mode, 'report');
  // What it has on is exactly what it can have: the one switch that needs no outside system.
  assert.deepEqual(DISTRICT_FEATURE_IDS.filter((feature) => districtConnectors.featureAvailable(feature, DISTRICT)), ['disciplineTracker']);
  // And it could not have more: each feature that needs an outside system is refused in its profile.
  for (const [feature, { requires }] of Object.entries(DISTRICT_FEATURES)) {
    if (!requires) continue;
    const asked = () => districtConnectors.validateDistrict(buildDistrictProfile('made-up-district', { gradebook: { adapter: 'csv-export' }, features: { [feature]: true } }));
    // Family messaging and the LMS have no connector at all here, so the profile itself is refused; the rest by the file export.
    assert.throws(asked, /does not fit the registered connectors|needs a family messaging connector|needs a learning management system connector/, feature);
  }
});

test('its places: every core place, grade files where a sync would be, Conduct because it has the tracker, and no Failure notices', () => {
  assert.deepEqual(PLACES.map((entry) => entry.label), ['Home', 'Class', 'Grading', 'Grade export', 'Families', 'Students', 'Plan', 'Setup']);
  assert.deepEqual(place('teams').tabs.map((entry) => [entry.key, entry.label]), [['gradeTransfer', 'Files (CSV)']]);
  assert.deepEqual(labelsOf('class'), ['Class page', 'Attendance', 'Conduct', 'Live Challenge']);
  assert.deepEqual(labelsOf('families'), ['Contact', 'Points & passes']);
  // Everything the current district has beyond this is a screen of a system this district does not have.
  const here = new Set(PLACES.flatMap((entry) => entry.tabs.map((tab) => tab.key)));
  const lost = ALL_TEACHER_PLACES.flatMap((entry) => entry.tabs).filter((tab) => !here.has(tab.key));
  // (Google Classroom among them since the LMS switch: this district has no LMS, so it has no Classroom tab.)
  assert.deepEqual(lost.map((tab) => tab.key).sort(), ['classroom', 'gradeTransfer:differences', 'gradeTransfer:files', 'gradeTransfer:gradebook', 'gradeTransfer:outlook', 'gradeTransfer:routes', 'parentContacts:failureNotices']);
  // Places it shares with the current district are the same places, tab for tab (less the Classroom tab, which it has no LMS for).
  for (const id of ['home', 'grading', 'students', 'plan', 'setup']) {
    const whole = ALL_TEACHER_PLACES.find((entry) => entry.id === id);
    assert.deepEqual(place(id), { ...whole, tabs: whole.tabs.filter((tab) => tab.key !== 'classroom') }, id);
  }
});

test('every place opens on a screen it has, the phone\'s bar has its four, and a link to a screen it lacks is not offered', () => {
  for (const entry of PLACES) {
    assert.ok(entry.tabs.length > 0, `${entry.label} has a screen`);
    assert.ok(entry.tabs.some((tab) => tab.view === null), `${entry.label} opens on a tab, not on a view of a tab it no longer has`);
  }
  PHONE_BAR_PLACES.forEach((id) => assert.ok(place(id), `the phone's bar: ${id}`));
  assert.equal(landingTabFor('teams', {}), 'gradeTransfer');
  assert.equal(hasScreen('gradeTransfer', null, PLACES), true);
  assert.equal(hasScreen('discipline', null, PLACES), true);
  for (const [tab, view] of [['gradeTransfer', 'differences'], ['gradeTransfer', 'routes'], ['gradeTransfer', 'outlook'], ['gradeTransfer', 'gradebook'], ['parentContacts', 'failureNotices']]) {
    assert.equal(hasScreen(tab, view, PLACES), false, `${tab}:${view}`);
  }
});

test('no vendor\'s name is on anything it is shown: not a place, a tab, a word Find answers to, or the district\'s own words', () => {
  for (const entry of PLACES) {
    assert.doesNotMatch(entry.label, A_VENDOR, entry.id);
    for (const tab of entry.tabs.filter((candidate) => !NOT_THIS_WALKTHROUGH.has(candidate.id))) {
      assert.doesNotMatch(`${tab.label} ${tab.keywords}`, A_VENDOR, `${entry.label} / ${tab.label}`);
    }
  }
  // The words the new view takes from the district: a plain word for a gradebook it has no name for, and the platform's defaults.
  assert.deepEqual(districtWords(DISTRICT), { gradebookName: 'Gradebook', termName: 'marking period', passingGrade: 70 });
  // A district that calls its gradebook something is shown its own word, never another district's.
  const named = buildDistrictProfile('made-up-district', { gradebook: { adapter: 'csv-export', name: 'Skyward' } });
  assert.equal(districtWords(named).gradebookName, 'Skyward');
  assert.notEqual(districtWords(DISTRICT).gradebookName, districtWords(resolveDistrictProfile()).gradebookName);
});

test('Find reaches what it has and nothing it does not', () => {
  const found = (query) => findScreens(query, { places: PLACES }).map((entry) => entry.key);
  assert.equal(found('csv')[0], 'gradeTransfer');
  assert.equal(found('grade export')[0], 'gradeTransfer');
  assert.equal(found('dress code')[0], 'discipline');
  assert.equal(found('attendance')[0], 'attendanceHistory');
  assert.equal(found('message a family')[0], 'parentContacts');
  for (const query of ['teams', 'sync', 'differences', 'make-up rules', 'outlook', 'failure notices', 'extra credit']) assert.deepEqual(found(query), [], query);
});

test('Home: the four daily jobs, with a grade files card where the sync\'s would be and no failure notices on the families card', () => {
  const day = { inSession: [], next: null };
  // Even handed a sync's numbers, a district with no sync is shown none of them.
  const jobs = buildHomeJobs({ day, teams: { line: '2 classes need you', status: 'attention', count: 2, attention: ['c1', 'c2'] }, switches: DISTRICT.features });
  assert.deepEqual(jobs.map((job) => job.id), ['class', 'grading', 'teams', 'families']);
  const files = jobs.find((job) => job.id === 'teams');
  assert.deepEqual([files.label, files.line, files.count, files.status, files.target], ['Grade export', 'Grade files (CSV)', 0, 'ready', { tab: 'gradeTransfer' }]);
  const families = jobs.find((job) => job.id === 'families');
  assert.equal(families.hint, 'Contact, Class Points, passes');
  for (const job of jobs) assert.doesNotMatch(`${job.label} ${job.line} ${job.hint}`, /TEAMS|sync|failure notice|2 classes/i, job.id);
  // Every card opens a screen the district has.
  for (const job of jobs.filter((entry) => entry.target.tab)) assert.equal(hasScreen(job.target.tab, null, PLACES), true, job.id);
});

test('the classic view and the extension bridges follow the same switches: the tracker is there, nothing of a sync is installed', () => {
  const expected = { 'teacher.discipline': true };
  for (const screen of Object.keys(DISTRICT_SCREENS)) assert.equal(districtScreenOn(screen, DISTRICT), expected[screen] === true, screen);
  assert.equal(teacherTabOn('discipline', DISTRICT), true);
  for (const tab of ['home', 'grades', 'gradeTransfer', 'parentContacts', 'students', 'assignments']) assert.equal(teacherTabOn(tab, DISTRICT), true, `${tab} is core`);
});

test('the server refuses what the district does not have, and "Message a family" offers email alone', async () => {
  const restore = standInDistrictFeaturesForTest(DISTRICT.features);
  try {
    for (const feature of DISTRICT_FEATURE_IDS) {
      if (DISTRICT.features[feature]) assert.doesNotThrow(() => assertDistrictFeatureOn(feature), feature);
      else assert.throws(() => assertDistrictFeatureOn(feature), (error) => error instanceof DistrictFeatureOffError && error.code === 'failed-precondition', feature);
    }
    // Every function that exists only for a feature it lacks is behind one of those refusals.
    const refusedFunctions = DISTRICT_FEATURE_IDS.filter((feature) => !DISTRICT.features[feature]).flatMap((feature) => DISTRICT_FEATURE_FUNCTIONS[feature]);
    for (const name of ['teamsSyncStep', 'publishTeamsSyncTargets', 'getMyTeamsGrades', 'queueTeamsNotices', 'queueFamilyMessages']) assert.ok(refusedFunctions.includes(name), name);
    assert.equal(refusedFunctions.some((name) => DISTRICT_FEATURE_FUNCTIONS.disciplineTracker.includes(name)), false, 'and the tracker\'s functions are not');

    // "Message a family" is core. Its text channel rides a messaging system this district does not have.
    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
    const outreach = createRequire(path.join(repoRoot, 'functions/index.js'))('./lib/familyOutreach.js');
    const empty = { exists: false, data: () => undefined, docs: [], empty: true, size: 0, forEach: () => {} };
    const query = { where: () => query, orderBy: () => query, limit: () => query, select: () => query, get: async () => empty, doc: () => ({ get: async () => empty, collection: () => query }) };
    const opened = await outreach.openOutreach({ db: { collection: () => query, getAll: async () => [] }, teacherEmail: 'teacher@example.test', nowMs: Date.UTC(2026, 11, 10, 18) });
    assert.deepEqual(opened.district.channels.map((channel) => channel.id), ['email']);
  } finally {
    restore();
  }
});

test('its gradebook connector writes its grade file, and says plainly what it cannot do', () => {
  const gradebook = districtConnectors.forDistrict('gradebook', DISTRICT);
  assert.deepEqual(gradebook.operations.gradeFile([{ sisStudentId: '1500123', grade: 92 }, { sisStudentId: '1500456', grade: 71 }], DISTRICT.gradebook), {
    text: 'Student ID,Grade\r\n1500123,92\r\n1500456,71\r\n', extension: 'csv', mediaType: 'text/csv',
  });
  assert.deepEqual(gradebook.capabilities, { gradeFiles: true, gradePassback: false, gradeReadback: false, attendanceRead: false, familyEmail: false, transport: 'file' });
  assert.doesNotMatch(gradebook.label, A_VENDOR);
  assert.deepEqual(gradebook.operations.attendanceCodes(DISTRICT.gradebook), {});
  // Its rosters: files are read and reported on, and people still keep the roster.
  const rostering = districtConnectors.forDistrict('rostering', DISTRICT);
  assert.equal(rostering.operations.rosterAuthority(DISTRICT.rostering), 'manual');
  assert.equal(rostering.capabilities.canApply, false);
});

test('the current district is not this district: it keeps every place and every switch it has', () => {
  const current = resolveDistrictProfile();
  assert.deepEqual(teacherPlacesFor(current.features), ALL_TEACHER_PLACES);
  assert.equal(districtConnectorId('gradebook', current), 'frontline-teams');
  // Every switch, but recommendations and studentGoals: off for every district until the owner turns them on (districtProfile.test.mjs).
  for (const feature of DISTRICT_FEATURE_IDS) assert.equal(current.features[feature], !['recommendations', 'studentGoals'].includes(feature), feature);
});
