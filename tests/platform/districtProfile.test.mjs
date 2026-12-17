// The district profile: platform defaults, a district's overrides laid over
// them, validation that fails closed, and the resolver
// (functions/shared/districtProfile.mjs; docs/architecture/district-plugins.md).

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  DISTRICT_FEATURES, DISTRICT_FEATURE_IDS, DISTRICT_SLOT_IDS, DISTRICT_SLOTS, DistrictProfileError, NO_CONNECTOR, PLATFORM_DEFAULT_PROFILE,
  buildDistrictProfile, districtConnectorId, districtFeatureOn, districtProfileProblems, districtSetting, mergeDistrictProfile,
  resolveDistrictProfile, validateDistrictProfile,
} from '../../functions/shared/districtProfile.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { CURRENT_DISTRICT_SWITCHES, DISTRICT_SCREENS, districtScreenOn, teacherTabOn } from '../../src/platform/district/districtProfile.js';
import { LATER_DISTRICT_SCREENS, LATER_DISTRICT_SWITCHES } from '../../src/platform/district/districtLaterScreens.js';
import { SERVER_ASKED_SWITCHES } from './helpers/serverAskedSwitches.mjs';
import { ALL_TEACHER_PLACES } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import * as lightFeatures from '../../functions/shared/districtFeatures.mjs';
import { SCHOOL_TIME_ZONE } from '../../functions/shared/sectionDeadline.mjs';
import { DEFAULT_PASSING_SCORE } from '../../functions/shared/testCyclePolicy.mjs';
import { DEFAULT_PERIODS } from '../../functions/shared/classModel.mjs';

const problemsOf = (overrides) => districtProfileProblems(mergeDistrictProfile(overrides));

/* ---------------------------------------------------------------- defaults */

test('a district with an empty profile is valid and gets the platform defaults: grade files for a gradebook, no other outside system, every optional feature off', () => {
  const profile = buildDistrictProfile('empty-district', {});
  assert.equal(profile.id, 'empty-district');
  assert.deepEqual(problemsOf({}), []);
  for (const slot of ['messaging', 'lms', 'lockdown']) assert.equal(districtConnectorId(slot, profile), NO_CONNECTOR, `${slot} has no connector by default`);
  // The owner's decision 8 (2026-12-10): a new district gets the grade file export.
  assert.equal(districtConnectorId('gradebook', profile), 'csv-export');
  assert.equal(districtConnectorId('identity', profile), 'google');
  assert.equal(profile.identity.pinSignInEnabled, true);
  assert.equal(districtConnectorId('rostering', profile), 'manual');
  assert.equal(profile.gradebook.capabilities, null);
  assert.deepEqual(profile.gradebook.attendanceCodes, {});
  for (const feature of DISTRICT_FEATURE_IDS) assert.equal(districtFeatureOn(feature, profile), false, `${feature} is off unless a district turns it on`);
});

test('every slot names its implementation under one known key, and every feature that needs a slot names a real one', () => {
  assert.deepEqual(DISTRICT_SLOT_IDS, ['identity', 'rostering', 'gradebook', 'messaging', 'lms', 'lockdown']);
  for (const slot of DISTRICT_SLOT_IDS) assert.equal(typeof PLATFORM_DEFAULT_PROFILE[slot][DISTRICT_SLOTS[slot].key], 'string');
  for (const [feature, { requires }] of Object.entries(DISTRICT_FEATURES)) {
    assert.ok(requires === null || DISTRICT_SLOT_IDS.includes(requires), `${feature} requires a known slot or none`);
    assert.equal(PLATFORM_DEFAULT_PROFILE.features[feature], false);
  }
});

