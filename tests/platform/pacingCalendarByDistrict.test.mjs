// A DISTRICT IS PACED BY ITS OWN CALENDARS, OR BY NONE: NEVER BY ANOTHER DISTRICT'S DATES.
//
// The teaching calendars the program ships are one district's 2026-27 dates, and the look-up chose one by COURSE
// alone. functions/shared/pacingCalendars.mjs says which district paces by which set, behind PACING_BY_DISTRICT,
// OFF as shipped. What must not change: with the switch off, nothing at all; on, nothing for the district in the
// list or for a sign-in or record that names no district.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import {
  DISTRICT_CALENDAR_COURSES, SHIPPED_CALENDAR_SET, districtCalendarFor, districtHasNoCalendar, districtUnitForSkill, getDistrictUnits, hasDistrictUnits, withCalendarSet,
} from '../../src/platform/path/districtUnits.js';
import { buildStudentPathOptions, deriveAutomaticClassPacing, resolvePacingProvider } from '../../src/platform/path/studentPathOptions.js';
import { getSkillGraph } from '../../src/platform/path/skillGraph.js';
import * as calendars from '../../functions/shared/pacingCalendars.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { setOnlyKnownDistrict } from '../../functions/shared/districtTenancy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const serverPlan = require('../../functions/lib/weeklyPathServerPlan.js');
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const { DISTRICT_CALENDAR_SETS, NO_CALENDAR_SET, calendarSetOfDistrict, standInPacingByDistrictForTest } = calendars;
const COURSES = ['algebra1', 'algebra1-honors', 'algebra2', 'algebra2-honors'];
const OCTOBER = Date.parse('2026-10-06T15:00:00Z'); // a school day inside the shipped calendars' year
const OTHER = 'zz-other-district';
const withSwitchOn = async (run) => { const restore = standInPacingByDistrictForTest(true); try { return await run(); } finally { restore(); } };
/** Run as a build of the app does: `list` is what vite.config.js puts in place, `held` what the sign-in held. */
const inBrowser = (list, held, run) => {
  globalThis.__PACING_CALENDARS__ = list;
  globalThis.__PACING_CALENDAR_SET__ = held;
  try { return run(); } finally { delete globalThis.__PACING_CALENDARS__; delete globalThis.__PACING_CALENDAR_SET__; }
};

test('the switch is off, and off every district is answered the shipped set, as before', () => {
  assert.equal(calendars.PACING_BY_DISTRICT, false);
  for (const district of [CURRENT_DISTRICT_ID, OTHER, '', null, undefined, 7]) assert.equal(calendarSetOfDistrict(district), SHIPPED_CALENDAR_SET);
});

test('on: the listed district keeps the shipped set, no district is today\'s answer, any other has none', () => withSwitchOn(() => {
  assert.equal(calendars.SHIPPED_CALENDAR_SET, SHIPPED_CALENDAR_SET, 'the list and the look-up name the set alike');
  assert.deepEqual(DISTRICT_CALENDAR_SETS, { [CURRENT_DISTRICT_ID]: SHIPPED_CALENDAR_SET });
  for (const district of [CURRENT_DISTRICT_ID, '', null, undefined, 7]) assert.equal(calendarSetOfDistrict(district), SHIPPED_CALENDAR_SET);
  for (const district of [OTHER, 'constructor']) assert.equal(calendarSetOfDistrict(district), NO_CALENDAR_SET);
}));

const none = (run) => withCalendarSet(NO_CALENDAR_SET, run);

