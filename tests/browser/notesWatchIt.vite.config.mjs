/*
 * The app's own Vite config with the three switches "Watch it" needs ON. Used
 * only by tests/browser/notesWatchIt.mjs; the shipped constants are not touched.
 *
 *   npx vite --config tests/browser/notesWatchIt.vite.config.mjs --host 127.0.0.1 --port 5197 --strictPort
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import appConfig from '../../vite.config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const on = Object.fromEntries(['MOVING_EXPLANATIONS', 'CLASSWORK_NOTES', 'NOTES_WATCH_IT'].map((name) => [`globalThis.__${name}__`, 'true']));

export default defineConfig(async (env) => {
  const base = await appConfig(env);
  return { ...base, root, cacheDir: path.join(root, 'node_modules/.vite-notes-watch-it-on'), define: { ...base.define, ...on } };
});
