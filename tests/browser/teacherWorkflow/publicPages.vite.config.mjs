/*
 * The teacher-workflow harness (vite.config.mjs, the real app with in-memory
 * fakes) with the public pages' build switch defined ON, for their browser
 * check (tests/browser/publicPagesJourneys.mjs). Test only: the app's own
 * vite.config.js defines the switch from
 * src/platform/publicPages/publicPagesSwitch.js, which stays false
 * (tests/platform/publicPagesFold.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/publicPages.vite.config.mjs --host 127.0.0.1 --port 5297 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__PUBLIC_PAGES__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-public-pages`,
};
