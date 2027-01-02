/*
 * The teacher-workflow harness with a teacher's starting values (ON as
 * shipped) and the Classic view's way into them, CLASSIC_STARTING_VALUES,
 * switched ON, for classicStartingValuesJourneys.mjs. Test only: the app's own
 * vite.config.js defines the switch from
 * functions/shared/teacherSettingsSurfaceSwitch.mjs, which ships false
 * (tests/platform/classicStartingValues.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/classicStartingValues.vite.config.mjs --host 127.0.0.1 --port 5296 --strictPort
 */
import base from './startingValues.vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__CLASSIC_STARTING_VALUES__': 'true' },
  // Its own dependency cache, so it never invalidates the other harnesses' when they run together.
  cacheDir: `${base.cacheDir}-classic`,
};
