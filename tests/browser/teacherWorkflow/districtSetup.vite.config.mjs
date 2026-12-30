/*
 * The teacher-workflow harness (vite.config.mjs) with the district administrator's tabs and the setup screens switched
 * ON, for districtSetupJourneys.mjs. Test only: the app's own vite.config.js defines both from src/platform/roles/,
 * where both stay false.
 *
 *   npx vite --config tests/browser/teacherWorkflow/districtSetup.vite.config.mjs --host 127.0.0.1 --port 5294 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__DISTRICT_ADMIN_SCREENS__': 'true', 'globalThis.__DISTRICT_SETUP_SCREENS__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-district-setup`,
};
