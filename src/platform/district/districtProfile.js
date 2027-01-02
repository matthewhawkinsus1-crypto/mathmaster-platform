// The district profile, for the browser.
//
// The profile itself is shared with the Cloud Functions
// (functions/shared/districtProfile.mjs): this is the browser's entry to it,
// plus the one thing only the browser has, SCREENS.
//
// A screen that exists only for districts with an optional feature is listed
// in DISTRICT_SCREENS with the feature switch it depends on, and asks
// districtScreenOn('its.id') before it draws or installs anything. It never
// asks which district this is, and never names a vendor to decide.
//
// This file is deliberately tiny, because the teacher's first load imports
// it and that load has no room left (scripts/check-first-load-budget.mjs). It
// imports nothing: not the profile, not its data, no connector code. The
// current district's switches are copied into CURRENT_DISTRICT_SWITCHES
// below, and tests/platform/districtProfile.test.mjs fails the moment the
// copy and the district profile (functions/shared/districtProfileData.mjs)
// differ. Change a switch there, then here. A teacher of another district
// brings their own list from the sign-in, and it is read instead of the copy
// (SCREENS_FOLLOW_DISTRICT, browserCarriesDistrict.js, off as shipped).

/** The current district's feature switches: a copy the tests hold equal to its profile; or the signed-in teacher's own district's. */
export const CURRENT_DISTRICT_SWITCHES = (globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict?.features) || Object.freeze({
  gradebookSync: true,
  studentGradebookView: true,
  attendanceMirror: true,
  failureNotices: true,
  familyMessaging: true,
  disciplineTracker: true,
  lmsSync: true,
});

/**
 * Every screen, tab or browser bridge that exists only while a feature
 * switch is on: screen id -> feature switch (DISTRICT_FEATURES).
 */
export const DISTRICT_SCREENS = Object.freeze({
  // Teacher sidebar tab and screen: the Discipline Tracker.
  'teacher.discipline': 'disciplineTracker',
  // Setup's tab and screen for the district's learning management system.
  'teacher.classroom': 'lmsSync',
  // Grade Export's gradebook sync panel.
  'teacher.gradeTransfer.sync': 'gradebookSync',
  // Parent Contact Center's "Failure notices" view.
  'teacher.parentContacts.failureNotices': 'failureNotices',
  // The bridges the browser extension talks to (window.mathmaster…).
  'bridge.gradebookSync': 'gradebookSync',
  'bridge.attendanceMirror': 'attendanceMirror',
  'bridge.failureNotices': 'failureNotices',
});

/**
 * Whether a district-dependent screen exists for the district. An id that is
 * not in DISTRICT_SCREENS throws: a gate on a misspelt screen must not
 * quietly hide it, or quietly show it. `profile` (a resolved district
 * profile) is for tests; left out, the current district's switches.
 */
export const districtScreenOn = (screen, profile = null) => {
  const feature = DISTRICT_SCREENS[screen];
  if (!feature) throw new Error(`Unknown district screen "${screen}".`);
  return (profile ? profile.features : CURRENT_DISTRICT_SWITCHES)[feature] === true;
};

/**
 * Whether a teacher tab exists for the district. A tab that depends on a
 * feature switch is the screen `teacher.<tab id>` in DISTRICT_SCREENS
 * (teacherTabScreens lists them); a tab with no such screen always exists.
 */
export const teacherTabOn = (tab, profile = null) => {
  const screen = `teacher.${tab}`;
  return DISTRICT_SCREENS[screen] ? districtScreenOn(screen, profile) : true;
};
