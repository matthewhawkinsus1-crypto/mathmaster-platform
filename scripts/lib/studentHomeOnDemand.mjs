/*
 * WITH NEW_STUDENT_VIEW ON, APP.JSX'S HOME AND AN ASSIGNMENT'S SCREEN LOAD ON DEMAND.
 *
 * A student in the new view never sees today's Home, and it is about 15 KB
 * gzip of the first load. App.jsx imports it statically, and a static import
 * cannot be folded: its file stays in the first load for its own top-level
 * code even when nothing uses it, and choosing between the two in App.jsx
 * leaves bytes behind with the switch off (both tried). So the choice is made
 * where the import is resolved: with the switch on, App.jsx's import, and only
 * that one, is src/app/student/next/studentHomeOnDemand.js. With it off this
 * alias is not there, and App.jsx is today's file.
 *
 * An assignment's screen is the same: Home shows none of it, and App.jsx
 * imports it statically (src/app/student/next/assignmentWorkspaceOnDemand.js).
 *
 * vite.config.js adds both with the switch, and so must any other config that
 * defines globalThis.__NEW_STUDENT_VIEW__ as true
 * (tests/platform/studentHomeOnDemand.test.mjs).
 */
import { fileURLToPath } from 'node:url';

export const STUDENT_HOME_ON_DEMAND = Object.freeze({
  // App.jsx's own spelling: the teacher's preview of a student's Home, and the on-demand import itself, spell it differently.
  find: /^\.\/components\/student\/StudentDashboardView\.jsx$/,
  replacement: fileURLToPath(new URL('../../src/app/student/next/studentHomeOnDemand.js', import.meta.url)),
});

export const ASSIGNMENT_WORKSPACE_ON_DEMAND = Object.freeze({
  find: /^\.\/app\/student\/assignmentWorkspaceView\.jsx$/,
  replacement: fileURLToPath(new URL('../../src/app/student/next/assignmentWorkspaceOnDemand.js', import.meta.url)),
});

// The Recovery panel App makes for an assignment's page: it comes with that page's code.
export const RECOVERY_PANEL_ON_DEMAND = Object.freeze({
  find: /^\.\/components\/student\/SectionRecoveryPanel\.jsx$/,
  replacement: fileURLToPath(new URL('../../src/app/student/next/assignmentPageOnDemand.js', import.meta.url)),
});

/** Every swap a build with the switch on makes. */
export const NEW_STUDENT_VIEW_ON_DEMAND = Object.freeze([STUDENT_HOME_ON_DEMAND, ASSIGNMENT_WORKSPACE_ON_DEMAND, RECOVERY_PANEL_ON_DEMAND]);
