/*
 * The new student view's harness (newStudentView.vite.config.mjs) with this
 * lane's two switches defined ON as well: MOVING_EXPLANATIONS and
 * CLASSWORK_NOTES. Test only; the shipped constants stay false.
 *
 *   npx vite --config tests/browser/teacherWorkflow/movingNotesNewView.vite.config.mjs --host 127.0.0.1 --port 5290 --strictPort
 */
import base from './newStudentView.vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__MOVING_EXPLANATIONS__': 'true', 'globalThis.__CLASSWORK_NOTES__': 'true' },
  cacheDir: `${base.cacheDir}-moving-notes`,
};
