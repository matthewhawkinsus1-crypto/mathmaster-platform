/*
 * WHICH "OTHER OPERATIONS" A RELATION CAN USE (thanksgiving packet tool check).
 *
 * The relation solver used to open "Other operations" on every question and
 * list all five of them, so an Algebra I student solving x − 4 < 3 met "Take
 * square root", "Reverse absolute value" and "Complete the square" before the
 * first move. Those three are now listed only where the ORIGINAL relation can
 * use them, read once from the question, never from the student's progress:
 *
 *   Reverse absolute value   the relation holds an absolute value;
 *   Take square root,        the relation holds a power (x², (x − 3)²) or a
 *   Complete the square      radical, whose squaring leaves one.
 *
 * Because the list depends only on the question as given, it says nothing the
 * question does not already show (an absolute value bar, an exponent), and it
 * does not change as the student works: it is not a hint about when to use a
 * tool. "No solution" and "All real numbers" are conclusions any relation can
 * reach, so they are always listed.
 *
 * The panel starts open only where one of the three is listed (the absolute
 * value and quadratic lessons the solver was built for). A linear equation or
 * inequality starts it closed; it is one press away, as before.
 */
import {
  OTHER_ALGEBRA_OPERATIONS,
  relationStateContainsAbsoluteValue,
  relationStateContainsRadical,
  relationSolutionSummary,
} from '../../algebraRelationFoundation.js';

const relationHoldsPower = (state) => /\^|[²³]/.test(String(state?.original || ''));

const FITS = {
  reverseAbsolute: (state) => relationStateContainsAbsoluteValue(state),
  squareRoot: (state) => relationHoldsPower(state) || relationStateContainsRadical(state),
  completeSquare: (state) => relationHoldsPower(state) || relationStateContainsRadical(state),
};

/** The "Other operations" this relation (as the question gives it) can use, in the stable order. */
export const otherOperationsFor = (pristineState) => OTHER_ALGEBRA_OPERATIONS.filter((item) => (
  FITS[item.id] ? FITS[item.id](pristineState) : true
));

/** Whether "Other operations" starts open: only where it lists a tool beyond the two conclusions. */
export const otherOperationsOpenFor = (pristineState) => otherOperationsFor(pristineState).some((item) => Boolean(FITS[item.id]));

/**
 * How many branches of a split relation are solved, each read on its own
 * ("x = 5" or "x < 2"): the "1 of 2 branches solved" count under a split.
 */
export const branchesSolvedCount = (state) => (state?.branches || []).filter((branch) => (
  relationSolutionSummary({ ...state, special: null, connective: null, branches: [branch] }).solved === true
)).length;

/** The count's words. */
export const branchesSolvedText = (solved, total) => `${solved} of ${total} branches solved.`;
