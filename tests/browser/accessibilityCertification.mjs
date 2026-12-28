/*
 * ACCESSIBILITY CERTIFICATION — WCAG 2.1 AA (axe-core), student screens and
 * the teacher's, Chromebook 1366×768 and phone 390×844, light theme, with a ratchet.
 *
 *   TEACHER_HARNESS_PORT=5188 npx vite --config tests/browser/accessibilityAppHarness.vite.config.mjs &   # the real app, in memory
 *   npx vite --config tests/browser/emulator/vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &   # standalone harnesses
 *   npm run certify:accessibility                      # fail on any new / increased violation
 *   npm run certify:accessibility -- --write-baseline  # after a deliberate reduction
 *
 *   The standalone server MUST be the emulator config's (stubbed services).
 *   A plain `npx vite --port 5199`, which most browser drivers use, serves
 *   the same pages wired to the real services, and the secure exam's start
 *   screen then never loads ("could not reach the screen" after 180 s): in a
 *   container where a plain server already held 5199, the stubbed one could
 *   not take the port. So the run first asks the audit origin how it resolves
 *   the Test Cycle service (auditOriginIsStubbed). If it is not stubbed, the
 *   run starts its own stubbed server on a free port and says so; under
 *   CI=true it fails instead, since there the workflow is what is wrong.
 *
 *   TEACHER_HARNESS_ORIGIN (default http://127.0.0.1:5188), AUDIT_ORIGIN
 *   (default http://127.0.0.1:5199), PLAYWRIGHT_MODULE / CHROMIUM_PATH,
 *   ONLY=<screen id>[,<screen id>] to run some screens (the ratchet then
 *   judges only those), ACCESSIBILITY_ARTIFACTS for the report and
 *   screenshots (default tests/browser/artifacts/accessibility, git-ignored).
 *
 * THE SCREENS (SCREENS below; tests/platform/accessibilityCertificationContract
 * pins all seven and both viewports):
 *
 *   sign-in
 *       the same app, signed out: SIGN_IN_SCREEN below, in each state a person meets before they are in.
 *   student-home, student-assignments, student-grades, my-math-path
 *       the REAL App.jsx signed in as a synthetic student (the teacher-workflow
 *       in-memory harness; firebase/* faked), opened from the student nav.
 *       student-assignments/completed-section opens the active lesson, whose
 *       section tabs show a finished section's "Complete" badge.
 *   live-challenge
 *       the same app; the invite, room and player are written into the
 *       in-memory store, the student joins from Home: the lobby, then a round
 *       whose question is built by the real Path pipeline (as
 *       liveChallengeGame.mjs builds it).
 *   assignment-tools
 *       studentUxPlatform.html: one assignment compiled through the teacher
 *       import chain, in App.jsx's assignment wrappers — Step Algebra,
 *       Graphing 2 and the Linear Table Workbench open, and an empty math box
 *       showing its placeholder. The harness's own stand-in navigator is
 *       excluded; the question stage is audited.
 *   secure-exam
 *       accessibilitySecureExam.html: the Test Cycle card at its Test stage,
 *       then the REAL SecureExamContainer's start screen and a secure question
 *       (stubbed callables).
 *
 * THE TEACHER'S SCREENS (accessibilityTeacherScreens.mjs, TEACHER_SCREENS, TT27;
 * CERTIFIED_SCREENS is the two lists together) go through the same loop: the
 * real app signed in as the synthetic teacher, opened on the school's clock, audited
 * by axe and also walked by Tab (accessibilityKeyboardReach.mjs). What the walk
 * finds (rules named mm-*) counts into the same keys, so one baseline and one
 * --write-baseline hold both. ONLY=teacher-home (or any screen id) runs one.
 *
 * THE RATCHET (scripts/lib/accessibilityRatchet.mjs): failing-node counts per
 * `${screen}|${viewport}|${ruleId}` against scripts/accessibility-baseline.json.
 * A new key or a higher count fails and names the rule, axe's help URL and the
 * targets the baseline does not list; a lower count passes with "baseline can
 * be lowered". A screen that cannot be reached fails the run.
 *
 * NOTHING LEAVES LOCALHOST: every context aborts non-local requests.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { auditAccessibility, AXE_VERSION, settleForAudit } from './accessibilityAudit.mjs';
import {
  buildBaseline, compare, describeFailures, mergeNormalized, normalizeViolations, ratchetFailed, readBaselineCounts, WCAG_TAGS,
} from '../../scripts/lib/accessibilityRatchet.mjs';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';
import { MATH_TOOLS_LAB_SCREEN, MATH_TOOLS_LAB_WORK_VIEW_SCREEN, NEW_TEACHER_VIEW_SCREENS, TEACHER_SCREENS } from './accessibilityTeacherScreens.mjs';
import { auditKeyboardReach } from './accessibilityKeyboardReach.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
export const BASELINE_PATH = path.join(repo, 'scripts/accessibility-baseline.json');

export const VIEWPORTS = [
  { id: 'desktop', width: 1366, height: 768 },
  { id: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true },
];

const STUDENT_ID = '910002';
const ROOM_ID = 'a11y-room';
const PLAYER_KEY = 'a11y-player';

// ------------------------------------------------------------------ drivers
// The student's lessons with questions the student app renders (fixture.js `?questions=real`). The fixture's default
// lesson is `freeResponse`, a type it does not: a screen that opened a question (the finished section's, through
// openCompletedSection) read QuestionEngine's "This question could not be displayed" instead of a question.
const appUrl = (origins) => `${origins.app}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=${STUDENT_ID}&questions=real`;

const openStudentApp = async (page, origins) => {
  await page.goto(appUrl(origins), { timeout: 180_000 });
  await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 180_000 });
};

// My Math Path's week offers a Start only for a skill with published practice, so its screen opens with it published
// (fixture.js `&practice=published`): the scene reads the Start buttons, not only the cards that say it is on its way.
const openStudentAppWithPractice = async (page, origins) => {
  await page.goto(`${appUrl(origins)}&practice=published`, { timeout: 180_000 });
  await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 180_000 });
};

// The student nav, clicked programmatically as darkModeCertification does
// (on a phone the nav can sit under a sticky bar).
const studentTab = (name, ready) => async (page) => {
  await page.locator('nav[aria-label="Student navigation"] a').filter({ hasText: name }).first().evaluate((link) => link.click());
  await page.getByText(ready).first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
};

// A screen of the app harness reads the clock: the fixture builds Period 3's
// bell schedule from it, with its Warm-Up and exit-ticket windows and their
// reminders. On CI's own clock (UTC), from about 23:05 Period 3 was clamped to
// end by 23:55, and the exit ticket's "open — start now" reminder covered a
// phone's student navigation. So these open on the school's clock
// (teacherWorkflow/schoolClock.mjs), as the teacher screens do.
const studentAppScreen = (id, tab, ready) => ({
  id,
  harness: 'app',
  schoolClock: true,
  open: openStudentApp,
  scenes: [{ id: null, run: studentTab(tab, ready) }],
});

// One real choice question, built the way issueNextQuestion builds it (and
// liveChallengeGame.mjs does): a seed-bank item, instantiated, gated as
// issuable, sanitized. Deterministic: the first such item in file order.
let challengeQuestion = null;
const buildChallengeQuestion = async () => {
  if (challengeQuestion) return challengeQuestion;
  const require = createRequire(import.meta.url);
  const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
  const seedDir = path.join(repo, 'functions/seeds/pathQuestionBank');
  for (const file of readdirSync(seedDir).filter((name) => name.endsWith('.json')).sort()) {
    const parsed = JSON.parse(readFileSync(path.join(seedDir, file), 'utf8'));
    const items = Array.isArray(parsed) ? parsed : (parsed.documents || parsed.items || parsed.questions || []);
    for (const item of items) {
      // eslint-disable-next-line no-await-in-loop
      const instantiated = await mathPath.instantiateQuestion(item, `accessibility|${item.id}`);
      if (!instantiated?.question || !mathPath.isChoiceOnlyPathQuestion(instantiated.question)) continue;
      // eslint-disable-next-line no-await-in-loop
      const plan = await mathPath.buildIssuePlan(instantiated.question);
      if (!plan?.issuable) continue;
      challengeQuestion = mathPath.buildSanitizedQuestion(instantiated.question, {
        questionInstanceId: `challenge_${ROOM_ID}_r1`, attemptsAllowed: 1, attemptsUsed: 0, toolPayload: plan.toolPayload,
      });
      challengeQuestion.challengeRound = 0;
      return challengeQuestion;
    }
  }
  throw new Error('No issuable multiple-choice question in functions/seeds/pathQuestionBank for the Live Challenge round.');
};

const uxQuestion = (questionId, ready) => async (page, origins, { first }) => {
  if (first) {
    await page.goto(`${origins.audit}/tests/browser/studentUxPlatform.html?q=${questionId}&run=a11y`, { timeout: 180_000 });
    await page.waitForFunction((qid) => window.__ux && document.querySelector(`[data-question-id="${qid}"]`), questionId, { timeout: 180_000 });
  } else {
    await page.evaluate((qid) => window.__ux.go(qid), questionId);
    await page.waitForFunction((qid) => document.querySelector(`[data-question-id="${qid}"]`), questionId, { timeout: 60_000 });
  }
  await page.locator(ready).first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(2500);
};

// An empty math box with its placeholder showing (an author's own hint). MathLive
// paints that hint #bdbdbd, which axe measured at 1.66:1 (pass 3, A11Y-7) while
// no scene rendered one, so nothing could fail (AX17). The scene waits for the
// placeholder itself: a box that stopped drawing it cannot pass by being absent.
const openMathBoxPlaceholder = async (page, origins, state) => {
  await uxQuestion('ux-simple', '.mathmaster-question-engine')(page, origins, state);
  await page.waitForFunction(
    () => document.querySelector('[data-question-id="ux-simple"] math-field')?.shadowRoot?.querySelector('[part="placeholder"]'),
    null,
    { timeout: 30_000 },
  );
};

// THE EXAM-PRACTICE CHIP IN A QUESTION'S HEADING (student-a11y-2). An item
// authored as Digital SAT practice shows "Digital SAT practice" beside its
// learning goal; on a phone held upright both chips sit in the task panel's
// heading row, where a stylesheet rule painted the chip's white text dark blue
// over its purple fill (1.14:1) and no scene showed the chip. Opened on the
// keyboard sweep's page in the assignment shell (an authored item's alignment
// shape), in the light theme and the dark one.
const EXAM_PRACTICE_SPEC = {
  assessmentContext: { framework: 'digitalSAT', examStyle: true, domainId: 'algebra' },
  alignments: [
    { framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' },
    { framework: 'digitalSAT', domainId: 'algebra', role: 'primary', evidenceMode: 'direct' },
  ],
  standard: 'A.5A',
};
const openExamPracticeChip = (theme) => async (page, origins) => {
  const spec = encodeURIComponent(JSON.stringify(EXAM_PRACTICE_SPEC));
  await page.goto(`${origins.audit}/tests/browser/keyboardSweep.html?tool=fraction&variant=exam-practice&spec=${spec}&shell=assignment`, { timeout: 180_000 });
  await page.waitForSelector('[data-kb-sentinel="end"]', { timeout: 180_000 });
  // The sweep's own two buttons around the page are not the student's.
  await page.evaluate(() => document.querySelectorAll('[data-kb-sentinel]').forEach((button) => { button.tabIndex = -1; }));
  if (theme === 'dark') await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await page.getByRole('button', { name: /Digital SAT alignment details/ }).first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
};

// A section the student has finished, as its tab shows it: the fixture's
// student has last week's Warm-Up right, and the active lesson opens with that
// tab marked "Complete" (pass 3, A11Y-7: its badge was 9px white on #a66b00,
// 4.44:1, and no scene rendered it). darkModeCertification.mjs opens the same.
// It lands on the lesson's first Classwork question: open the app with
// `?questions=real` (appUrl), or that question is the fixture's `freeResponse`
// and the scene reads QuestionEngine's fallback for a type it cannot show.
export const openCompletedSection = async (page) => {
  await page.getByRole('button', { name: 'Continue' }).first().click();
  const showProgress = page.getByRole('button', { name: 'Show progress' }).first();
  await showProgress.waitFor({ timeout: 60_000 });
  if (!(await page.locator('.mathmaster-section-tab').count())) await showProgress.click();
  await page.locator('.mathmaster-section-tab.is-complete small').first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
};

export const SCREENS = [
  studentAppScreen('student-home', 'Home', /^Welcome, /),
  {
    ...studentAppScreen('student-assignments', 'Assignments', 'My Assignments'),
    scenes: [
      { id: null, run: studentTab('Assignments', 'My Assignments') },
      { id: 'completed-section', run: openCompletedSection },
    ],
  },
  studentAppScreen('student-grades', 'Grades', 'My Grades'),
  {
    id: 'assignment-tools',
    harness: 'audit',
    // The harness's stand-in question navigator is not App.jsx's.
    include: '.mathmaster-question-stage',
    scenes: [
      { id: 'step-algebra', run: uxQuestion('ux-step', '.mathmaster-question-engine') },
      { id: 'graphing', run: uxQuestion('ux-graph2', 'svg.mathmaster-responsive-canvas') },
      { id: 'table-workbench', run: uxQuestion('ux-ltw', '.mathmaster-question-engine') },
      { id: 'math-box-placeholder', run: openMathBoxPlaceholder },
    ],
  },
  { ...studentAppScreen('my-math-path', 'My Math Path', 'Your Weekly Math Path'), open: openStudentAppWithPractice },
  {
    id: 'secure-exam',
    harness: 'audit',
    scenes: [
      { id: 'start', run: async (page, origins) => {
        await page.goto(`${origins.audit}/tests/browser/accessibilitySecureExam.html?stage=test`, { timeout: 180_000 });
        await page.locator('[data-test-cycle-stage="test"]').waitFor({ timeout: 180_000 });
        await page.getByRole('button', { name: /Start Test/ }).first().click();
        await page.getByText('You can change any answer until you submit').first().waitFor({ timeout: 30_000 });
        await page.waitForTimeout(600);
      } },
      { id: 'question', run: async (page) => {
        await page.getByRole('button', { name: /Start Test/ }).first().click();
        await page.getByText(/slope-intercept form/).first().waitFor({ timeout: 30_000 });
        await page.waitForTimeout(1200);
      } },
    ],
  },
  {
    id: 'live-challenge',
    harness: 'app',
    schoolClock: true,
    open: openStudentApp,
    scenes: [
      { id: 'lobby', run: async (page) => {
        await page.evaluate(({ roomId, playerKey, studentId }) => {
          const store = window.__mmHarnessStore;
          store.set(`liveChallengeRooms/${roomId}`, {
            schemaVersion: 2, roomId, title: 'Period 3 Warm-Up Challenge', status: 'lobby',
            roundCount: 2, roundSeconds: 30, currentRound: -1, currentQuestion: null,
            roundStartedAt: null, roundEndsAt: null, assignmentId: 'accessibility-warmup',
          });
          store.set(`liveChallengeRooms/${roomId}/players/${playerKey}`, {
            playerKey, alias: 'Swift Otter', joined: true, score: 0, correctCount: 0, roundsAnswered: 0, streak: 0, answeredRound: -1,
          });
          store.set(`liveChallengeInvites/${studentId}`, {
            roomId, title: 'Period 3 Warm-Up Challenge', alias: 'Swift Otter', playerKey, status: 'running', assignmentId: 'accessibility-warmup',
          });
        }, { roomId: ROOM_ID, playerKey: PLAYER_KEY, studentId: STUDENT_ID });
        await page.getByRole('button', { name: /Join Challenge Now/ }).first().click();
        await page.getByText('Waiting for your teacher to start').first().waitFor({ timeout: 30_000 });
        await page.waitForTimeout(900);
      } },
      { id: 'round', run: async (page) => {
        const question = await buildChallengeQuestion();
        await page.evaluate(({ roomId, currentQuestion }) => {
          // Started two seconds ago, ten minutes left: the answering screen,
          // not a countdown and never "Time is up".
          const startsAt = Date.now() - 2000;
          window.__mmHarnessStore.update(`liveChallengeRooms/${roomId}`, {
            status: 'running', currentRound: 0, currentQuestion, roundVersion: 1, roundToken: 'a11y-round-1',
            phase: 'answering', startsAt, endsAt: startsAt + 600_000, roundStartedAt: startsAt, roundEndsAt: startsAt + 600_000,
          });
        }, { roomId: ROOM_ID, currentQuestion: question });
        await page.getByText('Round 1 of 2').first().waitFor({ timeout: 30_000 });
        await page.locator('[role="radio"], input[type="radio"]').first().waitFor({ timeout: 30_000 });
        await page.waitForTimeout(1200);
      } },
    ],
  },
];

// THE ROUNDS' OWN SCREENS, the student's arena: a Graph Feature Rush round (student push N, review of #487) and a
// Graph the Line round (student-a11y-2, which no scene had reached), each a full-screen round over the student page,
// staged on the live-challenge screen's lobby as the server stages one. A round's sizes are fluid
// (clamp(28px, 7vmin, 56px) is 54px on a Chromebook, so a viewport term that ignored the text setting grew only to the
// new minimum), and each opens on its own "Loading…" card (this harness serves no rush graphs and no lines), which
// carries those sizes and the round's whole top bar. Not axe's scenes: the large-text runs measure them
// (studentShellLargeText.mjs: 200% text, 320 px, target size and the 2.4.11 walk), and the forced-colours walk reads
// them (forcedColorsCertification.mjs).
const liveChallenge = SCREENS.find((screen) => screen.id === 'live-challenge');
const questionSetRound = ({ challengeMode, token, prompt, shell: shellSelector, bar, ready, name }) => async (page, origins, context) => {
  await liveChallenge.scenes[0].run(page, origins, context);
  const question = { questionInstanceId: 'challenge_a11y-room_r1', prompt, challengeRound: 0 };
  await page.evaluate(({ currentQuestion, mode, roundToken }) => {
    const startsAt = Date.now() - 2000;
    window.__mmHarnessStore.update('liveChallengeRooms/a11y-room', {
      challengeMode: mode, status: 'running', currentRound: 0, currentQuestion, roundVersion: 1,
      roundToken, roundState: 'open', phase: 'answering', startsAt, endsAt: startsAt + 600_000,
      roundStartedAt: startsAt, roundEndsAt: startsAt + 600_000,
    });
  }, { currentQuestion: question, mode: challengeMode, roundToken: token });
  await page.locator(ready).first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  // The round's top row (alias, round, count, clock) must not sit under
  // anything outside the round. The student identity bar draws on top of
  // everything (z-index 21000), so the round starts at the bar's height.
  const covered = await page.evaluate(({ shellAt, barAt }) => {
    const shell = document.querySelector(shellAt);
    const row = shell?.querySelector(barAt);
    if (!row) return [`the round has no top row (${barAt})`];
    return [...row.children].flatMap((item) => {
      const box = item.getBoundingClientRect();
      if (!box.width || !box.height) return [];
      const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return top && !shell.contains(top) ? [`"${item.textContent.trim().slice(0, 24)}" is under ${top.tagName.toLowerCase()}${top.className ? `.${String(top.className).split(' ')[0]}` : ''}`] : [];
    });
  }, { shellAt: shellSelector, barAt: bar });
  if (covered.length) throw new Error(`the ${name} round's top row is covered: ${covered.join('; ')}`);
};
const rushRound = questionSetRound({ challengeMode: 'graphFeatureRush', token: 'a11y-rush-1', prompt: 'Tap each feature you are asked for.', shell: '.mm-rush-shell', bar: '.mm-rush-bar', ready: '.mm-rush-overlay strong', name: 'Rush' });
const lineRound = questionSetRound({ challengeMode: 'lineGraphClassic', token: 'a11y-line-1', prompt: 'Graph the line.', shell: '.mm-line-shell', bar: '.mm-line-bar', ready: '.mm-line-overlay strong', name: 'Graph the Line' });

// The two rounds open as the live-challenge screen does, on the school's clock.
export const LIVE_CHALLENGE_ROUND_SCREENS = [
  { id: 'graph-feature-rush', harness: liveChallenge.harness, schoolClock: liveChallenge.schoolClock, open: liveChallenge.open, scenes: [{ id: 'round', run: rushRound }] },
  { id: 'graph-the-line', harness: liveChallenge.harness, schoolClock: liveChallenge.schoolClock, open: liveChallenge.open, scenes: [{ id: 'round', run: lineRound }] },
];

// The student screens above and the teacher's (accessibilityTeacherScreens.mjs):
// what the run audits, and what the contrast review decides. SCREENS stays the
// student list, which the other drivers import for their own checks.
// The exam-practice chip's screen is audited by axe and replayed by the contrast review, but it is not one
// of SCREENS, which the large-text runs (text, target size and the 2.4.11 walk) also take: the keyboard
// sweep's page is a stand-in for the assignment screen, and on a phone its bottom bar covered five stops
// that the assignment screen itself keeps clear (the assignment tools' scenes measure that screen).
export const EXAM_PRACTICE_CHIP_SCREEN = {
  id: 'exam-practice-chip',
  harness: 'audit',
  include: '.mathmaster-question-stage',
  scenes: [
    { id: 'light', run: openExamPracticeChip('light') },
    { id: 'dark', run: openExamPracticeChip('dark') },
  ],
};

/*
 * THE SIGN-IN SCREEN, where every student starts: the signed-out app, in each state a person meets before they are in.
 * Audited by axe and walked by Tab, and replayed by the contrast review. Not one of SCREENS: the drivers that take that
 * list (large text, names, landmarks) open a signed-in student. The hand-run sweep (accessibility/scenes.mjs) opens the
 * same scenes. Not opened: the form that connects a Google account to a student, which needs an account the harness lacks.
 */
