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
// When a caller carries its district (tenancy design, section 5.1), the
// switches come with it and this copy goes.
//
// Like districtProfile.js: a screen is listed with the switch it depends on
// and asks laterScreenOn('its.id') before it draws. It never asks which
// district this is.

/** The current district's switches that only later-loaded screens ask about. */
export const LATER_DISTRICT_SWITCHES = Object.freeze({
  aiAssist: true,
  // Off for the current district (the pilot results report, decided by the owner 2026-12-11).
  pilotReport: false,
});

/**
 * Switches whose screens ask the SERVER whether they are on, after Home has drawn, and never a copy in the
 * browser: no copy holds them, so a district or a school can be turned on by its record alone. Each says how
 * its screens ask. The tests hold that every switch is in exactly one of the two copies or here, and that no
 * screen asks either copy about one of these.
 */
export const SERVER_ASKED_SWITCHES = Object.freeze({
  // The restroom pass (docs/plans/2026-12-16-restroom-pass-district-design.md, sections 6.4 and 11, the audit's
  // F7): its two starters call restroomPassState once Home has drawn, and only while RESTROOM_PASS_MAY_ASK is on.
  restroomPass: 'restroomPassState, after Home has drawn',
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
  // The pilot results report's screen (not built yet). Its callables, createPilot, storePilotWeeks and
  // getPilotReport, are wired and refused while this switch is off; the screen is the owner's call.
  'teacher.pilotReport': 'pilotReport',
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
