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
import { gradedResult, ungradedResult } from '../gradingResult.mjs';
import { planeSpaceOn } from '../../learningDesignSwitches.mjs';
import {
  buildStartOf,
  isBuildablePlane,
  isPlaneTriple,
  judgeBuild,
  planeSpaceQuestionProblems,
  samePlaneNumbers,
  systemText,
} from '../../toolMath/planeSpace/planeSpaceMath.mjs';

export const PLANE_SPACE_OFF = 'plane-space-off';
export const PLANE_SPACE_MODE_NOT_BUILT = 'plane-space-mode-not-built';

// Ungraded work spends no try and is held for the teacher: until a mode's
// grading is written, that is the only honest answer for it.
const notBuilt = () => (planeSpaceOn() ? ungradedResult(PLANE_SPACE_MODE_NOT_BUILT) : ungradedResult(PLANE_SPACE_OFF));

/** The id of the part that carries what the student made, for View Student Work. It earns no credit. */
export const PLANE_SPACE_EVIDENCE_PART = 'built';

/*
 * BUILD IT. The work is { planes: [[a, b, c, d] x 3] }: twelve whole numbers.
 *
 * Each requirement of the goal is one part, judged from those numbers by exact
 * whole-number arithmetic. There is nothing to compare against: any three
 * planes that meet the goal are right.
 *
 * Planes the controls cannot reach (a number too large, a decimal, a plane
 * with no x, y or z) are not a build: nothing is complete, so nothing is
 * marked and no try is spent. So are the planes the question opened on: a
 * student who has moved nothing has not answered.
 */
const gradeBuild = (question, work) => {
  if (!planeSpaceOn()) return ungradedResult(PLANE_SPACE_OFF);
  const problems = planeSpaceQuestionProblems(question);
  if (problems.length) return ungradedResult('invalid-question', { detail: problems[0] });
  const start = buildStartOf(question);
  const planes = work?.planes;
  const built = isPlaneTriple(planes) && planes.every(isBuildablePlane) && !samePlaneNumbers(planes, start);
  const requirements = judgeBuild(question, built ? planes : start);
  if (!requirements) return ungradedResult('invalid-question');
  return gradedResult({
    parts: [
      ...requirements.map((requirement) => ({
        id: requirement.id,
        label: requirement.label,
        isComplete: built,
        isCorrect: built && requirement.met,
        response: built ? requirement.words : '',
      })),
      {
        id: PLANE_SPACE_EVIDENCE_PART,
        label: 'The three planes the student built',
        isComplete: built,
        isCorrect: built,
        graded: false,
        response: built ? systemText(planes) : '',
      },
    ],
  });
};

/*
 * The bound grader, built on first use rather than at import (as its
 * declaration is): a build with the switch off never calls this, so it is
 * dropped whole from the graders' lazy chunk.
 */
let bound = null;
export const planeSpaceGrader = () => {
  if (!bound) {
    bound = bindToolGrader(planeSpaceDeclaration(), 'planeSpace', {
      build: gradeBuild,
      turn: notBuilt,
    });
  }
  return bound;
};