const signInAlert = async (page) => {
  await page.getByRole('alert').first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(600);
};
export const SIGN_IN_SCREEN = {
  id: 'sign-in',
  harness: 'app',
  keyboard: true,
  open: async (page, origins) => {
    await page.goto(`${origins.app}/tests/browser/teacherWorkflow/index.html?reset=1&signedOut=1`, { timeout: 180_000 });
    await page.getByRole('button', { name: /^Sign in$/ }).first().waitFor({ timeout: 180_000 });
  },
  scenes: [
    { id: 'student', run: async (page) => { await page.waitForTimeout(600); } },
    { id: 'refused', run: async (page) => {
      await page.locator('input[name="studentId"]').fill('910002');
      await page.locator('input[name="passcode"]').fill('1234');
      await page.getByRole('button', { name: /^Sign in$/ }).first().click();
      await signInAlert(page);
    } },
    { id: 'first-time', run: async (page) => {
      await page.getByRole('button', { name: 'First time here?' }).click();
      await page.locator('input[name="classCode"]').waitFor({ timeout: 30_000 });
      await page.waitForTimeout(600);
    } },
    { id: 'pins-differ', run: async (page) => {
      await page.locator('input[name="classCode"]').fill('K7M4QP');
      await page.locator('input[name="passcode"]').fill('4821');
      await page.locator('input[name="confirmPasscode"]').fill('4822');
      await page.getByRole('button', { name: 'Set my PIN and sign in' }).click();
      await signInAlert(page);
    } },
    { id: 'teacher', run: async (page) => {
      await page.getByRole('button', { name: "I'm a teacher" }).click();
      await page.getByRole('button', { name: 'Use email and password instead' }).waitFor({ timeout: 30_000 });
      await page.waitForTimeout(600);
    } },
    { id: 'teacher-email', run: async (page) => {
      await page.getByRole('button', { name: 'Use email and password instead' }).click();
      await page.locator('input[name="email"]').waitFor({ timeout: 30_000 });
      await page.waitForTimeout(600);
    } },
  ],
};

