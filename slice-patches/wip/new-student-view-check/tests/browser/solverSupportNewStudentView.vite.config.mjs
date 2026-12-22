/*
 * The teacher-workflow harness with the new student view on (newStudentView.vite.config.mjs) and the district's
 * solver-support switch read from the page's address (solverSupportDistrictStandIn.js, slice 5: on unless
 * ?district=off). Test only: the app's own switches stay off. Used by solverSupportNewStudentView.mjs.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import base from './teacherWorkflow/newStudentView.vite.config.mjs';
import { swapModules } from './emulator/swapModules.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

export default {
  ...base,
  cacheDir: `${base.cacheDir}-solver-support`,
  plugins: [
    swapModules('solver-support-district-stand-in', [
      [path.resolve(here, '../../src/platform/district/districtLaterScreens.js'), path.join(here, 'solverSupportDistrictStandIn.js')],
    ]),
    ...base.plugins,
  ],
};
