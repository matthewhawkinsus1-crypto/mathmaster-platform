/*
 * TEACHER SETTINGS: THE SWITCHES, ONE FOR EACH STEP (docs/plans/teacher-settings-design.md,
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

/*
 * LATE_POINTS (step 4; Q576 to Q580, 26 December 2026) lets a teacher take
 * points off late answers in new lessons (latePoints.mjs). OFF as shipped: the
 * three choices are not in the list, no answer is marked with late points, and
 * the build folds the words out. It needs LESSON_RULES: a lesson with no rules
 * on it has today's.
 *
 * IT IS NOT TURNED OFF AGAIN once an answer was marked under it: the server
 * reads late points off the record whatever the switch says (a stored grade
 * does not move), and a build with it off would show those answers in full.
 *
 * IT GOES ON TOGETHER WITH LATE_PASS_CHOICES (below), never alone: the settings
 * page says a Late Pass never costs points, and only that step makes it true of
 * an answer already marked late (tests/platform/latePassChoices.test.mjs).
 */
export const LATE_POINTS = false;
export const latePointsOn = () => (globalThis.__LATE_POINTS__ ?? LATE_POINTS) === true && lessonRulesOn();

/*
 * LATE_PASS_CHOICES (step 5; Q581 to Q583, 26 December 2026) lets a class
 * choose what a Late Pass does, for how long, and in which sections
 * (latePassChoices.mjs). OFF as shipped: whatever a class has stored, a pass
 * reopens closed Classwork and Practice for 24 hours, and the choices are not
 * drawn or saved. Full credit on late work also needs LATE_POINTS: with no
 * points off, there is nothing to give back. The two go on together.
 *
 * IT IS NOT TURNED OFF AGAIN while a pass used under a choice is running: the
 * student's screen would show a section open that the server keeps closed.
 */
export const LATE_PASS_CHOICES = false;
export const latePassChoicesOn = () => (globalThis.__LATE_PASS_CHOICES__ ?? LATE_PASS_CHOICES) === true;

/*
 * OWN_CLASS_CHOICES (Q587, the owner's T15, 26 December 2026): a class's
 * pacing, weekly Path goal and skill choices are saved through the server,
 * which lets only that class's teacher change them (classChoicesStore.mjs).
 * OFF as shipped: a teacher's browser writes the shared documents, as today.
 *
 * The firestore.rules part that takes that browser write away goes live AFTER
 * this is on and every open page has it: before, it would refuse every save.
 */
export const OWN_CLASS_CHOICES = false;
export const ownClassChoicesOn = () => (globalThis.__OWN_CLASS_CHOICES__ ?? OWN_CLASS_CHOICES) === true;

/*
 * CLASS_RULES (step 3; Q599 to Q602, 27 December 2026) lets a class choose
 * rules the code already had: Recovery and the most it can earn, unlimited
 * tries on Classwork and Practice, the mix of the weekly Path grade, and what a
 * new Test starts its retest with (classRules.mjs). OFF as shipped: the choices
 * are not in the list and nobody reads one. It needs LESSON_RULES.
 *
 * IT IS NOT TURNED OFF AGAIN once a lesson was given with one of them: a
 * student on a fourth try would find the question closed.
 */
export const CLASS_RULES = false;
export const classRulesOn = () => (globalThis.__CLASS_RULES__ ?? CLASS_RULES) === true && lessonRulesOn();

/*
 * TEACHING_SETTINGS_AI (step 6; the owner's Q588 and Q589, and "the internal AI
 * can edit for the teacher", 30 December 2026) lets a teacher say what to
 * change in their own words. The built-in AI proposes; nothing is saved until
 * the teacher presses the button (teachingSettingsProposal.mjs). It needs
 * TEACHING_SETTINGS too. OFF as shipped: the callable `proposeTeachingSettings`
 * refuses before it reads or sends anything, and the page does not draw the box.
 *
 * It also takes the two locks on Anthropic (lib/aiProvider.js): with either
 * closed, a teacher is told so and nothing is sent.
 */
export const TEACHING_SETTINGS_AI = false;
export const teachingSettingsAiOn = () => (globalThis.__TEACHING_SETTINGS_AI__ ?? TEACHING_SETTINGS_AI) === true && teachingSettingsOn();