// The Math Tools Lab's other 24 tools are certified too (accessibilityTeacherScreens.mjs MATH_TOOLS_LAB_SCREEN), and the
// Work Views its tools open (MATH_TOOLS_LAB_WORK_VIEW_SCREEN), in a CI job of their own: see screensToRun. So is the new
// teacher view (NEW_TEACHER_VIEW_SCREENS), its Home, every screen of its places and its chrome, in a job of its own too.
export const CERTIFIED_SCREENS = [SIGN_IN_SCREEN, ...SCREENS, EXAM_PRACTICE_CHIP_SCREEN, ...TEACHER_SCREENS, MATH_TOOLS_LAB_SCREEN, MATH_TOOLS_LAB_WORK_VIEW_SCREEN, ...NEW_TEACHER_VIEW_SCREENS];

/*
 * The screens a run audits. ONLY=<id>[,<id>] names them. A run that names none audits every certified screen but those
 * certified in a CI job of their own (`ownJob`: the Math Tools Lab's other tools and its Work Views, and the new teacher
 * view, whose jobs name them), so the jobs that run every screen take no longer for them. The contrast review runs the same screens.
 */
export const screensToRun = (only, screens = CERTIFIED_SCREENS) => screens.filter((screen) => (only.size ? only.has(screen.id) : !screen.ownJob));

