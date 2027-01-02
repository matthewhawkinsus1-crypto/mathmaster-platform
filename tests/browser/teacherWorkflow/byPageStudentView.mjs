/*
 * ONE HARNESS SERVER, BOTH STUDENT VIEWS.
 *
 * With the new student view on, the app's build swaps three of App.jsx's
 * imports for ones that load on demand (scripts/lib/studentHomeOnDemand.mjs).
 * Those only work with the switch on. This harness serves pages that say
 * which view they want (studentView.mjs) and pages that say nothing, which are
 * today's, so the choice is made in the page and not in the config.
 */
import { fileURLToPath } from 'node:url';
import { ASSIGNMENT_WORKSPACE_ON_DEMAND, RECOVERY_PANEL_ON_DEMAND, STUDENT_HOME_ON_DEMAND } from '../../../scripts/lib/studentHomeOnDemand.mjs';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));

export const STUDENT_VIEW_BY_PAGE = [
  { find: STUDENT_HOME_ON_DEMAND.find, replacement: here('./byPageStudentHome.js') },
  { find: ASSIGNMENT_WORKSPACE_ON_DEMAND.find, replacement: here('./byPageAssignmentWorkspace.js') },
  { find: RECOVERY_PANEL_ON_DEMAND.find, replacement: here('./byPageRecoveryPanel.js') },
];
