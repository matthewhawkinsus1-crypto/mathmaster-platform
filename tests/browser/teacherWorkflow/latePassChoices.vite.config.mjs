/*
 * The teacher-workflow harness (vite.config.mjs) with teacher settings up to the
 * Late Pass choices switched ON, for latePassChoicesJourneys.mjs. Test only: the app's own
 * vite.config.js defines the switches from
 * functions/shared/teachingSettingsSwitch.mjs, which stay false
 * (tests/platform/latePassChoices.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/latePassChoices.vite.config.mjs --host 127.0.0.1 --port 5296 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__TEACHING_SETTINGS__': 'true', 'globalThis.__LESSON_RULES__': 'true', 'globalThis.__LATE_POINTS__': 'true', 'globalThis.__LATE_PASS_CHOICES__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-late-pass-choices`,
};
