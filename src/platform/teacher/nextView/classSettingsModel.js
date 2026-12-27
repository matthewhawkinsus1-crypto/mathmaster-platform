/*
 * SETUP → CLASS SETTINGS: EVERY PER-CLASS SETTING, IN ONE LIST
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "Planning and
 * setup"; audit finding 18: a class's settings are on nine screens, and
 * there was no list of them).
 *
 * The list changes nothing and reads nothing: each row names a setting in
 * the words its own screen uses, says where it is kept, and opens that
 * screen on the class in the top bar. The settings stay where they are, with
 * their own forms, checks and saves.
 *
 * `tab` and `view` name a screen of the new view (teacherPlaces.js); a test
 * holds every row to a screen that exists. Pure: no React, no Firebase.
 */
import { DISTRICT_WORDS } from './districtWords.js';
import { TEACHER_PLACES, hasScreen } from './teacherPlaces.js';

const TEAMS = DISTRICT_WORDS.gradebookName;
const SYNC = Object.freeze({ tab: 'gradeTransfer', view: 'routes' });
const CLASSROOM = Object.freeze({ tab: 'classroom', view: null });
// `feature`: another screen that must exist too. Without the sync, Grade Export's tab is still there, as the files alone.
const row = (id, label, what, tab, view = null, feature = null) => Object.freeze({ id, label, what, tab, view, feature });

export const CLASS_SETTING_GROUPS = Object.freeze([
  Object.freeze({ id: 'class', title: 'The class itself', rows: Object.freeze([
    row('course', 'Course and level', 'Algebra I or II, Standard or Honors, for each period', 'classes'),
    row('bells', 'Bell schedule', 'When each period meets; decides which class is "in session"', 'classes'),
    row('accounts', 'Sign-in and class code', 'The class code, PIN resets and each student\'s district ID', 'access'),
    row('classroom', 'Google Classroom', 'Which Classroom course the class posts and passes grades to', 'classroom'),
  ]) }),
  Object.freeze({ id: 'grades', title: `Grades and ${TEAMS}`, rows: Object.freeze([
    row('teamsSections', `${TEAMS} section(s)`, `Which ${TEAMS} section the class's grades go to`, 'gradeTransfer', null, SYNC),
    row('teamsRoutes', 'Routes, make-ups and extra credit', `How each lesson goes to ${TEAMS}, and what a make-up replaces`, 'gradeTransfer', 'routes'),
    row('teamsLessons', `Lessons sent to ${TEAMS}`, 'Every lesson, or only the ones you check', 'gradeTransfer', 'gradebook'),
    row('teamsPracticePass', `A used Practice Pass in ${TEAMS}`, `What the grade is in ${TEAMS} when a student uses one`, 'gradeTransfer', 'gradebook'),
    row('longGame', 'Semester and year notices', 'Whether students below passing are told the year is still winnable', 'gradeTransfer', 'outlook'),
    row('markingPeriods', 'Marking periods', 'Which marking period is current, and each assignment\'s period', 'grades'),
  ]) }),
  Object.freeze({ id: 'passes', title: 'Rewards and passes', rows: Object.freeze([
    row('latePass', 'Late Pass settings', 'Whether the class may use Late Passes, how many at once and per week', 'rewards'),
    row('practicePass', 'Practice Pass limit', 'How many Practice Passes a student may use in a marking period', 'rewards'),
    row('rewards', 'Rewards list', 'What students can spend Class Points on in this class', 'rewards'),
  ]) }),
  Object.freeze({ id: 'path', title: 'My Math Path and pacing', rows: Object.freeze([
    row('weeklyGoal', 'Weekly Path goal', 'Sessions a week and the due day', 'weeklyPath'),
    row('weeklyPublish', 'Weekly Path grades to Classroom', 'Whether each week is posted to Google Classroom by itself, under "Weekly learning path grade"', 'grades', null, CLASSROOM),
    row('pacing', 'Pacing', 'Where the class sits in the course, when you override the automatic pacing', 'pacing'),
  ]) }),
]);

/** The groups with the rows whose screen this district has (a district with no gradebook sync has no TEAMS section to name). */
export const classSettingGroups = (places = TEACHER_PLACES) => CLASS_SETTING_GROUPS
  // The Practice Pass limit is kept with the gradebook sync's settings: none without the sync (SCREENS_FOLLOW_DISTRICT, off: folded away).
  .map((group) => ({ ...group, rows: group.rows.filter((entry) => (globalThis.__SCREENS_FOLLOW_DISTRICT__ && entry.id === 'practicePass' && globalThis.mathmasterDistrict?.features.gradebookSync === false ? false : hasScreen(entry.tab, entry.view, places) && (!entry.feature || hasScreen(entry.feature.tab, entry.feature.view, places)))) }))
  .filter((group) => group.rows.length > 0);
