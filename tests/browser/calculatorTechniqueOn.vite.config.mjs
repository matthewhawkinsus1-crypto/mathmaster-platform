/*
 * The app's own Vite config with ONE change: the calculator technique switch
 * ON (globalThis.__CALCULATOR_TECHNIQUES__ = true), as a build would be after
 * the owner flips functions/shared/learningDesignSwitches.mjs. Used only by
 * the technique item's browser journey (tests/browser/calculatorTechnique.mjs);
 * the shipped constant is not touched.
 *
 *   npx vite --config tests/browser/calculatorTechniqueOn.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort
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
    cacheDir: path.join(root, 'node_modules/.vite-calculator-technique-on'),
    define: { ...base.define, 'globalThis.__CALCULATOR_TECHNIQUES__': 'true' },
  };
});