/**
 * What a run judges and writes: the ratchet keys of the screens it ran (a key's screen is the scene's label,
 * `screen` or `screen/scene`), or null, every key, when it ran every certified screen. A run that left a screen out
 * must not read that screen's keys as fixed, nor write them away.
 */
export const runScope = (ran, screens = CERTIFIED_SCREENS) => {
  if (screens.every((screen) => ran.includes(screen))) return null;
  const ids = ran.map((screen) => screen.id);
  return (key) => ids.some((id) => key.screen === id || key.screen.startsWith(`${id}/`));
};

export const sceneLabel = (screen, scene) => (scene.id ? `${screen.id}/${scene.id}` : screen.id);

// What a scene audits and how: its own `include`, `exclude` and `keyboard` when it says, else its
// screen's. A scene that opens a pop-up audits the pop-up (the page behind it is read as covered,
// undecided text), as the two modal screens audit their dialog; and one a Tab walk cannot read.
export const sceneScope = (screen, scene) => ({
  include: scene.include ?? screen.include,
  exclude: scene.exclude ?? screen.exclude,
  keyboard: scene.keyboard ?? screen.keyboard,
});

// A browser context for one screen. A screen of the app harness, the teacher's
// or the student's, reads the clock (the bell schedule, the DOL window), so it
// opens on the school's, as the dark-mode certification does; the contrast
// review opens its screens the same way.
export const newScreenContext = (browser, screen, options) => (screen.schoolClock ? newSchoolContext(browser, options) : browser.newContext(options));

