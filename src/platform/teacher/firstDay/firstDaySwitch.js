/*
 * A NEW TEACHER'S FIRST DAY: ITS ONE SWITCH
 * (docs/plans/2026-12-29-new-teacher-first-day.md; Q684, piece 2).
 *
 * OFF as shipped. The build turns it into the constant
 * globalThis.__TEACHER_FIRST_DAY__ (vite.config.js), which TeacherHome.jsx,
 * NewTeacherHome.jsx, AssignmentLibrary.jsx and TeacherWorkspace.jsx ask. Set
 * to false, the empty states, the starter lesson and their files fold out of
 * the build. In node, where nothing defines it, it reads undefined: off as well.
 *
 *   true   until a class has had its first lesson, Home shows its teacher one
 *          next step in place of the live room, and an empty Library offers
 *          the starter lesson
 *
 * Turning it on is the owner's decision. tests/platform/teacherFirstDay.test.mjs
 * holds it false.
 */
export const TEACHER_FIRST_DAY = false;
