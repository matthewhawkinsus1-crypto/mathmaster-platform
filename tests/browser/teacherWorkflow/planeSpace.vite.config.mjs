/*
 * The teacher-workflow harness (vite.config.mjs, the real app with in-memory
 * fakes) with the Plane Space build switch defined ON, for the browser check
 * of what a teacher sees of a Plane Space answer
 * (planeSpaceStudentWorkJourneys.mjs). Test only: the app's own vite.config.js
 * defines the switch from functions/shared/learningDesignSwitches.mjs, which
 * stays false (tests/platform/planeSpaceSwitch.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/planeSpace.vite.config.mjs --host 127.0.0.1 --port 5292 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__PLANE_SPACE__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-plane-space`,
};