// ------------------------------------------------------- the audit server
// The emulator config swaps src/services/testCycleService.js for its stub
// (tests/browser/emulator/vite.config.mjs), so the module Vite serves for the
// Test Cycle card imports the stub; a plain dev server's imports the real one.
export const STUBBED_PROBE = '/src/components/student/TestCycleCard.jsx';
export const servesStubbedServices = (moduleSource) => /from\s*["'][^"']*\/tests\/browser\/emulator\/testCycleServiceStub\.js["']/.test(String(moduleSource || ''));

// The page wider than the screen (WCAG 1.4.10), counted as one node: the element reaching furthest right that nothing
// clips, its selector and markup in the report. RUNS IN THE PAGE.
export const PAGE_WIDER_RULE = 'mm-page-wider-than-screen';
export const pageWiderThanScreen = () => {
  const root = document.scrollingElement || document.documentElement;
  const screen = root.clientWidth;
  const width = root.scrollWidth;
  if (width <= screen + 1) return null;
  // A box that clips sideways (overflow-x other than visible) holds what it contains in flow; an absolutely placed
  // element only when that box is, or holds, the ancestor that places it (its offsetParent).
  const clipped = (el) => {
    const placed = getComputedStyle(el).position;
    if (placed === 'fixed') return true;
    for (let node = el.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
      if (getComputedStyle(node).overflowX === 'visible') continue;
      if (placed !== 'absolute' || node === el.offsetParent || node.contains(el.offsetParent)) return true;
    }
    return false;
  };
  const selector = (el) => {
    const parts = [];
    for (let node = el; node && node !== document.body && parts.length < 4; node = node.parentElement) {
      const cls = String(node.className?.baseVal ?? node.className ?? '').trim().split(/\s+/).filter(Boolean)[0];
      parts.unshift(`${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : cls ? `.${cls}` : ''}`);
    }
    return parts.join(' > ');
  };
  const culprits = [...document.body.querySelectorAll('*')]
    .map((el) => ({ el, right: el.getBoundingClientRect().right + root.scrollLeft }))
    .filter(({ el, right }) => right > screen + 1 && !clipped(el))
    .sort((a, b) => b.right - a.right)
    .slice(0, 3)
    .map(({ el, right }) => ({ selector: selector(el), right: Math.round(right), html: el.outerHTML.slice(0, 200) }));
  return { width, screen, culprits: culprits.length ? culprits : [{ selector: 'html', right: width, html: '' }] };
};

