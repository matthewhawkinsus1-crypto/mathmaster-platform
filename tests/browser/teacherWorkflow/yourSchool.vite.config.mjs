/*
 * The teacher-workflow harness (vite.config.mjs) with Administration's "Your
 * school" switched ON, for its browser check (yourSchoolJourneys.mjs). Test
 * only: the app's own vite.config.js defines the switch from
 * src/platform/admin/yourSchoolSwitch.js, which stays false
 * (tests/platform/yourSchool.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/yourSchool.vite.config.mjs --host 127.0.0.1 --port 5293 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__YOUR_SCHOOL__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-your-school`,
};
