/*
 * WHERE EACH OF THE NEW TEACHER VIEW'S SCREENS IS FETCHED FROM
 * (docs/plans/2026-12-07-teacher-view-redesign.md).
 *
 * ./teacherPanels.js is in every teacher's first load, and each `import()`
 * written there adds a line to it: the list of files that piece needs. The
 * screens' lists took the first load over its budget
 * (scripts/check-first-load-budget.mjs), for a view that is off by default.
 * So the lists are here, in a module teacherPanels.js itself fetches only
 * when one of these screens is first drawn: a teacher with the switch off
 * downloads neither this nor any screen, and nothing the classic view draws
 * is fetched through here (review of the stack, findings A and C).
 *
 * Each screen is handed over inside the new view's error boundary
 * (./NewViewBoundary.js, finding E), which arrives with this module.
 */
import { insideNewViewBoundary } from './NewViewBoundary.js';

const bounded = (load, pick = (module) => module.default) => () => load().then((module) => ({ default: insideNewViewBoundary(pick(module)) }));

export const TeacherRail = bounded(() => import('../../components/teacher/next/TeacherRail.jsx'));
export const TeacherTopBar = bounded(() => import('../../components/teacher/next/TeacherTopBar.jsx'));
export const NewTeacherHome = bounded(() => import('../../components/teacher/next/NewTeacherHome.jsx'));
export const PointsAndPasses = bounded(() => import('../../components/teacher/next/PointsAndPasses.jsx'));
export const ToReview = bounded(() => import('../../components/teacher/next/ToReview.jsx'));
export const GradebookGrid = bounded(() => import('../../components/teacher/next/GradebookGrid.jsx'));
export const FamiliesContact = bounded(() => import('../../components/teacher/next/FamiliesContact.jsx'));
export const FamiliesFailureNotices = bounded(() => import('../../components/teacher/next/FamiliesFailureNotices.jsx'));