const auditOriginIsStubbed = async (origin) => {
  try {
    const response = await fetch(`${origin}${STUBBED_PROBE}`);
    return response.ok && servesStubbedServices(await response.text());
  } catch {
    return false;
  }
};

const freePort = () => new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once('error', reject);
  probe.listen(0, '127.0.0.1', () => { const { port } = probe.address(); probe.close(() => resolve(port)); });
});

/** A stubbed audit server of the run's own, stopped when the run exits. */
const startStubbedAuditServer = async () => {
  const port = await freePort();
  const server = spawn('npx', ['vite', '--config', 'tests/browser/emulator/vite.config.mjs', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: repo, stdio: 'ignore', detached: true,
  });
  // Not a reason to keep running: the run ends when its work does, and takes
  // the server with it.
  server.unref();
  const stop = () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } };
  process.on('exit', stop);
  // Ctrl-C or a killed job: take the server down too, then end as signalled.
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { stop(); process.exit(signal === 'SIGINT' ? 130 : 143); });
  const origin = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 240; attempt += 1) {
    if (await auditOriginIsStubbed(origin)) return origin;
    await new Promise((resolve) => { setTimeout(resolve, 500); });
  }
  throw new Error(`the stubbed audit server did not start on ${origin}`);
};

// ------------------------------------------------------------------ main
const readBaseline = () => { try { return JSON.parse(readFileSync(BASELINE_PATH, 'utf8')); } catch { return { counts: {}, targets: {} }; } };

