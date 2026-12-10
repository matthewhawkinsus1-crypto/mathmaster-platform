/*
 * THE SCREENS THE ACCESSIBILITY SWEEP OPENS (sweep.mjs).
 *
 * A screen is a page opened once; its scenes are states of it, reached in
 * order on that page, the way a person reaches them. Wherever the accessibility
 * certification already opens a screen, its own scene is reused
 * (accessibilityCertification.mjs SCREENS, accessibilityTeacherScreens.mjs
 * TEACHER_SCREENS), so the two cannot drift apart. What this file adds:
 *
 *   sign-in                 the signed-out app (the harness's ?signedOut=1)
 *   student-more            the student's other destinations (My Rewards, Tests & Exams, the More menu)
 *   question-types          every registry tool and every legacy question type, one scene each
 *                           (keyboardSweep.html, the keyboard sweep's page, in the assignment shell)
 *   math-keypad             the on-screen math keypad open on a math box
 *   teacher-new-*           the new teacher view: Home, and every screen of every place
 *
 * `group` says whose screen it is; `core` marks the screens the district
 * platform brief named (the sweep's --core runs only those).
 *
 * NOT COVERED lists what the sweep cannot open with synthetic data, and why.
 */
import { SCREENS } from '../accessibilityCertification.mjs';
import { openTeacherApp, TEACHER_SCREENS } from '../accessibilityTeacherScreens.mjs';
import { TEACHER_PLACES } from '../../../src/platform/teacher/nextView/teacherPlaces.js';
import { TOOL_CATALOG } from '../../../src/tools/toolCatalog.js';

const STUDENT_ID = '910002';
const NEW_VIEW_SWITCH = 'mathmaster:newTeacherView:harness-teacher-uid';
const appPage = (origins, query) => `${origins.app}/tests/browser/teacherWorkflow/index.html?reset=1${query}`;

const slug = (text) => String(text).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------------------------------------------------------------- sign-in
const signIn = {
  id: 'sign-in',
  group: 'student',
  core: true,
  harness: 'app',
  open: async (page, origins) => {
    await page.goto(appPage(origins, '&signedOut=1'), { timeout: 180_000 });
    await page.getByRole('button', { name: /^Sign in$/ }).first().waitFor({ timeout: 180_000 });
  },
  scenes: [
    { id: 'student', run: async (page) => { await page.waitForTimeout(600); } },
    { id: 'teacher', run: async (page) => {
      await page.getByRole('button', { name: /I'm a teacher/ }).first().click();
      await page.waitForTimeout(800);
    } },
  ],
};

// ------------------------------------------------ the student's other pages
const openStudent = async (page, origins) => {
  await page.goto(appPage(origins, `&as=student&studentId=${STUDENT_ID}&questions=real`), { timeout: 180_000 });
  await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 180_000 });
};
const studentNav = (name) => async (page) => {
  await page.locator('nav[aria-label="Student navigation"] a').filter({ hasText: name }).first().evaluate((link) => link.click());
  await page.waitForTimeout(1800);
};
const studentMore = {
  id: 'student-more',
  group: 'student',
  core: false,
  harness: 'app',
  schoolClock: true,
  open: openStudent,
  scenes: [
    { id: 'rewards', run: studentNav('My Rewards') },
    { id: 'tests-and-exams', run: studentNav('Tests & Exams') },
    { id: 'more-menu', run: async (page) => {
      await studentNav('Home')(page);
      const more = page.getByRole('button', { name: /^More/ }).first();
      if (await more.count()) await more.evaluate((button) => button.click());
      await page.waitForTimeout(800);
    } },
  ],
};

