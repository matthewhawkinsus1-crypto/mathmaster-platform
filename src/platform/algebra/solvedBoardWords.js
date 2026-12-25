/*
 * WHAT STEP ALGEBRA SAYS OF A FINISHED BOARD, TRUE TO WHAT IS ON IT.
 *
 * An equation solved for a letter is finished when the letter stands alone as
 * written (isSolvedEquation), so "isolated" is true here. What the other side
 * still holds is said too: w = −9 − 16 is finished, and can still be
 * simplified. These words decide nothing, and never say that finished work is
 * wrong or that more is owed. A board that is not finished has its own words
 * (finalFormIssueMessage: "w is not alone yet").
 *
 * With verdicts withheld (a DOL, a test) the words never say "solved".
 */
import { expressionIsSimplified } from '../../algebraAstEngine.js';

const letterOf = (equation) => String(equation?.objective?.variable || equation?.variable || 'x');
const isLetterAlone = (side, letter) => String(side ?? '').replace(/[\s()]/g, '') === letter;
// One written number, brackets aside: −25, 0.5, (−25)/(4). 5(3) and −9 − 16 are not.
const ONE_NUMBER = /^[\s(]*-?[\s(]*(?:\d+(?:\.\d+)?|\.\d+)[\s)]*(\/[\s(]*\d+[\s)]*)?$/;
const isPlainNumber = (side) => {
  const read = ONE_NUMBER.exec(String(side ?? ''));
  return Boolean(read) && (!read[1] || expressionIsSimplified(side));
};
const isArithmetic = (side) => !/[A-Za-z\\]/.test(String(side ?? ''));

/** The words for a committed equation the engine calls solved. */
export const solvedBoardWords = (equation, { verdictsShown = true } = {}) => {
  // 2x + 3y = 6 is finished with no letter alone: its target is a form.
  if (equation?.objective?.kind === 'linearStandardForm') return 'The equation is now in the target form.';
  if (!verdictsShown) return 'The variable is isolated. Record your answer when you are ready.';
  if (equation?.objective?.requireSimplifiedFinalForm) return 'The requested variable is isolated in simplified final form.';
  const other = isLetterAlone(equation?.left, letterOf(equation)) ? 'right' : 'left';
  if (isPlainNumber(equation?.[other])) return 'The requested variable is isolated. The equation is solved.';
  return isArithmetic(equation?.[other])
    ? `The requested variable is isolated. The equation is solved. You can still simplify the ${other} side, but it is optional.`
    : 'The requested variable is isolated. The equation is solved; further simplification is optional.';
};