test('each setting default is the value the platform uses today, so routing a constant through the profile changes nothing', () => {
  // Until a constant is read from the profile, this holds the two together.
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.timeZone, SCHOOL_TIME_ZONE);
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.passingScore, DEFAULT_PASSING_SCORE);
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.periodsPerDay, DEFAULT_PERIODS.length);
  // The district's words default to none, and a term to what the platform's own screens call one.
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.termName, 'marking period');
  // A class period is a "period" ("Period 3", classModel.mjs's DEFAULT_PERIODS); a district may name it otherwise.
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.periodName, 'period');
  assert.ok(DEFAULT_PERIODS.every((label) => label.toLowerCase().startsWith(`${PLATFORM_DEFAULT_PROFILE.settings.periodName} `)));
  assert.deepEqual(problemsOf({ settings: { periodName: 'block' } }), []);
  assert.deepEqual([PLATFORM_DEFAULT_PROFILE.shortName, PLATFORM_DEFAULT_PROFILE.gradebook.name], ['', '']);
  assert.deepEqual(problemsOf({ shortName: 'North', gradebook: { adapter: 'some-sis', name: 'Gradebook Plus' }, settings: { termName: 'six weeks' } }), []);
  assert.equal(districtSetting('timeZone'), SCHOOL_TIME_ZONE, 'the current district keeps the platform\'s time zone');
  // What a family is told the gradebook is: the words "Message a family" has always used (familyOutreach.test.mjs ties the two).
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.familyGradebookName, 'the gradebook');
  assert.match(problemsOf({ settings: { familyGradebookName: '' } }).join(' '), /familyGradebookName must be text/);
  assert.deepEqual(problemsOf({ settings: { familyGradebookName: 'Family Access' } }), []);
  // A district's own conduct form: none by default (the tracker then posts
  // nowhere). The current district has one, and it is the only setting it
  // overrides (disciplineTracker.test.mjs pins it to what the program held).
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.disciplineForm, null);
  assert.equal(buildDistrictProfile('plain-district', {}).settings.disciplineForm, null);
  assert.deepEqual(Object.keys(DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID].settings), ['disciplineForm']);
  assert.equal(districtSetting('disciplineForm').title, 'Campus Violation Tracker');
  assert.ok(Object.isFrozen(districtSetting('disciplineForm').fields.studentId), 'a setting that is an object cannot be changed by its reader');
  // The form is a setting of the tracker: without the tracker it is refused; with it, accepted whole.
  const form = DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID].settings.disciplineForm;
  assert.match(problemsOf({ settings: { disciplineForm: form } }).join(' '), /disciplineForm is given but features\.disciplineTracker is off/);
  assert.deepEqual(problemsOf({ settings: { disciplineForm: form }, features: { disciplineTracker: true } }), []);
  assert.deepEqual(problemsOf({ features: { disciplineTracker: true } }), [], 'the tracker needs no form');
  assert.match(problemsOf({ settings: { disciplineForm: { ...form, formId: '' } }, features: { disciplineTracker: true } }).join(' '), /settings\.disciplineForm: formId must be/);
  assert.throws(() => districtSetting('timezone'), DistrictProfileError, 'a misspelt setting is refused, not undefined');
});

/* ------------------------------------------------------------------- merge */

test('a district stores only what it overrides: a section is merged field by field, the rest stays the default', () => {
  const merged = mergeDistrictProfile({ identity: { pinSignInEnabled: false }, settings: { passingScore: 60 } });
  assert.equal(merged.identity.pinSignInEnabled, false);
  assert.equal(merged.identity.provider, 'google', 'a field the district did not give keeps its default');
  assert.equal(merged.settings.passingScore, 60);
  assert.equal(merged.settings.timeZone, PLATFORM_DEFAULT_PROFILE.settings.timeZone);
  assert.deepEqual(merged.lms, { adapter: NO_CONNECTOR }, 'a section the district did not give is the default');
});

test('a field with a value of its own (a code table, the capabilities) is taken whole, never mixed with another table', () => {
  const defaults = { ...PLATFORM_DEFAULT_PROFILE, gradebook: { adapter: 'x', origin: '', capabilities: { a: 1, b: 2 }, attendanceCodes: { OLD: { kind: 'absent', label: 'Old' } } } };
  const merged = mergeDistrictProfile({ gradebook: { capabilities: { a: 9 }, attendanceCodes: { NEW: { kind: 'tardy', label: 'New' } } } }, defaults);
  assert.deepEqual(merged.gradebook.capabilities, { a: 9 });
  assert.deepEqual(Object.keys(merged.gradebook.attendanceCodes), ['NEW']);
});

test('merging changes neither the defaults nor the overrides, and a built profile cannot be changed', () => {
  const overrides = { features: { disciplineTracker: true }, identity: { allowedEmailDomains: ['district.example.org'] } };
  const before = JSON.stringify(PLATFORM_DEFAULT_PROFILE);
  const merged = mergeDistrictProfile(overrides);
  merged.identity.allowedEmailDomains.push('changed.example.org');
  merged.features.disciplineTracker = false;
  assert.equal(JSON.stringify(PLATFORM_DEFAULT_PROFILE), before);
  assert.deepEqual(overrides.identity.allowedEmailDomains, ['district.example.org']);
  assert.equal(overrides.features.disciplineTracker, true);

  const profile = buildDistrictProfile('frozen-district', overrides);
  assert.throws(() => { profile.features.disciplineTracker = false; }, TypeError);
  assert.throws(() => { profile.identity.allowedEmailDomains.push('x.example.org'); }, TypeError);
  assert.throws(() => { profile.settings.passingScore = 1; }, TypeError);
});

