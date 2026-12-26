// THE ASSESSMENTS' NAMES, ON THEIR OWN (PF01).
//
// A student's Home reads one thing from the assessment crosswalk: what to call
// an assessment (a question card's "Digital SAT practice", the weekly plan's
// transfer reason). The crosswalk itself (assessmentCrosswalk.js) resolves a
// skill to the assessments it appears on, and importing the names from there
// carried it in front of every student's Home. assessmentCrosswalk.js
// re-exports this object, so every caller reads the same one; the crosswalk
// loads with My Math Path, the question screen and the teacher's tools.
//
// The keys are EXAM_TYPES' values (examDomainRegistry.js), written out: that
// file's list of every exam's domains came to Home for these four words.
// tests/platform/firstLoadFrameworkLabels.test.mjs holds the two the same.

export const FRAMEWORK_LABELS = Object.freeze({
  digitalSAT: 'Digital SAT',
  act: 'ACT',
  tsia2: 'TSIA2',
  asvab: 'ASVAB',
});
