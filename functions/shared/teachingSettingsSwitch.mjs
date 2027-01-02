/*
 * TEACHER SETTINGS: THE SWITCHES, ONE FOR EACH STEP (docs/plans/teacher-settings-design.md,
 * step 1; the owner's yes to build it: Q562, 25 December 2026).
 *
 * TEACHING_SETTINGS lets a teacher choose how a new lesson starts: due date,
 * last late day, sections, questions, Warm-Up and exit ticket minutes. ON as
 * shipped. The functions are released before the site: a page that opens before
 * them says the choices could not load, and new lessons start as usual.
 *
 *   The server asks teachingSettingsOn(): off, the callable `teachingSettings`
 *   refuses before it reads anything.
 *
 *   The build reads the same constant: vite.config.js defines
 *   globalThis.__TEACHING_SETTINGS__ from it. Off, every branch folds away and
 *   the built files are byte for byte what they were before it existed.
 *
 * tests/platform/teachingSettings.test.mjs holds it true.
 */
export const TEACHING_SETTINGS = true;
export const teachingSettingsOn = () => (globalThis.__TEACHING_SETTINGS__ ?? TEACHING_SETTINGS) === true;

/*
 * LESSON_RULES (step 2; Q576, 26 December 2026) writes a class's rules onto a
 * lesson when it is given to that class (lessonRules.mjs). OFF as shipped: the
 * trigger `writeLessonRules` ends before it reads anything, and every lesson
 * has today's rules, whatever is stored on it. Server only: no screen reads it.
 *
 * BEFORE IT IS TURNED ON the firestore.rules part must be live: it is what
 * keeps a browser from writing `lessonRules` itself.
 */
export const LESSON_RULES = false;
export const lessonRulesOn = () => (globalThis.__LESSON_RULES__ ?? LESSON_RULES) === true;
