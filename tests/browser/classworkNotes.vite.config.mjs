/*
 * The app's own Vite config with ONE change: the Classwork notes switch ON.
 * Used only by tests/browser/classworkNotes.mjs; the shipped constant is not
 * touched.
 *
 *   npx vite --config tests/browser/classworkNotes.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort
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
    cacheDir: path.join(root, 'node_modules/.vite-classwork-notes-on'),
    define: { ...base.define, 'globalThis.__CLASSWORK_NOTES__': 'true' },
  };
});