/* -------------------------------------------------------------- validation */

test('validation fails closed on anything it does not know: a misspelt section, setting or switch is a problem, never ignored', () => {
  assert.match(problemsOf({ gradbook: { adapter: 'x' } }).join(' '), /Unknown profile section "gradbook"/);
  assert.match(problemsOf({ settings: { timezone: 'America/Chicago' } }).join(' '), /Unknown setting "timezone"/);
  assert.match(problemsOf({ features: { disiplineTracker: true } }).join(' '), /Unknown feature switch "disiplineTracker"/);
  assert.match(problemsOf({ gradebook: 'frontline-teams' }).join(' '), /gradebook must be an object/);
  assert.deepEqual(districtProfileProblems(null), ['A district profile is an object.']);
});

test('each field is checked for what it is', () => {
  const cases = [
    [{ gradebook: { adapter: 'Frontline TEAMS' } }, /gradebook\.adapter must name a connector/],
    [{ gradebook: { adapter: 'some-sis', origin: 'http://insecure.example.org' } }, /gradebook\.origin must be an https origin/],
    [{ gradebook: { adapter: 'some-sis', origin: 'https://sis.example.org/path' } }, /gradebook\.origin must be an https origin/],
    [{ gradebook: { adapter: 'some-sis', attendanceCodes: { ABS: 'absent' } } }, /attendanceCodes\["ABS"\] must be \{ kind, label \}/],
    [{ gradebook: { adapter: 'some-sis', capabilities: 'all' } }, /gradebook\.capabilities must be an object/],
    [{ identity: { pinSignInEnabled: 'yes' } }, /pinSignInEnabled must be true or false/],
    [{ identity: { allowedEmailDomains: ['@district.example.org'] } }, /allowedEmailDomains/],
    [{ identity: { provider: NO_CONNECTOR, pinSignInEnabled: false } }, /needs a way to sign in/],
    [{ rostering: { mode: 'overwrite' } }, /rostering\.mode/],
    [{ settings: { timeZone: 'Central' } }, /timeZone must be an IANA time zone/],
    [{ settings: { passingScore: 170 } }, /passingScore/],
    [{ settings: { periodsPerDay: 0 } }, /periodsPerDay/],
    [{ settings: { termName: '' } }, /termName must be text of 1 to 40 characters/],
    [{ settings: { termName: 6 } }, /termName must be text/],
    [{ settings: { termName: 'x'.repeat(41) } }, /termName must be text/],
    [{ settings: { periodName: '' } }, /periodName must be text of 1 to 40 characters/],
    [{ settings: { periodName: 3 } }, /periodName must be text/],
    [{ settings: { periodName: 'x'.repeat(41) } }, /periodName must be text/],
    [{ shortName: 7 }, /shortName must be text/],
    [{ shortName: 'x'.repeat(41) }, /shortName must be text of at most 40/],
    [{ gradebook: { adapter: 'some-sis', name: 9 } }, /gradebook\.name must be text/],
    [{ gradebook: { adapter: 'some-sis', name: 'x'.repeat(41) } }, /gradebook\.name must be text of at most 40/],
    // A district with no gradebook system has no name for one.
    [{ gradebook: { adapter: NO_CONNECTOR, name: 'Gradebook Plus' } }, /gradebook\.name must be empty while gradebook\.adapter is "none"/],
    [{ features: { disciplineTracker: 'on' } }, /features\.disciplineTracker must be true or false/],
    [{ version: 2 }, /version must be 1/],
  ];
  for (const [overrides, expected] of cases) assert.match(problemsOf(overrides).join(' '), expected, JSON.stringify(overrides));
  // And the same shapes, correct, are accepted.
  assert.deepEqual(problemsOf({
    gradebook: { adapter: 'some-sis', origin: 'https://sis.example.org', capabilities: { x: true }, attendanceCodes: { ABS: { kind: 'absent', label: 'Absent' } } },
    identity: { provider: NO_CONNECTOR, pinSignInEnabled: true, allowedEmailDomains: ['district.example.org'] },
    rostering: { mode: 'apply' },
    settings: { timeZone: 'America/New_York', passingScore: 60, periodsPerDay: 7 },
    features: { disciplineTracker: true },
  }), []);
});

