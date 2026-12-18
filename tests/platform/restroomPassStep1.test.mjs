// THE RESTROOM PASS, BUILD STEP 1: the switch, the district's setting, the offer,
// the pure rules and the neutral record
// (docs/plans/2026-12-16-restroom-pass-district-design.md, approved by the owner
// on 2026-12-17; section 12, step 1). No collection, function, rule or screen.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  BLOCK_WEEKS, COUNT_FLOORS, COUNT_NOT_SHOWN, COUNT_ROUND_TO, IN_PERSON_LINE, PASS_TIERS, RESTROOM_PASS_PERIODS, RESTROOM_PASS_SETTINGS_DEFAULTS,
  STUDENT_STATES, blockMayBeShown, calendarCoversWeek, classPolicyProblems, districtBlockFigures, districtYearFigures, fourWeekBlocks,
  initialPassStatus, isSchoolWeek, mayUsePass, passLineOrder, passWeekKey, passWindow, resolveRestroomPassPolicy, restroomPassAvailable,
  restroomPassOnForClass, restroomPassSettings, restroomPassSettingsProblems, retentionCutoffMs, schoolHasRestroomPass, settlePassWeeks,
  spendPass, studentPassWords, studentStateForWindow, weeklyLimitReached, zonedMoment,
} from '../../functions/shared/restroomPass.mjs';
import { HALL_PASS_RECORD_FIELDS, HALL_PASS_RECORD_VERSION, neutralPassRecord } from '../../functions/shared/hallPassRecord.mjs';
import { CLASS_PERIODS } from '../../functions/shared/classSchedule.mjs';
import { DISTRICT_FEATURES, buildDistrictProfile, districtProfileProblems, mergeDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FEATURE_FUNCTIONS } from '../../functions/shared/districtFeatureGate.mjs';
import { DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';
import { FEATURE_OFFERS, districtRecordFromProfile, districtRecordProblems, entitlementProblems } from '../../functions/shared/districtRecord.mjs';
import { NOT_SHOWN, ROUND_TO, SMALL_GROUP } from '../../functions/shared/pilotReport.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const ALL_ON = Object.freeze({ features: { restroomPass: true }, tenancy: { stampNewWrites: true, claimRequired: true } });
const CHICAGO = 'America/Chicago';

/* --------------------------------------------------------------- the switch */

test('the switch ships off for every district, the current one included, and needs no outside system', () => {
  assert.equal(DISTRICT_FEATURES.restroomPass.requires, null);
  assert.equal(resolveDistrictProfile().features.restroomPass, false, 'off for the current district');
  for (const id of Object.keys(DISTRICT_PROFILE_DATA)) assert.notEqual(DISTRICT_PROFILE_DATA[id].features?.restroomPass, true, `${id} does not turn it on`);
  // Step 2 built seven of the switch's functions (the three that only close something are excused, with why);
  // functions 11 to 13 join in step 6.
  assert.deepEqual(DISTRICT_FEATURE_FUNCTIONS.restroomPass, [
    'decideRestroomPass', 'listClassRestroomPasses', 'listMyRestroomPasses', 'requestRestroomPass', 'restroomPassState',
    'saveRestroomPassClassPolicy', 'setRestroomPassStudentStatus',
  ], 'the functions behind the switch, as built in step 2');
  assert.equal(FEATURE_OFFERS.restroomPass, 'core', 'core, as the owner decided; a setting can make it paid');
});

test('available only with the switch, stamping and claimRequired all on: never with a district that could be assumed', () => {
  for (const restroomPass of [false, true]) {
    for (const stampNewWrites of [false, true]) {
      for (const claimRequired of [false, true]) {
        const answer = restroomPassAvailable({ features: { restroomPass }, tenancy: { stampNewWrites, claimRequired } });
        assert.equal(answer.available, restroomPass && stampNewWrites && claimRequired, JSON.stringify({ restroomPass, stampNewWrites, claimRequired }));
        assert.equal(answer.missing.length, [restroomPass, stampNewWrites, claimRequired].filter((on) => !on).length);
      }
    }
  }
  // As shipped: the tenancy switches are off, so the pass is unavailable even where a district turned it on.
  assert.equal(restroomPassAvailable({ features: { restroomPass: true }, tenancy: DISTRICT_TENANCY }).available, false);
  assert.deepEqual([...restroomPassAvailable({ features: {}, tenancy: DISTRICT_TENANCY }).missing], ['features.restroomPass', 'DISTRICT_TENANCY.stampNewWrites', 'DISTRICT_TENANCY.claimRequired']);
});

test('a class has the pass only when every level is on: the district, a known district, its school, its teacher', () => {
  const school = 'sch-aaaaaaaaaaaa';
  const levels = ['feature', 'stamp', 'claim', 'school', 'enabled'];
  for (let mask = 0; mask < 2 ** levels.length; mask += 1) {
    const on = Object.fromEntries(levels.map((level, index) => [level, Boolean(mask & (1 << index))]));
    const answer = restroomPassOnForClass({
      features: { restroomPass: on.feature },
      tenancy: { stampNewWrites: on.stamp, claimRequired: on.claim },
      settings: { schoolsOn: on.school ? [school] : [] },
      classRecord: { school },
      classPolicy: { enabled: on.enabled },
    });
    assert.equal(answer, Object.values(on).every(Boolean), JSON.stringify(on));
  }
  assert.equal(restroomPassOnForClass({ ...ALL_ON, settings: null, classRecord: { school }, classPolicy: { enabled: true } }), false, 'no school is on as shipped');
  assert.equal(restroomPassOnForClass({ ...ALL_ON, settings: { schoolsOn: 'all' }, classRecord: {}, classPolicy: { enabled: true } }), true, 'a class with no school is on under "all"');
  assert.equal(restroomPassOnForClass({ ...ALL_ON, settings: { schoolsOn: [school] }, classRecord: {}, classPolicy: { enabled: true } }), false, 'a class with no school is off under a list');
  // A class whose stored policy is not valid is off, never on by default (audit two's A8).
  for (const classPolicy of [{ enabled: true, maxOutAtOnce: 9 }, { enabled: true, weeklyLimit: 0 }, { enabled: true, sneaky: 1 }, { enabled: 'yes' }]) {
    assert.equal(restroomPassOnForClass({ ...ALL_ON, settings: { schoolsOn: 'all' }, classRecord: {}, classPolicy }), false, JSON.stringify(classPolicy));
  }
  assert.equal(restroomPassOnForClass({ ...ALL_ON, settings: { schoolsOn: 'all' }, classRecord: {}, classPolicy: null }), false, 'a class whose teacher never turned it on is off');
  assert.equal(schoolHasRestroomPass({ schoolsOn: ['sch-bbbbbbbbbbbb'] }, school), false);
});

/* -------------------------------------------------------------- the setting */

test('the district\'s setting: null stores none and restricts nothing; every field is checked', () => {
  assert.deepEqual(restroomPassSettingsProblems(null), []);
  assert.deepEqual(restroomPassSettings(null), RESTROOM_PASS_SETTINGS_DEFAULTS);
  assert.deepEqual(RESTROOM_PASS_SETTINGS_DEFAULTS.schoolsOn, [], 'no school as shipped');
  assert.deepEqual(RESTROOM_PASS_SETTINGS_DEFAULTS.keepRecords, { mode: 'schoolYear', deleteOn: '07-01' }, 'the school year, deleted on 1 July (N5)');
  assert.equal(RESTROOM_PASS_SETTINGS_DEFAULTS.noPassStartMinutes, 0, 'the platform restricts nothing');
  assert.equal(RESTROOM_PASS_SETTINGS_DEFAULTS.passTiersAllowed, false);
  assert.deepEqual(RESTROOM_PASS_PERIODS, CLASS_PERIODS, 'the settings module restates the class periods exactly');
  const problems = (value) => restroomPassSettingsProblems(value).join(' ');
  assert.match(problems([]), /must be an object/);
  assert.match(problems({ schoolsOn: 'some' }), /schoolsOn/);
  assert.match(problems({ schoolsOn: ['Cedar Ridge'] }), /schoolsOn/);
  assert.match(problems({ schoolsOn: ['sch-aaaaaaaaaaaa', 'sch-aaaaaaaaaaaa'] }), /twice/);
  assert.match(problems({ keepRecords: { mode: 'schoolYear', deleteOn: '02-30' } }), /real day/);
  assert.match(problems({ keepRecords: { mode: 'schoolYear', deleteOn: '7-1' } }), /real day/);
  assert.match(problems({ keepRecords: { mode: 'days', days: 0 } }), /1 to 365/);
  assert.match(problems({ keepRecords: { mode: 'days', days: 400 } }), /1 to 365/);
  assert.match(problems({ keepRecords: { mode: 'forever' } }), /mode must be/);
  assert.match(problems({ noPassStartMinutes: 61 }), /noPassStartMinutes/);
  assert.match(problems({ noPassPeriods: ['Lunch'] }), /noPassPeriods/);
  assert.match(problems({ weeklyLimitDefault: 2, weeklyLimitAllowed: false }), /weeklyLimitAllowed is false/);
  assert.match(problems({ reminderMinutes: 10, longAbsenceMinutes: 10 }), /longer than reminderMinutes/);
  assert.match(problems({ revocationAllowed: true }), /unknown field "revocationAllowed"/, 'the pause is not in this version (decision 5)');
  assert.deepEqual(restroomPassSettingsProblems({
    schoolsOn: 'all', keepRecords: { mode: 'days', days: 90 }, noPassStartMinutes: 20, noPassEndMinutes: 20, noPassPeriods: ['Period 3', 'Period 6'],
    weeklyLimitDefault: null, passTiersAllowed: true, maxOutAtOnceDefault: 1, reminderMinutes: 5, longAbsenceMinutes: 10,
  }), []);
});

test('the setting: the profile checks its shape and refuses it while the switch is off; the record checks it in full', () => {
  assert.equal(resolveDistrictProfile().settings.restroomPass, null, 'the current district stores none');
  const profileWith = (settings, features = {}) => districtProfileProblems(mergeDistrictProfile({ settings, features })).join(' ');
  assert.match(profileWith({ restroomPass: { schoolsOn: 'all' } }), /features\.restroomPass is off/);
  assert.equal(profileWith({ restroomPass: { schoolsOn: 'all' } }, { restroomPass: true }), '');
  assert.match(profileWith({ restroomPass: 'everywhere' }, { restroomPass: true }), /must be an object, or null/);
  // The full check is the record's (the server's): the profile reaches the browser, and the pass's code does not.
  const docs = districtRecordFromProfile(buildDistrictProfile('a-district', { features: { restroomPass: true } }));
  const recordWith = (restroomPass) => districtRecordProblems({ ...docs, settings: { ...docs.settings, values: { ...docs.settings.values, restroomPass } } }).join(' ');
  assert.equal(recordWith({ schoolsOn: 'all' }), '');
  assert.match(recordWith({ noPassStartMinutes: 90 }), /noPassStartMinutes/);
  // Every district the program's own list has stores a setting that passes the full check.
  for (const id of Object.keys(DISTRICT_PROFILE_DATA)) {
    assert.deepEqual(restroomPassSettingsProblems(resolveDistrictProfile({ districtId: id }).settings.restroomPass ?? null), [], id);
  }
  assert.equal(buildDistrictProfile('a-district', { features: { restroomPass: true }, settings: { restroomPass: { schoolsOn: 'all' } } }).settings.restroomPass.schoolsOn, 'all');
});

test('core now, paid by one word: a paid feature that is on needs its entitlement, and a record without one is refused', () => {
  const docs = districtRecordFromProfile(buildDistrictProfile('a-district', { features: { restroomPass: true } }));
  assert.deepEqual(districtRecordProblems(docs), [], 'core: no entitlement needed');
  assert.deepEqual(entitlementProblems(docs.record), []);
  const paid = { restroomPass: 'paid' };
  assert.match(entitlementProblems(docs.record, paid).join(' '), /offered as paid/);
  assert.deepEqual(entitlementProblems({ ...docs.record, entitlements: { restroomPass: true } }, paid), []);
  const off = districtRecordFromProfile(buildDistrictProfile('b-district', {}));
  assert.deepEqual(entitlementProblems(off.record, paid), [], 'a paid feature that is off needs nothing');
  assert.match(entitlementProblems({ ...docs.record, entitlements: { restroomPas: true } }).join(' '), /Unknown entitlement/);
  assert.match(entitlementProblems({ ...docs.record, entitlements: { restroomPass: 'yes' } }).join(' '), /true or false/);
  assert.match(districtRecordProblems({ ...docs, record: { ...docs.record, entitlements: [] } }).join(' '), /entitlements must be an object/);
});

test('a class chooses within the district\'s bounds, never outside them', () => {
  assert.deepEqual(classPolicyProblems({ enabled: true, weeklyLimit: 2 }), []);
  assert.match(classPolicyProblems({ weeklyLimit: 2 }, { weeklyLimitAllowed: false }).join(' '), /does not allow a weekly limit/);
  assert.match(classPolicyProblems({ passTiers: true }).join(' '), /does not allow pass tiers/);
  assert.match(classPolicyProblems({ passTiers: true, weeklyLimit: 2 }, { passTiersAllowed: true }).join(' '), /weeklyLimit must be null/);
  assert.match(classPolicyProblems({ maxOutAtOnce: 9 }).join(' '), /maxOutAtOnce/);
  assert.match(classPolicyProblems({ today: { dateKey: '2027-01-12', period: 'Period 2', mode: 'times', start: '10:30', end: '10:00' } }).join(' '), /start first/);
  assert.match(classPolicyProblems({ reason: 'x' }).join(' '), /Unknown class setting "reason"/, 'no free text');
  const district = { noPassStartMinutes: 20, noPassEndMinutes: 20, noPassPeriods: ['Period 3'], weeklyLimitDefault: 2 };
  const policy = resolveRestroomPassPolicy({ settings: district, classPolicy: { enabled: true, reminderMinutes: 4 } });
  assert.equal(policy.noPassStartMinutes, 20, 'the district\'s minutes are the district\'s');
  assert.equal(policy.weeklyLimit, 2, 'the district\'s default limit, when the class sets none');
  assert.equal(policy.reminderMinutes, 4);
  assert.equal(resolveRestroomPassPolicy({ settings: { passTiersAllowed: true }, classPolicy: { passTiers: true } }).weeklyLimit, null, 'tiers replace the limit');
  assert.throws(() => resolveRestroomPassPolicy({ settings: {}, classPolicy: { maxOutAtOnce: 0 } }), /maxOutAtOnce/);
});

/* ---------------------------------------------------------------- the timer */

const schedule = Object.freeze({
  version: 2,
  daySchedules: {
    A: { periods: { 'Period 2': { enabled: true, start: '09:00', end: '10:30' }, 'Period 3': { enabled: true, start: '10:35', end: '12:05' } } },
    B: { periods: { 'Period 2': { enabled: true, start: '09:00', end: '10:30' } } },
  },
  modifiedSchedules: { '2027-01-13': { periods: { 'Period 2': { enabled: true, start: '09:00', end: '09:40' } } } },
});
const policy20 = resolveRestroomPassPolicy({ settings: { noPassStartMinutes: 20, noPassEndMinutes: 20, noPassPeriods: ['Period 3'] } });
const at = (dateKey, clock, timeZone) => zonedMoment(dateKey, clock, timeZone);

for (const timeZone of ['UTC', CHICAGO]) {
  test(`the timer opens after the first 20 minutes and closes 20 minutes before the end, to the minute (${timeZone})`, () => {
    const day = '2027-01-11'; // a Monday, an A day
    const window = (clock) => passWindow({ schedule, period: 'Period 2', nowValue: at(day, clock, timeZone), timeZone, policy: policy20 }).state;
    assert.equal(window('08:59'), 'notInSession');
    assert.equal(window('09:00'), 'beforeOpen');
    assert.equal(window('09:19'), 'beforeOpen');
    assert.equal(window('09:20'), 'open');
    assert.equal(window('10:09'), 'open');
    assert.equal(window('10:10'), 'afterClose');
    assert.equal(window('10:29'), 'afterClose');
    assert.equal(window('10:30'), 'notInSession');
    const opened = passWindow({ schedule, period: 'Period 2', nowValue: at(day, '09:05', timeZone), timeZone, policy: policy20 });
    assert.equal(opened.opensAtMs - at(day, '09:00', timeZone), 20 * 60000);
  });

  test(`a lunch period, a short day, an unchosen Friday, a weekend and a closed day (${timeZone})`, () => {
    const state = (day, clock, period = 'Period 2', extra = {}) => passWindow({ schedule, period, nowValue: at(day, clock, timeZone), timeZone, policy: policy20, ...extra }).state;
    assert.equal(state('2027-01-11', '11:00', 'Period 3'), 'noPassPeriod');
    assert.equal(state('2027-01-13', '09:10'), 'tooShort', 'a 40-minute period on a modified day leaves no open window');
    assert.equal(state('2027-01-15', '09:30'), 'timesUnknown', 'Friday before its A/B day is chosen: the timer turns off, it does not lock');
    assert.equal(state('2027-01-16', '09:30'), 'notInSession', 'Saturday');
    assert.equal(state('2026-11-23', '09:30'), 'notInSession', 'Thanksgiving break, from the school calendar');
    assert.equal(state('2027-01-15', '09:30', 'Period 2', { schedule: { ...schedule, dayTypeOverrides: { '2027-01-15': 'B' } } }), 'open', 'Friday once it is chosen');
  });

  test(`"today is different" lasts for its own date and period only (${timeZone})`, () => {
    const day = '2027-01-12';
    const stateWith = (today, clock, onDay = day) => passWindow({
      schedule, period: 'Period 2', nowValue: at(onDay, clock, timeZone), timeZone,
      policy: resolveRestroomPassPolicy({ settings: { noPassStartMinutes: 20, noPassEndMinutes: 20 }, classPolicy: { today } }),
    }).state;
    assert.equal(stateWith({ dateKey: day, period: 'Period 2', mode: 'closed' }, '09:30'), 'closedToday');
    assert.equal(stateWith({ dateKey: day, period: 'Period 2', mode: 'closed' }, '09:30', '2027-01-14'), 'open', 'it ended by itself');
    assert.equal(stateWith({ dateKey: day, period: 'Period 2', mode: 'openNow', atMs: at(day, '09:05', timeZone) }, '09:06'), 'open');
    assert.equal(stateWith({ dateKey: day, period: 'Period 2', mode: 'times', start: '09:30', end: '11:00' }, '09:45'), 'beforeOpen', 'the 20 minutes count from today\'s real start');
  });
}

test('the timer is the server\'s: the answer depends only on the moment given, never on a device', () => {
  const moment = at('2027-01-11', '09:25', CHICAGO);
  assert.deepEqual(passWindow({ schedule, period: 'Period 2', nowValue: moment, timeZone: CHICAGO, policy: policy20 }), passWindow({ schedule, period: 'Period 2', nowValue: moment, timeZone: CHICAGO, policy: policy20 }));
  assert.equal(at('2027-03-15', '09:00', CHICAGO) - at('2027-03-13', '09:00', CHICAGO), 2 * 86400000 - 3600000, 'the clock change is the zone\'s, not a guess');
});

/* ---------------------------------------------------------------- the words */

test('every student screen ends with the in-person line, never says "denied", and offers Emergency wherever a student could need it', () => {
  const values = { minutes: 12, startMinutes: 20, endMinutes: 20, minutesLeft: 14, waiting: 3, place: 4, startedAt: '10:42', limit: 2, nextDay: 'Monday', choices: 'Gold: you would be number 1.', higher: 'Gold', lower: 'Bronze', tier: 'Silver' };
  const noEmergency = new Set(['S10', 'S11', 'S16', 'S17', 'S18', 'S20', 'S22', 'S26']);
  for (const state of STUDENT_STATES) {
    const words = studentPassWords(state, values);
    assert.equal(words.lines.at(-1), IN_PERSON_LINE, `${state} ends with the in-person line`);
    assert.doesNotMatch([words.title, ...words.lines, ...words.buttons].join(' '), /denied|refused|not allowed|504|IEP|medical|exempt/i, state);
    if (!noEmergency.has(state)) assert.ok(words.buttons.includes('Emergency'), `${state} offers Emergency`);
  }
  assert.throws(() => studentPassWords('S7', {}), /need a value for \{waiting\}/);
  assert.throws(() => studentPassWords('S99'), /Unknown student pass state/);
  assert.equal(studentStateForWindow({ state: 'open' }, { waiting: 0 }), 'S6');
  assert.equal(studentStateForWindow({ state: 'open' }, { waiting: 2 }), 'S7');
  assert.equal(studentStateForWindow({ state: 'timesUnknown' }), 'S21');
  assert.equal(studentStateForWindow(null), 'S20', 'no answer: "ask your teacher in person"');
});

/* -------------------------------------------------------------------- tiers */

test('the weekly step reproduces #775\'s worked example week by week, against the real 2026-27 calendar', () => {
  let status = initialPassStatus('2026-10-26');
  assert.deepEqual([...status.passes], ['bronze'], 'week 1 starts with a Bronze');
  status = settlePassWeeks(status, '2026-11-02');
  assert.deepEqual([...status.passes], ['silver', 'bronze'], 'week 2');
  status = settlePassWeeks(status, '2026-11-09');
  assert.deepEqual([...status.passes], ['silver', 'silver'], 'week 3: full, no new pass');
  status = settlePassWeeks(status, '2026-11-16');
  assert.deepEqual([...status.passes], ['gold', 'silver'], 'week 4');
  status = settlePassWeeks(status, '2026-11-30');
  assert.deepEqual([...status.passes], ['gold', 'gold'], 'Thanksgiving gives nothing and changes nothing');
  status = spendPass(spendPass(status, 'gold'), 'gold');
  assert.deepEqual([...status.passes], [], 'Gold is not limited to one a week');
  status = settlePassWeeks(status, '2026-12-07');
  assert.deepEqual([...status.passes], ['bronze'], 'week 6: a new Bronze, no upgrade after a week with passes');
  status = settlePassWeeks(spendPass(status, 'bronze'), '2026-12-14');
  assert.deepEqual([...status.passes], ['bronze'], 'week 7');
  status = settlePassWeeks(status, '2026-12-21');
  assert.deepEqual([...status.passes], ['silver'], 'week 7 without a pass ends Silver; winter break gives no new pass');
});

test('weeks with no school give nothing; the summer gives nothing; finals then January settles exactly once', () => {
  for (const week of ['2026-10-12', '2026-11-23', '2026-12-21', '2026-12-28', '2027-03-15']) assert.equal(isSchoolWeek(week), false, week);
  assert.equal(isSchoolWeek('2027-01-04'), true, 'Jan 4 and 5 are staff days; Jan 6 to 8 are school');
  const finals = { weekKey: '2026-12-14', passes: ['bronze'], usedTiersThisWeek: [], noUpgradeThisWeek: false };
  assert.deepEqual([...settlePassWeeks(finals, passWeekKey(at('2027-01-06', '10:00', CHICAGO), CHICAGO)).passes], ['silver', 'bronze']);
  const summer = settlePassWeeks({ weekKey: '2027-05-17', passes: ['bronze'], usedTiersThisWeek: [], noUpgradeThisWeek: false }, '2027-08-16');
  assert.deepEqual([...summer.passes], ['silver'], 'the last school week settles; no summer week gives a pass');
  assert.equal(calendarCoversWeek('2027-08-16'), false, 'next year\'s calendar is not in yet: the teacher\'s panel says so');
  assert.equal(settlePassWeeks({ ...finals, noUpgradeThisWeek: true }, '2026-12-21').passes[0], 'bronze', 'an Emergency week earns no upgrade');
  assert.throws(() => settlePassWeeks({ ...finals }, '2026-12-07'), /backwards/);
});

test('which pass may be used, and the line: a higher pass first, then the order of asking', () => {
  const status = { weekKey: '2027-01-11', passes: ['gold', 'bronze'], usedTiersThisWeek: [], noUpgradeThisWeek: false };
  assert.equal(mayUsePass(status, 'silver').reason, 'notHeld');
  const afterBronze = spendPass(status, 'bronze');
  assert.equal(mayUsePass({ ...afterBronze, passes: ['gold', 'silver'] }, 'silver').reason, 'weeklyPassUsed', 'one Bronze or Silver a week');
  assert.equal(mayUsePass(afterBronze, 'gold').ok, true, 'Gold even after the week\'s pass');
  assert.deepEqual(PASS_TIERS, ['bronze', 'silver', 'gold']);
  const line = passLineOrder([
    { token: 'a', tier: 'bronze', requestedAtMs: 1, sequence: 1 },
    { token: 'b', tier: 'gold', requestedAtMs: 5, sequence: 2 },
    { token: 'c', tier: 'bronze', requestedAtMs: 1, sequence: 0 },
    { token: 'd', tier: 'silver', requestedAtMs: 3, sequence: 3 },
  ]);
  assert.deepEqual(line.map((entry) => entry.token), ['b', 'd', 'c', 'a'], 'two at the same moment keep the server\'s order');
  assert.equal(weeklyLimitReached({ usedThisWeek: 2, weeklyLimit: 2 }), true);
  assert.equal(weeklyLimitReached({ usedThisWeek: 9, weeklyLimit: 2, noLimits: true }), false, 'a marked student never reaches a limit');
  assert.equal(weeklyLimitReached({ usedThisWeek: 9, weeklyLimit: null }), false);
});

/* ---------------------------------------------------------------- retention */

for (const timeZone of ['UTC', CHICAGO]) {
  test(`retention: the school year ends at the district's summer date, to the minute; days count from now (${timeZone})`, () => {
    const keep = { mode: 'schoolYear', deleteOn: '07-01' };
    assert.equal(retentionCutoffMs({ keepRecords: keep, nowValue: at('2027-06-30', '23:59', timeZone), timeZone }), at('2026-07-01', '00:00', timeZone), 'the minute before: last year\'s cut-off');
    assert.equal(retentionCutoffMs({ keepRecords: keep, nowValue: at('2027-07-01', '00:00', timeZone), timeZone }), at('2027-07-01', '00:00', timeZone), 'the moment it passes, the year\'s passes go');
    const now = at('2027-02-01', '12:00', timeZone);
    assert.equal(retentionCutoffMs({ keepRecords: { mode: 'days', days: 30 }, nowValue: now, timeZone }), now - 30 * 86400000);
    assert.throws(() => retentionCutoffMs({ keepRecords: { mode: 'days', days: 0 }, nowValue: now, timeZone }), /1 to 365/);
  });
}

/* ------------------------------------------ the district administrator's counts */

test('the counts\' numbers are the pilot report\'s: one small-number rule on the platform', () => {
  assert.equal(COUNT_FLOORS.students, SMALL_GROUP);
  assert.equal(COUNT_ROUND_TO, ROUND_TO);
  assert.equal(COUNT_NOT_SHOWN, NOT_SHOWN);
});

const passesOf = ({ school, classes, teachers, students, each = 1, emergencyStudents = 0, seconds = 360 }) => {
  const passes = [];
  for (let student = 0; student < students; student += 1) {
    for (let count = 0; count < each; count += 1) {
      passes.push({
        school, studentId: `${school}-s${student}`, classId: `${school}-c${student % classes}`, teacherEmail: `${school}-t${student % teachers}@example.org`,
        period: CLASS_PERIODS[student % 4], emergency: student < emergencyStudents && count === 0, outSeconds: seconds + student,
      });
    }
  }
  return passes;
};

test('a figure needs 10 students, 3 classes and 2 teachers; one class, however large, is never shown', () => {
  const schools = ['A', 'B', 'C', 'D'];
  const passes = [
    ...passesOf({ school: 'A', classes: 4, teachers: 2, students: 30, each: 2, emergencyStudents: 12 }),
    ...passesOf({ school: 'B', classes: 3, teachers: 2, students: 20, emergencyStudents: 4 }),
    ...passesOf({ school: 'C', classes: 5, teachers: 3, students: 25 }),
    ...passesOf({ school: 'D', classes: 1, teachers: 1, students: 28, each: 3 }), // the pilot: one class
  ];
  const figures = districtBlockFigures({ passes, schools });
  assert.equal(figures.schools.A.passes, 60);
  assert.equal(figures.schools.A.emergency, 10, '12 students with an emergency pass: shown, rounded');
  assert.equal(figures.schools.B.emergency, COUNT_NOT_SHOWN, 'the floor counts the students the figure is about: 4 with an emergency pass');
  assert.equal(figures.schools.D.passes, COUNT_NOT_SHOWN, 'one class of 28 is still one class and one teacher');
  // Each floor on its own: two classes of two teachers, with 20 students, are still under 3 classes.
  const twoClasses = districtBlockFigures({ passes: passesOf({ school: 'E', classes: 2, teachers: 2, students: 20, each: 2 }), schools: ['E'] });
  assert.equal(twoClasses.schools.E.passes, COUNT_NOT_SHOWN, 'two classes are fewer than 3');
  const oneTeacher = districtBlockFigures({ passes: passesOf({ school: 'F', classes: 3, teachers: 1, students: 20 }), schools: ['F'] });
  assert.equal(oneTeacher.schools.F.passes, COUNT_NOT_SHOWN, 'three classes of one teacher are fewer than 2 teachers');
  const nineStudents = districtBlockFigures({ passes: passesOf({ school: 'G', classes: 3, teachers: 2, students: 9, each: 5 }), schools: ['G'] });
  assert.equal(nineStudents.schools.G.passes, COUNT_NOT_SHOWN, '45 passes of 9 students are fewer than 10 students');
  assert.equal(figures.schools.A.usualMinutes, 6, 'the usual time, rounded to the minute');
  assert.equal(figures.schoolsShown, 3);
  assert.deepEqual(figures.total.passes, { value: 60 + 20 + 25, schools: 3 }, 'totals add only the schools shown');
  assert.deepEqual(figures.total.emergency, { value: 10, schools: 1 }, 'and say how many they cover');
  Object.values(figures.periods).forEach((value) => assert.ok(value === COUNT_NOT_SHOWN || value % COUNT_ROUND_TO === 0));
  // A marked student's passes cannot be told apart: the mark is not an input. A pass carrying one changes nothing.
  const marked = passes.map((pass, index) => (index % 7 ? pass : { ...pass, noLimits: true }));
  assert.deepEqual(districtBlockFigures({ passes: marked, schools }), figures);
});

test('fewer than 3 schools shown: no district total and no period figures, only the schools\' own rows', () => {
  const passes = [...passesOf({ school: 'A', classes: 3, teachers: 2, students: 12 }), ...passesOf({ school: 'B', classes: 3, teachers: 2, students: 12 })];
  const figures = districtBlockFigures({ passes, schools: ['A', 'B', 'C'] });
  assert.equal(figures.total, null);
  assert.equal(figures.periods, null);
  assert.equal(figures.schoolsNotShown, 1);
  const time = districtBlockFigures({ passes: passesOf({ school: 'A', classes: 3, teachers: 2, students: 10, each: 1 }).slice(0, 9), schools: ['A'] });
  assert.equal(time.schools.A.usualMinutes, COUNT_NOT_SHOWN, 'fewer than 10 passes: no usual time');
});

test('fixed four-week blocks: the same for everyone, shown once over and only while fully kept; the year is the sum of the blocks shown', () => {
  const blocks = fourWeekBlocks({ deleteOn: '07-01', startYear: 2026 });
  assert.equal(blocks[0].startKey, '2026-07-06', 'the first Monday on or after 1 July 2026');
  blocks.forEach((block, index) => {
    assert.equal((Date.parse(block.endKey) - Date.parse(block.startKey)) / 86400000, BLOCK_WEEKS * 7 - 1);
    if (index) assert.equal((Date.parse(block.startKey) - Date.parse(blocks[index - 1].endKey)) / 86400000, 1, 'no gap, no overlap');
  });
  assert.ok(blocks.at(-1).endKey < '2027-07-01');
  assert.equal(blockMayBeShown(blocks[4], { todayKey: blocks[4].endKey }), false, 'a block still running is never shown');
  assert.equal(blockMayBeShown(blocks[4], { todayKey: blocks[5].startKey }), true);
  assert.equal(blockMayBeShown(blocks[4], { todayKey: '2027-03-01', retentionCutoffKey: blocks[4].endKey }), false, 'days mode: a block partly deleted is not shown');
  const first = districtBlockFigures({ passes: passesOf({ school: 'A', classes: 3, teachers: 2, students: 12 }), schools: ['A', 'B'] });
  const second = districtBlockFigures({ passes: passesOf({ school: 'A', classes: 3, teachers: 2, students: 14 }), schools: ['A', 'B'] });
  assert.deepEqual(districtYearFigures([first, second]), { A: { passes: 10 + 15, blocks: 2 }, B: { passes: 0, blocks: 0 } });
});

/* ------------------------------------------------------- the neutral record */

const request = Object.freeze({
  id: 'req1', district: 'example-unified', school: 'sch-aaaaaaaaaaaa', classId: 'class1', period: 'Period 2', studentId: 'stu1',
  kind: 'regular', status: 'back', approvedAt: '2027-01-12T16:42:00.000Z', backClaimedAt: '2027-01-12T16:48:00.000Z', approvedBy: 'Teacher@Example.org',
  // What the screens and the teacher hold, which must never leave: the line, the tier, the counts, the mark.
  lineToken: 'tok', tier: 'gold', notNowCount: 2, countsTowardLimit: false, noLimits: true, teacherEmail: 'teacher@example.org', open: false,
});

test('the neutral record carries who, from, to, start, end, approver and status, and nothing from the screens', () => {
  const record = neutralPassRecord(request);
  assert.deepEqual(Object.keys(record), HALL_PASS_RECORD_FIELDS.filter((field) => field !== 'emergency'));
  assert.equal(record.contract, HALL_PASS_RECORD_VERSION);
  assert.deepEqual(record.who, { id: 'stu1' });
  assert.deepEqual(record.from, { kind: 'class', classId: 'class1', period: 'Period 2' });
  assert.deepEqual(record.to, { kind: 'restroom' });
  assert.equal(record.start, '2027-01-12T16:42:00.000Z');
  assert.equal(record.end, '2027-01-12T16:48:00.000Z');
  assert.deepEqual(record.approver, { kind: 'teacher', email: 'teacher@example.org' });
  assert.equal(record.status, 'ended');
  assert.doesNotMatch(JSON.stringify(record), /tok|gold|notNow|countsTowardLimit|noLimits|lineToken/);
  assert.equal(neutralPassRecord({ ...request, status: 'waiting', approvedAt: null }), null, 'a request that never became a pass is no trip');
  assert.equal(neutralPassRecord({ ...request, status: 'left', approvedAt: null }), null);
  assert.equal(neutralPassRecord({ ...request, status: 'out', backClaimedAt: null }).status, 'active');
  assert.equal(neutralPassRecord({ ...request, status: 'notMarkedBack', backClaimedAt: null }).end, null, 'not marked back is not a length');
});

test('an emergency is told only to a connector that declares it needs it; otherwise it reads as an ordinary pass', () => {
  const emergency = { ...request, kind: 'emergency', approvedBy: 'none' };
  const quiet = neutralPassRecord(emergency, { classTeacherEmail: 'teacher@example.org' });
  assert.equal(Object.hasOwn(quiet, 'emergency'), false);
  assert.deepEqual(quiet.approver, { kind: 'teacher', email: 'teacher@example.org' }, 'not told apart by its approver either');
  assert.deepEqual(quiet, neutralPassRecord(request), 'the same record as an ordinary pass');
  const told = neutralPassRecord(emergency, { connector: { emergencyFlag: true } });
  assert.equal(told.emergency, true);
  assert.deepEqual(told.approver, { kind: 'none' });
  assert.equal(neutralPassRecord(request, { connector: { emergencyFlag: true } }).emergency, false);
});

/* ------------------------------------------------------- nothing loads it yet */

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});

