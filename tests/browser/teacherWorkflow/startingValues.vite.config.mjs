/*
 * The teacher-workflow harness (vite.config.mjs) with a teacher's starting
 * values for new lessons switched ON, for startingValuesJourneys.mjs. Test
 * only: the app's own vite.config.js defines the switch from
 * functions/shared/teachingSettingsSwitch.mjs, which stays false
 * (tests/platform/teachingSettings.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/startingValues.vite.config.mjs --host 127.0.0.1 --port 5294 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__TEACHING_SETTINGS__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-starting-values`,
};
