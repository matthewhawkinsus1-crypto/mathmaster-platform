"use strict";

/*
 * AN EMPTY RESPONSE SPENDS NO TRY, ON MY MATH PATH, LIVE CHALLENGE AND
 * CORRECTIONS (shared/pathBlankResponse.mjs).
 *
 * Its own file, not lib/mathPath.js: the rule reads the tools' grading
 * declarations, and every function that loads mathPath.js would be redeployed
 * with the graders whether it grades or not (releasePlan.test.mjs).
 */

/**
 * Null for a response that holds an answer, or the sentence a student reads
 * when it holds nothing. Asked once it is `graded`: work that is right as it
 * stands is an answer. `raw` when the caller has already read the work out of
 * a stored envelope.
 */
async function blankResponseMessage(grading, responsePayload, graded, raw) {
  if (graded?.isCorrect) return null;
  const [{ pathResponseIsBlank }, { BLANK_RESPONSE_MESSAGE }] = await Promise.all([
    import("../shared/pathBlankResponse.mjs"), import("../shared/serverGrading/blankWork.mjs"),
  ]);
  return pathResponseIsBlank({ privateGrading: grading, payload: responsePayload || {}, ...(raw === undefined ? {} : { raw }) })
    ? BLANK_RESPONSE_MESSAGE : null;
}

module.exports = { blankResponseMessage };
