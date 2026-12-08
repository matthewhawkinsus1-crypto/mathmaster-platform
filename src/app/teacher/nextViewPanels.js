/*
 * WHERE EACH OF THE NEW TEACHER VIEW'S SCREENS IS FETCHED FROM
 * (docs/plans/2026-12-07-teacher-view-redesign.md).
 *
 * ./teacherPanels.js is in every teacher's first load, and each `import()`
 * written there adds a line to it: the list of files that piece needs. Ten
 * screens' lists took the first load over its budget
 * (scripts/check-first-load-budget.mjs), for a view that is off by default.
 * So the lists are here, in a module teacherPanels.js itself fetches only
 * when one of these screens is first drawn: a teacher with the switch off
 * downloads neither this nor any screen.
 */
export const TeacherRail = () => import('../../components/teacher/next/TeacherRail.jsx');
export const TeacherTopBar = () => import('../../components/teacher/next/TeacherTopBar.jsx');
export const NewTeacherHome = () => import('../../components/teacher/next/NewTeacherHome.jsx');
export const PointsAndPasses = () => import('../../components/teacher/next/PointsAndPasses.jsx');
export const ToReview = () => import('../../components/teacher/next/ToReview.jsx');
export const GradebookGrid = () => import('../../components/teacher/next/GradebookGrid.jsx');
export const FamiliesContact = () => import('../../components/teacher/next/FamiliesContact.jsx');
export const FamiliesFailureNotices = () => import('../../components/teacher/next/FamiliesFailureNotices.jsx');
const studentPage = () => import('../../components/teacher/next/StudentPageParts.jsx');
export const StudentPageActions = () => studentPage().then((module) => ({ default: module.StudentPageActions }));
export const StudentPageSections = () => studentPage().then((module) => ({ default: module.StudentPageSections }));