test('the look-up: no set named is the shipped set; any other name is no calendar, even once units were cached', () => {
  assert.deepEqual(Object.keys(DISTRICT_CALENDAR_COURSES), COURSES);
  const units = getDistrictUnits('algebra1');
  const skill = units[0].skillIds[0];
  assert.equal(districtUnitForSkill(skill, 'algebra1'), units[0]);
  for (const course of COURSES) {
    assert.equal(districtCalendarFor(course), DISTRICT_CALENDAR_COURSES[course]);
    for (const set of [undefined, null, SHIPPED_CALENDAR_SET]) assert.equal(withCalendarSet(set, () => districtCalendarFor(course)), DISTRICT_CALENDAR_COURSES[course]);
    for (const set of [NO_CALENDAR_SET, 'calendars-2027-2028', '']) assert.equal(withCalendarSet(set, () => districtCalendarFor(course)), null, `${course} / ${set}`);
  }
  assert.deepEqual(none(() => [getDistrictUnits('algebra1'), districtUnitForSkill(skill, 'algebra1'), hasDistrictUnits('algebra1')]), [[], null, false]);
  assert.equal(getDistrictUnits('algebra1'), units, 'and the shipped answer is still the cached one');
});

test('a named set ends with its run, one inside another and one that fails too', () => {
  assert.equal(none(() => withCalendarSet(SHIPPED_CALENDAR_SET, () => districtHasNoCalendar())), false);
  assert.equal(none(() => { withCalendarSet(SHIPPED_CALENDAR_SET, () => null); return districtHasNoCalendar(); }), true);
  assert.throws(() => none(() => { throw new Error('no plan'); }), /no plan/);
  assert.equal(districtHasNoCalendar(), false);
});

test('with no calendar a class is paced by the even spread, holds no date, and says it is provisional', () => {
  for (const courseId of COURSES) {
    const args = { courseId, skills: getSkillGraph(courseId), pacing: null, nowValue: OCTOBER };
    assert.ok(resolvePacingProvider(args).loaded, `${courseId}: the calendar times it today`);
    const spread = none(() => resolvePacingProvider(args));
    assert.notEqual(spread.isProvisional, false);
    assert.equal(spread.loaded, undefined, 'no calendar is handed on, so none of its dates can be shown');
    assert.equal(deriveAutomaticClassPacing({ courseId, nowValue: OCTOBER }).pacingVariant, 'district-calendar');
    assert.equal(none(() => deriveAutomaticClassPacing({ courseId, nowValue: OCTOBER })).pacingVariant, 'assignment-anchored-provisional');
  }
});

test('with no calendar the open lessons move the class along the even spread, as in any course without one', () => {
  const skills = getSkillGraph('algebra1');
  const lesson = { questions: [{ alignments: [{ code: 'A.8A' }] }], assignedClassIds: ['c1'] };
  const at = (assignments) => none(() => deriveAutomaticClassPacing({ courseId: 'algebra1', skills, assignments, nowValue: OCTOBER })).currentWindow;
  assert.equal(at([]), 1);
  assert.ok(at([lesson]) > 1);
});

test('a student\'s Path: the shipped set is the Path as before, with a saved position and without; none is another', () => {
  for (const pacing of [null, { currentWindow: 3 }]) {
    const path = () => buildStudentPathOptions({ student: { id: 's1', gradesByAssignment: {} }, assignments: [], courseId: 'algebra1', nowValue: OCTOBER, pacing });
    const today = path();
    assert.deepEqual(withCalendarSet(SHIPPED_CALENDAR_SET, path), today);
    assert.notDeepEqual(none(path), today);
    assert.doesNotMatch(JSON.stringify(none(path)), /Module \d/, 'and no unit of the other district\'s is named');
  }
});

// A database with nothing saved in it.
const collection = () => ({ doc: () => ({ get: async () => ({ exists: false, data: () => undefined }), collection }), get: async () => ({ docs: [], empty: true, size: 0 }), where: () => ({ get: async () => ({ docs: [] }) }) });
const db = { collection };
const planned = (classRecord, studentData = {}) => serverPlan.loadServerPlannedSessions({
  db, studentId: 'S1', classRecord: { classId: 'class-1', period: 'Period 3', course: 'algebra1', ...classRecord }, requestedSessions: 4, studentData, now: OCTOBER,
});

