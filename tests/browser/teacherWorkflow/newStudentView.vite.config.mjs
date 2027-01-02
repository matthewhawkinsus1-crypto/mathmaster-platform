/*
 * The teacher-workflow harness (vite.config.mjs, the real app with in-memory
 * fakes) with the new student view's build switch defined ON, for the browser
 * checks of the frame (tests/browser/newStudentViewBarText.mjs). Test only:
 * the app's own vite.config.js defines the switch from
 * src/platform/student/newStudentViewSwitch.js; the plain harness (vite.config.mjs)
 * leaves it out: there a student's journey says which view it wants
 * (tests/browser/teacherWorkflow/studentView.mjs), and any other page is today's.
 *
 *   npx vite --config tests/browser/teacherWorkflow/newStudentView.vite.config.mjs --host 127.0.0.1 --port 5289 --strictPort
 */
import base from './vite.config.mjs';
import { STUDENT_VIEW_BY_PAGE } from './byPageStudentView.mjs';
import { NEW_STUDENT_VIEW_ON_DEMAND } from '../../../scripts/lib/studentHomeOnDemand.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__NEW_STUDENT_VIEW__': 'true' },
  // As vite.config.js does with the switch on: App.jsx's Home loads on demand.
  resolve: { ...base.resolve, alias: [...base.resolve.alias.filter((swap) => !STUDENT_VIEW_BY_PAGE.includes(swap)), ...NEW_STUDENT_VIEW_ON_DEMAND] },
  // Its own dependency cache, so it never invalidates the plain harness's when both run.
  cacheDir: `${base.cacheDir}-new-student-view`,
};
