/*
 * The app's own Vite config with ONE change: the Plane Space switch ON
 * (globalThis.__PLANE_SPACE__ = true), as a build would be after the owner
 * flips functions/shared/learningDesignSwitches.mjs. Used only by Plane
 * Space's browser checks (tests/browser/planeSpace*.mjs) and to measure what
 * the tool adds to a build; the shipped constant is not touched.
 *
 *   npx vite --config tests/browser/planeSpaceOn.vite.config.mjs --host 127.0.0.1 --port 5198 --strictPort
 *   npx vite build --config tests/browser/planeSpaceOn.vite.config.mjs --outDir <a folder outside the repository>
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
    cacheDir: path.join(root, 'node_modules/.vite-plane-space-on'),
    define: { ...base.define, 'globalThis.__PLANE_SPACE__': 'true' },
  };
});
