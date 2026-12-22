/*
 * Grading declaration for the `planeSpace` registry tool
 * (docs/plans/2026-12-22-tools-reimagined.md, concept 1).
 *
 * Two modes, both marked by the shared grader on the server
 * (../tools/planeSpace.mjs) from what the student did, with no stored answer:
 *
 *   build   the work is three planes, twelve whole numbers; the grader works
 *           out how they meet and holds that against the question's goal
 *   turn    the work is a list of moves; the grader replays them on the
 *           question's own system, refuses an illegal one, and checks the
 *           last form
 *
 * While the switch is off (functions/shared/learningDesignSwitches.mjs) the
 * tool has no declaration at all, and the server holds a Plane Space item for
 * the teacher ('plane-space-off', submissionIngestion.mjs).
 *
 * Light by design: no grading mathematics here.
 */
import { SHARED, declareTool } from '../toolGraderDefinition.mjs';

export const resolvePlaneSpaceMode = (question) => (question?.mode === 'turn' ? 'turn' : 'build');

/*
 * WHAT A BLANK PLANE SPACE ANSWER IS (the blank-submit rule, blankWork.mjs,
 * which reads `blank` from a declaration once that lane's patch is on main;
 * until then the key is carried and not read).
 *
 *   build   the three planes exactly as the question opened them. The screen
 *           puts those twelve numbers there, so still holding all of them is
 *           no answer. One number changed is an answer.
 *   turn    no moves. The work is `{ moves: [] }`, an empty list, which the
 *           rule already counts as nothing entered; one move is an answer.
 *
 * The opening planes are read here in a few lines, without the tool's
 * arithmetic (this file stays light): the question's own, named A, B, C or
 * listed, else the three stacked floors the tool opens on. Held equal to
 * planeSpaceMath.mjs `buildStartOf` by tests/tools/planeSpaceBlank.test.mjs.
 */
const FLOORS = [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]];
const isBuildable = (plane) => Array.isArray(plane) && plane.length === 4 && plane.every(Number.isInteger)
  && plane.slice(0, 3).every((value) => Math.abs(value) <= 3) && plane.slice(0, 3).some((value) => value !== 0) && Math.abs(plane[3]) <= 15;
const openingPlanes = (question = {}) => {
  const given = question.startPlanes;
  const listed = Array.isArray(given) ? given
    : (given && typeof given === 'object' && Object.keys(given).length === 3 ? ['A', 'B', 'C'].map((name) => given[name]) : null);
  return listed && listed.length === 3 && listed.every(isBuildable) ? listed.map((plane) => plane.slice(0, 4)) : FLOORS.map((plane) => plane.slice());
};
export const planeSpaceBlankRule = () => ({
  ignore: [],
  opening: (question, mode) => (mode === 'turn' ? null : { planes: openingPlanes(question) }),
});

/*
 * Built on first use, not at import: a build with the switch off never calls
 * this, so the minifier drops it whole.
 */
let built = null;
export const planeSpaceDeclaration = () => {
  if (!built) {
    built = declareTool({
      // Work shape v1: build { planes: [[a, b, c, d] x 3] }; turn { moves: [{ type, target, source, k }] }.
      contractVersion: 1,
      blank: planeSpaceBlankRule(),
      defaultMode: 'build',
      resolveMode: resolvePlaneSpaceMode,
      modes: {
        build: SHARED,
        turn: SHARED,
      },
    });
  }
  return built;
};
