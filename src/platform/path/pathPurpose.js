/*
 * WHAT A WEEKLY SESSION IS FOR, AND THE HARDEST LEVEL THERE ARE QUESTIONS AT.
 *
 * Apart from recommendationV2.js, which chooses the week: a student's Home and Path screens need these names, and choosing
 * a week is not their work, so it is not loaded with them.
 */

/** Why this skill is being recommended. A TEKS alone never said. */
export const PURPOSE = Object.freeze({
  CURRENT_LEARNING: 'currentLearning',
  RESPONSIVE_REVIEW: 'responsiveReview',
  FOUNDATION_BRIDGE: 'foundationBridge',
  RETENTION: 'retention',
  TRANSFER: 'transfer',
  EXTENSION: 'extension',
});

export const PURPOSE_LABEL = Object.freeze({
  [PURPOSE.CURRENT_LEARNING]: 'Current learning',
  [PURPOSE.RESPONSIVE_REVIEW]: 'Review',
  [PURPOSE.FOUNDATION_BRIDGE]: 'Foundation Bridge',
  [PURPOSE.RETENTION]: 'Retention check',
  [PURPOSE.TRANSFER]: 'Transfer',
  [PURPOSE.EXTENSION]: 'Challenge',
});

/**
 * WHAT THE CONTENT ACTUALLY AUTHORS.
 *
 * Auditing all 5,150 generator templates: DOK runs 1-3 and difficulty band runs
 * 1-4. Nothing anywhere is authored at band 5. That matters because a student
 * who is stable at band 4 earns an extension, `stable + 1` asks for band 5, and
 * no template can answer — which the student meets as an empty or failed
 * session, not as "there is nothing harder here".
 *
 * Requesting inside the authored range is the difference between the engine
 * degrading honestly and the engine breaking. These are the OBSERVED ceilings,
 * not aspirations: if the bank later authors band 5, raise this and the
 * audit test that pins it will tell you to.
 */
export const AUTHORED_CEILING = Object.freeze({ dok: 3, difficultyBand: 4 });