test('a feature that needs an outside system cannot be on while that slot is "none"', () => {
  for (const [feature, { requires }] of Object.entries(DISTRICT_FEATURES)) {
    // The slot set to "none" by name: the gradebook's default is a connector (the file export), the others' none.
    const problems = problemsOf({ ...(requires ? { [requires]: { [DISTRICT_SLOTS[requires].key]: NO_CONNECTOR } } : {}), features: { [feature]: true } }).join(' ');
    if (requires) assert.match(problems, new RegExp(`features\\.${feature} is on but ${requires}\\.`), `${feature} needs ${requires}`);
    else assert.equal(problems, '', `${feature} needs no connector`);
  }
  assert.deepEqual(problemsOf({ gradebook: { adapter: 'some-sis' }, features: { gradebookSync: true } }), [], 'with the slot filled the switch is accepted');
});

test('"none" in the gradebook slot carries no capabilities and no codes', () => {
  assert.match(problemsOf({ gradebook: { adapter: NO_CONNECTOR, capabilities: { extraCreditWrites: true } } }).join(' '), /capabilities must be null while gradebook\.adapter is "none"/);
  assert.match(problemsOf({ gradebook: { adapter: NO_CONNECTOR, attendanceCodes: { ABS: { kind: 'absent', label: 'Absent' } } } }).join(' '), /attendanceCodes must be empty while gradebook\.adapter is "none"/);
});

test('an invalid profile is never built: the error lists every problem', () => {
  assert.throws(
    () => buildDistrictProfile('bad-district', { settings: { passingScore: -1, periodsPerDay: 99 } }),
    (error) => error instanceof DistrictProfileError && error.problems.length === 2 && /bad-district/.test(error.message),
  );
  assert.throws(() => buildDistrictProfile('Not An Id', {}), DistrictProfileError);
  assert.throws(() => validateDistrictProfile({}), DistrictProfileError);
});

/* ---------------------------------------------------------------- resolver */

test('the resolver returns the current district with no id, and fails closed on an id it has no profile for', () => {
  const current = resolveDistrictProfile();
  assert.equal(current.id, CURRENT_DISTRICT_ID);
  assert.equal(resolveDistrictProfile({ districtId: CURRENT_DISTRICT_ID }), current, 'the same frozen object, built once');
  assert.throws(() => resolveDistrictProfile({ districtId: 'another-district' }), /No district profile for "another-district"/);
  assert.throws(() => resolveDistrictProfile({ districtId: '' }), DistrictProfileError, 'an empty id is not "the current district"');
  assert.throws(() => resolveDistrictProfile({ districtId: 'constructor' }), DistrictProfileError, 'an inherited property is not a profile');
});

test('the resolver never answers one district with another district\'s profile', () => {
  const data = { 'north-district': { settings: { passingScore: 60 } }, 'south-district': { settings: { passingScore: 75 } } };
  assert.equal(resolveDistrictProfile({ districtId: 'north-district', data }).settings.passingScore, 60);
  assert.equal(resolveDistrictProfile({ districtId: 'south-district', data }).settings.passingScore, 75);
  assert.throws(() => resolveDistrictProfile({ districtId: CURRENT_DISTRICT_ID, data }), /No district profile/);
});

test('every checked-in district profile is valid, and stores only overrides', () => {
  assert.ok(Object.keys(DISTRICT_PROFILE_DATA).includes(CURRENT_DISTRICT_ID));
  for (const [id, overrides] of Object.entries(DISTRICT_PROFILE_DATA)) {
    assert.doesNotThrow(() => buildDistrictProfile(id, overrides), `${id} is valid`);
    for (const section of ['identity', 'rostering', 'gradebook', 'messaging', 'lms', 'lockdown', 'settings', 'features']) {
      for (const [field, value] of Object.entries(overrides[section] || {})) {
        assert.notDeepEqual(value, PLATFORM_DEFAULT_PROFILE[section][field], `${id}.${section}.${field} repeats the platform default: leave it out`);
      }
    }
  }
});

/* ----------------------------------------------- the current district today */

// The eight optional features the current district had on 2026-12-10, every one it had then. A switch added
// since (pilotReport, 2026-12-11) ships OFF for it: nothing it sees changes until the owner turns one on.
const CURRENT_DISTRICT_FEATURES_ON = Object.freeze([
  'gradebookSync', 'studentGradebookView', 'attendanceMirror', 'failureNotices', 'familyMessaging', 'disciplineTracker', 'lmsSync', 'aiAssist',
]);

