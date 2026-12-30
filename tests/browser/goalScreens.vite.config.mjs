/*
 * The app's own Vite config with student goals ON, for the two browser checks of the goals screens
 * (tests/browser/goalEvidencePage.mjs, tests/browser/goalJourney.mjs). Firebase is replaced by a stand-in whose
 * callables ask the page's own origin ("/__goals/<function>"), which each check answers itself: the first from the
 * server's rule, the second from the real functions on the Firestore emulator. The shipped switch is not touched.
 *
 *   npx vite --config tests/browser/goalScreens.vite.config.mjs --host 127.0.0.1 --port 5232 --strictPort
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import appConfig from '../../vite.config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const standIn = path.join(root, 'tests/browser/goalScreensFirebase.js');

export default defineConfig(async (env) => {
  const base = await appConfig(env);
  return {
    ...base,
    root,
    cacheDir: path.join(root, 'node_modules/.vite-goal-screens'),
    define: { ...base.define, 'globalThis.__STUDENT_GOALS__': 'true' },
    resolve: { ...base.resolve, alias: [
      { find: /^(?:\.\.?\/)+firebase(?:App)?(?:\.js)?$/, replacement: standIn },
      { find: /^firebase\/functions$/, replacement: standIn },
      ...base.resolve.alias,
    ] },
  };
});
