/*
 * The "Watch it" check's config with finish-the-example cards ON too. Used only
 * by tests/browser/notesExamples.mjs; the shipped constants are not touched.
 *
 *   npx vite --config tests/browser/notesExamples.vite.config.mjs --host 127.0.0.1 --port 5197 --strictPort
 */
import { defineConfig } from 'vite';
import watchConfig from './notesWatchIt.vite.config.mjs';

export default defineConfig(async (env) => {
  const base = await watchConfig(env);
  return { ...base, cacheDir: `${base.cacheDir}-examples`, define: { ...base.define, 'globalThis.__NOTES_EXAMPLES__': 'true' } };
});