// -------------------------------------------------------- question types
// The keyboard sweep's page mounts one question in the assignment shell. Its
// own two sentinel buttons are not the student's, and are taken out of the tab
// order (as the certification's exam-practice scene does).
const LEGACY_QUESTION_TYPES = [
  ['stepAlgebra', 'equation', null],
  ['stepAlgebra', 'relation', { prompt: 'Solve the inequality.', equationLatex: '3x + 6 < 21' }],
  ['stepAlgebra', 'intercepts', { mode: 'linearIntercepts', prompt: 'Find both intercepts.', equation: '3x + 4y = 24' }],
  ['literal', 'typed', null],
  ['literal', 'balance', { workspace: true }],
  ['fraction', 'legacy', null],
  ['numberLine', 'legacy', null],
  ['system', 'legacy', null],
  ['table', 'legacy', null],
  ['orderedPair', 'legacy', null],
  ['multiAnswer', 'legacy', null],
  ['graphing', 'legacy', null],
  ['functionGraph', 'legacy', null],
  ['functionInvestigation', 'legacy', null],
  ['graphAnalysis', 'legacy', null],
  ['relationshipModel', 'typed', null],
  ['graphScenarioMatch', 'legacy', null],
  ['graphComparison', 'legacy', null],
  ['graphStory', 'legacy', null],
  ['contextInterpretation', 'legacy', null],
];
const questionScene = (toolId, variant = null, spec = null) => ({
  id: variant ? `${toolId}-${variant}` : toolId,
  run: async (page, origins) => {
    const query = [`tool=${encodeURIComponent(toolId)}`, 'shell=assignment', 'run=a11y-sweep'];
    if (variant) query.push(`variant=${encodeURIComponent(variant)}`);
    if (spec) query.push(`spec=${encodeURIComponent(JSON.stringify(spec))}`);
    await page.goto(`${origins.audit}/tests/browser/keyboardSweep.html?${query.join('&')}`, { timeout: 180_000 });
    await page.waitForSelector('[data-kb-sentinel="end"]', { timeout: 180_000 });
    await page.evaluate(() => document.querySelectorAll('[data-kb-sentinel]').forEach((button) => { button.tabIndex = -1; }));
    await page.waitForTimeout(1500);
  },
});
const questionTypes = {
  id: 'question-types',
  group: 'student',
  core: true,
  harness: 'audit',
  include: '.mathmaster-question-stage',
  // The keyboard sweep's page draws the question stage as a <main> of its own (keyboardSweepMain.jsx); a question that
  // draws a main where none is around it, as on the student's page, then reads as a second, nested one.
  ignoreRules: ['landmark-main-is-top-level', 'landmark-no-duplicate-main', 'landmark-unique'],
  // Each scene is a page of its own: one that fails to open does not stop the rest.
  independentScenes: true,
  scenes: [
    ...Object.keys(TOOL_CATALOG).map((toolId) => questionScene(toolId)),
    ...LEGACY_QUESTION_TYPES.map(([toolId, variant, spec]) => questionScene(toolId, variant, spec)),
  ],
};

// ------------------------------------------------------------ math keypad
const mathKeypad = {
  id: 'math-keypad',
  group: 'student',
  core: true,
  harness: 'audit',
  scenes: [{ id: 'open', run: async (page, origins) => {
    await page.goto(`${origins.audit}/tests/browser/mathKeypadToolbar.html`, { timeout: 180_000 });
    await page.locator('math-field').first().waitFor({ timeout: 180_000 });
    await page.locator('math-field').first().focus();
    await page.locator('[role="toolbar"][aria-label="Math tools"]').waitFor({ timeout: 30_000 });
    await page.waitForTimeout(600);
  } }],
};

