"use strict";

/**
 * WHICH SCREENS THE CALLER'S DISTRICT HAS, for the sign-in's answer (docs/plans/2026-12-26-demo-district-rehearsal.md, gap 5).
 *
 * The browser is built with the current district's own list of tools (src/platform/district/districtProfile.js), and may
 * not read a district's record. So a teacher of any OTHER district is told theirs when they sign in: their district's
 * feature switches, its gradebook's name and grade file, and the few words the screens print. A piece of the profile, in its shape.
 *
 * For a teacher of the current district: null, and the answer is what it always was. Nothing is read either way.
 * It draws screens and guards nothing: every callable asks for its own switch (functions/shared/districtFeatureGate.mjs).
 */
async function screensOfAnotherDistrict(auth) {
  const [{ districtProfileOf, requestDistrict }, { resolveDistrictProfile, DISTRICT_FEATURE_IDS }] = await Promise.all([
    import("../shared/districtTenancy.mjs"), import("../shared/districtProfile.mjs"),
  ]);
  const district = requestDistrict(auth);
  if (district === resolveDistrictProfile().id) return null;
  const { features, gradebook, settings } = districtProfileOf(district);
  return {
    features: Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, features[id] === true])),
    gradebook,
    settings: { termName: settings.termName, passingScore: settings.passingScore },
  };
}

module.exports = { screensOfAnotherDistrict };
