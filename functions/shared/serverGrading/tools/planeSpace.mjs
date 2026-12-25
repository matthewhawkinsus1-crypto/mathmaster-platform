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
  PLANE_NAMES,
  PLANE_VARIABLES,
  buildStartOf,
  equationText,
  isBuildablePlane,
  isPlaneTriple,
  judgeBuild,
  moveText,
  planeSpaceQuestionProblems,
  refusalWords,
  replayMoves,
  samePlaneNumbers,
  soloVariable,
  systemText,
  turnSystemOf,
} from '../../toolMath/planeSpace/planeSpaceMath.mjs';

export const PLANE_SPACE_OFF = 'plane-space-off';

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

/** The ids of the parts that carry what the student did in a turn, for View Student Work. They earn no credit. */
export const PLANE_SPACE_TURN_EVIDENCE = /* @__PURE__ */ Object.freeze({ legal: 'legal', last: 'last-form', moves: 'moves' });

// A part's words are cut at 240 characters (gradingResult.mjs), so a long list of moves is given in several parts.
const MOVES_PER_PART = 12;

/*
 * TURN THE PLANES. The work is { moves: [{ type, target, source, k }] }.
 *
 * The browser's own copy of the system is never read. The moves are replayed
 * here on the question's system, one at a time, in whole numbers. The first
 * move that is not a legal one (a plane added to itself, times 0, a division
 * that does not come out even, anything that is not a move) is refused, and
 * with it the answer: no letter is credited.
 *
 * What is marked is the last form: one part for each of x, y and z standing
 * alone in an equation with 1 in front. All three is the solved form.
 */
const gradeTurn = (question, work) => {
  if (!planeSpaceOn()) return ungradedResult(PLANE_SPACE_OFF);
  const problems = planeSpaceQuestionProblems(question);
  if (problems.length) return ungradedResult('invalid-question', { detail: problems[0] });
  const system = turnSystemOf(question);
  const moves = Array.isArray(work?.moves) ? work.moves : [];
  const made = moves.length > 0;
  const replay = replayMoves(system, moves);
  const alone = replay.rows.map(soloVariable);
  const legalWords = replay.legal
    ? `${replay.applied} ${replay.applied === 1 ? 'move' : 'moves'}, each a legal one.`
    : `Move ${replay.refusedAt} was refused: ${refusalWords(replay.reason)}. Nothing after it was done.`;
  const listed = replay.legal ? moves : moves.slice(0, replay.applied);
  const moveParts = [];
  for (let from = 0; from < listed.length; from += MOVES_PER_PART) {
    const group = listed.slice(from, from + MOVES_PER_PART);
    moveParts.push({
      id: `${PLANE_SPACE_TURN_EVIDENCE.moves}-${moveParts.length + 1}`,
      label: `The student's moves ${from + 1} to ${from + group.length}`,
      isComplete: true,
      isCorrect: true,
      graded: false,
      response: group.map((move, index) => `${from + index + 1}. ${moveText(move)}`).join('; '),
    });
  }
  return gradedResult({
    parts: [
      ...PLANE_VARIABLES.map((letter, index) => ({
        id: `alone-${letter}`,
        label: `${letter} stands alone in one equation`,
        isComplete: made,
        isCorrect: made && replay.legal && alone.includes(index),
        response: !made ? '' : alone.includes(index) && replay.legal
          ? `${PLANE_NAMES[alone.indexOf(index)]}: ${equationText(replay.rows[alone.indexOf(index)])}`
          : `${letter} is not alone in any equation.`,
      })),
      { id: PLANE_SPACE_TURN_EVIDENCE.legal, label: 'Every move is a legal move', isComplete: made, isCorrect: made && replay.legal, graded: false, response: made ? legalWords : '' },
      { id: PLANE_SPACE_TURN_EVIDENCE.last, label: 'The system after the last legal move', isComplete: made, isCorrect: made && replay.legal, graded: false, response: made ? systemText(replay.rows) : '' },
      ...moveParts,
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
      turn: gradeTurn,
    });
  }
  return bound;
};
