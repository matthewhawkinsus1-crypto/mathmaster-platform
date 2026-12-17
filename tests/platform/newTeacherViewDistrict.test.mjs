// THE NEW TEACHER VIEW SHOWS A DISTRICT ONLY WHAT IT HAS
// (docs/architecture/district-plugins.md; decision log 2026-12-09, Q9).
//
// The gradebook place, the Conduct tab and Failure notices exist only for a
// district with the feature. The places are built from the district's
// switches (teacherPlaces.js teacherPlacesFor), and the three things outside
// the places (Home's card and its read, the Contact screen's link, the screen
// chooser) ask the places.
//
//   - the current district has every switch on: its places are every place,
//     so nothing it sees changes;
//   - a district with a switch off has no tab, no Find result and no card for
//     it, and what is left still works (a place keeps a first tab, the
//     gradebook place becomes MathMaster's own grade files).
//
// The words on those screens that are the district's (what it calls its
// gradebook, a term, the pass mark) come from its profile.

import { LATER_DISTRICT_SWITCHES } from '../../src/platform/district/districtLaterScreens.js';
import { SERVER_ASKED_SWITCHES } from './helpers/serverAskedSwitches.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { executableSource } from './helpers/sourceContract.mjs';
import { DISTRICT_FEATURE_IDS, currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { PLATFORM_DEFAULT_PROFILE, buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { CURRENT_DISTRICT_SWITCHES } from '../../src/platform/district/districtProfile.js';
import { DISTRICT_WORDS, districtWords } from '../../src/platform/teacher/nextView/districtWords.js';
import { buildHomeJobs } from '../../src/platform/teacher/nextView/homeModel.js';
import {
  ALL_TEACHER_PLACES, NEW_VIEW_TABS, PHONE_BAR_PLACES, TEACHER_PLACES, districtSwitchOn, findScreens, hasScreen, landingTabFor, screenKey, teacherPlacesFor,
} from '../../src/platform/teacher/nextView/teacherPlaces.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const allOn = Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, true]));
const without = (...features) => ({ ...allOn, ...Object.fromEntries(features.map((id) => [id, false])) });
const keysOf = (places) => places.flatMap((place) => place.tabs.map((entry) => entry.key));
const place = (places, id) => places.find((entry) => entry.id === id);

test('the current district has every place and every screen: nothing it sees changes', () => {
  assert.deepEqual(TEACHER_PLACES, ALL_TEACHER_PLACES);
  assert.deepEqual(teacherPlacesFor(currentDistrictFeatures()), ALL_TEACHER_PLACES);
  assert.deepEqual(teacherPlacesFor(CURRENT_DISTRICT_SWITCHES), ALL_TEACHER_PLACES);
  assert.equal(place(TEACHER_PLACES, 'teams').label, 'TEAMS');
  assert.equal(place(TEACHER_PLACES, 'teams').tabs.length, 6);
  assert.ok(hasScreen('discipline') && hasScreen('parentContacts', 'failureNotices') && hasScreen('gradeTransfer', 'differences'));
});

test('a screen that names a feature names a real one, and every place a district can lose keeps the address', () => {
  const featured = [...ALL_TEACHER_PLACES, ...ALL_TEACHER_PLACES.flatMap((entry) => entry.tabs)].filter((entry) => entry.feature);
  assert.deepEqual([...new Set(featured.map((entry) => entry.feature))].sort(), ['disciplineTracker', 'failureNotices', 'gradebookSync', 'lmsSync']);
  featured.forEach((entry) => assert.ok(DISTRICT_FEATURE_IDS.includes(entry.feature), `${entry.label}: ${entry.feature}`));
  // What stands in for a place whose feature is off is made of the same tabs, so no address is added.
  ALL_TEACHER_PLACES.filter((entry) => entry.without).forEach((entry) => {
    entry.without.tabs.forEach((tab) => assert.ok(entry.tabs.some((own) => own.id === tab.id), `${entry.id}: ${tab.id}`));
    assert.ok(entry.without.tabs.some((tab) => tab.view === null), `${entry.id} opens on a tab, not on a view of a tab it no longer has`);
  });
});

test('a district without the gradebook sync has the grade files under a plain name, and none of the sync\'s screens', () => {
  const places = teacherPlacesFor(without('gradebookSync'));
  const gradebook = place(places, 'teams');
  assert.equal(gradebook.label, 'Grade export');
  assert.doesNotMatch(JSON.stringify(gradebook), /TEAMS/, 'no vendor\'s name is left on the place');
  assert.deepEqual(gradebook.tabs.map((entry) => [entry.key, entry.label]), [['gradeTransfer', 'Files (CSV)']]);
  assert.equal(landingTabFor('teams', {}), 'gradeTransfer');
  ['differences', 'routes', 'outlook', 'gradebook', 'files'].forEach((view) => assert.equal(hasScreen('gradeTransfer', view, places), false, view));
  assert.equal(hasScreen('gradeTransfer', null, places), true);
  // Find reaches the files, and no longer the sync.
  assert.equal(findScreens('csv', { places })[0]?.key, 'gradeTransfer');
  assert.deepEqual(findScreens('differences', { places }), []);
  assert.deepEqual(findScreens('make-up rules', { places }), []);
  // Every other place is as it was, and the phone's bar still has its four.
  assert.deepEqual(places.filter((entry) => entry.id !== 'teams'), ALL_TEACHER_PLACES.filter((entry) => entry.id !== 'teams'));
  PHONE_BAR_PLACES.forEach((id) => assert.ok(place(places, id), id));
});

test('a district without the discipline tracker has no Conduct tab; without failure notices, no Failure notices', () => {
  const noConduct = teacherPlacesFor(without('disciplineTracker'));
  assert.equal(hasScreen('discipline', null, noConduct), false);
  assert.deepEqual(place(noConduct, 'class').tabs.map((entry) => entry.label), ['Class page', 'Attendance', 'Live Challenge']);
  assert.deepEqual(findScreens('dress code', { places: noConduct }), []);
  assert.equal(findScreens('dress code')[0]?.key, 'discipline');

  const noNotices = teacherPlacesFor(without('failureNotices'));
  assert.equal(hasScreen('parentContacts', 'failureNotices', noNotices), false);
  assert.equal(hasScreen('parentContacts', null, noNotices), true, 'Contact stays');
  assert.deepEqual(place(noNotices, 'families').tabs.map((entry) => entry.label), ['Contact', 'Points & passes']);
  assert.deepEqual(findScreens('failure notices', { places: noNotices }).filter((entry) => entry.key === 'parentContacts:failureNotices'), []);

  // Each switch removes only its own screens.
  assert.deepEqual(keysOf(noConduct), keysOf(ALL_TEACHER_PLACES).filter((key) => key !== 'discipline'));
  assert.deepEqual(keysOf(noNotices), keysOf(ALL_TEACHER_PLACES).filter((key) => key !== 'parentContacts:failureNotices'));
  // A district with no LMS: Setup has no tab for one, Find does not reach it, and the rest of Setup stays.
  const noLms = teacherPlacesFor(without('lmsSync'));
  assert.deepEqual(keysOf(noLms), keysOf(ALL_TEACHER_PLACES).filter((key) => key !== 'classroom'));
  assert.equal(hasScreen('classroom', null, noLms), false);
  assert.equal(hasScreen('classroom'), true, 'the current district has it, as it always did');
  assert.deepEqual(findScreens('google classroom', { places: noLms }), []);
  assert.ok(findScreens('google classroom').some((entry) => entry.tabId === 'classroom'));
  assert.deepEqual(place(noLms, 'setup').tabs.map((entry) => entry.id), place(ALL_TEACHER_PLACES, 'setup').tabs.map((entry) => entry.id).filter((id) => id !== 'classroom'));
});

test('a district with no switch on still has every core screen, and only `true` turns a switch on', () => {
  const core = teacherPlacesFor({});
  assert.deepEqual(core.map((entry) => entry.label), ['Home', 'Class', 'Grading', 'Grade export', 'Families', 'Students', 'Plan', 'Setup']);
  const lost = keysOf(ALL_TEACHER_PLACES).filter((key) => !keysOf(core).includes(key));
  // (Setup's tab for the district's LMS went with lmsSync: priorities item 18.)
  assert.deepEqual(lost.sort(), ['classroom', 'discipline', 'gradeTransfer:differences', 'gradeTransfer:files', 'gradeTransfer:gradebook', 'gradeTransfer:outlook', 'gradeTransfer:routes', 'parentContacts:failureNotices']);
  assert.deepEqual(teacherPlacesFor({ gradebookSync: 'yes', disciplineTracker: 1, failureNotices: {} }), core);
  assert.deepEqual(teacherPlacesFor(PLATFORM_DEFAULT_PROFILE.features), core, 'a new district\'s profile');
  core.forEach((entry) => entry.tabs.forEach((tab) => assert.equal(tab.key, screenKey(tab.id, tab.view))));
  // The module's own lists are the current district's.
  assert.ok(NEW_VIEW_TABS.includes('discipline'));
});

test('districtSwitchOn answers for the district, and a misspelt switch is a programming error', () => {
  // The new view reads the first-load copy of the switches. A switch that only
  // a later-loaded screen asks about is not in the copy (it is read through
  // districtLaterScreens.js), and asking for it here is refused, not answered "off".
  // A switch whose screens ask the server (SERVER_ASKED_SWITCHES, the restroom pass) is not in the copy either,
  // and is refused the same way.
  const laterOnly = [...Object.keys(LATER_DISTRICT_SWITCHES), ...Object.keys(SERVER_ASKED_SWITCHES)];
  assert.ok(laterOnly.includes('aiAssist') && laterOnly.includes('pilotReport') && laterOnly.includes('restroomPass'));
  DISTRICT_FEATURE_IDS.filter((id) => !laterOnly.includes(id)).forEach((id) => assert.equal(districtSwitchOn(id), currentDistrictFeatures()[id] === true, id));
  laterOnly.forEach((id) => assert.throws(() => districtSwitchOn(id), /Unknown feature switch/, id));
  assert.equal(districtSwitchOn('gradebookSync', without('gradebookSync')), false);
  assert.equal(districtSwitchOn('gradebookSync', { gradebookSync: 'yes' }), false);
  assert.throws(() => districtSwitchOn('gradbookSync'), /Unknown feature switch/);
});

test('Home\'s gradebook card: the sync\'s for a district with it, the grade files\' without it', () => {
  const day = { inSession: [], next: null };
  const teams = { line: '2 classes need you', status: 'attention', count: 2, attention: ['c1', 'c2'] };
  const withSync = buildHomeJobs({ day, teams }).find((job) => job.id === 'teams');
  assert.deepEqual([withSync.label, withSync.line, withSync.count], ['TEAMS', '2 classes need you', 2]);
  assert.deepEqual(withSync.target, { tab: 'gradeTransfer', allClasses: true });

  const jobs = buildHomeJobs({ day, teams, switches: without('gradebookSync') });
  const filesOnly = jobs.find((job) => job.id === 'teams');
  assert.deepEqual([filesOnly.label, filesOnly.count, filesOnly.status], ['Grade export', 0, 'ready']);
  assert.deepEqual(filesOnly.target, { tab: 'gradeTransfer' });
  assert.doesNotMatch(`${filesOnly.label} ${filesOnly.line} ${filesOnly.hint}`, /TEAMS|sync|2 classes/i, 'nothing of a sync the district does not have');
  assert.deepEqual(jobs.map((job) => job.id), buildHomeJobs({ day, teams }).map((job) => job.id), 'still the four daily jobs');

  // Families' card names failure notices only for a district that has them.
  const families = (switches) => buildHomeJobs({ day, ...(switches ? { switches } : {}) }).find((job) => job.id === 'families');
  assert.match(families().hint, /failure notices/);
  assert.match(families().line, /failure notices/);
  assert.doesNotMatch(`${families(without('failureNotices')).hint} ${families(without('failureNotices')).line}`, /failure notice/i);
  assert.match(families(without('failureNotices')).hint, /Contact/);
});

test('Home asks the server about the sync only for a district that has it', () => {
  const home = read('src/components/teacher/next/NewTeacherHome.jsx');
  // The read is given no class when the switch is off, and the hook asks nothing for no class.
  assert.match(home, /useTeamsSyncStates\(\s*districtSwitchOn\('gradebookSync'\)\s*\?\s*syncClassIds\s*:\s*NO_CLASS_IDS\s*\)/);
  assert.match(home, /const NO_CLASS_IDS = Object\.freeze\(\[\]\)/);
  const hook = read('src/components/teacher/next/useTeamsSyncStates.js');
  assert.match(hook, /if \(!key\) return undefined;/, 'no class, no request');
  assert.match(hook, /if \(!key\) return \{ status: 'none', results: \[\] \};/);
});

test('the Contact screen links to Failure notices, and the view opens it, only when the district\'s places have it', () => {
  const contact = read('src/components/teacher/next/FamiliesContact.jsx');
  assert.match(contact, /\{hasScreen\('parentContacts', 'failureNotices'\) && <button [^\n]*onOpenTab\('parentContacts', 'failureNotices'\)[^\n]*>Failure notices<\/button>\}/);
  assert.equal((contact.match(/onOpenTab\('parentContacts', 'failureNotices'\)/g) || []).length, 1, 'the one link, behind the one gate');
  const screens = read('src/app/teacher/newViewScreens.jsx');
  assert.match(screens, /if \(teacherTab === 'parentContacts'\) return view === 'failureNotices' && hasScreen\('parentContacts', 'failureNotices'\) \? 'failureNotices' : 'contact';/);
});

test('the district\'s words on the new view are its profile\'s, and another district\'s are its own', () => {
  const profile = resolveDistrictProfile();
  assert.deepEqual(DISTRICT_WORDS, { gradebookName: profile.gradebook.name, termName: profile.settings.termName, passingGrade: profile.settings.passingScore });
  // What the new view said before the words were the profile's.
  assert.deepEqual(DISTRICT_WORDS, { gradebookName: 'TEAMS', termName: 'marking period', passingGrade: 70 });
  assert.ok(Object.isFrozen(DISTRICT_WORDS));
  const other = buildDistrictProfile('north-district', {
    name: 'North District', gradebook: { adapter: 'frontline-teams', origin: 'https://gradebook.example.org', name: 'Gradebook Plus', capabilities: profile.gradebook.capabilities },
    settings: { termName: 'six weeks', passingScore: 65 },
  });
  assert.deepEqual(districtWords(other), { gradebookName: 'Gradebook Plus', termName: 'six weeks', passingGrade: 65 });
  // A district with no gradebook system has a plain word, never another district's.
  assert.deepEqual(districtWords(buildDistrictProfile('plain-district', {})), { gradebookName: 'Gradebook', termName: 'marking period', passingGrade: 70 });
});
