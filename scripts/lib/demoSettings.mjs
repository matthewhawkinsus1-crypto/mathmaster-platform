// THE DEMO DISTRICT'S OWN SETTINGS (scripts/write-demo-people.mjs writes them with its first people).
//
// A district's screens and grading times come from seven settings. The first district's are its own (firestore.rules:
// another district is refused both ways), so a new district needs a copy of its own at districts/{id}/settings/{name}
// (functions/shared/sharedSettingsDocs.mjs). Without one its screens show the built-in values: no bell times, one
// marking period, no folders. And a server that finds no copy reads the FIRST DISTRICT'S. So all seven are written, the
// empty ones too.
//
// Made up, and simple: eight periods every school day, so that any class can be shown on any weekday. A demo teacher can
// change all of them on the screens. The way back takes them with the district: the export and the purge read what is
// under the district's record, and keep only the record and its policy.
//
// Pure: it answers documents and reads nothing. Each is the shape its screen saves (tests/platform/demoSettings.test.mjs).

import { CLASS_PERIODS, normalizeSchedule } from '../../functions/shared/classSchedule.mjs';
import { courseLabel } from '../../functions/shared/classModel.mjs';
import { districtSettingsPath } from '../../functions/shared/sharedSettingsDocs.mjs';

/** The seven a teacher's screens save, in the order written. The status documents are the server's own. */
export const DEMO_SETTINGS = Object.freeze(['classSchedule', 'gradingPeriods', 'courseProfiles', 'assignmentFolders', 'classPacing', 'weeklyPathGoals', 'skillOverrides']);

const BELLS = [['08:15', '09:00'], ['09:05', '09:50'], ['09:55', '10:40'], ['10:45', '11:30'], ['12:05', '12:50'], ['12:55', '13:40'], ['13:45', '14:30'], ['14:35', '15:20']];
const MARKING_PERIODS = 6;
/** The fourth of six, which a January visit falls in, and the pacing that goes with it: part 5 of 8. */
const CURRENT_MARKING_PERIOD = 4;
const CURRENT_WINDOW = 5;
const FOLDERS = ['Warm-ups', 'Classwork', 'Practice', 'Reviews and tests'];

/** The name a period is known by on every screen, for "3" or "Period 3"; null for anything else, which would have no bell. */
export const demoPeriodName = (value) => {
  const found = /^(?:period\s*)?(\d+)$/i.exec(String(value ?? '').trim());
  return CLASS_PERIODS.find((name) => name === `Period ${Number(found?.[1])}`) ?? null;
};

/** The seven documents for `classes` ([{ classId, period, course, courseLevel }]): [{ name, path, data }]. */
export const demoSettingsDocuments = (district, classes) => {
  const day = () => ({ periods: Object.fromEntries(CLASS_PERIODS.map((name, index) => [name, { enabled: true, start: BELLS[index][0], end: BELLS[index][1] }])) });
  const courses = [...new Set(classes.map((entry) => courseLabel(entry.course)))];
  // The first class listed in a period: a class's own course and level win over this wherever a class is known.
  const profile = (name) => {
    const { course, courseLevel } = classes.find((entry) => entry.period === name) ?? { course: 'algebra1', courseLevel: 'standard' };
    return { classPeriod: name, course, courseLabel: courseLabel(course), courseLevel };
  };
  const data = {
    // Friday is an A day here: left open, it would ask every visitor to choose.
    classSchedule: { ...normalizeSchedule({ daySchedules: { A: day(), B: day() }, weeklyDayTypes: { 5: 'A' } }), dayTypeSetAt: {} },
    gradingPeriods: {
      periods: Array.from({ length: MARKING_PERIODS }, (_, index) => ({ id: `marking-period-${index + 1}`, label: `Marking Period ${index + 1}`, order: index + 1, archived: false })),
      currentPeriodId: `marking-period-${CURRENT_MARKING_PERIOD}`,
    },
    courseProfiles: { profiles: Object.fromEntries(CLASS_PERIODS.map((name) => [name, profile(name)])) },
    assignmentFolders: { paths: courses.flatMap((course) => FOLDERS.map((folder) => `${course}/${folder}`)).sort((left, right) => left.localeCompare(right)) },
    classPacing: { byClass: Object.fromEntries(classes.map(({ classId }) => [classId, { pacingFramework: 'provisional', pacingVariant: null, currentWindow: CURRENT_WINDOW, windowCount: 8, accelerationRadius: 1 }])) },
    // The built-in week, and nothing held back or brought forward: the values a teacher who set nothing has.
    weeklyPathGoals: { byClass: {} },
    skillOverrides: { overrides: [] },
  };
  return DEMO_SETTINGS.map((name) => ({ name, path: districtSettingsPath(district, name).join('/'), data: data[name] }));
};
