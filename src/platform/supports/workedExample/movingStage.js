/*
 * A MOVE OF THE TOOL, IN PARTS (docs/plans/2026-12-22-moving-mini-explanations-design.md).
 *
 * The replay's board says a move as whole lines. For the picture that moves,
 * the same move is said in parts: the terms of each side as they were, the
 * tile that lands on both sides, and which terms it cancels. Every part comes
 * from the engine (splitAdditiveTerms) and the two lines from the board, so
 * the picture can show nothing the still lines would not. Built only while
 * MOVING_EXPLANATIONS is on, and only when a replay is played.
 */
import { expressionToLatex, splitAdditiveTerms } from '../../../../functions/shared/algebra/algebraAstEngine.mjs';

const compact = (value) => String(value ?? '').replace(/[\s*]+/g, '');
const sidesOf = (latex) => latex.split('=').map((side) => side.trim());

/**
 *   { stage: { kind: 'move', operation, tile, sides: [{ terms: [{ latex, gone }], tileGone }], after: [left, right] } }
 *
 * or {} where a side cannot be taken apart: the move is then drawn as its
 * still lines. `gone` is a term the tile cancels. Dividing and multiplying
 * strike nothing out: the tile lands on the whole side and the new line follows.
 */
export const algebraMoveStage = ({ equation, operation, operand, cancels = [], after }) => {
  const left = splitAdditiveTerms(equation.left);
  const right = splitAdditiveTerms(equation.right);
  const landing = splitAdditiveTerms(operand);
  const afterSides = sidesOf(after);
  if (!left?.length || !right?.length || !landing?.length || afterSides.length !== 2) return {};
  const additive = operation === 'add' || operation === 'subtract';
  const single = landing.length === 1;
  const sign = operation === 'subtract' ? -1 : 1;
  // What lands, as a term of its own: subtracting 2x lands "− 2x", and subtracting −2x lands "+ 2x".
  const landed = additive && single ? { sign: sign * landing[0].sign, size: compact(landing[0].magnitudeText) } : null;
  const partsOf = (terms, side) => {
    // The one term it cancels: the same size with the other sign, on a side the engine says cancels.
    const gone = landed && cancels.includes(side)
      ? terms.findIndex((term) => term.sign === -landed.sign && compact(term.magnitudeText) === landed.size)
      : -1;
    return { terms: terms.map((term, index) => ({ latex: term.latex, gone: index === gone })), tileGone: gone >= 0 };
  };
  const written = expressionToLatex(operand).trim();
  const tile = !additive ? (operation === 'multiply' ? `\\times ${single ? written : `\\left(${written}\\right)`}` : written)
    : landed ? `${landed.sign < 0 ? '-' : '+'} ${landing[0].magnitudeLatex}`
      : `${sign < 0 ? '-' : '+'} \\left(${written}\\right)`;
  return { stage: { kind: 'move', operation, tile, sides: [partsOf(left, 'left'), partsOf(right, 'right')], after: afterSides } };
};