test('the current district has everything it has today: every optional feature it had stays on, a newer one ships off, its gradebook, messaging and LMS named', () => {
  const profile = resolveDistrictProfile();
  for (const feature of CURRENT_DISTRICT_FEATURES_ON) assert.equal(districtFeatureOn(feature, profile), true, `${feature} stays on`);
  for (const feature of DISTRICT_FEATURE_IDS.filter((id) => !CURRENT_DISTRICT_FEATURES_ON.includes(id))) {
    assert.equal(districtFeatureOn(feature, profile), false, `${feature} is newer than the current district's switches and ships off`);
  }
  assert.ok(DISTRICT_FEATURE_IDS.includes('pilotReport'));
  assert.equal(districtConnectorId('gradebook', profile), 'frontline-teams');
  assert.equal(districtConnectorId('messaging', profile), 'schoolstatus');
  assert.equal(districtConnectorId('lms', profile), 'google-classroom');
  assert.equal(districtConnectorId('identity', profile), 'google');
  assert.equal(profile.identity.pinSignInEnabled, true);
  assert.throws(() => districtFeatureOn('teamsSync', profile), /Unknown feature switch/);
  assert.throws(() => districtConnectorId('sis', profile), /Unknown connector slot/);
});

/* ------------------------------------------------------------------ screens */

test('the light switch reader the teacher\'s first load uses answers exactly as the validated profile does', () => {
  const profile = resolveDistrictProfile();
  assert.equal(lightFeatures.DISTRICT_FEATURES, DISTRICT_FEATURES, 'one definition of the switches');
  for (const feature of Object.keys(DISTRICT_FEATURES)) {
    assert.equal(lightFeatures.featureOnIn(feature), districtFeatureOn(feature, profile), feature);
  }
  for (const [screen, feature] of Object.entries(DISTRICT_SCREENS)) {
    assert.equal(districtScreenOn(screen), districtFeatureOn(feature, profile), `${screen} with no profile given is the current district's`);
  }
  assert.throws(() => lightFeatures.featureOnIn('teamsSync'), /Unknown feature switch/);
  // The browser's copy of the switches (its first load cannot import the
  // profile) is the profile's, for every switch it holds. A switch it leaves
  // out is one that only a later-loaded screen asks about: it is in that
  // screen's own copy (districtLaterScreens.js, held equal to the profile by
  // districtLaterScreens.test.mjs), so the copy that is in a first load with
  // no room left does not grow. Nothing that reads the
  // copy may name a switch it does not hold.
  const copied = Object.keys(CURRENT_DISTRICT_SWITCHES);
  assert.deepEqual(CURRENT_DISTRICT_SWITCHES, Object.fromEntries(copied.map((feature) => [feature, districtFeatureOn(feature, profile)])));
  // A switch whose screens ask the server (SERVER_ASKED_SWITCHES, the restroom pass) is in neither copy: below,
  // it must not be asked of the first-load copy either.
  const serverAsked = Object.keys(SERVER_ASKED_SWITCHES);
  const leftOut = Object.keys(DISTRICT_FEATURES).filter((feature) => !copied.includes(feature) && !serverAsked.includes(feature));
  assert.deepEqual(leftOut, Object.keys(LATER_DISTRICT_SWITCHES), 'a switch the first-load copy leaves out is in the later screens\' copy, or asked of the server');
  const askedLater = new Set(Object.values(LATER_DISTRICT_SCREENS));
  const askedOfTheCopy = new Set([
    ...Object.values(DISTRICT_SCREENS),
    ...ALL_TEACHER_PLACES.flatMap((place) => [place.feature, ...place.tabs.map((entry) => entry.feature)]).filter(Boolean),
  ]);
  leftOut.forEach((feature) => {
    assert.ok(askedLater.has(feature), `${feature} is not in the first-load copy, so a later-loaded screen must be what asks about it`);
    assert.ok(!askedOfTheCopy.has(feature), `${feature} is asked of the first-load copy, which does not hold it: it would read as off`);
  });
  askedOfTheCopy.forEach((feature) => assert.ok(copied.includes(feature), `${feature} is asked of the first-load copy`));
  serverAsked.forEach((feature) => {
    assert.ok(!copied.includes(feature), `${feature} is asked of the server, so the first-load copy does not hold it`);
    assert.ok(!askedOfTheCopy.has(feature) && !askedLater.has(feature), `${feature} is asked of the server, never of a copy`);
  });
  assert.equal(lightFeatures.featureOnIn('disciplineTracker', {}), false, 'a switch left out is off');
});

