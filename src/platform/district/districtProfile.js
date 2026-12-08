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
// This file is deliberately light, because the teacher's first load imports
// it (scripts/check-first-load-budget.mjs): it reads the feature switches
// alone (functions/shared/districtFeatures.mjs), not the full profile with
// its validation, and no connector code. The full profile is
// functions/shared/districtProfile.mjs; connector lookups are in
// functions/shared/districtConnectorCatalog.mjs, for code that loads later.

import { featureOnIn } from '../../../functions/shared/districtFeatures.mjs';

export { DISTRICT_FEATURES } from '../../../functions/shared/districtFeatures.mjs';

/**
 * Every screen, tab or browser bridge that exists only while a feature
 * switch is on: screen id -> feature switch (DISTRICT_FEATURES).
 */
export const DISTRICT_SCREENS = Object.freeze({
  // Teacher sidebar tab and screen: the Discipline Tracker.
  'teacher.discipline': 'disciplineTracker',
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
  if (!feature) throw new Error(`Unknown district screen "${screen}". Add it to DISTRICT_SCREENS first.`);
  return profile ? featureOnIn(feature, profile.features) : featureOnIn(feature);
};

/** The teacher sidebar's tab ids that depend on a feature switch: tab -> screen id. */
export const TEACHER_TAB_SCREENS = Object.freeze({ discipline: 'teacher.discipline' });

/** Whether a teacher tab exists for the district. A tab with no switch always does. */
export const teacherTabOn = (tab, profile = null) => (
  TEACHER_TAB_SCREENS[tab] ? districtScreenOn(TEACHER_TAB_SCREENS[tab], profile) : true
);
