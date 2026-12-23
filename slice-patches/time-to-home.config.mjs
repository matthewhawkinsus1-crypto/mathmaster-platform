// The production test-harness build with the new student view switched on. For time-to-home.mjs only.
import prod from '../tests/browser/teacherWorkflow/vite.production.config.mjs';
import { NEW_STUDENT_VIEW_ON_DEMAND } from '../scripts/lib/studentHomeOnDemand.mjs';

export default {
  ...prod,
  define: { ...prod.define, 'globalThis.__NEW_STUDENT_VIEW__': 'true' },
  resolve: { ...prod.resolve, alias: [...prod.resolve.alias, ...NEW_STUDENT_VIEW_ON_DEMAND] },
};
