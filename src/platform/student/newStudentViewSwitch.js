/*
 * THE NEW STUDENT VIEW: ITS ONE SWITCH.
 *
 * OFF as shipped. The build turns it into the constant
 * globalThis.__NEW_STUDENT_VIEW__ (vite.config.js). The student shell asks
 * that constant in one place (renderStudentIdentityShell, studentShellViews.jsx),
 * so set to false the built files are byte for byte what they were before the
 * new view existed. In node, where nothing defines it, it reads undefined:
 * off as well.
 *
 * On, the new view still shows only on a device opted in
 * (src/platform/student/nextView/studentViewPreference.js), and never in a
 * teacher's preview. Turning it on in a release puts the new view's code in
 * front of every student in every district, so it is the owner's decision:
 * docs/plans/2026-12-19-student-view-build-design-check.md, section 2.
 * tests/platform/newStudentViewFold.test.mjs holds it false.
 */
export const NEW_STUDENT_VIEW = false;
