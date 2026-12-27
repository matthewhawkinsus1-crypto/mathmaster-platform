// THE FEATURE SWITCHES THAT ONLY THE SERVER READS.
//
// DISTRICT_FEATURES (districtFeatures.mjs) is read by the browser's screen
// gates on the first load, so a switch added there adds bytes to every first
// load. A switch for a feature that has no screen yet is not needed there. It
// lives here instead: a district's profile may set it (districtProfile.mjs
// accepts it, reads it as off when it is left out), and the functions behind
// it check it (districtFeatureGate.mjs). When its screen exists, it moves into
// DISTRICT_FEATURES in the same change that adds the screen, and leaves here.
//
// Nothing in src/ imports this file (tests/platform/lessonImportFunctions.test.mjs, "nothing in src/ can see the switch").

export const SERVER_ONLY_FEATURES = Object.freeze({
  // A teacher uploads a lesson PDF and MathMaster drafts an assignment from it
  // (docs/plans/2026-12-17-platform-ai-proposal.md, section A and F5). Off for
  // every district until the owner turns it on in that district's record; it
  // sends the text of the teacher's file to an outside AI service.
  aiLessonImport: Object.freeze({ requires: null, label: 'Draft an assignment from an uploaded lesson (AI)' }),
});
export const SERVER_ONLY_FEATURE_IDS = Object.freeze(Object.keys(SERVER_ONLY_FEATURES));
