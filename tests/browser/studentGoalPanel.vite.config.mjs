/*
 * The app's own Vite config with student goals ON (globalThis.__STUDENT_GOALS__ = true, as a build would be after the
 * owner turns the district profile's switch on) and the panel's service replaced by a stand-in held in the page
 * (studentGoalPanelService.js). Used only by tests/browser/studentGoalPanel.mjs; the shipped switch is not touched.
 *
 *   npx vite --config tests/browser/studentGoalPanel.vite.config.mjs --host 127.0.0.1 --port 5231 --strictPort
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
    cacheDir: path.join(root, 'node_modules/.vite-student-goals-on'),
    define: { ...base.define, 'globalThis.__STUDENT_GOALS__': 'true' },
    resolve: { ...base.resolve, alias: [
      { find: /^.*\/services\/studentGoalService\.js$/, replacement: path.join(root, 'tests/browser/studentGoalPanelService.js') },
      ...base.resolve.alias,
    ] },
  };
});
