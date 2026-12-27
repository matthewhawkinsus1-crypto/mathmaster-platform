/*
 * THE NEW TEACHER VIEW'S PLACES (docs/plans/2026-12-07-teacher-view-redesign.md,
 * section 3).
 *
 * Eight places instead of 23 sidebar entries. A place is a group of the
 * workspace's own tabs (`teacherTab`, src/app/routes/appUrl.js TEACHER_TABS):
 * the new view adds no address and removes none, so a link, a bookmark and
 * the Back button mean the same thing in both views.
 *
 * The labels here are the one name each thing has in the new view (section
 * 3.3). `keywords` are the other names a teacher may type into Find: the old
 * names, and the features that live on the screen.
 */

import { CURRENT_DISTRICT_SWITCHES } from '../../district/districtProfile.js';
import { DISTRICT_WORDS } from './districtWords.js';

/*
 * A SCREEN is a workspace tab, or a VIEW inside one. A view has no address of
 * its own: the gradebook's Class grid is a view of the gradebook's tab, the
 * six TEAMS screens are views of Grade Export's. So the new view can split or merge a screen
 * without adding a word to the address (and to every list of route words that
 * mirrors appUrl). `key` names a screen: the tab id, or "tab:view".
 */
export const screenKey = (tabId, view = null) => (view ? `${tabId}:${view}` : tabId);
const tab = (id, label, keywords = '', view = null) => Object.freeze({ id, view, key: screenKey(id, view), label, keywords });

/*
 * WHAT A DISTRICT DOES NOT HAVE IS NOT IN ITS NAVIGATION
 * (docs/architecture/district-plugins.md).
 *
 * Some screens exist only for a district with an optional feature: the
 * gradebook sync, the Discipline Tracker, failure notices. Such a screen
 * names its feature switch here (`needs`), and a district without the switch
 * gets the places without it: no tab, no Find result, no card. Nothing asks
 * which district this is.
 *
 * The gradebook place is the district's gradebook sync AND MathMaster's own
 * grade files. With the sync off it is the files alone, under a plain name
 * (`without`). A place left with no screen at all is not listed.
 *
 * ALL_TEACHER_PLACES is every place there is. TEACHER_PLACES, below, is the
 * current district's, and is what the screens read.
 */
const needs = (feature, entry) => Object.freeze({ ...entry, feature });

/**
 * Whether the district has a feature switch on: for the few things on the new
 * view that are not a place (Home's card and the read behind it). A misspelt
 * switch throws: it must not quietly hide something, or quietly show it.
 */
export const districtSwitchOn = (feature, switches = CURRENT_DISTRICT_SWITCHES) => {
  if (!Object.hasOwn(CURRENT_DISTRICT_SWITCHES, feature)) throw new Error(`Unknown feature switch "${feature}".`);
  return switches?.[feature] === true;
};

