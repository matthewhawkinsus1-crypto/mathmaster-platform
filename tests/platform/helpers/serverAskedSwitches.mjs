// Switches whose screens ask the SERVER whether they are on, after Home has drawn, and never a copy in the
// browser: no copy holds them (src/platform/district/districtLaterScreens.js, CURRENT_DISTRICT_SWITCHES), so a
// district or a school can be turned on by its record alone. Each says how its screens ask. The tests hold that
// every switch is in exactly one of the two browser copies or here, and that no screen asks either copy about one
// of these.
//
// A list for the tests only: no browser chunk carries it (the lead's ruling on audit two's read of the restroom
// pass's step 1, which found it as a dead literal in a later chunk).
export const SERVER_ASKED_SWITCHES = Object.freeze({
  // The restroom pass (docs/plans/2026-12-16-restroom-pass-district-design.md, sections 6.4 and 11, the audit's
  // F7): its two starters call restroomPassState once Home has drawn, and only while RESTROOM_PASS_MAY_ASK is on.
  restroomPass: 'restroomPassState, after Home has drawn',
});
