/*
 * Teacher-workflow harness: the REAL MathMaster app, signed in as a synthetic
 * teacher, with every `firebase/*` import replaced by the in-memory fakes in
 * this folder. Nothing can reach a Firebase project.
 *
 *   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
 *   open http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1
 *
 * `?reset=1` reseeds the fixture relative to the current time;
 * `?weeklyPath=ok` makes the weekly Path callable succeed (it fails by
 * default, like production did during the audit).
 *
 * The Test Cycle and secure-exam services are the real modules behind thin
 * stand-ins (fake*Service.js) that answer only the `&innerScreens=1`
 * scenario, which the MOCK_LOCAL sandbox cannot show (NV14,
 * innerScreensFixture.js). Every other page gets the real service.
 * `&teamsGrades=1` answers the student's TEAMS grades from the contract's
 * synthetic fixture (fakeMyTeamsGradesService.js); without it there are none,
 * as in production until getMyTeamsGrades is wired.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { swapModules } from '../emulator/swapModules.mjs';
import { skipOpenedExample } from './skipOpenedExample.mjs';
import { BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT } from '../../../src/platform/district/browserCarriesDistrict.js';
import { OWN_SETTINGS, ownSettingsConstants } from '../../../src/platform/district/ownSettingsSwitch.js';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { STUDENT_VIEW_BY_PAGE } from './byPageStudentView.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');

export default defineConfig({
  root,
  // Its own dependency cache: this harness aliases firebase/*, and when it
  // shares node_modules/.vite with a plain `vite` server started beside it
  // (the theme certification runs both), each optimizer run can invalidate
  // the other server's deps and reload its pages mid-test.
  cacheDir: path.join(root, 'node_modules/.vite-teacher-harness'),
  plugins: [
    swapModules('mm-teacher-harness-services', [
      [path.join(root, 'src/services/testCycleService.js'), path.join(here, 'fakeTestCycleService.js')],
      [path.join(root, 'src/services/secureExamService.js'), path.join(here, 'fakeSecureExamService.js')],
      // The student's own TEAMS grades, from the contract's fixture, when a
      // page asks for them with `&teamsGrades=` (fakeMyTeamsGradesService.js).
      [path.join(root, 'src/services/myTeamsGradesService.js'), path.join(here, 'fakeMyTeamsGradesService.js')],
      // The demo school's name, for `&demo=1` ("Your school", in Administration).
      [path.join(root, 'src/platform/admin/schoolIdentity.js'), path.join(here, 'fakeSchoolIdentity.js')],
      // What the current district has, for `&district=plain` (plainDistrict.js).
      [path.join(root, 'src/platform/district/districtProfile.js'), path.join(here, 'plainDistrictSwitches.js')],
      [path.join(root, 'src/platform/district/districtLaterScreens.js'), path.join(here, 'plainDistrictLater.js')],
      [path.join(root, 'functions/shared/districtProfile.mjs'), path.join(here, 'plainDistrictProfile.js')],
    ]),
    react(),
    skipOpenedExample(),
  ],
  resolve: {
    alias: [
      { find: /^firebase\/app$/, replacement: path.join(here, 'fakeApp.js') },
      { find: /^firebase\/auth$/, replacement: path.join(here, 'fakeAuth.js') },
      { find: /^firebase\/firestore$/, replacement: path.join(here, 'fakeFirestore.js') },
      { find: /^firebase\/functions$/, replacement: path.join(here, 'fakeFunctions.js') },
      // The student view's switch is not defined here: a page that wants the new view says so (studentView.mjs); any other is today's.
      ...STUDENT_VIEW_BY_PAGE,
    ],
  },
  // The district switches as the app's own build folds them (vite.config.js):
  // whatever src/platform/district/browserCarriesDistrict.js ships, the
  // harness runs. Without this the constants read undefined, off, and a
  // journey on a branch that ships them on would test code no student gets.
  // fakeAuth.js labels every account, so the writes carry the district; the
  // fake school is stamped (fixture.js stampFixtureDistrict), so the role-wide
  // lists that ask by district find its records.
  define: {
    'globalThis.__BROWSER_CARRIES_DISTRICT__': JSON.stringify(BROWSER_CARRIES_DISTRICT),
    'globalThis.__QUERIES_ASK_BY_DISTRICT__': JSON.stringify(QUERIES_ASK_BY_DISTRICT),
    ...ownSettingsConstants(OWN_SETTINGS, CURRENT_DISTRICT_ID),
  },
  optimizeDeps: { exclude: ['firebase'] },
  server: { host: '127.0.0.1', port: Number(process.env.TEACHER_HARNESS_PORT || 5188), strictPort: true },
});
