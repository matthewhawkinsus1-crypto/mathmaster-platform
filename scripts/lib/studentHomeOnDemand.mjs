/*
 * WITH NEW_STUDENT_VIEW ON, APP.JSX'S HOME LOADS ON DEMAND.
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
 * vite.config.js adds it with the switch, and so must any other config that
 * defines globalThis.__NEW_STUDENT_VIEW__ as true
 * (tests/platform/studentHomeOnDemand.test.mjs).
 */
import { fileURLToPath } from 'node:url';

export const STUDENT_HOME_ON_DEMAND = Object.freeze({
  // App.jsx's own spelling: the teacher's preview of a student's Home, and the on-demand import itself, spell it differently.
  find: /^\.\/components\/student\/StudentDashboardView\.jsx$/,
  replacement: fileURLToPath(new URL('../../src/app/student/next/studentHomeOnDemand.js', import.meta.url)),
});