test('the server goes by the class\'s district, else the student\'s, and only with the switch on', async () => {
  const set = (classRecord, studentData) => serverPlan.pacingCalendarFor({ classRecord, studentData });
  assert.equal(await set({ district: OTHER }, { district: OTHER }), SHIPPED_CALENDAR_SET, 'off');
  await withSwitchOn(async () => {
    assert.equal(await serverPlan.pacingCalendarFor(), SHIPPED_CALENDAR_SET);
    assert.equal(await set({ classId: 'c1' }, { name: 'x' }), SHIPPED_CALENDAR_SET, 'no stamp on either');
    assert.equal(await set({ district: OTHER }, { district: CURRENT_DISTRICT_ID }), NO_CALENDAR_SET, 'the class first');
    assert.equal(await set({ district: '' }, { district: OTHER }), NO_CALENDAR_SET, 'else the student');
  });
});

test('the server\'s week: as before for the listed district, and planned, not refused, in a district with no calendar', async (t) => {
  // Outside a wrapped request the class's settings are read for the one known district.
  setOnlyKnownDistrict(CURRENT_DISTRICT_ID);
  t.after(() => setOnlyKnownDistrict(null));
  const today = await planned({});
  assert.ok(today > 0);
  assert.equal(await planned({ district: OTHER }), today, 'off');
  await withSwitchOn(async () => {
    assert.equal(await planned({}), today);
    assert.equal(await planned({ district: CURRENT_DISTRICT_ID }), today);
    assert.ok(await planned({ district: OTHER }) > 0, 'nobody saved a position, and a short week can still be judged');
  });
  const planner = await serverPlan.loadWeeklyPlanner();
  assert.equal(serverPlan.planWeeklySessions(planner, { studentId: 'S1', courseId: 'grade8', requestedSessions: 4, now: OCTOBER, calendarSet: NO_CALENDAR_SET }), null, 'a course the program ships no calendar for is refused as before');
  // In a district with none the week is timed by the even spread, not by the shipped dates.
  const seen = [];
  // The whole way through: the set the record's district has reaches the plan (loadServerPlannedSessions keeps the planner it loads).
  await withSwitchOn(async () => {
    const { options } = planner;
    planner.options = { ...options, buildStudentPathOptions: (args) => { seen.push(districtHasNoCalendar()); return options.buildStudentPathOptions(args); } };
    try { await planned({ district: OTHER }); await planned({ district: CURRENT_DISTRICT_ID }); } finally { planner.options = options; }
  });
  assert.deepEqual(seen.splice(0), [true, false]);
  const watched = { ...planner, options: { ...planner.options, buildStudentPathOptions: (args) => { seen.push(districtHasNoCalendar()); return planner.options.buildStudentPathOptions(args); } } };
  serverPlan.planWeeklySessions(watched, { studentId: 'S1', courseId: 'algebra1', requestedSessions: 4, now: OCTOBER, calendarSet: NO_CALENDAR_SET });
  assert.deepEqual(seen, [true]);
  assert.equal(districtHasNoCalendar(), false);
});

