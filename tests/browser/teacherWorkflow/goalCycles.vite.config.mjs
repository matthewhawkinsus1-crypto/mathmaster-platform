/*
 * The student goals harness (studentGoals.vite.config.mjs: the real app, in-memory fakes, the new student view and
 * student goals ON) with GOAL CYCLES ON as well: the build constant globalThis.__GOAL_CYCLES__, and the seven goal
 * cycle callables answered in the tab (goalCycleFunctions.js). Test only: the app's own vite.config.js reads that
 * constant from the server's switches, where it is off.
 *
 *   npx vite --config tests/browser/teacherWorkflow/goalCycles.vite.config.mjs --host 127.0.0.1 --port 5295 --strictPort
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import base from './studentGoals.vite.config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

export default {
  ...base,
  define: { ...base.define, 'globalThis.__GOAL_CYCLES__': 'true' },
  cacheDir: `${base.cacheDir}-cycles`,
  resolve: { ...base.resolve, alias: base.resolve.alias.map((entry) => (String(entry.find) === '/^firebase\\/functions$/' ? { ...entry, replacement: path.join(here, 'goalCycleFunctions.js') } : entry)) },
};
