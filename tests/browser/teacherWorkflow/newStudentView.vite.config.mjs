/*
 * The teacher-workflow harness (vite.config.mjs, the real app with in-memory
 * fakes) with the new student view's build switch defined ON, for the browser
 * checks of the frame (tests/browser/newStudentViewBarText.mjs). Test only:
 * the app's own vite.config.js defines the switch from
 * src/platform/student/newStudentViewSwitch.js, which stays false
 * (tests/platform/newStudentViewFold.test.mjs, test 1).
 *
 *   npx vite --config tests/browser/teacherWorkflow/newStudentView.vite.config.mjs --host 127.0.0.1 --port 5289 --strictPort
 */
import base from './vite.config.mjs';
import { NEW_STUDENT_VIEW_ON_DEMAND } from '../../../scripts/lib/studentHomeOnDemand.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__NEW_STUDENT_VIEW__': 'true' },
  // As vite.config.js does with the switch on: App.jsx's Home loads on demand.
  resolve: { ...base.resolve, alias: [...base.resolve.alias, ...NEW_STUDENT_VIEW_ON_DEMAND] },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-new-student-view`,
};
