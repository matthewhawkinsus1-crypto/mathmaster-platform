/*
 * The teacher-workflow harness (vite.config.mjs) with a class's own choices
 * saved through the server, for ownClassChoicesJourneys.mjs. Test only: the
 * app's own switch stays false (tests/platform/classChoices.test.mjs).
 *
 *   npx vite --config tests/browser/teacherWorkflow/ownClassChoices.vite.config.mjs --host 127.0.0.1 --port 5297 --strictPort
 */
import base from './vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__OWN_CLASS_CHOICES__': 'true' },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-own-class-choices`,
};
