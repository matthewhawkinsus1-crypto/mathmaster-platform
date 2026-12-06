/*
 * THE STRATEGIC HINT NEVER NAMES A REPEATING DECIMAL.
 *
 * Step Algebra's standing hint suggests the solver's next move, "Look for a
 * move that cancels a term: Subtract … on both sides". Its number is the
 * solver's combined constant, a float, so on −(1/3)(x + 4) + 14 = 2x + 1
 * (Algebra I M3 T1 L1 Honors PR 1, a family question students are using) the
 * first hint a student opened read "Subtract 12.6666666667 on both sides":
 * 38/3, a number that is on no term of the board and cannot be typed exactly.
 * Found by the 2026-12-05 audit. Such a move is no longer offered; the
 * question's own hints are.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { parseEquationInput } from '../../src/algebraAstEngine.js';
import { strategicHintReadings, strategicMoveIsReadable } from '../../src/platform/algebra/committedEquationFacts.js';
import { region } from './helpers/sourceContract.mjs';

const moveFor = (text) => strategicHintReadings(parseEquationInput({ equation: text }), { offered: true }).suggestedMove;

test('a move whose number repeats is not offered; whole numbers and short decimals are', () => {
  const thirds = moveFor('-(1/3)*(x + 4) + 14 = 2*x + 1');
  assert.ok(thirds, 'the solver does suggest a move here');
  assert.equal(strategicMoveIsReadable(thirds), false, `"${thirds.operation} ${thirds.operand}" would be shown`);

  ['3x + 5 = 20', '2x - 7 = 9', '0.5x + 1.25 = 3', '-4x = 12'].forEach((text) => {
    const move = moveFor(text);
    assert.ok(move, text);
    assert.equal(strategicMoveIsReadable(move), true, `${text}: ${move.operation} ${move.operand}`);
  });
});

test('the board shows the strategic hint only for a move with a readable number', () => {
  const core = readFileSync(new URL('../../src/StepByStepAlgebraCore.jsx', import.meta.url), 'utf8');
  const hint = region(core, 'const strategicHint = ', 'useEffect(() => {', 'the strategic hint');
  assert.match(hint, /&& strategicMoveIsReadable\(suggestedMove\)/);
});
