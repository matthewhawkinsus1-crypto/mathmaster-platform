/*
 * Shared grader for the `planeSpace` registry tool: run by the tool when the
 * student presses its final button, and by the server as the authority. See
 * ../toolGraderDefinition.mjs.
 *
 * Nothing here reads a stored answer, because there is none. A build is judged
 * from the twelve whole numbers the student made; a turn from the student's
 * moves, replayed on the question's own system
 * (../../toolMath/planeSpace/planeSpaceMath.mjs).
 *
 * While PLANE_SPACE is off nothing is graded: every item answers ungraded
 * 'plane-space-off'.
 */
import { planeSpaceDeclaration } from '../declarations/planeSpace.mjs';
import { bindToolGrader } from '../toolGraderDefinition.mjs';
import { ungradedResult } from '../gradingResult.mjs';
import { planeSpaceOn } from '../../learningDesignSwitches.mjs';

export const PLANE_SPACE_OFF = 'plane-space-off';
export const PLANE_SPACE_MODE_NOT_BUILT = 'plane-space-mode-not-built';

// Ungraded work spends no try and is held for the teacher: until a mode's
// grading is written, that is the only honest answer for it.
const notBuilt = () => (planeSpaceOn() ? ungradedResult(PLANE_SPACE_MODE_NOT_BUILT) : ungradedResult(PLANE_SPACE_OFF));

/*
 * The bound grader, built on first use rather than at import (as its
 * declaration is): a build with the switch off never calls this, so it is
 * dropped whole from the graders' lazy chunk.
 */
let bound = null;
export const planeSpaceGrader = () => {
  if (!bound) {
    bound = bindToolGrader(planeSpaceDeclaration(), 'planeSpace', {
      build: notBuilt,
      turn: notBuilt,
    });
  }
  return bound;
};
