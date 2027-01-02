/*
 * The app's own Vite config with ONE change: the moving explanations switch
 * OFF (globalThis.__MOVING_EXPLANATIONS__ = false), as a build would be if the
 * owner turned functions/shared/learningDesignSwitches.mjs back off. Used by
 * tests/browser/stepAlgebraReplay.mjs and tests/browser/planeReplay.mjs, which
 * check the still example; the shipped constant is not touched.
 *
 *   npx vite --config tests/browser/stepAlgebraReplayStill.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort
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
    cacheDir: path.join(root, 'node_modules/.vite-moving-explanations-off'),
    define: { ...base.define, 'globalThis.__MOVING_EXPLANATIONS__': 'false' },
  };
});
