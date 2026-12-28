// District-dependent screens that are NOT in a first load.
//
// src/platform/district/districtProfile.js is the gate for the screens a
// teacher's first load draws, and that load has no room left
// (scripts/check-first-load-budget.mjs): a switch added to its copy is bytes
// every teacher downloads before Home. A screen that is fetched later (the
// lesson builder, Preflight, the question editor) asks HERE instead.
//
// TO ADD NOTHING TO A FIRST LOAD this module has to stay out of it in two ways
// (tests/platform/districtLaterScreens.test.mjs holds both):
//   - it imports nothing, like districtProfile.js, so it pulls no other file
//     in. The switches below are a copy the tests hold equal to the district
//     profile (functions/shared/districtProfileData.mjs): change one there,
//     then here;
//   - it is imported only by a module that is itself fetched later and is
//     already a file of its own (today: the AI service). Imported by two
//     screens directly it would become a new file, and every first load
//     lists the files it may fetch later.
// A teacher of another district brings their own switches from the sign-in, and
// they are read instead of the copy (SCREENS_FOLLOW_DISTRICT,
// browserCarriesDistrict.js, off as shipped).
//
// Like districtProfile.js: a screen is listed with the switch it depends on
// and asks laterScreenOn('its.id') before it draws. It never asks which
// district this is.

/** The current district's switches that only later-loaded screens ask about. */
export const LATER_DISTRICT_SWITCHES = (globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict?.features) || Object.freeze({
  aiAssist: true,
  // Off, for every district (the recommendations design, 8.3).
  recommendations: false,
  // Off, for every district (the goal-setting design; the owner's Q48).
  studentGoals: false,
});

/** Screen or control id -> feature switch (DISTRICT_FEATURES). */
export const LATER_DISTRICT_SCREENS = Object.freeze({
  // "Build Assignment in MathMaster", and Preflight's "Build notes" and
  // "Build Honors Depth" with MathMaster AI: MathMaster sends the request to
  // an outside AI service. Copying a request to paste into a tool of the
  // teacher's own stays: MathMaster sends nothing.
  'teacher.authoring.aiBuild': 'aiAssist',
  // "Repair with MathMaster AI" on a question, in Preflight and the editor.
  'teacher.authoring.aiRepair': 'aiAssist',
  // The item analysis of a released secure Test (TestCycleControls' "Item
  // analysis"). It does not import this file: that would make this file a
  // second chunk and add a name to every first load. The server says whether
  // it may be opened (listTeacherTestCycleRecords' itemAnalysis, true only
  // with this switch on) and refuses the call itself when it is off.
  'teacher.testItemAnalysis': 'recommendations',
  // A student's goal card and its set-a-goal and look-back flow, and the
  // teacher's Goals view and weekly card. Both are fetched later, never in a
  // first load; the device asks here before it fetches anything or calls the
  // server, so a district with the switch off costs no call and no file.
  'student.goals': 'studentGoals',
  'teacher.goals': 'studentGoals',
});

/**
 * Whether a later-loaded, district-dependent screen exists for the district.
 * An id that is not listed throws: a gate on a misspelt screen must not
 * quietly hide it, or quietly show it. `profile` (a resolved district
 * profile) is for tests; left out, the current district's switches.
 */
export const laterScreenOn = (screen, profile = null) => {
  const feature = LATER_DISTRICT_SCREENS[screen];
  if (!feature) throw new Error(`Unknown district screen "${screen}". Add it to LATER_DISTRICT_SCREENS first.`);
  return (profile ? profile.features : LATER_DISTRICT_SWITCHES)[feature] === true;
};