test('a screen for an optional feature follows its switch, and an unknown screen is refused', () => {
  const off = buildDistrictProfile('plain-district', {});
  const on = resolveDistrictProfile();
  for (const [screen, feature] of Object.entries(DISTRICT_SCREENS)) {
    assert.ok(DISTRICT_FEATURES[feature], `${screen} names a real switch`);
    assert.equal(districtScreenOn(screen, on), true, `${screen} exists for the current district`);
    assert.equal(districtScreenOn(screen, off), false, `${screen} is hidden without the feature`);
  }
  assert.throws(() => districtScreenOn('teacher.disipline', on), /Unknown district screen/);
  // One switch alone: only its screens appear.
  const trackerOnly = buildDistrictProfile('tracker-district', { features: { disciplineTracker: true } });
  assert.equal(districtScreenOn('teacher.discipline', trackerOnly), true);
  assert.equal(districtScreenOn('teacher.gradeTransfer.sync', trackerOnly), false);
});

test('a teacher tab with no switch is always there; one with a switch follows it', () => {
  const off = buildDistrictProfile('plain-district', {});
  // A tab that depends on a switch is the screen `teacher.<tab id>`: the
  // Discipline Tracker's, and Setup's tab for the district's LMS (item 18).
  const switched = Object.keys(DISTRICT_SCREENS).filter((screen) => /^teacher\.[A-Za-z]+$/.test(screen)).map((screen) => screen.slice('teacher.'.length));
  assert.deepEqual(switched, ['discipline', 'classroom']);
  for (const tab of switched) {
    assert.equal(teacherTabOn(tab, off), false, `${tab} is not in the rail of a district without its feature`);
    assert.equal(teacherTabOn(tab), true, `${tab} is in the current district's rail, as it always was`);
  }
  // Each follows its own switch and no other.
  const trackerOnly = buildDistrictProfile('tracker-district', { features: { disciplineTracker: true } });
  assert.deepEqual([teacherTabOn('discipline', trackerOnly), teacherTabOn('classroom', trackerOnly)], [true, false]);
  const lmsOnly = buildDistrictProfile('lms-district', { lms: { adapter: 'google-classroom' }, features: { lmsSync: true } });
  assert.deepEqual([teacherTabOn('discipline', lmsOnly), teacherTabOn('classroom', lmsOnly)], [false, true]);
  // The rail's own tab ids: every other one is core, whatever the district has.
  const sidebar = readFileSync(new URL('../../src/TeacherSidebar.jsx', import.meta.url), 'utf8');
  const railTabs = [...new Set([...sidebar.matchAll(/tabs: \[([^\]]*)\]/g)].flatMap((match) => [...match[1].matchAll(/'([A-Za-z]+)'/g)].map((entry) => entry[1])))];
  assert.ok(railTabs.length > 15 && railTabs.includes('classroom') && railTabs.includes('discipline'), `the rail's tabs were read (${railTabs.length})`);
  for (const tab of railTabs.filter((entry) => !switched.includes(entry))) assert.equal(teacherTabOn(tab, off), true, `${tab} is core`);
  // (A view inside a tab, such as teacher.gradeTransfer.sync, is not a tab's screen.)
  assert.equal(teacherTabOn('gradeTransfer', off), true);
});

test('a district with no LMS cannot have LMS publishing on, and the rail is drawn through the one gate', () => {
  assert.equal(DISTRICT_FEATURES.lmsSync.requires, 'lms');
  assert.match(problemsOf({ features: { lmsSync: true } }).join(' '), /features\.lmsSync is on but lms\.adapter is "none"/);
  assert.deepEqual(problemsOf({ lms: { adapter: 'google-classroom' }, features: { lmsSync: true } }), []);
  assert.equal(districtFeatureOn('lmsSync'), true, 'on for the current district');
  assert.equal(districtFeatureOn('lmsSync', buildDistrictProfile('new-district', {})), false);
  const sidebar = readFileSync(new URL('../../src/TeacherSidebar.jsx', import.meta.url), 'utf8');
  assert.match(sidebar, /tabs: group\.tabs\.filter\(\(tab\) => teacherTabOn\(tab\)\)/);
  assert.match(sidebar, /\.filter\(\(group\) => group\.tabs\.length > 0\)|tabs\.length/, 'a group left with no tab is not drawn');
});
