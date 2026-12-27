// THE FEATURE SWITCHES, light enough for a teacher's first load.
//
// Which optional features exist (DISTRICT_FEATURES) and whether one is on for
// the current district. The full profile (districtProfile.mjs: merge, the
// validation of every section, connectors, settings) is about three times
// this size, and a teacher's Home only asks "is this screen's switch on", so
// the browser's screen gates (src/platform/district/districtProfile.js) read
// here instead (scripts/check-first-load-budget.mjs).
//
// Not a second source of truth: districtProfile.mjs imports DISTRICT_FEATURES
// from here, and tests/platform/districtProfile.test.mjs holds every switch
// read here equal to resolveDistrictProfile()'s, which also validates the
// checked-in data (a switch on with no connector for it is refused there).
//
// Pure and shared, like districtProfile.mjs.

import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from './districtProfileData.mjs';

/**
 * The optional features. `requires` is the slot that must be filled (not
 * 'none') for the feature to be on: a district with no gradebook connector
 * cannot have gradebook sync. Every one is OFF unless a district turns it on.
 */
export const DISTRICT_FEATURES = Object.freeze({
  gradebookSync: Object.freeze({ requires: 'gradebook', label: 'Send grades to the district gradebook' }),
  studentGradebookView: Object.freeze({ requires: 'gradebook', label: 'Students see their gradebook average and what would raise it' }),
  attendanceMirror: Object.freeze({ requires: 'gradebook', label: 'Read posted attendance from the district system' }),
  failureNotices: Object.freeze({ requires: 'gradebook', label: 'Failing-grade notices to families' }),
  familyMessaging: Object.freeze({ requires: 'messaging', label: 'Send family messages through the district messaging system' }),
  disciplineTracker: Object.freeze({ requires: null, label: 'Discipline tracker' }),
  // Everything MathMaster does with the district's learning management
  // system: connect a teacher's account, match courses and rosters, publish
  // assignments and materials, and return grades (decision log 2026-12-09, D3).
  lmsSync: Object.freeze({ requires: 'lms', label: 'Publish to the learning management system and return grades to it' }),
  // MathMaster sends a teacher's lesson request to an outside AI service and
  // checks what comes back. A district may decline it: its privacy agreement
  // lists every outside service. Pasting in a lesson a teacher wrote with a
  // tool of their own is not this; that is the ordinary import, and core.
  aiAssist: Object.freeze({ requires: null, label: 'AI-assisted lesson authoring and repair' }),
  // Recommendations from student data (docs/plans/2026-12-17-recommendations-
  // from-student-data.md, on the spine). Its first slice: the item analysis of
  // a released secure Test, facts only. Off for every district, the current
  // one too, until the owner turns it on, and only once stamping is on.
  recommendations: Object.freeze({ requires: null, label: 'Recommendations from student data: secure Test item analysis' }),
  // A student picks one skill to work on, a plan, and a weekly look-back; the
  // teacher sees the class's goals (docs/plans/2026-12-20-student-goal-setting-
  // design.md on claude/lane-goal-setting-design; the owner's Q48). Off for
  // every district, the current one too, until the owner turns it on, and only
  // once stamping is on: a goal must carry its district from its first write.
  studentGoals: Object.freeze({ requires: null, label: 'Student goal setting and tracking' }),
});
export const DISTRICT_FEATURE_IDS = Object.freeze(Object.keys(DISTRICT_FEATURES));

/** The current district's switches as checked in (a switch left out is off). */
export const currentDistrictFeatures = () => DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID]?.features || {};

/**
 * Whether a feature is on in a set of switches: a profile's `features`, or
 * the current district's. An unknown feature throws: a screen gated on a
 * misspelt switch must not quietly disappear, or quietly stay.
 */
export const featureOnIn = (feature, features = currentDistrictFeatures()) => {
  if (!DISTRICT_FEATURES[feature]) throw new Error(`Unknown feature switch "${feature}".`);
  return features?.[feature] === true;
};