export const ALL_TEACHER_PLACES = Object.freeze([
  Object.freeze({ id: 'home', label: 'Home', tabs: Object.freeze([
    tab('home', 'Home', 'today live room live class live view warm-up classwork practice dol lesson controls who is stuck needs you'),
  ]) }),
  Object.freeze({ id: 'class', label: 'Class', tabs: Object.freeze([
    tab('classesWorkspace', 'Class page', 'classes roster today lessons'),
    tab('attendanceHistory', 'Attendance', 'attendance history absent late present excused return check-in extension'),
    needs('disciplineTracker', tab('discipline', 'Conduct', 'discipline tracker tardy dress code id violation device collected principal report')),
    tab('liveChallenge', 'Live Challenge', 'game competition warm-up challenge'),
  ]) }),
  Object.freeze({ id: 'grading', label: 'Grading', tabs: Object.freeze([
    tab('grades', 'Gradebook', 'grades gradebook evidence regrade consequence recovery dol attempt marking periods weekly path grade feedback'),
    tab('grades', 'Class grid', 'class grid at a glance all assignments overview every grade', 'grid'),
    tab('actionCenter', 'To review', 'to review action center to-do integrity review productivity review student questions ask my teacher retest recovery follow-up restore work submission recovery notes'),
    tab('exams', 'Tests', 'secure exams my course tests test cycle retest corrections sat act tsia simulation'),
    tab('standards', 'Mastery', 'teks mastery standards item analysis ccmr readiness'),
    tab('analytics', 'Readiness', 'analytics sat act tsia strands groups'),
  ]) }),
  Object.freeze({
    id: 'teams',
    label: DISTRICT_WORDS.gradebookName,
    feature: 'gradebookSync',
    // A district with no gradebook sync: MathMaster's own grade files, on the tab itself.
    without: Object.freeze({ label: 'Grade export', tabs: Object.freeze([
      tab('gradeTransfer', 'Files (CSV)', 'csv files grade package export download upload not exported grade export grade transfer'),
    ]) }),
    tabs: Object.freeze([
      tab('gradeTransfer', 'Sync', 'teams sync automatic send now sections link class status district id grade export grade transfer'),
      tab('gradeTransfer', 'Differences', 'audit grid differences teams value what mathmaster would send', 'differences'),
      tab('gradeTransfer', 'Routes & make-ups', 'routing routes make-ups make-up rules extra credit daily test category counted not sent match lessons remove lessons practice pass', 'routes'),
      tab('gradeTransfer', 'Outlook', 'outlook who can still reach 70 long game view as student teams card', 'outlook'),
      tab('gradeTransfer', `${DISTRICT_WORDS.gradebookName} gradebook`, 'teams gradebook mirror copy of teams as last read choose lessons', 'gradebook'),
      tab('gradeTransfer', 'Files (CSV)', 'csv files grade package export download upload not exported', 'files'),
    ]),
  }),
  Object.freeze({ id: 'families', label: 'Families', tabs: Object.freeze([
    tab('parentContacts', 'Contact', 'parent contacts family contact record contact follow-up owed to-do history progress brief message a family'),
    needs('failureNotices', tab('parentContacts', 'Failure notices', 'failure notices failing email parents below 70 teams email', 'failureNotices')),
    tab('rewards', 'Points & passes', 'class points rewards reward requests practice pass late pass late passes not allowed refused limit settings'),
  ]) }),
  Object.freeze({ id: 'students', label: 'Students', tabs: Object.freeze([
    tab('students', 'Students', 'roster student page supports iep accommodations learning profile my math path account'),
  ]) }),
  Object.freeze({ id: 'plan', label: 'Plan', tabs: Object.freeze([
    tab('assignments', 'Assignments', 'assignments create assign lessons dates'),
    tab('library', 'Library', 'library folders repair center stored lessons'),
    tab('weeklyPath', 'Weekly Path', 'weekly path goal goals weekly goal my math path sessions'),
    tab('pacing', 'Pacing', 'curriculum pacing skills overrides'),
  ]) }),
  Object.freeze({ id: 'setup', label: 'Setup', tabs: Object.freeze([
    tab('classes', 'Schedule', 'class & bell schedule bells course rigor settings'),
    // Phase 6: every per-class setting in one list, each one press from the screen that holds it.
    tab('classes', 'Class settings', 'class settings per class per-class where is the setting late pass settings practice pass limit rewards list section weekly goal pacing marking periods class code', 'classSettings'),
    tab('access', 'Accounts', 'student access join codes pin reset sign-in district id'),
    needs('lmsSync', tab('classroom', 'Google Classroom', 'google classroom publish passback')),
    tab('mathTools', 'Math Tools', 'math tools lab try a tool'),
    tab('simulator', 'Path Simulator', 'path simulator simulated student'),
    tab('demo', 'Demo', 'demo experience demo classroom'),
  ]) }),
]);

/**
 * The places of a district with these feature switches (a district profile's
 * `features`); left out, the current district's. Only `true` is on.
 */
export const teacherPlacesFor = (switches = CURRENT_DISTRICT_SWITCHES) => {
  const on = (feature) => !feature || switches?.[feature] === true;
  return Object.freeze(ALL_TEACHER_PLACES.flatMap((place) => {
    const shown = on(place.feature) ? place : (place.without ? { ...place, ...place.without } : null);
    const tabs = shown ? shown.tabs.filter((entry) => on(entry.feature)) : [];
    if (!tabs.length) return [];
    return [tabs.length === place.tabs.length && shown === place ? place : Object.freeze({ ...shown, tabs: Object.freeze(tabs) })];
  }));
};

/** The current district's places: what the rail, the top bar, Find and Home read. */
export const TEACHER_PLACES = teacherPlacesFor();

/** Whether a screen (a tab, or a view of one) is among a district's places; the current district's when none are given. */
export const hasScreen = (tabId, view = null, places = TEACHER_PLACES) => places.some((place) => place.tabs.some((entry) => entry.key === screenKey(tabId, view)));

const PLACE_BY_TAB = new Map(TEACHER_PLACES.flatMap((place) => place.tabs.map((entry) => [entry.id, place])));

/** Every workspace tab the new view can show, in place order (a tab with views is listed once). */
export const NEW_VIEW_TABS = Object.freeze([...new Set(TEACHER_PLACES.flatMap((place) => place.tabs.map((entry) => entry.id)))]);

/** The place a tab belongs to; Home for a tab the new view does not know. */
export const placeForTab = (tabId) => PLACE_BY_TAB.get(tabId) || TEACHER_PLACES[0];

