/*
 * Plane Space's loader, kept out of toolRegistry.js.
 *
 * toolRegistry.js calls this only when the Plane Space switch is on
 * (functions/shared/learningDesignSwitches.mjs). While it is off the build
 * folds the call away, no file of the build holds the tool, and the registry's
 * own text names exactly the tools it mounts, which is what the gates that read
 * that text expect. With the switch on,
 * tests/platform/planeSpaceRegistration.test.mjs checks this loader the way
 * those gates check the others: draft persistence declared, the shared grader
 * imported by the component, live work reported.
 */
export const planeSpaceLoaders = () => ({
  planeSpace: () => import('./PlaneSpace.jsx'),
});

/** The question the Math Tools Lab opens the tool on (a teacher's bench; never a student's). */
export const planeSpaceLabSample = () => ({
  questionId: 'preview-plane-space',
  type: 'planeSpace',
  toolId: 'planeSpace',
  mode: 'build',
  goal: 'onePoint',
  prompt: 'These three planes never meet. Tilt them until all three meet in exactly one point.',
  startPlanes: { A: [0, 0, 1, -3], B: [0, 0, 1, 0], C: [0, 0, 1, 3] },
});
