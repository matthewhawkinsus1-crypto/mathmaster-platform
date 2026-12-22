/*
 * Grading declaration for the `systemsWorkspace` registry tool.
 *
 * The workspace is several tools in one, so its modes are declared in two
 * groups owned separately:
 *
 *   systemsWorkspace/algebraic.mjs  — `algebraic` (2x2 / 3x3 substitution and
 *                                      elimination, special-case outcomes)
 *   systemsWorkspace/graphical.mjs  — `linear`, `inequalities`,
 *                                      `linearQuadratic`, `matrix`, `matrix3`,
 *                                      `spatial`
 *
 * The mode is the one the WORKSPACE renders, resolved by the same
 * resolveSystemsWorkspaceMode the component uses (old V5 content defaulted to
 * "linear" is still routed to the algebraic workspace).
 *
 * Light by design. The mathematics is in ../tools/systemsWorkspace*.
 */
import { declareTool } from '../toolGraderDefinition.mjs';
import { resolveSystemsWorkspaceMode } from '../../toolMath/systemsWorkspace/systemsWorkspaceMode.mjs';
import algebraicModes from './systemsWorkspace/algebraic.mjs';
import graphicalModes, { graphicalModeSupport } from './systemsWorkspace/graphical.mjs';

// Solved one equation at a time, a row the question prints as "z = 3" is
// already filled in when the workspace opens.
const statedValues = (question, mode, work) => (work.method === 'byEquation' ? {
  values: Object.fromEntries((question.equations || []).flatMap((equation) => {
    const stated = /^\s*([a-z])\s*=\s*(-?\d+(?:\.\d+)?)\s*$/i.exec(typeof equation === 'string' ? equation : '');
    return stated ? [[stated[1], Number(stated[2])]] : [];
  })),
} : null);

// A check prints each equation's right side; the left side is typed.
const printedRightSides = (verification) => (verification && typeof verification === 'object' ? Object.fromEntries(
  Object.entries(verification).map(([equation, sides]) => [equation, { right: sides?.right }]),
) : null);

export default declareTool({
  contractVersion: 1,
  // A route, a check whose right sides are printed, and counts of presses are
  // no answer; the values, points and choices beside them are.
  blank: {
    ignore: [
      'id', 'dimension', 'method', 'visible', 'outcomesWithheld', 'modelingSent', 'technologyUsed',
      'boundaryAttempts', 'styleAttempts', 'shadeAttempts',
    ],
    opening: (question, mode, work) => ({ ...statedValues(question, mode, work), verification: printedRightSides(work.verification) }),
  },
  defaultMode: 'linear',
  resolveMode: (question) => resolveSystemsWorkspaceMode(question),
  // A spatial model with no answer fields is an exploration with no Check:
  // readiness and Pre-Flight must not call it server-graded.
  supports: (question, mode) => graphicalModeSupport(question, mode),
  modes: {
    ...graphicalModes,
    ...algebraicModes,
  },
});
