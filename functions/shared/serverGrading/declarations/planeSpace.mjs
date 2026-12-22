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
 * Built on first use, not at import: a build with the switch off never calls
 * this, so the minifier drops it whole.
 */
let built = null;
export const planeSpaceDeclaration = () => {
  if (!built) {
    built = declareTool({
      // Work shape v1: build { planes: [[a, b, c, d] x 3] }; turn { moves: [{ type, target, source, k }] }.
      contractVersion: 1,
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
