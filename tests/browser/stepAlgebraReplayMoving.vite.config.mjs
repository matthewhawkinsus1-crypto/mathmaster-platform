/*
 * The app's own Vite config with ONE change: the moving explanations switch ON
 * (globalThis.__MOVING_EXPLANATIONS__ = true), as a build would be after the
 * owner flips functions/shared/learningDesignSwitches.mjs. Used only by
 * tests/browser/stepAlgebraReplayMoving.mjs; the shipped constant is not
 * touched.
 *
 *   npx vite --config tests/browser/stepAlgebraReplayMoving.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import appConfig from '../../vite.config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export default defineConfig(async (env) => {
  const base = await appConfig(env);
  return {
    ...base,
    root,
    // Its own dependency cache: the switch changes what the app's modules contain.
    cacheDir: path.join(root, 'node_modules/.vite-moving-explanations-on'),
    define: { ...base.define, 'globalThis.__MOVING_EXPLANATIONS__': 'true' },
  };
});