const main = async () => {
  const WRITE = process.argv.includes('--write-baseline');
  const ONLY = new Set(String(process.env.ONLY || '').split(',').map((entry) => entry.trim()).filter(Boolean));
  const unknown = [...ONLY].filter((id) => !CERTIFIED_SCREENS.some((screen) => screen.id === id));
  if (unknown.length) throw new Error(`ONLY names unknown screen(s): ${unknown.join(', ')} (known: ${CERTIFIED_SCREENS.map((screen) => screen.id).join(', ')})`);
  const screens = screensToRun(ONLY);
  const origins = {
    app: process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188',
    audit: process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199',
  };
  if (screens.some((screen) => screen.harness === 'audit') && !await auditOriginIsStubbed(origins.audit)) {
    const given = origins.audit;
    // In CI the workflow starts the stubbed server itself: a wrong one there
    // is a mis-wired workflow, and says so instead of being worked around.
    if (process.env.CI === 'true') {
      throw new Error(`${given} is not the stubbed harness server (tests/browser/emulator/vite.config.mjs): its Test Cycle card loads the real service. Start that config on the audit port (see accessibility-certification.yml).`);
    }
    origins.audit = await startStubbedAuditServer();
    console.log(`note: ${given} is not the stubbed harness server (tests/browser/emulator/vite.config.mjs) — its Test Cycle card loads the real service, so the secure exam would never open. Started one at ${origins.audit}.`);
  }
  const artifacts = process.env.ACCESSIBILITY_ARTIFACTS || path.join(repo, 'tests/browser/artifacts/accessibility');
  mkdirSync(artifacts, { recursive: true });

  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
  const launchOptions = {};
  if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
  else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(launchOptions);

  const baseline = readBaseline();
  const baselineCounts = readBaselineCounts(baseline);
  const results = [];
  const unreachable = [];
  const titleFailures = [];
  const harnessBanners = [];
  let blocked = 0;

  for (const viewport of VIEWPORTS) {
    for (const screen of screens) {
      const context = await newScreenContext(browser, screen, {
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: Boolean(viewport.isMobile),
        hasTouch: Boolean(viewport.hasTouch),
        colorScheme: 'light',
        reducedMotion: 'reduce',
      });
      await context.route('**/*', (route) => {
        const url = route.request().url();
        if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
        blocked += 1;
        return route.abort();
      });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', (error) => pageErrors.push(error.message));
      let first = true;
      try {
        if (screen.open) await screen.open(page, origins);
      } catch (error) {
        unreachable.push(`${screen.id}|${viewport.id}: could not open — ${error.message.split('\n')[0]}`);
        await screenshotKeepingTouch(page, { path: path.join(artifacts, `FAIL-${screen.id}-${viewport.id}-open.png`), fullPage: true }).catch(() => {});
        await context.close();
        continue;
      }
      for (const scene of screen.scenes) {
        const label = sceneLabel(screen, scene);
        const shot = path.join(artifacts, `FAIL-${label.replace(/\//g, '--')}-${viewport.id}.png`);
        try {
          await scene.run(page, origins, { first });
          first = false;
          await settleForAudit(page);
        } catch (error) {
          unreachable.push(`${label}|${viewport.id}: could not reach the screen — ${error.message.split('\n')[0]}`);
          await screenshotKeepingTouch(page, { path: shot, fullPage: true }).catch(() => {});
          break;
        }
        const scope = sceneScope(screen, scene);
        const axe = await auditAccessibility(page, { name: label, viewport: viewport.id, include: scope.include, exclude: scope.exclude });
        // WCAG 1.4.10: the page itself never scrolls sideways (a wide table scrolls in its own box). On 2026-12-11 a
        // screen-reader-only header name, placed by the page and not by its table, made two teacher screens 608 and
        // 602px wide on a 390px phone; nothing here measured it. Measured before the Tab walk moves anything.
        const wide = await page.evaluate(pageWiderThanScreen);
        const sideways = wide ? normalizeViolations({ screen: label, viewport: viewport.id, violations: [{
          id: PAGE_WIDER_RULE, impact: 'serious', help: `The page is ${wide.width}px wide in a ${wide.screen}px screen: it scrolls sideways`,
          nodes: wide.culprits.slice(0, 1).map((culprit) => ({ target: [culprit.selector], html: culprit.html, failureSummary: `reaches ${culprit.right}px` })),
        }] }) : null;
        // The picture is of the scene as it opened: the Tab walk below moves focus and scroll.
        await page.screenshot({ path: path.join(artifacts, `${label.replace(/\//g, '--')}-${viewport.id}.png`) }).catch(() => {});
        // A teacher screen is also walked by Tab, and what the walk finds counts into the
        // same keys as axe's (accessibilityKeyboardReach.mjs, rules named mm-*).
        let keyboard = null;
        if (scope.keyboard) {
          try {
            keyboard = await auditKeyboardReach(page, { name: label, viewport: viewport.id, include: [].concat(scope.include || [])[0] || null });
          } catch (error) {
            // A walk that measured nothing is not a pass: the scene counts as not reached.
            unreachable.push(`${label}|${viewport.id}: the Tab walk failed — ${error.message.split('\n')[0]}`);
            break;
          }
        }
        const walked = keyboard ? { ...axe, ...mergeNormalized(axe, keyboard) } : axe;
        const audit = sideways ? { ...walked, ...mergeNormalized(walked, sideways) } : walked;
        const verdict = compare(baselineCounts, audit.counts, { scope: (key) => key.screen === label && key.viewport === viewport.id });
        if (!WRITE && ratchetFailed(verdict)) await screenshotKeepingTouch(page, { path: shot, fullPage: true }).catch(() => {});
        results.push({ screen: screen.id, scene: scene.id, label, viewport: viewport.id, counts: audit.counts, details: audit.details, needsReview: audit.needsReview, keyboard: keyboard?.summary || null });
        // WCAG 2.4.2 beyond axe's "a <title> exists": every app screen used to
        // be titled "Vite + React". The real app must name itself and the screen.
        if (screen.harness === 'app') {
          const title = await page.title();
          if (!/ – MathMaster$/.test(title) || /vite|react/i.test(title)) titleFailures.push(`${label}|${viewport.id}: page title "${title}" does not name the screen`);
          // The harness fails a callable it has no fake for, and the screen says so in its own banner. A scene
          // that audits that banner audits an error and not the screen: give the harness the fake (TT27).
          if (await page.evaluate(() => /has no fake for the callable/.test(document.body?.innerText || '')).catch(() => false)) {
            harnessBanners.push(`${label}|${viewport.id}: the screen shows the harness's "no fake for the callable" banner`);
          }
        }
        const total = Object.values(audit.counts).reduce((sum, count) => sum + count, 0);
        console.log(`${ratchetFailed(verdict) && !WRITE ? 'FAIL' : 'ok  '} ${label.padEnd(32)} ${viewport.id.padEnd(8)} ${Object.keys(audit.counts).length} rule(s), ${total} node(s)`);
      }
      if (pageErrors.length) console.log(`     page errors on ${screen.id}|${viewport.id}: ${[...new Set(pageErrors)].slice(0, 3).join(' | ')}`);
      await context.close();
    }
  }
  await browser.close();

  const current = mergeNormalized(...results);
  const labels = new Set(results.map((result) => result.label));
  // A partial run judges only the screens it ran.
  const scope = runScope(screens);
  const comparison = compare(baselineCounts, current.counts, { scope });
  const report = {
    axeVersion: AXE_VERSION,
    tags: WCAG_TAGS,
    viewports: VIEWPORTS,
    screens: CERTIFIED_SCREENS.map((screen) => ({ id: screen.id, scenes: screen.scenes.map((scene) => sceneLabel(screen, scene)) })),
    unreachable,
    comparison,
    totals: current.counts,
    details: current.details,
    // What the Tab walk did on each screen that has one (stops, how it ended, the controls it names).
    keyboard: results.filter((result) => result.keyboard).map((result) => ({ label: result.label, viewport: result.viewport, ...result.keyboard })),
    // axe "incomplete": not decidable automatically; reported, not ratcheted.
    needsReview: results.filter((result) => result.needsReview.length).map((result) => ({ label: result.label, viewport: result.viewport, rules: result.needsReview })),
    blockedNonLocalRequests: blocked,
  };
  writeFileSync(path.join(artifacts, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`\n${labels.size} screen(s) × ${VIEWPORTS.length} viewport(s) audited with axe-core ${AXE_VERSION} (${WCAG_TAGS.join(', ')}); blocked ${blocked} non-local request(s).`);

  if (WRITE) {
    if (unreachable.length) {
      console.error(`Not writing the baseline: ${unreachable.length} screen(s) could not be reached:\n  ${unreachable.join('\n  ')}`);
      process.exitCode = 1;
      return;
    }
    // A partial run replaces only its own screens' keys.
    const keep = (key) => scope && !scope({ screen: key.split('|')[0] });
    const keptCounts = Object.fromEntries(Object.entries(baselineCounts).filter(([key]) => keep(key)));
    const keptTargets = Object.fromEntries(Object.entries(baseline.targets || {}).filter(([key]) => keep(key)));
    const next = buildBaseline({ counts: { ...keptCounts, ...current.counts }, details: current.details });
    next.targets = Object.fromEntries(Object.entries({ ...keptTargets, ...next.targets }).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(BASELINE_PATH, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`Wrote ${path.relative(repo, BASELINE_PATH)}: ${Object.keys(next.counts).length} screen|viewport|rule key(s), ${Object.values(next.counts).reduce((sum, count) => sum + count, 0)} failing node(s).`);
    return;
  }

  const failed = ratchetFailed(comparison);
  if (failed) {
    console.error('\nNew WCAG 2.1 AA violations (axe-core, and for the teacher screens the Tab walk: rules named mm-*). Fix them, or — only for a deliberate, reviewed exception — run with --write-baseline:');
    describeFailures(comparison, { details: current.details, baselineTargets: baseline.targets || {} }).forEach((line) => console.error(`  ${line}`));
  }
  if (unreachable.length) {
    console.error(`\n${unreachable.length} screen(s) could not be reached (screenshots in ${path.relative(repo, artifacts)}):`);
    unreachable.forEach((line) => console.error(`  - ${line}`));
  }
  if (comparison.reduced.length) {
    console.log(`\n${comparison.reduced.length} count(s) below the baseline — baseline can be lowered: run with --write-baseline`);
    comparison.reduced.forEach((row) => console.log(`  ${row.key}: ${row.count} (baseline ${row.baseline})`));
  }
  if (titleFailures.length) {
    console.error(`\n${titleFailures.length} screen(s) without a page title naming them (WCAG 2.4.2):`);
    titleFailures.forEach((line) => console.error(`  - ${line}`));
  }
  if (harnessBanners.length) {
    console.error(`\n${harnessBanners.length} scene(s) audit the harness's error banner and not the screen (add the callable to tests/browser/teacherWorkflow/fakeAdminScreens.js or fakeFunctions.js):`);
    harnessBanners.forEach((line) => console.error(`  - ${line}`));
  }
  if (failed || unreachable.length || titleFailures.length || harnessBanners.length) {
    console.error(`\nAccessibility certification FAILED. Report: ${path.relative(repo, path.join(artifacts, 'report.json'))}`);
    process.exitCode = 1;
  } else {
    console.log(`\nAccessibility certification passed (no new or increased violations). Report: ${path.relative(repo, path.join(artifacts, 'report.json'))}`);
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
}
