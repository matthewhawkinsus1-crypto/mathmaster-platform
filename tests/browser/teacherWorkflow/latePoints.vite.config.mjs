/*
 * The teacher-workflow harness (vite.config.mjs) with teacher settings and late
 * points switched ON, for latePointsJourneys.mjs. Test only: the app's own
 * vite.config.js defines the switches from
 * functions/shared/teachingSettingsSwitch.mjs, which stay false
 * (tests/platform/latePoints.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/latePoints.vite.config.mjs --host 127.0.0.1 --port 5295 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__TEACHING_SETTINGS__': 'true', 'globalThis.__LESSON_RULES__': 'true', 'globalThis.__LATE_POINTS__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-late-points`,
};
