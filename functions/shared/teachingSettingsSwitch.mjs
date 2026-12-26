/*
 * TEACHER SETTINGS: THE ONE SWITCH (docs/plans/teacher-settings-design.md,
 * step 1; the owner's yes to build it: Q562, 25 December 2026).
 *
 * TEACHING_SETTINGS lets a teacher choose how a new lesson starts: due date,
 * last late day, sections, questions, Warm-Up and exit ticket minutes. OFF as
 * shipped, and turning it on is the owner's decision.
 *
 *   The server asks teachingSettingsOn(): off, the callable `teachingSettings`
 *   refuses before it reads anything.
 *
 *   The build reads the same constant: vite.config.js defines
 *   globalThis.__TEACHING_SETTINGS__ from it. Off, every branch folds away and
 *   the built files are byte for byte what they were before it existed.
 *
 * tests/platform/teachingSettings.test.mjs holds it false.
 */
export const TEACHING_SETTINGS = false;
export const teachingSettingsOn = () => (globalThis.__TEACHING_SETTINGS__ ?? TEACHING_SETTINGS) === true;
