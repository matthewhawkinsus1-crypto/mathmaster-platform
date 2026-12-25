/*
 * WHICH VERSIONS OF A QUESTION A LIVE ROUND MAY DRAW.
 *
 * The bank's candidates are checked by their base question, but a family with
 * versions issues one of the versions, and a version can be one a round cannot
 * present (liveChallenge.mjs liveChallengeResponseReadiness): the student would
 * read "This question cannot be answered safely in Live Challenge".
 *
 * So those versions are left out BEFORE the round's seed chooses. The choice
 * depends only on the question and the seed, never on a retry, so opening a
 * round, reading its progress and grading its answer all draw the same version.
 * A family with nothing to leave out is returned as it is, and draws exactly
 * what it drew before.
 *
 * A SECOND-CHANCE ROUND ASKS THE SAME QUESTION AGAIN. It has a round number, and
 * so a seed, of its own. Left to that seed it could come back as another
 * version, sometimes a harder one, when the class was told it would see again
 * what it missed. So its version is the one its original round drew, and only
 * its numbers come from its own seed.
 */

import { effectivePathVariants, hasPathVariants } from './pathQuestionGeneration.mjs';
import { liveChallengeEligible } from './liveChallenge.mjs';

/** The question with only the versions a live round can present; null when it has none. */
export const liveChallengeDrawable = (question) => {
  if (!hasPathVariants(question)) return question;
  const versions = effectivePathVariants(question);
  const answerable = versions.filter((entry) => liveChallengeEligible(entry.template));
  if (answerable.length === versions.length) return question;
  return answerable.length ? { ...question, variants: answerable.map((entry) => entry.variant) } : null;
};

/** The question with only the version its original round drew. `originalDraw` is that round's draw of this same question. */
export const replayDrawable = (question, originalDraw) => {
  const version = effectivePathVariants(question).find((entry) => entry.variant && entry.variantIndex === originalDraw?.parameters?.__variantIndex);
  return version ? { ...question, variants: [version.variant] } : question;
};
