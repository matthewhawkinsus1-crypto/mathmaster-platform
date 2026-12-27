// THE DEMO DISTRICT'S OWN SETTINGS (scripts/lib/demoSettings.mjs): each is what its screen would save, and what the screens
// and the server read from it is a usable school day, marking period, folder list and pacing.
import test from 'node:test';
import assert from 'node:assert/strict';

import { CLASS_PERIODS, normalizeSchedule, resolvePeriodWindow } from '../../functions/shared/classSchedule.mjs';
import { DISTRICT_SETTINGS_PLACES } from '../../functions/shared/sharedSettingsDocs.mjs';
import { getFolderChildren, normalizeFolderPaths } from '../../src/assignmentFolders.js';
import { normalizeClassPacing } from '../../src/platform/path/curriculumPacing.js';
import { normalizeCourseProfiles } from '../../src/platform/rigor/courseProfiles.js';
import { currentGradingPeriodStamp, normalizeGradingPeriodSettings } from '../../src/platform/student/gradingPeriods.js';
import { DEMO_SETTINGS, demoPeriodName, demoSettingsDocuments } from '../../scripts/lib/demoSettings.mjs';

const CLASSES = [
  { classId: 'mathmaster-demo-class-1', period: 'Period 1', course: 'algebra1', courseLevel: 'standard' },
  { classId: 'mathmaster-demo-class-2', period: 'Period 4', course: 'algebra2', courseLevel: 'honors' },
];
const documents = demoSettingsDocuments('mathmaster-demo', CLASSES);
const of = (name) => documents.find((entry) => entry.name === name).data;

test('all seven of a district\'s settings, at its own places and nowhere shared', () => {
  assert.deepEqual([...DEMO_SETTINGS].sort(), Object.keys(DISTRICT_SETTINGS_PLACES).filter((name) => DISTRICT_SETTINGS_PLACES[name] === 'settings').sort());
  assert.deepEqual(documents.map(({ path }) => path), DEMO_SETTINGS.map((name) => `districts/mathmaster-demo/settings/${name}`));
});

test('each is what its screen saves: saved again with nothing changed, it is the same', () => {
  const again = (value) => JSON.parse(JSON.stringify(value));
  assert.deepEqual(normalizeSchedule(again(of('classSchedule'))), of('classSchedule'));
  const { periods, currentPeriodId } = normalizeGradingPeriodSettings(of('gradingPeriods'));
  assert.deepEqual({ periods, currentPeriodId }, of('gradingPeriods'));
  assert.deepEqual(normalizeCourseProfiles(of('courseProfiles').profiles, CLASS_PERIODS), of('courseProfiles').profiles);
  assert.deepEqual(normalizeFolderPaths(of('assignmentFolders').paths), of('assignmentFolders').paths);
  for (const pacing of Object.values(of('classPacing').byClass)) assert.deepEqual(normalizeClassPacing(pacing), pacing);
  assert.deepEqual([of('weeklyPathGoals'), of('skillOverrides')], [{ byClass: {} }, { overrides: [] }]);
});

test('every period meets every weekday, in order and without meeting another; none at the weekend', () => {
  for (const day of ['2027-01-18', '2027-01-19', '2027-01-20', '2027-01-21', '2027-01-22']) {
    const windows = CLASS_PERIODS.map((classPeriod) => resolvePeriodWindow({ schedule: of('classSchedule'), classPeriod, nowValue: Date.parse(`${day}T18:00:00Z`), timeZone: 'America/Chicago' }));
    windows.forEach((window, index) => {
      assert.ok(window, `${day}, period ${index + 1}`);
      assert.equal(window.endMs - window.startMs, 45 * 60000);
      if (index) assert.ok(window.startMs > windows[index - 1].endMs);
    });
  }
  assert.equal(resolvePeriodWindow({ schedule: of('classSchedule'), classPeriod: 'Period 1', nowValue: Date.parse('2027-01-23T18:00:00Z'), timeZone: 'America/Chicago' }), null);
});

test('the fourth marking period is the current one; folders for each course taught; pacing for each class', () => {
  assert.equal(of('gradingPeriods').periods.length, 6);
  assert.equal(currentGradingPeriodStamp(of('gradingPeriods')).gradingPeriod.label, 'Marking Period 4');
  assert.deepEqual(getFolderChildren(of('assignmentFolders').paths), ['Algebra I', 'Algebra II']);
  assert.deepEqual(Object.keys(of('classPacing').byClass), CLASSES.map(({ classId }) => classId));
  assert.deepEqual([of('courseProfiles').profiles['Period 4'].course, of('courseProfiles').profiles['Period 4'].courseLevel], ['algebra2', 'honors']);
});

test('a period is one of the day\'s eight, however it is typed', () => {
  assert.deepEqual(['1', ' 8 ', 'Period 3', 'period 3'].map(demoPeriodName), ['Period 1', 'Period 8', 'Period 3', 'Period 3']);
  assert.deepEqual(['0', '9', '3rd', '', undefined, 'Unassigned'].map(demoPeriodName), Array(6).fill(null));
});
