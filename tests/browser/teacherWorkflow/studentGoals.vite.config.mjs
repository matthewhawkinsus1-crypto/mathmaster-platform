/*
 * The new student view's harness (newStudentView.vite.config.mjs) with STUDENT GOALS ON as well: the build constant
 * globalThis.__STUDENT_GOALS__, and the three goal callables answered (goalFunctions.js). Test only: the app's own
 * vite.config.js reads that constant from the district profile, where it is off.
 *
 *   npx vite --config tests/browser/teacherWorkflow/studentGoals.vite.config.mjs --host 127.0.0.1 --port 5291 --strictPort
 *   open http://127.0.0.1:5291/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&studentView=new&goals=past
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import base from './newStudentView.vite.config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

export default {
  ...base,
  define: { ...base.define, 'globalThis.__STUDENT_GOALS__': 'true' },
  cacheDir: `${base.cacheDir}-goals`,
  resolve: { ...base.resolve, alias: base.resolve.alias.map((entry) => (String(entry.find) === '/^firebase\\/functions$/' ? { ...entry, replacement: path.join(here, 'goalFunctions.js') } : entry)) },
};