test('no screen and nothing in a first load; in the backend, only the pass\'s own functions load its rules', () => {
  const importers = (dir) => walk(path.join(ROOT, dir)).filter((file) => /\.(m?js|jsx)$/.test(file))
    .filter((file) => /(?:^|\n)\s*(?:import|export)\b[^;]*?from\s+['"][^'"]*(?:restroomPass(?:Settings)?|hallPassRecord)\.mjs['"]/.test(readFileSync(file, 'utf8')))
    .map((file) => path.relative(ROOT, file)).sort();
  // Step 3: the student's card reads the words through its model, a later chunk. The closure test in
  // restroomPassStep3.test.mjs holds that no first-load file reaches it; here, nothing else in the browser imports the pass.
  assert.deepEqual(importers('src'), ['src/platform/restroomPass/studentPassModel.js'], 'only the student card\'s model, a later chunk');
  assert.deepEqual(importers('functions').filter((file) => !file.startsWith('functions/node_modules')), [
    'functions/shared/districtRecord.mjs', 'functions/shared/restroomPass.mjs',
  ], 'the district record\'s check reads the setting\'s check (the server\'s); nothing else imports the pass statically');
  // The district profile reaches the browser: it imports nothing of the pass, and no browser file imports the record's check.
  assert.doesNotMatch(read('functions/shared/districtProfile.mjs'), /(?:from|import\s*\()\s*['"][^'"]*restroomPass/);
  assert.deepEqual(walk(path.join(ROOT, 'src')).filter((file) => /districtRecord\.mjs/.test(readFileSync(file, 'utf8'))), [], 'no browser file imports districtRecord.mjs');
  // Every load, static or not (import(), require()), of the pass's modules: the browser has none; in the backend,
  // the store loads the rules when one of the pass's functions runs, and only the entry loads the functions.
  const loaders = (dir) => walk(path.join(ROOT, dir)).filter((file) => /\.(m?js|jsx|cjs)$/.test(file) && !file.includes('node_modules'))
    .filter((file) => /(?:import|require)\s*\(\s*['"][^'"]*(?:restroomPass(?:Settings|Store|Functions)?|hallPassRecord)(?:\.m?js)?['"]/.test(readFileSync(file, 'utf8')))
    .map((file) => path.relative(ROOT, file)).sort();
  assert.deepEqual(loaders('src'), [], 'no browser file loads the pass\'s server modules, even later');
  // The browser's only later loads of the pass: the student's Home starter and the teacher's starter in the connector
  // bridges (each behind its constant, held equal), the start's card or strip, the card's timer and history.
  const passLoads = walk(path.join(ROOT, 'src')).filter((file) => /\.(m?js|jsx)$/.test(file))
    .filter((file) => /import\s*\(\s*['"][^'"]*(?:restroomPass|RestroomPass)[^'"]*['"]/.test(readFileSync(file, 'utf8')))
    .map((file) => path.relative(ROOT, file)).sort();
  assert.deepEqual(passLoads, [
    'src/app/teacher/RestroomPassTeacherStarter.jsx',
    'src/components/student/WorkAtAGlance.jsx',
    'src/components/student/restroomPass/RestroomPassCard.jsx',
    'src/platform/restroomPass/restroomPassStart.js',
  ]);
  assert.deepEqual(loaders('functions'), ['functions/index.js', 'functions/lib/restroomPassStore.js', 'functions/restroomPassFunctions.js']);
  // The setting's check imports nothing, so the profile gains no timer, calendar or words.
  assert.doesNotMatch(read('functions/shared/restroomPassSettings.mjs'), /^\s*import\s/m);
  assert.doesNotMatch(read('functions/shared/hallPassRecord.mjs'), /^\s*import\s/m);
});