// The tab last shown in each place, for this visit: the rail and the top bar
// are two components, and both read it.
const lastTabByPlaceThisVisit = {};
const lastViewByPlaceThisVisit = {};
export const rememberTab = (tabId, view = null) => {
  const place = PLACE_BY_TAB.get(tabId);
  if (!place) return;
  lastTabByPlaceThisVisit[place.id] = tabId;
  lastViewByPlaceThisVisit[place.id] = place.tabs.some((entry) => entry.id === tabId && entry.view === view) ? view : null;
};
/** The view a place opens on, with landingTabFor's tab: the one last used there, else none. */
export const landingViewFor = (placeId) => {
  const place = TEACHER_PLACES.find((entry) => entry.id === placeId) || TEACHER_PLACES[0];
  const tabId = landingTabFor(placeId);
  const view = lastViewByPlaceThisVisit[place.id] || null;
  return place.tabs.some((entry) => entry.id === tabId && entry.view === view) ? view : null;
};

/** The tab a place opens on: the one the teacher last used there, else its first. */
export const landingTabFor = (placeId, lastTabByPlace = lastTabByPlaceThisVisit) => {
  const place = TEACHER_PLACES.find((entry) => entry.id === placeId) || TEACHER_PLACES[0];
  const remembered = lastTabByPlace?.[place.id];
  return place.tabs.some((entry) => entry.id === remembered) ? remembered : place.tabs[0].id;
};

export const tabLabel = (tabId, view = null) => placeForTab(tabId).tabs.find((entry) => entry.key === screenKey(tabId, view))?.label || 'Home';

/** The phone's bottom bar: four places and More. */
export const PHONE_BAR_PLACES = Object.freeze(['home', 'class', 'grading', 'teams']);

/*
 * FIND, FOR SCREENS AND FEATURES (audit finding 17: Find could reach a
 * student, a class, an assignment or a TEKS code, never a screen).
 *
 * Returns the screens whose name, place or keywords hold every word typed,
 * best first: a match in the name before a match in the place, before a match
 * only in the keywords.
 */
export const findScreens = (query, { limit = 5, places = TEACHER_PLACES } = {}) => {
  // A mark on its own, as the "&" in "TEKS & Mastery", is not a word to look for.
  const words = String(query ?? '').toLowerCase().split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));
  if (!words.length || words.join('').length < 2) return [];
  const scored = [];
  places.forEach((place) => place.tabs.forEach((entry) => {
    const label = entry.label.toLowerCase();
    const placeLabel = place.label.toLowerCase();
    const haystack = `${label} ${placeLabel} ${entry.keywords}`;
    if (!words.every((word) => haystack.includes(word))) return;
    const score = words.reduce((total, word) => total + (label.startsWith(word) ? 4 : label.includes(word) ? 3 : placeLabel.includes(word) ? 2 : 1), 0);
    scored.push({ tabId: entry.id, view: entry.view, key: entry.key, label: entry.label, placeId: place.id, placeLabel: place.label, score });
  }));
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
};

/*
 * THE CLASS CHOOSER'S ORDER (audit finding 5: test classes sorted first and
 * became the default on four screens). Real classes by period, then name;
 * test classes last, in their own group. A class is a test class when its
 * name says so: there is no field for it.
 */
const TEST_CLASS_NAME = /\b(qa|test|demo|sandbox)\b/i;
export const isTestClass = (classRecord) => TEST_CLASS_NAME.test(String(classRecord?.name || ''));

const periodNumber = (classRecord) => {
  const match = /(\d+)/.exec(String(classRecord?.period || ''));
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
};

export const orderClassesForChooser = (classes = []) => {
  const active = (Array.isArray(classes) ? classes : []).filter((entry) => entry?.classId && entry.status !== 'archived');
  const byPeriod = (a, b) => periodNumber(a) - periodNumber(b)
    || String(a.name || '').localeCompare(String(b.name || ''), undefined, { numeric: true });
  return {
    classes: active.filter((entry) => !isTestClass(entry)).sort(byPeriod),
    testClasses: active.filter(isTestClass).sort(byPeriod),
  };
};

/** One class of the list, as the chosen class the workspace keeps. */
export const classChoice = (entry) => ({ classId: entry.classId, classPeriod: entry.period || null });

/**
 * The class a screen that answers for one class only (Weekly Path, Pacing:
 * app/screenScopes.js `allowAllClasses: false`) opens on when none is chosen:
 * the chooser's first real class by period; a test class only when there is
 * no other. Null when the screen takes "All classes" or a class is chosen.
 * The navigation chooses it as it opens the screen (finding 4): left to the
 * workspace's own default, the first class in the list, it could be a test class.
 */
// The one-class screens, named here: importing app/screenScopes.js from this
// module (fetched with the switch) split it into a file of its own in every
// first load. tests/platform/newTeacherView.test.mjs holds the two equal.
export const ONE_CLASS_TABS = Object.freeze(['weeklyPath', 'pacing']);
export const classToOpenOn = (tabId, classes = [], activeClassId = null) => {
  if (activeClassId || !ONE_CLASS_TABS.includes(tabId)) return null;
  const ordered = orderClassesForChooser(classes);
  const first = ordered.classes[0] || ordered.testClasses[0] || null;
  return first ? classChoice(first) : null;
};