// ------------------------------------------------------ the new teacher view
const openNewTeacherView = async (page, origins) => {
  // The switch is remembered per teacher on the device (teacherViewPreference.js): set it, then open the app.
  await page.goto(appPage(origins, ''), { timeout: 180_000 });
  await page.evaluate((key) => window.localStorage.setItem(key, 'on'), NEW_VIEW_SWITCH);
  await page.goto(appPage(origins, ''), { timeout: 180_000 });
  await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ timeout: 180_000 });
  await page.waitForTimeout(1500);
};
const newViewScene = (place, entry) => ({
  id: place.tabs.length > 1 ? slug(entry.label) : null,
  run: async (page) => {
    await page.locator(`nav[aria-label="Teacher places"] [data-place="${place.id}"]`).first().evaluate((button) => button.click());
    await page.waitForTimeout(900);
    if (place.tabs.length > 1) {
      await page.locator(`nav[aria-label="${place.label} screens"] button`).filter({ hasText: new RegExp(`^${entry.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first().evaluate((button) => button.click());
    }
    await page.waitForTimeout(2200);
    // A screen loaded on demand shows the app's "Loading…" page in place of the whole workspace for a moment.
    await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ timeout: 60_000 });
    await page.locator('.mm-dashboard-content, main').first().waitFor({ timeout: 60_000 });
    await page.waitForTimeout(400);
  },
});
const NEW_VIEW_CORE = new Set(['home', 'grading', 'plan', 'setup']);
const newTeacherView = TEACHER_PLACES.map((place) => ({
  id: `teacher-new-${place.id}`,
  group: 'teacher-new',
  core: NEW_VIEW_CORE.has(place.id),
  harness: 'app',
  schoolClock: true,
  open: openNewTeacherView,
  scenes: place.tabs.map((entry) => newViewScene(place, entry)),
}));
const newTeacherViewChrome = {
  id: 'teacher-new-chrome',
  group: 'teacher-new',
  core: true,
  harness: 'app',
  schoolClock: true,
  open: openNewTeacherView,
  scenes: [
    { id: 'account-menu', run: async (page) => {
      await page.locator('summary[aria-label="Account menu"]').first().click();
      await page.waitForTimeout(700);
    } },
    { id: 'find', include: '[role="dialog"]', run: async (page) => {
      await page.keyboard.press('Escape');
      await page.locator('button.tn-find').first().evaluate((button) => button.click());
      await page.locator('[role="dialog"]').first().waitFor({ timeout: 30_000 });
      await page.waitForTimeout(700);
    } },
  ],
};

// ------------------------------------------------------------- the list
const CORE_STUDENT = new Set(['student-home', 'student-assignments', 'student-grades', 'assignment-tools', 'secure-exam']);
const CORE_TEACHER = new Set(['teacher-home', 'teacher-live-class', 'teacher-assignments', 'teacher-gradebook', 'teacher-schedule', 'teacher-access']);

// The standalone secure-exam page wraps the exam in a <main> of the test page's own (accessibilitySecureExamMain.jsx),
// so the exam's real <main> reads as a second, nested one. In the app the exam is the page's only main.
const HARNESS_WRAPPER_RULES = { 'secure-exam': ['landmark-main-is-top-level', 'landmark-no-duplicate-main', 'landmark-unique'] };
// What the Tab walk reports and the product does on purpose. A secure test is the whole screen and holds Tab inside
// itself, as a modal dialog does (SecureExamContainer's focus guards; tests/browser/secureExamToolFocus.mjs): Tab from
// its last control goes to its first, so the walk never reaches the end of the page. It is reported apart, with this
// reason, and not counted as a trap: the test's own controls (Next, Submit, the question list) all stay in reach.
const BY_DESIGN = { 'secure-exam': { 'mm-keyboard-trap': 'A secure test holds Tab inside itself on purpose, as a modal dialog does: Tab from its last control returns to its first. Every control of the test stays in reach, and Submit leaves it.' } };
const students = SCREENS.map((screen) => ({ ...screen, group: 'student', core: CORE_STUDENT.has(screen.id), ignoreRules: HARNESS_WRAPPER_RULES[screen.id] || [], byDesign: BY_DESIGN[screen.id] || {} }));
const classicTeacher = TEACHER_SCREENS.map((screen) => ({ ...screen, group: 'teacher-classic', core: CORE_TEACHER.has(screen.id) }));

export const SWEEP_SCREENS = [
  signIn,
  ...students,
  studentMore,
  questionTypes,
  mathKeypad,
  ...classicTeacher,
  ...newTeacherView,
  newTeacherViewChrome,
];

export const sceneLabel = (screen, scene) => (scene.id ? `${screen.id}/${scene.id}` : screen.id);

export { openTeacherApp };

/** What the sweep does not open, and why. Printed in the report so that nobody reads silence as a pass. */
export const NOT_COVERED = [
  { what: 'Google sign-in itself (the Google account chooser and consent screens)', why: 'Google\'s own pages, outside the product; the harness stands in for them.' },
  { what: 'A secure exam beyond its start screen and one question (the review screen, submit, the result, corrections, a retest)', why: 'The standalone secure-exam page serves one stubbed question; the later stages are covered by other drivers for behaviour but were not swept by axe here.' },
  { what: 'A Live Challenge game seen by a student beyond the lobby and one round (results, standings, game over)', why: 'The sweep stages the lobby and one round; the rest needs a played game.' },
  { what: 'A My Math Path practice session in progress', why: 'The harness\'s student has a weekly path but the sweep does not start a session (the session player is served by a server stand-in).' },
  { what: 'Screens that only appear with production data: a real Google Classroom course list, a real TEAMS gradebook, real district imports', why: 'Synthetic data only. The harness shows the connected Google Classroom screens with stand-in answers; a real account was never used.' },
  { what: 'Error and offline states (a failed save, a lost connection, a white-screen recovery page)', why: 'Not staged by this sweep.' },
  { what: 'Teacher screens in the new view that hold a second level of state (a student\'s page opened from Students, a lesson opened from the gradebook grid)', why: 'The sweep opens every place and every tab of the new view, not what each opens next. The classic view\'s deeper states are covered by the reused certification scenes.' },
  { what: 'Emails and printed or downloaded files (CSV grade files, reports)', why: 'Not web pages; out of this sweep.' },
  { what: 'Browsers other than Chromium, and any screen reader', why: 'The sweep runs in Chromium only. No assistive technology was used.' },
];
