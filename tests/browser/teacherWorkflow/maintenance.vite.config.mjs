/*
 * The teacher-workflow harness (vite.config.mjs, the real app with in-memory
 * fakes) with the maintenance notice's build switch defined ON, for
 * tests/browser/maintenanceNotice.mjs. Test only: the app's own vite.config.js
 * defines it from src/platform/maintenance/maintenanceSwitch.js, which stays
 * false (tests/platform/maintenanceWatch.test.mjs).
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__SHOW_MAINTENANCE__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-maintenance`,
};