test('every place the server builds a Path names the set', () => {
  for (const file of ['functions/lib/weeklyPathServerPlan.js', 'functions/lib/favourableMastery.js']) {
    const source = executableSource(read(file));
    assert.equal((source.match(/buildStudentPathOptions\(/g) || []).length, 1, file);
    assert.match(source, /withCalendarSet\(calendarSet, \(\) => planner\.options\.buildStudentPathOptions\(\{/, file);
    assert.match(source, /assignments, calendarSet \} = await loadServerPathInputs\(\{ db, studentId, classRecord, studentData, planner, now \}\);/, file);
  }
  for (const file of ['functions/lib/weeklyPathFreezeInputs.js', 'functions/mathPathFunctions.js']) {
    assert.doesNotMatch(executableSource(read(file)), /buildStudentPathOptions\(|districtCalendarFor\(|resolvePacingProvider\(/, file);
  }
});

test('the browser uses what the sign-in held only in a build with the switch on', () => {
  const answers = () => [Boolean(districtCalendarFor('algebra1')), hasDistrictUnits('algebra2'), getDistrictUnits('algebra1').length > 0,
    deriveAutomaticClassPacing({ courseId: 'algebra1', nowValue: OCTOBER }).pacingVariant,
    Boolean(resolvePacingProvider({ courseId: 'algebra1', skills: getSkillGraph('algebra1'), pacing: null, nowValue: OCTOBER }).loaded)];
  const SHIPPED = [true, true, true, 'district-calendar', true];
  const NONE = [false, false, false, 'assignment-anchored-provisional', false];
  assert.deepEqual(answers(), SHIPPED);
  assert.deepEqual(inBrowser(false, NO_CALENDAR_SET, () => none(answers)), SHIPPED, 'off: whatever is held or named is not read');
  assert.deepEqual(inBrowser(DISTRICT_CALENDAR_SETS, undefined, answers), SHIPPED, 'nobody\'s district held');
  assert.deepEqual(inBrowser(DISTRICT_CALENDAR_SETS, SHIPPED_CALENDAR_SET, answers), SHIPPED);
  assert.deepEqual(inBrowser(DISTRICT_CALENDAR_SETS, NO_CALENDAR_SET, answers), NONE);
});

test('the sign-in holds the set before the session is ready, from the list in the build, and fetches nothing for it', async () => {
  const provider = executableSource(read('src/auth/AuthProvider.jsx'));
  const statement = provider.match(/if \(globalThis\.__PACING_CALENDARS__\) \{\s*const \{ district \} = toSession\(firebaseUser, claims\);\s*(globalThis\.__PACING_CALENDAR_SET__ = [^;]+;)\s*\}\s*sessionUidRef\.current = firebaseUser\.uid;\s*setState\(\{ status: 'ready'/);
  assert.ok(statement, 'held just before the session is ready, behind the switch');
  assert.doesNotMatch(statement[1], /import|await|\(/, 'nothing to wait for and nothing that can fail');
  const held = (district) => inBrowser(DISTRICT_CALENDAR_SETS, 'the last person\'s', () => { new Function('district', statement[1])(district); return globalThis.__PACING_CALENDAR_SET__; }); // eslint-disable-line no-new-func
  assert.equal(held(CURRENT_DISTRICT_ID), SHIPPED_CALENDAR_SET);
  assert.equal(held(OTHER), NO_CALENDAR_SET);
  assert.equal(held(undefined), undefined, 'no district: the shipped set, and never what the last person had');
  // The build drops the question only where the constant is asked beside it: 29 bytes of every first load otherwise.
  for (const [file, uses] of [['src/platform/path/districtUnits.js', 2], ['src/platform/path/studentPathOptions.js', 3], ['src/components/teacher/PacingControls.jsx', 1]]) {
    const source = executableSource(read(file)).replace(/export const districtHasNoCalendar = \(\)/, '');
    assert.equal(source.match(/districtHasNoCalendar\(\)/g).length, uses, file);
    assert.equal(source.match(/globalThis\.__PACING_CALENDARS__(?: !== false)? && districtHasNoCalendar\(\)/g).length, uses, file);
  }
  assert.match(read('vite.config.js'), /'globalThis\.__PACING_CALENDARS__': JSON\.stringify\(PACING_BY_DISTRICT \? DISTRICT_CALENDAR_SETS : false\),/);
});

test('the Pacing screen says the owner\'s sentence, word for word, to a district with no calendar', () => {
  const source = executableSource(read('src/components/teacher/PacingControls.jsx'));
  assert.match(source, /NO_DISTRICT_CALENDAR_SENTENCE = 'This district has no teaching calendar in MathMaster yet\. Windows are spread evenly across the year until one is added\.';/);
  assert.match(source, /\{globalThis\.__PACING_CALENDARS__ && districtHasNoCalendar\(\) \? NO_DISTRICT_CALENDAR_SENTENCE : \(\s*<>\s*<strong>No district calendar is in use for this course right now\.<\/strong>/);
});
