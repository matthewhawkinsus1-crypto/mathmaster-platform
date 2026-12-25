import { matchesNumericAnswer, parseNumericAnswer } from '../shared/toolMath.mjs';

/*
 * A typed coordinate of a solution: within 0.05, as always, but 0 only where
 * the coordinate is 0 (0 used to be right for 0.04). Under 0.00005 the reduced
 * matrix on screen prints 0, so 0 is right there.
 */
export const matchesSolutionValue = (typed, value) => matchesNumericAnswer(typed, value, 0.05)
  && (parseNumericAnswer(typed) !== 0 || Math.abs(value) < 0.00005);
