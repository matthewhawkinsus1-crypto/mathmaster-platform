/*
 * The teacher-workflow harness (vite.config.mjs) with teacher settings and a class's
 * rules (step 3) switched ON, for classRulesJourneys.mjs. Test only: the app's own
 * vite.config.js defines the switches from
 * functions/shared/teachingSettingsSwitch.mjs, which stay false
 * (tests/platform/classRules.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/classRules.vite.config.mjs --host 127.0.0.1 --port 5298 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__TEACHING_SETTINGS__': 'true', 'globalThis.__LESSON_RULES__': 'true', 'globalThis.__CLASS_RULES__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-class-rules`,
};
