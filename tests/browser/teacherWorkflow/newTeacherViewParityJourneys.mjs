// THE NEW TEACHER VIEW HAS WHAT CLASSIC HAS (docs/handoffs/lanes/teacher-view-standard.md).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5188;
//    VIEWPORTS=1366x768,390x844; SCHEMES=light,dark; ONLY=<journey id>.)
//
// The real App.jsx on the in-memory fakes, the new view on. Each journey is
// something the classic view shows and the new view had lost, done as a
// teacher does it. On every screen a journey ends on: no sideways scroll, no
// axe-core WCAG A/AA violation, no page error. Screenshots in
// tests/browser/artifacts/newTeacherViewParity/ (git-ignored) or SHOTS_DIR.
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';
import { watchUnimplementedCallables } from './journeyChecks.mjs';
import { GRADE_EXPORT_SCALE } from './gradeExportScaleFixture.js';
import { RECOVERY_ASSIGNMENT_TITLE } from './recoveryFixture.js';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = process.env.SHOTS_DIR || path.resolve(here, '../artifacts/newTeacherViewParity');
const BASE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html?reset=1&parity=1&p3Over=1`;
const VIEWPORTS = (process.env.VIEWPORTS || '1366x768,390x844').split(',').map((entry) => entry.split('x').map(Number)).map(([width, height]) => ({ width, height }));
const SCHEMES = (process.env.SCHEMES || 'light,dark').split(',');
// Twenty minutes into class, with a class of 30.
const AT_SCALE = BASE.replace(/\?.*/, '?reset=1&weeklyPath=ok&gradeExport=scale&p3Over=1');
const IN_CLASS = BASE.replace(/\?.*/, '?reset=1&gradeExport=scale&fullClass=1&p3StartMin=20');
const TEKS_LESSON = path.resolve(here, '../../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json');
const SWITCH_KEY = 'mathmaster:newTeacherView:harness-teacher-uid';
mkdirSync(ARTIFACTS, { recursive: true });

const findings = [];
const passed = [];
const WAIT = 20_000;

const place = (page, id) => page.locator(`nav[aria-label="Teacher places"] button[data-place="${id}"]`).first().evaluate((button) => button.click());
const tab = (page, name) => page.locator('.tn-tabs').getByRole('button', { name, exact: true }).click();
const chooseClass = (page, classId) => page.locator('.tn-class__select').selectOption(classId);

// Each: [id, what it proves, run, address if not BASE]. `run` throws when the teacher could not do it.
const JOURNEYS = [
  ['roster', 'Home names the students who are on no class roster, and one press shows who (this teacher is not an administrator)', async (page, done) => {
    const row = page.locator('.tn-needs__row', { hasText: 'not on any class roster' });
    await row.waitFor({ timeout: WAIT });
    if (!/1 student is not on any class roster: (Quill Unplaced|Unplaced, Quill)/.test(await row.innerText())) throw new Error(`the row says: ${await row.innerText()}`);
    await row.scrollIntoViewIfNeeded();
    await done('home');
    if (await row.getByRole('button', { name: 'Administration' }).count()) throw new Error('offers Administration to a teacher who has none');
    await row.getByRole('button', { name: 'Open Students' }).click();
    await page.getByRole('main').getByText(/Quill Unplaced|Unplaced, Quill/).first().waitFor({ timeout: WAIT });
    await done('students');
  }],
  ['build', 'the account menu says which build this browser runs', async (page, done) => {
    await page.locator('.tn-menu > summary').click();
    await page.locator('.tn-menu [data-mathmaster-build]').filter({ hasText: /^Build \w+/ }).waitFor({ timeout: WAIT });
    await done('menu');
  }],
  ['productivity', 'To review reads the class\'s sessions: the quiet one is listed, and Dismiss settles it', async (page, done) => {
    await place(page, 'grading');
    await tab(page, 'To review');
    await chooseClass(page, 'c-alg2-p3');
    await page.locator('summary', { hasText: 'Productivity review and notes' }).click();
    const dismiss = page.getByRole('button', { name: 'Dismiss / legitimate' });
    await dismiss.waitFor({ timeout: WAIT });
    if (await dismiss.count() !== 1) throw new Error(`${await dismiss.count()} sessions to review; one is quiet`);
    if (!await page.getByText(/4 active min of 40 elapsed · 1 answered/).isVisible()) throw new Error('the session\'s own numbers are not shown');
    await dismiss.scrollIntoViewIfNeeded();
    await done('productivity');
    await dismiss.click();
    await page.getByText('No recent session meets the productivity-review threshold.').waitFor({ timeout: WAIT });
  }],
  ['completed', 'To review lists what is completed, folded', async (page, done) => {
    await place(page, 'grading');
    await tab(page, 'To review');
    const fold = page.locator('details.tn-fold', { has: page.locator('summary', { hasText: 'Completed' }) });
    await fold.locator('summary').click();
    await fold.locator('.tn-needs__row', { hasText: 'Parent follow-up' }).waitFor({ timeout: WAIT });
    await fold.scrollIntoViewIfNeeded();
    await done('completed');
  }],
  ['titles', 'A page is titled as the tab that opens it', async (page, done) => {
    for (const [id, names] of [['class', ['Conduct']], ['grading', ['Tests', 'Readiness']], ['setup', ['Accounts']]]) {
      await place(page, id);
      for (const name of names) {
        await tab(page, name);
        await page.locator('main').getByRole('heading', { name, exact: true }).first().waitFor({ timeout: WAIT });
      }
    }
    await place(page, 'grading');
    await tab(page, 'Mastery');
    await page.getByText(/\d+ TEKS$/).first().waitFor({ timeout: WAIT });
    if (/course registry|expectations loaded|without inventing/i.test(await page.locator('main').innerText())) throw new Error('Mastery keeps a builder\'s words');
    await done('titles-mastery');
  }],
  ['switchOpen', 'A screen left open through a switch of view takes the words, and the opening tool, of the view it is now in, both ways', async (page, done) => {
    const heading = (name) => page.getByRole('heading', { name, exact: true }).first().waitFor({ timeout: WAIT });
    const toClassic = async () => {
      await page.locator('summary[aria-label="Account menu"]').click();
      await page.getByRole('button', { name: 'Classic view', exact: true }).click();
      await page.locator('.tn-tabs').waitFor({ state: 'detached', timeout: WAIT });
    };
    // By the element: a classic tool open full screen lies over the button.
    const toNew = async () => {
      await page.getByRole('button', { name: /Try the new teacher view/ }).first().evaluate((button) => button.click());
      await page.locator('.tn-tabs').waitFor({ timeout: WAIT });
    };
    for (const [id, name, words, classicWords] of [
      ['class', 'Conduct', () => heading('Conduct'), () => heading('Discipline Tracker')],
      ['grading', 'Tests', () => heading('Tests'), () => heading('College & Career Simulations')],
      ['grading', 'Readiness', () => heading('Readiness'), () => heading('Class analytics & readiness')],
      ['grading', 'Mastery', () => page.getByText(/\d+ TEKS$/).first().waitFor({ timeout: WAIT }), () => page.getByText('Active Texas course registry').waitFor({ timeout: WAIT })],
      ['setup', 'Accounts', () => heading('Accounts'), () => heading('Student Access')],
      ['setup', 'Math Tools', () => page.getByText('Choose a tool from the list to try it.').waitFor({ timeout: WAIT }), () => page.locator('.mm-tools-lab-tool').waitFor({ state: 'attached', timeout: WAIT })],
    ]) {
      const step = (view, run) => run().catch(() => { throw new Error(`${name}, ${view}: the other view's words stay`); });
      await place(page, id);
      await tab(page, name);
      await step('new', words);
      await toClassic();
      await step('switched to classic', classicWords);
      await toNew();
      await step('switched to new', words);
    }
    await done('switch-open');
  }],
  ['teks', 'The lesson review lists each question\'s TEKS once asked, and beside the question previewed; in the classic view it has neither', async (page, done) => {
    const review = page.locator('[aria-label="Lesson pre-flight review"]');
    // A lesson of this repository, through the creator's file button: the review opens on it.
    const openReview = async () => {
      const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
      await creator.waitFor({ timeout: WAIT });
      if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.evaluate((summary) => summary.click());
      await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles(TEKS_LESSON);
      await review.waitFor({ timeout: 60_000 });
      if (page.viewportSize().width < 600) await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Check/ }).evaluate((button) => button.click());
    };
    const openPreview = async () => {
      await review.getByRole('button', { name: /Open the student preview/ }).click();
      const line = review.getByText(/^Question 1 of \d+/);
      await line.waitFor({ timeout: 60_000 });
      return line.innerText();
    };
    await place(page, 'plan');
    await tab(page, 'Assignments');
    await openReview();
    const list = review.locator('[data-lesson-teks]');
    if (await list.evaluate((node) => node.open)) throw new Error('the list is open before it is asked for');
    const [, tagged, all] = /(\d+) of (\d+) questions have a TEKS/.exec(await list.locator('summary').innerText());
    await list.locator('summary').click();
    if (tagged !== '13' || all !== '13' || await list.locator('li').count() !== 13) throw new Error(`${tagged} of ${all}, and ${await list.locator('li').count()} rows`);
    if (!/Question 1 .*\n?\s*[A-Z]\d?\.\d+[A-Z] [A-Z]\w+/.test(await list.locator('li').first().innerText())) throw new Error(await list.locator('li').first().innerText());
    await list.locator('summary').evaluate((node) => node.scrollIntoView({ block: 'start' }));
    await done('teks');
    const beside = await openPreview();
    if (!/^Question 1 of \d+ · TEKS [A-Z0-9]/.test(beside)) throw new Error(beside);
    await page.reload({ waitUntil: 'load' });
    await page.locator('summary[aria-label="Account menu"]').click();
    await page.getByRole('button', { name: 'Classic view', exact: true }).click();
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().evaluate((button) => button.click());
    await openReview();
    if (/TEKS/.test(await openPreview()) || await list.count()) throw new Error('the classic view changed');
  }],
  ['mathTools', 'Setup → Math Tools opens on the list of tools, the menu in sight; a tool opens once it is chosen', async (page, done) => {
    await place(page, 'setup');
    await tab(page, 'Math Tools');
    await page.getByText('Choose a tool from the list to try it.').waitFor({ timeout: WAIT });
    if (await page.getByRole('button', { name: /Close full screen/ }).count()) throw new Error('a tool covers the window before one is chosen');
    await page.locator('.tn-tabs').getByRole('button', { name: 'Demo' }).click({ trial: true });
    await done('math-tools');
    await page.locator('.mm-tools-lab-list button').nth(2).click();
    await page.locator('.mm-tools-lab-tool').waitFor({ timeout: WAIT, state: 'attached' });
  }],
  ['newcomer', 'Before any class exists, Home, Class grid and every TEAMS tab say so in words; nothing names a student', async (page, done) => {
    await page.getByRole('heading', { name: 'No classes yet' }).waitFor({ timeout: WAIT });
    const home = await page.locator('main').innerText();
    if (/to check on|No more classes|meet today/.test(home) || await page.locator('.tn-job').count()) throw new Error(home);
    await done('newcomer-home');
    await place(page, 'grading');
    await tab(page, 'Class grid');
    await page.getByText('No classes to show. If you should have one, reload this page. If it is still not here, ask your administrator.').waitFor({ timeout: WAIT });
    await place(page, 'teams');
    for (const name of ['Sync', 'Differences', 'Routes & make-ups', 'Outlook', 'TEAMS gradebook']) {
      await tab(page, name);
      await page.getByRole('heading', { name, exact: true }).waitFor({ timeout: WAIT });
      await page.getByText('No classes to show. If you should have one, reload this page. If it is still not here, ask your administrator.').waitFor({ timeout: WAIT });
    }
    if (await page.getByRole('button', { name: 'Send failure notices for this class' }).count()) throw new Error('a link for a class that does not exist');
    await done('newcomer-teams');
  }, BASE.replace(/\?.*/, '?reset=1&newcomer=none')],
  ['heldHome', 'With one Recovery held and nothing else waiting, Home says what it checked, not that nothing waits', async (page, done) => {
    await page.locator('[data-job="grading"]', { hasText: 'No review, question or retest waiting' }).waitFor({ timeout: WAIT });
    // The foot list has a name of its own: "need you" counts the students in the class now on.
    if (await page.locator('.tn-needs').getByRole('heading', { name: /^Waiting for you/ }).count() !== 1) throw new Error(`the foot list is called: ${await page.locator('.tn-needs h3').innerText()}`);
    await done('held-home');
  }, BASE.replace(/\?.*/, '?reset=1&recovery=p0&weeklyPath=ok&p3Over=1')],
  ['lateHome', 'Home says when late answers wait, and one press lists them all in To review; nothing of them when none wait', async (page, done) => {
    const row = page.locator('.tn-needs__row', { hasText: 'Answers that arrived after the close' });
    await page.locator('[data-job="grading"]', { hasText: 'No review, question or retest waiting' }).waitFor({ timeout: WAIT });
    if (await row.count()) throw new Error('says late answers wait when none do');
    await page.evaluate(() => {
      const late = (id, questionIndex, studentId, classId = 'c-alg2-p3') => window.__mmHarnessStore.set(`studentSubmissionReceipts/${id}`, {
        disposition: 'held-for-teacher', classId, studentId, assignmentId: 'a-yesterday', questionIndex,
        closedAt: Date.now() - 20 * 3_600_000, capturedAt: Date.now() - 21 * 3_600_000, issuedAt: Date.now() - 2 * 3_600_000,
      });
      late('late-1', 0, '910001'); late('late-2', 1, '910001');
      // This one arrived in another teacher's class, and its student is in Period 3 now.
      late('late-3', 0, '910002', 'c-another-teacher');
    });
    await chooseClass(page, 'c-alg1-p1');
    await place(page, 'grading');
    await page.locator('.tn-home').waitFor({ state: 'detached', timeout: WAIT });
    await place(page, 'home');
    await row.waitFor({ timeout: WAIT });
    if (!/^Answers that arrived after the close \(2\) · Not in the grade until you count them/.test(await page.locator('.tn-needs__row').first().innerText())) throw new Error(`the first row says: ${await page.locator('.tn-needs__row').first().innerText()}`);
    await page.locator('[data-job="grading"]', { hasText: 'Late answers: 2' }).waitFor({ timeout: WAIT });
    await row.scrollIntoViewIfNeeded();
    await done('late-home');
    // Another class is chosen at the top. The row and the Grading card count every class, and both open them all.
    const section = page.locator('section[aria-labelledby="late-answers-title"]');
    for (const press of [page.locator('[data-job="grading"]'), row.getByRole('button', { name: 'Open To review' })]) {
      await place(page, 'home');
      await chooseClass(page, 'c-alg1-p1');
      await press.click();
      await section.locator('li').first().waitFor({ timeout: WAIT });
      if (await section.locator('li').count() !== 2) throw new Error(await section.innerText());
    }
    await done('late-review');
  }, BASE.replace(/\?.*/, '?reset=1&weeklyPath=ok&p3Over=1')],
  ['openWork', 'Class grid: only a lesson not due yet has the grey number; a grade on one that is due keeps its colour', async (page, done) => {
    await chooseClass(page, 'c-alg2-p3');
    await place(page, 'grading');
    await tab(page, 'Class grid');
    await page.locator('.tn-grid__cell[data-tone]').first().waitFor({ timeout: WAIT });
    const tones = await page.locator('.tn-grid__cell').evaluateAll((cells) => cells.map((cell) => [cell.getAttribute('data-tone'), /not due yet/.test(cell.getAttribute('aria-label') || cell.querySelector('[aria-label]')?.getAttribute('aria-label') || '')]));
    if (!tones.some(([tone]) => tone === 'open') || !tones.some(([tone]) => tone === 'ok' || tone === 'low') || tones.some(([tone, said]) => (tone === 'open') !== said)) throw new Error(JSON.stringify(tones.slice(0, 20)));
    await done('open-work');
  }, AT_SCALE],
  ['bells', 'Classes with no bell times: Home names them, opens each, and opens the bell times', async (page, done) => {
    const card = page.getByRole('region', { name: 'Classes with no bell times' });
    await card.getByRole('button', { name: 'Algebra I — Period 5' }).waitFor({ timeout: WAIT });
    await done('newcomer-bells');
    await card.getByRole('button', { name: 'Set bell times' }).click();
    await page.getByRole('heading', { name: /Bell Schedule/ }).first().waitFor({ timeout: WAIT });
  }, BASE.replace(/\?.*/, '?reset=1&newcomer=bells')],
  ['firstHour', 'First clicks: with no class chosen the class is chosen on the page; Home says when it runs another class; a grid heading is whole; paper has no menus', async (page, done) => {
    await place(page, 'grading');
    await tab(page, 'Class grid');
    await page.getByRole('group', { name: 'Choose a class' }).getByRole('button', { name: 'Algebra II — Period 3', exact: true }).click();
    await page.locator('.tn-grid__head').first().waitFor({ timeout: WAIT });
    if (!/Algebra II — Period 3/.test(await page.locator('.tn-class__select').evaluate((select) => select.selectedOptions[0].textContent))) throw new Error('the top bar kept another class');
    const cut = await page.locator('.tn-grid__head').evaluateAll((heads) => heads.filter((head) => head.scrollHeight > head.clientHeight + 1).map((head) => head.textContent));
    if (cut.length) throw new Error(`cut: ${cut.join('; ')}`);
    await done('first-grid');
    await page.locator('.tn-class__select').selectOption({ label: 'All classes' });
    await place(page, 'class');
    await tab(page, 'Attendance');
    await page.getByRole('group', { name: 'Choose a class' }).getByRole('button', { name: 'Algebra I — Period 5', exact: true }).click();
    await page.locator('.tn-att__row').first().waitFor({ timeout: WAIT });
    await place(page, 'home');
    const note = page.getByRole('note').filter({ hasText: 'is in session, so Home shows it' });
    await note.waitFor({ timeout: WAIT });
    if (!/The class at the top is Algebra I — Period 5/.test(await note.innerText())) throw new Error(await note.innerText());
    await done('first-elsewhere');
    await page.emulateMedia({ media: 'print' });
    for (const menu of ['.tn-rail', '.tn-top']) if (await page.locator(menu).isVisible()) throw new Error(`${menu} is printed`);
    await page.emulateMedia({ media: null });
    await note.getByRole('button', { name: 'Open Algebra I — Period 5' }).click();
    await note.waitFor({ state: 'detached', timeout: WAIT });
  }, BASE.replace('&p3Over=1', '')],
  ['homeFetch', 'Home does not fetch the classic Home until it draws a part of it; a question that arrives is shown, and the live room waits for the connection', async (page, done) => {
    const asked = [];
    page.on('request', (request) => { if (/\/src\/TeacherHome\.jsx/.test(request.url())) asked.push(request.url()); });
    await page.reload({ waitUntil: 'load' });
    await page.getByRole('heading', { name: /^Good (morning|afternoon|evening)$/ }).waitFor({ timeout: 60_000 });
    await page.getByText(/Checking (what is waiting|reviews|questions)/).first().waitFor({ state: 'detached', timeout: WAIT });
    await page.waitForTimeout(3000);
    if (asked.length) throw new Error('the classic Home was fetched and not drawn');
    await page.context().setOffline(true);
    await page.getByRole('button', { name: 'Live room' }).first().click();
    await page.getByText('The live room opens here once it is back online.').waitFor({ timeout: WAIT });
    await page.context().setOffline(false);
    await page.locator('[data-live-monitor], .tn-home').getByText(/Live Class Monitor|Attention|Walkthrough/).first().waitFor({ timeout: WAIT });
    if (!asked.length) throw new Error('the live room drew without its file');
    await page.locator('.tn-home').getByRole('button', { name: 'Home', exact: true }).click();
    await page.evaluate(() => {
      const now = Date.now();
      window.__mmHarnessStore.set('askTeacherQuestions/910020__a-p5__1', { studentId: '910020', classId: 'c-alg1-p5', teacherEmail: 'teacher@harness.example', assignmentId: 'a-p5', questionIndex: 1, questionLabel: 'Question 2', text: 'Which side do I divide by?', status: 'open', createdAt: now, updatedAt: now });
    });
    await page.locator('[data-student-questions]').getByText('1', { exact: true }).waitFor({ timeout: WAIT });
    await page.locator('[data-job="grading"]', { hasText: /question/i }).waitFor({ timeout: WAIT });
    await done('home-question');
    // Period 3 in session: the Live room is offered.
  }, BASE.replace('&p3Over=1', '')],
  ['attendance', 'Attendance: a student back today is checked in with, an absence is excused, and the day before is one press away', async (page, done) => {
    await place(page, 'class');
    await tab(page, 'Attendance');
    await page.getByText('Choose a class to see its marks.').waitFor({ timeout: WAIT });
    const back = page.locator('.tn-needs__row', { hasText: 'missed the last class day' });
    await back.waitFor({ timeout: WAIT });
    await chooseClass(page, 'c-alg2-p3');
    const absent = page.locator('.tn-att__row[data-mark="absent"]');
    await absent.waitFor({ timeout: WAIT });
    if (!/Absent · from TEAMS/.test(await absent.innerText())) throw new Error(`the absence says: ${await absent.innerText()}`);
    await done('attendance');
    await back.getByRole('button', { name: /^Checked in/ }).click();
    await back.waitFor({ state: 'detached', timeout: WAIT });
    await absent.getByRole('button', { name: 'Excused', exact: true }).click();
    await absent.getByText('Absent, excused').waitFor({ timeout: WAIT });
    await absent.locator('summary').click();
    await absent.locator('.tn-att__trail').getByText(/Absent · from TEAMS/).waitFor({ timeout: WAIT });
    await done('attendance-excused');
    await page.getByRole('button', { name: 'Class day before' }).click();
    await page.getByRole('button', { name: 'Today', exact: true }).waitFor({ timeout: WAIT });
    await page.locator('.tn-att__row[data-mark="absent"]').waitFor({ timeout: WAIT });
  }],
  // A read that is refused (readFaults.js), then answered on Try again.
  ['gradesUnread', 'The grades could not be read: no screen counts a student as having done nothing, and Try again brings them', async (page, done) => {
    await place(page, 'students');
    await chooseClass(page, 'c-alg2-p3');
    await place(page, 'home');
    await page.locator('.tn-home').waitFor({ timeout: WAIT });
    await page.evaluate(() => window.__mmHarnessStore.faults.set({ refuseReads: ['grades'] }));
    await place(page, 'grading');
    const said = page.getByRole('alert').filter({ hasText: 'grades could not be read, so they are not shown here' });
    for (const name of ['Gradebook', 'Class grid', 'Mastery', 'Readiness']) {
      await tab(page, name);
      await said.first().waitFor({ timeout: WAIT });
      const words = await page.locator('main').innerText();
      const wrong = /0\/\d+ answered|Insufficient|0 students|Getting this class|n=0/i.exec(words);
      if (wrong) throw new Error(`${name} says "${wrong[0]}" of grades nobody read`);
      if (name === 'Gradebook') await done('unread-gradebook');
    }
    await place(page, 'plan');
    await tab(page, 'Weekly Path');
    await said.first().waitFor({ timeout: WAIT });
    if (await page.getByRole('region', { name: 'Weekly path goals by student' }).count()) throw new Error('Weekly Path grades the students');
    await place(page, 'teams');
    await tab(page, 'Files (CSV)');
    await said.first().waitFor({ timeout: WAIT });
    if (await page.getByText('Needs review', { exact: true }).count()) throw new Error('Files lists lessons from grades nobody read');
    await place(page, 'grading');
    await tab(page, 'Class grid');
    await page.evaluate(() => window.__mmHarnessStore.faults.set({}));
    await said.getByRole('button', { name: 'Try again' }).click();
    await page.locator('.tn-grid__cell[data-tone="ok"], .tn-grid__cell[data-tone="low"]').first().waitFor({ timeout: WAIT });
    await done('unread-grid-again');
  }],
  ['settingsUnread', 'A setting that was not read is shown as not read and is never saved over', async (page, done) => {
    const stored = () => page.evaluate(() => ['courseProfiles', 'classSchedule', 'weeklyPathGoals'].map((id) => JSON.stringify(window.__mmHarnessStore.get(`settings/${id}`) || null)).join());
    await page.evaluate(() => window.__mmHarnessStore.set('settings/courseProfiles', { profiles: { 'Period 5': { course: 'algebra1', courseLevel: 'honors' } } }));
    const before = await stored();
    await page.goto(page.url().replace(/\?.*/, '?p3Over=1&refuseReads=settings'), { waitUntil: 'load' });
    await page.getByText('The bell schedule could not be read, so today\'s classes are not shown.').waitFor({ timeout: 60_000 });
    if (await page.getByText(/no bell times yet|No classes meet today|No class on the bell schedule/).count()) throw new Error('Home says there are no bell times, though they were not read');
    await done('unread-bells');
    await place(page, 'setup');
    await page.getByText('The course settings could not be read, so they are not shown').waitFor({ timeout: WAIT });
    if (await page.getByRole('button', { name: /^Save/ }).count()) throw new Error('a setting that was not read can be saved');
    await done('unread-schedule');
    await place(page, 'plan');
    await tab(page, 'Weekly Path');
    await page.getByText('The weekly goals could not be read').waitFor({ timeout: WAIT });
    if (await stored() !== before) throw new Error('a setting changed');
    await place(page, 'setup');
    await page.evaluate(() => window.__mmHarnessStore.faults.set({}));
    await page.getByRole('alert').filter({ hasText: 'The course settings' }).getByRole('button', { name: 'Try again' }).click();
    await page.getByRole('button', { name: 'Save Course Settings' }).click();
    await page.getByText('Course settings saved').first().waitFor({ timeout: WAIT });
    if (await page.evaluate(() => window.__mmHarnessStore.get('settings/courseProfiles').profiles['Period 5'].courseLevel) !== 'honors') throw new Error('the course level is not what the school has');
    // No connection at sign-in: "no such setting" from this device's empty cache is not an answer.
    const kept = await stored();
    await page.goto(page.url().replace(/\?.*/, '?p3Over=1&cacheReads=settings'), { waitUntil: 'load' });
    await page.locator('.tn-home').waitFor({ timeout: 60_000 });
    await page.waitForTimeout(1500);
    await page.getByText('The bell schedule could not be read, so today\'s classes are not shown.').waitFor({ timeout: WAIT });
    await place(page, 'setup');
    await page.getByText('The bell schedule could not be read, so it is not shown').waitFor({ timeout: WAIT });
    if (await page.getByRole('button', { name: /^Save/ }).count()) throw new Error('with no connection, a setting that was not read can be saved');
    if (await stored() !== kept) throw new Error('a setting changed with no connection');
  }],
  ['weeklyGoalOfItsClass', 'Weekly Path shows and saves the chosen class\'s own goal', async (page, done) => {
    const goal = (id) => page.evaluate((classId) => window.__mmHarnessStore.get('settings/weeklyPathGoals')?.byClass?.[classId] || null, id);
    const saved = (id) => page.waitForFunction((classId) => window.__mmHarnessStore.get('settings/weeklyPathGoals')?.byClass?.[classId], id, { timeout: WAIT });
    const chooser = page.locator('.tn-class__select');
    await place(page, 'plan');
    await tab(page, 'Weekly Path');
    const due = page.locator('select').filter({ hasText: 'Tuesday' }).first();
    const sessions = page.getByRole('button', { name: '6', exact: true });
    await due.waitFor({ timeout: WAIT });
    const first = await chooser.inputValue();
    const second = await chooser.locator('option').evaluateAll((options, not) => options.map((option) => option.value).find((value) => !['__all__', not].includes(value)), first);
    const before = await due.inputValue();
    await due.selectOption({ index: 4 });
    await sessions.click();
    await page.waitForFunction((id) => window.__mmHarnessStore.get('settings/weeklyPathGoals')?.byClass?.[id]?.sessions === 6, first, { timeout: WAIT });
    const changed = await goal(first);
    await chooser.selectOption(second);
    if (await due.inputValue() !== before) throw new Error('the goal on screen is not the chosen class\'s');
    await done('weekly-goal-second-class');
    await page.getByRole('checkbox', { name: /Intervention mode/ }).click();
    await saved(second);
    const own = await goal(second);
    if (own.sessions === 6 || String(own.dueDayOfWeek) === String(changed.dueDayOfWeek)) throw new Error('the goal saved is not the chosen class\'s');
    if (JSON.stringify(await goal(first)) !== JSON.stringify(changed)) throw new Error('the first class\'s goal changed');
    await chooser.selectOption(first);
    if (await due.inputValue() !== String(changed.dueDayOfWeek)) throw new Error('the first class\'s own goal is not shown again');
  }],
  ['savesRefused', 'A save that was refused says so in plain words, and the screen shows what is stored', async (page, done) => {
    const faults = (set) => page.evaluate((lists) => window.__mmHarnessStore.faults.set(lists), set);
    const plain = async (where) => {
      if (/insufficient permissions|permission-denied/i.test(await page.locator('body').innerText())) throw new Error(`${where} shows the database's own words`);
    };
    await place(page, 'plan');
    await tab(page, 'Weekly Path');
    const due = page.locator('select').filter({ hasText: 'Tuesday' }).first();
    await due.waitFor({ timeout: WAIT });
    const before = await due.inputValue();
    await faults({ refuseWrites: ['*'] });
    await due.selectOption({ index: before === (await due.locator('option').nth(2).getAttribute('value')) ? 3 : 2 });
    await page.getByText('The weekly goal is what it was. Try again.').waitFor({ timeout: WAIT });
    if (await due.inputValue() !== before) throw new Error('a refused weekly goal stays on screen as if it had been saved');
    await done('refused-goal');
    // Two changes before either is answered, both refused: back to what is stored, not to the first of them.
    await faults({ holdWrites: ['*'], refuseWrites: ['*'] });
    await due.selectOption({ index: 3 });
    await due.selectOption({ index: 4 });
    await page.evaluate(() => window.__mmHarnessStore.faults.release());
    await page.waitForFunction(([select, value]) => select.value === value, [await due.elementHandle(), before], { timeout: WAIT });
    await faults({ refuseWrites: ['*'] });
    await place(page, 'class');
    await tab(page, 'Attendance');
    await page.getByRole('button', { name: 'Absent', exact: true, pressed: false }).first().click();
    await page.getByRole('alert').filter({ hasText: 'was not saved' }).first().waitFor({ timeout: WAIT });
    await page.getByText('Could not save the attendance record').waitFor({ timeout: WAIT });
    await plain('Attendance');
    await done('refused-mark');
    await place(page, 'families');
    await tab(page, 'Contact');
    await page.locator('select').filter({ hasText: 'Choose student' }).first().selectOption({ index: 2 });
    await page.getByLabel(/^Notes/).fill('Called home');
    await page.getByLabel(/^Outcome/).fill('Talked');
    const save = page.getByRole('button', { name: 'Save contact' });
    await save.click();
    await page.getByText('The contact was not saved. What you typed is still here; try again.').waitFor({ timeout: WAIT });
    if (await page.getByLabel(/^Notes/).inputValue() !== 'Called home') throw new Error('what was typed is gone');
    await done('refused-contact');
    // The same save with no answer: one press is one contact, and the screen says why it waits.
    await faults({ holdWrites: ['*'] });
    await page.context().setOffline(true);
    await save.click();
    await page.getByRole('button', { name: 'Saving…' }).waitFor({ timeout: WAIT });
    if (await page.getByRole('button', { name: 'Saving…' }).isEnabled()) throw new Error('a contact being saved can be saved again');
    await page.getByText('No internet connection.').waitFor({ timeout: WAIT });
    if (!await page.getByText('No internet connection.').evaluate((note) => { const box = note.getBoundingClientRect(); return box.height > 0 && box.top >= 0 && box.bottom <= window.innerHeight && box.right <= document.documentElement.clientWidth; })) throw new Error('the no-connection line is off the screen');
    await done('no-connection');
    await page.context().setOffline(false);
    await page.evaluate(() => { window.__mmHarnessStore.faults.set({}); window.__mmHarnessStore.faults.release(); });
    await page.getByText('No internet connection.').waitFor({ state: 'detached', timeout: WAIT });
    await save.waitFor({ timeout: WAIT });
    if (await page.getByLabel(/^Notes/).inputValue()) throw new Error('the contact was saved and its words are still in the form');
  }],
  ['presenceUnread', 'Nobody is counted as not started before the statuses arrived, or when they were refused', async (page, done) => {
    // A class is in session: Home draws its students.
    const room = page.locator('.tn-now__room');
    const counts = room.locator('.tn-counts');
    await room.getByText('Checking who is working…').waitFor({ timeout: 60_000 });
    if (await counts.count()) throw new Error('students are counted as not started before any status arrived');
    await done('presence-slow');
    await page.evaluate(() => { window.__mmHarnessStore.faults.set({}); window.__mmHarnessStore.faults.release(); });
    await counts.waitFor({ timeout: WAIT });
    await place(page, 'students');
    await page.locator('.tn-home').waitFor({ state: 'detached', timeout: WAIT });
    await page.evaluate(() => window.__mmHarnessStore.faults.set({ refuseReads: ['presence'] }));
    await place(page, 'home');
    await room.getByText('Who is working right now could not be read.').waitFor({ timeout: WAIT });
    if (await counts.count()) throw new Error('the students are counted, though nobody\'s status was read');
    await done('presence-refused');
    await page.evaluate(() => window.__mmHarnessStore.faults.set({}));
    await room.getByRole('button', { name: 'Try again' }).click();
    await counts.waitFor({ timeout: WAIT });
  }, BASE.replace('&p3Over=1', '&holdReads=presence')],
  ['assignmentsUnread', 'Signed in with no connection and nothing kept: the assignments are "not read", never "none yet"', async (page, done) => {
    await page.goto(page.url().replace(/\?.*/, '?p3Over=1&cacheReads=assignments'), { waitUntil: 'load' });
    const said = page.getByText('Your assignments could not be read, so none are shown.');
    await said.waitFor({ timeout: 60_000 });
    const never = async (where) => {
      const wrong = /No assignments (yet|here yet|match)/.exec(await page.locator('main').innerText());
      if (wrong) throw new Error(`${where} says "${wrong[0]}" of assignments nobody read`);
      if (!await said.isVisible()) throw new Error(`${where} does not say they were not read`);
    };
    await place(page, 'plan');
    await tab(page, 'Library');
    await page.getByText('Your assignments could not be read.', { exact: true }).waitFor({ timeout: WAIT });
    await never('Library');
    await done('assignments-unread-library');
    await tab(page, 'Assignments');
    await page.getByText('Your assignments could not be read', { exact: true }).waitFor({ timeout: WAIT });
    await never('Assignments');
    await page.evaluate(() => window.__mmHarnessStore.faults.set({}));
    await page.getByRole('alert').filter({ hasText: 'Your assignments' }).getByRole('button', { name: 'Try again' }).click();
    await said.waitFor({ state: 'detached', timeout: WAIT });
    await page.locator('[data-assignment-card]').first().waitFor({ timeout: WAIT });
  }],
  ['reviewUnread', 'To review and Home say what could not be read, and Try again asks for all of it', async (page, done) => {
    await place(page, 'students');
    await page.locator('.tn-home').waitFor({ state: 'detached', timeout: WAIT });
    await page.evaluate(() => window.__mmHarnessStore.faults.set({ refuseReads: ['grades', 'studentSupportEvents', 'askTeacherQuestions', 'presence'] }));
    await place(page, 'home');
    const failed = page.locator('.tn-needs').getByRole('alert');
    await failed.filter({ hasText: 'Questions from students could not be read' }).waitFor({ timeout: WAIT });
    const room = page.locator('.tn-now__room');
    if (await room.count()) {
      await room.getByText('Who is working right now could not be read.').waitFor({ timeout: WAIT });
      if (await room.locator('.tn-counts').count()) throw new Error('the students are counted, though nobody\'s status was read');
    }
    await done('unread-home');
    await page.evaluate(() => window.__mmHarnessStore.faults.set({}));
    await failed.getByRole('button', { name: 'Try again' }).click();
    await failed.waitFor({ state: 'detached', timeout: WAIT });
    if (await room.count()) {
      await room.getByRole('button', { name: 'Try again' }).click();
      await room.locator('.tn-counts').waitFor({ timeout: WAIT });
    }
    await place(page, 'students');
    await page.locator('.tn-home').waitFor({ state: 'detached', timeout: WAIT });
    await place(page, 'home');
    await page.evaluate(() => window.__mmHarnessStore.faults.set({ refuseReads: ['grades'] }));
    await place(page, 'grading');
    await tab(page, 'To review');
    const held = page.locator('section[aria-labelledby="tn-review-held"]');
    await held.getByText(/could not be read/).waitFor({ timeout: WAIT });
    if (await page.getByText(/^Checking (Recoveries|follow-ups)…$/).count()) throw new Error('still checking what was refused');
    await done('unread-review');
    // The strip and Period 3's room need the class in session.
  }, BASE.replace('&p3Over=1', '')],
  ['settings', 'Class settings: one list, and a row opens the screen that holds the setting', async (page, done) => {
    await place(page, 'setup');
    await tab(page, 'Class settings');
    await page.getByText('Late Pass settings').waitFor({ timeout: WAIT });
    if (await page.getByText('Class & Bell Schedule Settings').count()) throw new Error('the classic Schedule is drawn under the list');
    await done('settings');
    await page.getByRole('button', { name: /^Late Pass settings: open/ }).click();
    await page.getByRole('heading', { name: /Points & passes/ }).first().waitFor({ timeout: WAIT });
  }],
  ['plan', 'Assignments and Library share one filter, and the Repair Center is one press from the Library', async (page, done) => {
    await place(page, 'plan');
    const show = page.locator('.tn-filters').getByLabel('Show');
    await show.waitFor({ timeout: WAIT });
    await show.selectOption('closed');
    await page.locator('[data-assignment-card]').first().waitFor({ timeout: WAIT });
    if (/CONTENT V\d|SECTION VERSIONS|SHARED VERSION/i.test(await page.locator('main').innerText())) throw new Error('an internal label is a badge');
    await done('assignments');
    await tab(page, 'Library');
    await page.getByRole('heading', { name: /^Library/ }).waitFor({ timeout: WAIT });
    if (await page.getByLabel('Library Repair Center launcher').count()) throw new Error('the Repair Center is open before it is asked for');
    await done('library');
    await page.getByRole('button', { name: 'Upcoming', exact: true }).click();
    await page.getByRole('button', { name: 'Repair Center', exact: true }).first().click();
    const launcher = page.getByLabel('Library Repair Center launcher');
    await launcher.getByRole('button', { name: 'Repair Center' }).click();
    await page.getByRole('button', { name: 'Open the questions' }).click();
    // The made-up lessons have no TEKS record, so the editor's own opener refuses them, here and from a lesson's menu in
    // the classic view: its answer shows the press reached it. (A lesson it takes: newTeacherViewPlan.test.mjs.)
    await page.getByText('Could not open the question editor').first().waitFor({ timeout: WAIT });
  }],
  ['strip', 'in class, the lesson strip has every control in a quarter less room, and Home fits two screens of a laptop', async (page, done) => {
    const strip = page.locator('.tn-now__lesson');
    await strip.getByRole('button', { name: /^(Open now|Reopen)$/ }).first().waitFor({ timeout: WAIT });
    for (const name of ['Close Classwork', 'Close Practice', '+1 attempt', 'Details']) await strip.getByRole('button', { name, exact: true }).first().waitFor({ timeout: WAIT });
    const rows = await strip.locator('.tw-control').evaluateAll((all) => all.filter((row) => row.checkVisibility()).map((row) => row.getBoundingClientRect().height));
    const phone = page.viewportSize().width < 500;
    const mean = rows.reduce((sum, height) => sum + height, 0) / rows.length;
    if (mean > (phone ? 115 : 84)) throw new Error(`a row is ${Math.round(mean)} px high on average`);
    await settleForAudit(page);
    // The class's live statuses arrive after the lesson: until then every student is listed as not started.
    if (!phone) await page.waitForFunction(() => document.documentElement.scrollHeight / window.innerHeight <= 2, null, { timeout: WAIT }).catch(() => {});
    const screens = await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
    if (!phone && screens > 2) throw new Error(`Home is ${screens.toFixed(2)} screens`);
    await done('strip');
  }, IN_CLASS],
  ['taps', 'on a phone every button, chooser and fold is 32 px high or more, and nothing is under 24', async (page) => {
    if (page.viewportSize().width >= 500) return;
    // [place, tabs]: the screens whose own buttons were 21 to 31 px high.
    for (const [id, names] of [['grading', ['Mastery', 'Readiness']], ['teams', ['Sync', 'Files (CSV)']], ['families', ['Contact']], ['students', []], ['plan', ['Assignments', 'Library', 'Weekly Path']]]) {
      await place(page, id);
      for (const name of names.length ? names : [null]) {
        if (name) await tab(page, name);
        const measured = () => page.evaluate(() => [...document.querySelectorAll('.mm-dashboard-content :is(button, summary, select, input)')]
          .filter((control) => control.checkVisibility()).map((control) => {
            const { width, height } = control.getBoundingClientRect();
            return { height, width, bare: control.matches('input'), says: `${control.tagName} ${control.innerText || control.getAttribute('aria-label') || ''}`.slice(0, 50) };
          }).filter((control) => control.width > 1));
        // The screen has drawn when its controls stop arriving.
        let controls = [];
        for (let before = -1; controls.length < 5 || controls.length !== before;) {
          before = controls.length;
          await page.waitForTimeout(1000);
          controls = await measured();
        }
        const small = controls.filter((control) => Math.round(control.height) < (control.bare ? 24 : 32));
        if (small.length) throw new Error(`${name || id}: ${small.length} too small to tap: ${small.slice(0, 3).map((control) => `${control.says} ${Math.round(control.height)} px`).join('; ')}`);
      }
    }
  }],
  ['routes', 'Routes & make-ups is a short line a lesson: found by name, and a route set from its line is saved', async (page, done) => {
    const classId = Object.keys(GRADE_EXPORT_SCALE.teamsSections)[0];
    await place(page, 'teams');
    await chooseClass(page, classId);
    const link = page.locator(`[data-teams-sync-class="${classId}"]`);
    await link.locator('input').first().fill(GRADE_EXPORT_SCALE.teamsSections[classId].join(', '));
    await link.getByRole('button', { name: /save|link/i }).first().click();
    await link.getByRole('button', { name: 'Send now' }).waitFor({ timeout: WAIT });
    await tab(page, 'Routes & make-ups');
    const lines = page.locator('.tn-routes > li');
    await lines.nth(5).waitFor({ timeout: WAIT });
    const total = Number(/\((\d+)\)/.exec(await page.locator('.tn-filters select option').first().innerText())[1]);
    if (total <= 30 || await lines.count() !== 30) throw new Error(`${await lines.count()} lines drawn of ${total}`);
    const screens = await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
    if (screens > (page.viewportSize().width < 500 ? 4.5 : 3)) throw new Error(`${screens.toFixed(1)} screens`);
    await done('routes');
    const name = (await lines.nth(3).locator('.tn-routes__name').innerText()).trim();
    await page.getByLabel('Find a lesson').fill(name);
    const line = lines.first();
    await page.waitForFunction((count) => document.querySelectorAll('.tn-routes > li').length < count, 30);
    await line.locator('.tn-routes__line').click();
    await line.getByLabel(`How ${name} goes to TEAMS`).selectOption('none');
    await page.getByText(`${name}`, { exact: false }).first().waitFor();
    await page.locator('[data-routing-notice]', { hasText: /^Saved/ }).waitFor({ timeout: WAIT });
    if (!/Not sent/.test(await line.locator('.tn-routes__facts').innerText())) throw new Error('the line does not say Not sent');
    await done('routes-open');
    await page.getByLabel('Find a lesson').fill('');
    await page.locator('.tn-filters select').selectOption('notSent');
    if (await lines.count() !== 1 || !(await lines.first().innerText()).includes(name)) throw new Error('"Not sent" does not list it alone');
    const routes = await page.evaluate((id) => Object.values(window.__mmHarnessStore.get(`teamsSyncClasses/${id}`).routes || {}).map((route) => route.post), classId);
    if (routes.join() !== 'none') throw new Error(`stored: ${routes.join()}`);
  }, AT_SCALE],
  // The made-up school's one alert here is about the platform; the rows that name students are the classic list's own.
  ['attention', 'Home: what needs a check opens under its line, with the reason, and closes again', async (page, done) => {
    await chooseClass(page, 'c-alg1-p1');
    const row = page.locator('.tn-needs__row', { hasText: 'to check' });
    await row.waitFor({ timeout: WAIT });
    const list = row.locator('.tn-needs__more');
    if (await list.count()) throw new Error('the reasons are drawn before they are asked for');
    const button = row.getByRole('button', { name: 'See what' });
    await button.click();
    await list.getByRole('heading', { name: 'Needs your attention' }).waitFor({ timeout: WAIT });
    if (await list.locator('li').count() !== 1 || !(await list.locator('li p').innerText()).trim()) throw new Error('no reason is given');
    const [line, below] = [await row.locator('.tn-needs__what').boundingBox(), await list.boundingBox()];
    if (below.y < line.y + line.height || below.width < line.width) throw new Error('the list is beside its line, not under it');
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) throw new Error('scrolls sideways');
    await done('attention');
    const hide = row.getByRole('button', { name: 'Hide' });
    if (await hide.getAttribute('aria-expanded') !== 'true') throw new Error('not said to be open');
    await hide.click();
    await list.waitFor({ state: 'detached', timeout: WAIT });
  }, BASE.replace(/\?.*/, '?reset=1&weeklyPath=cut&p3Over=1')],
  ['tidy', 'Grading: gradebook rows are short, and Tests and Mastery read from the left with controls drawn', async (page, done) => {
    await chooseClass(page, 'c-alg1-p1');
    await page.locator('.tn-rail__item[data-place="grading"]:visible').click();
    const open = (label) => page.locator('.tn-tab', { hasText: label }).first().click();
    const wide = page.viewportSize().width > 760;
    await open('Gradebook');
    const rows = page.getByRole('region', { name: 'Gradebook scores by student' }).locator('tbody tr');
    await rows.first().waitFor({ timeout: WAIT });
    // The ordinary row: a student part-way through also has the grade explained in words, and that row is taller.
    const heights = (await rows.evaluateAll((list) => list.map((row) => row.getBoundingClientRect().height))).sort((x, y) => x - y);
    const usual = heights[Math.floor(heights.length / 2)];
    if (wide && usual > 60) throw new Error(`the usual gradebook row is ${Math.round(usual)} px high`);
    await done('tidy-gradebook');
    for (const [label, screen] of [['Tests', 'tests'], ['Mastery', 'mastery']]) {
      await open(label);
      const root = page.locator(`[data-screen="${screen}"]`);
      await root.waitFor({ timeout: WAIT });
      const bad = await root.evaluate((node) => [
        getComputedStyle(node).textAlign !== 'left' && 'centred',
        ...[...node.querySelectorAll('button, select')].filter((item) => /inset|outset/.test(getComputedStyle(item).borderTopStyle)).map((item) => `bare: ${item.textContent.slice(0, 20)}`),
        document.documentElement.scrollWidth > window.innerWidth && 'scrolls sideways',
      ].filter(Boolean));
      if (bad.length) throw new Error(`${label}: ${bad.join('; ')}`);
      await done(`tidy-${screen}`);
    }
  }, AT_SCALE],
  ['held', 'To review lists a Recovery held for the teacher, then the answers that arrived after the close, and one press opens the held work', async (page, done) => {
    const late = await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      const studentId = store.paths('grades/').find((entry) => store.get(entry).classId === 'c-alg2-p3').split('/')[1];
      const closedAt = Date.now() - 2 * 60 * 60_000;
      store.set('studentSubmissionReceipts/late-one', { disposition: 'held-for-teacher', classId: 'c-alg2-p3', studentId, assignmentId: 'a-yesterday', questionIndex: 1, closedAt, capturedAt: closedAt - 60_000, issuedAt: closedAt + 60 * 60_000 });
      return store.get('assignments/a-yesterday').title;
    });
    await place(page, 'grading');
    await tab(page, 'To review');
    const section = page.locator('section[aria-labelledby="tn-review-held"]');
    const row = section.locator('li', { hasText: RECOVERY_ASSIGNMENT_TITLE });
    await row.first().waitFor({ timeout: 60_000 });
    if (await row.count() !== 1 || !/\(1\)/.test(await section.locator('h3').innerText()) || !/DOL/.test(await row.innerText())) throw new Error(await section.innerText());
    const lateRow = page.locator('section[aria-labelledby="late-answers-title"] li', { hasText: late });
    await lateRow.first().waitFor({ timeout: WAIT });
    if (await lateRow.count() !== 1) throw new Error(`${await lateRow.count()} late answers listed; one waits`);
    const order = await page.locator('.tn-home > section').evaluateAll((sections) => sections.map((node) => node.getAttribute('aria-labelledby')));
    if (order.slice(0, 4).join() !== 'tn-review-integrity,tn-review-held,late-answers-title,tn-review-questions') throw new Error(`the sections are ${order.join()}`);
    await done('held');
    await row.getByRole('button', { name: 'Open work' }).click();
    await page.locator('[data-recovery-audit-section="dol"][data-recovery-audit-status="held"]').waitFor({ timeout: 60_000 });
    await done('held-open');
  }, BASE.replace(/\?.*/, '?reset=1&recovery=p0&weeklyPath=ok&p3Over=1')],
  ['late', 'a late answer is left out of the grade only by a press meant for that, and an answer goes with its student to a new class', async (page, done) => {
    const answers = 'section[aria-labelledby="late-answers-title"]';
    await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      const [first, second] = store.paths('grades/').filter((entry) => store.get(entry).classId === 'c-alg2-p3').map((entry) => entry.split('/')[1]);
      const closedAt = Date.now() - 2 * 60 * 60_000;
      const waits = { disposition: 'held-for-teacher', questionIndex: 1, closedAt, capturedAt: closedAt - 60_000, issuedAt: closedAt + 60 * 60_000 };
      store.set('studentSubmissionReceipts/late-one', { ...waits, classId: 'c-alg2-p3', studentId: first, assignmentId: 'a-yesterday' });
      store.set('assignments/a-elsewhere', { title: 'A lesson from their other class', assignedClassIds: ['c-elsewhere'] });
      store.set('studentSubmissionReceipts/late-moved', { ...waits, classId: 'c-elsewhere', studentId: second, assignmentId: 'a-elsewhere' });
    });
    const stands = () => page.evaluate(() => window.__mmHarnessStore.get('studentSubmissionReceipts/late-one').disposition);
    const waiting = async (after) => {
      await page.waitForTimeout(400);
      if (await stands() !== 'held-for-teacher') throw new Error(`${after}: the answer was decided`);
    };
    const focused = () => page.evaluate(() => document.activeElement?.textContent);
    await place(page, 'grading');
    await tab(page, 'To review');
    const moved = page.locator(`${answers} li`, { hasText: 'A lesson from their other class' });
    await moved.waitFor({ timeout: WAIT });
    if (!/from the class they were in before/.test(await moved.innerText())) throw new Error(await moved.innerText());
    const row = page.locator(`${answers} li`).filter({ hasNotText: 'A lesson from their other class' });
    const decline = row.getByRole('button', { name: 'Do not count', exact: true });
    const cancel = row.getByRole('button', { name: 'Cancel' });
    await decline.focus();
    await page.keyboard.press('Enter');
    await cancel.waitFor({ timeout: WAIT });
    if (await focused() !== 'Cancel') throw new Error(`focus is on "${await focused()}"`);
    await done('late-asked');
    await page.keyboard.press('Enter');
    await waiting('a second Enter');
    if (await focused() !== 'Do not count') throw new Error(`after Cancel, focus is on "${await focused()}"`);
    await page.keyboard.down('Enter');
    for (let n = 0; n < 5; n += 1) await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await waiting('Enter held down');
    if (await focused() !== 'Cancel') throw new Error(`after Enter held down, focus is on "${await focused()}"`);
    await cancel.click();
    for (const position of [undefined, { x: 4, y: 10 }]) {
      await decline.dblclick({ position });
      await waiting('a double click');
      await cancel.click({ clickCount: 2 });
      await waiting('a double click on Cancel');
    }
    await decline.click();
    await page.keyboard.press('Shift+Tab');
    if (await focused() !== 'Yes, do not count') throw new Error(`before Cancel comes "${await focused()}"`);
    await page.keyboard.press('Enter');
    await page.locator(answers).getByText(/1 answer not counted/).waitFor({ timeout: WAIT });
    if (await stands() !== 'permanently-invalid') throw new Error(await stands());
    if (!/1 answer not counted/.test(await focused())) throw new Error(`after the decision, focus is on "${await focused()}"`);
    await done('late-decided');
    const asked = () => page.evaluate(() => window.__mmHarness.calls.filter((call) => call.name === 'reviewLateAnswers').length);
    const before = await asked();
    await moved.getByRole('button', { name: 'Count them' }).dblclick();
    await page.locator(answers).getByText(/1 answer counted/).waitFor({ timeout: WAIT });
    await page.waitForTimeout(400);
    if (await asked() !== before + 2) throw new Error(`a double click on Count them asked the server ${await asked() - before} times; once to count and once to list`);
    // Working down the list with a still mouse: one more click after each decision, too slow to be a double click,
    // decides for nobody else, and the lines already said stay.
    const five = ['late-a', 'late-b', 'late-c', 'late-d', 'late-e'];
    await page.evaluate((ids) => {
      const store = window.__mmHarnessStore;
      const students = store.paths('grades/').filter((entry) => store.get(entry).classId === 'c-alg2-p3').map((entry) => entry.split('/')[1]);
      const closedAt = Date.now() - 2 * 60 * 60_000;
      ids.forEach((id, at) => store.set(`studentSubmissionReceipts/${id}`, { disposition: 'held-for-teacher', classId: 'c-alg2-p3', studentId: students[at], assignmentId: 'a-today', questionIndex: 1, closedAt, capturedAt: closedAt - 60_000, issuedAt: closedAt + 60 * 60_000 + at }));
    }, five);
    const decided = () => page.evaluate((ids) => ids.filter((id) => window.__mmHarnessStore.get(`studentSubmissionReceipts/${id}`).disposition !== 'held-for-teacher').join(), five);
    await place(page, 'home');
    await place(page, 'grading');
    await tab(page, 'To review');
    const count = page.locator(answers).getByRole('button', { name: 'Count them' });
    await count.nth(4).waitFor({ timeout: WAIT });
    for (let at = 0; at < 3; at += 1) {
      await count.first().scrollIntoViewIfNeeded();
      const box = await count.first().boundingBox();
      const spot = [box.x + box.width / 2, box.y + box.height / 2];
      await page.mouse.click(...spot);
      await page.locator(`${answers} [role="status"]`, { hasText: '1 answer counted' }).last().waitFor({ timeout: WAIT });
      await page.waitForTimeout(900);
      await page.mouse.click(...spot);
      await page.waitForTimeout(500);
      const now = await decided();
      if (now !== five.slice(0, at + 1).join()) throw new Error(`after ${at + 1} decisions and a slow second click each, these are decided: ${now}`);
      const lines = await page.locator(`${answers} [role="status"]`, { hasText: '1 answer counted' }).count();
      if (lines !== at + 1) throw new Error(`after ${at + 1} decisions ${lines} are said`);
    }
    // "Do not count", and one more slow click at the same spot: its own question is not answered. Then "Yes", the same.
    const twice = async (button, x) => {
      await button.scrollIntoViewIfNeeded();
      const box = await button.boundingBox();
      const spot = [box.x + x(box.width), box.y + box.height / 2];
      await page.mouse.click(...spot);
      await page.waitForTimeout(1000);
      await page.mouse.click(...spot);
      await page.waitForTimeout(700);
    };
    for (const x of [() => 5, (width) => width / 2, (width) => width - 5]) {
      await twice(page.locator(answers).getByRole('button', { name: 'Do not count', exact: true }).first(), x);
      if (await decided() !== five.slice(0, 3).join()) throw new Error(`two slow clicks on Do not count: these are decided: ${await decided()}`);
      await page.locator(answers).getByRole('button', { name: 'Cancel' }).click();
    }
    await page.locator(answers).getByRole('button', { name: 'Do not count', exact: true }).first().click();
    await twice(page.locator(answers).getByRole('button', { name: 'Yes, do not count' }), (width) => width / 2);
    if (await decided() !== five.slice(0, 4).join()) throw new Error(`Yes and a slow second click: these are decided: ${await decided()}`);
  }, BASE.replace(/\?.*/, '?reset=1&weeklyPath=ok&p3Over=1')],
  ['lateAdmin', 'an administrator who teaches no class is shown the late answers of students in no class, in both views', async (page, done) => {
    const answers = 'section[aria-labelledby="late-answers-title"]';
    await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      const studentId = store.paths('grades/').find((entry) => store.get(entry).classId === 'c-alg2-p3').split('/')[1];
      store.paths('classes/').forEach((entry) => store.set(entry, { ...store.get(entry), teacherOfRecord: 'someone.else@example.com' }));
      store.set(`grades/${studentId}`, { ...store.get(`grades/${studentId}`), classId: null });
      const closedAt = Date.now() - 2 * 60 * 60_000;
      const waits = { disposition: 'held-for-teacher', classId: 'c-alg2-p3', studentId, assignmentId: 'a-yesterday', closedAt, capturedAt: closedAt - 60_000, issuedAt: closedAt + 60 * 60_000 };
      store.set('studentSubmissionReceipts/late-none-1', { ...waits, questionIndex: 1 });
      store.set('studentSubmissionReceipts/late-none-2', { ...waits, questionIndex: 2 });
    });
    await place(page, 'grading');
    await tab(page, 'To review');
    const row = page.locator(`${answers} li`);
    await row.first().waitFor({ timeout: WAIT });
    if (await row.count() !== 1 || !/not in a teacher's class now/.test(await row.innerText())) throw new Error(await page.locator(answers).innerText());
    await done('late-admin');
    await page.locator('summary[aria-label="Account menu"]').click();
    await page.getByRole('button', { name: 'Classic view', exact: true }).click();
    await page.locator('nav, aside').getByRole('button', { name: /Home$/ }).first().evaluate((button) => button.click());
    await row.first().waitFor({ timeout: 60_000 });
    await row.getByRole('button', { name: 'Count them' }).click();
    await page.locator(answers).getByText(/2 answers counted/).waitFor({ timeout: WAIT });
  }, BASE.replace(/\?.*/, '?reset=1&weeklyPath=ok&p3Over=1&rootAdmin=1')],
  ['files', 'Files (CSV): a lesson the sync has in TEAMS says so and is counted apart; the others are still to export; the classic list keeps its groups', async (page, done) => {
    const classId = Object.keys(GRADE_EXPORT_SCALE.teamsSections)[0];
    const [section] = GRADE_EXPORT_SCALE.teamsSections[classId];
    await place(page, 'teams');
    await chooseClass(page, classId);
    await tab(page, 'Files (CSV)');
    const chip = (name) => page.getByRole('group', { name: 'Show' }).getByRole('button', { name });
    const count = async (name) => Number(/(\d+)\s*$/.exec(await chip(name).innerText())[1]);
    await page.locator('.tw-export-row').first().waitFor({ timeout: 60_000 });
    // The counts are the whole list's only once nothing says it is still loading.
    const settled = () => page.waitForFunction(() => !/Loading (your classes|export history)/.test(document.body.innerText) && document.querySelector('.tw-export-row'), null, { timeout: 60_000 });
    await settled();
    // The chips count a moment after the rows are drawn: this class has lessons to export, so none yet is not an answer.
    await page.waitForFunction(() => [...document.querySelectorAll('[aria-label="Show"] button')].some((button) => /^To export\s*[1-9]/.test(button.innerText)), null, { timeout: WAIT });
    if (await chip(/^In TEAMS/).count()) throw new Error('a class that never synced shows an In TEAMS group');
    const before = await count(/^To export/);
    const title = (await page.locator('.tw-export-row[data-export-status="ready"] .tw-export-row__title').first().innerText()).trim();
    // The sync has every part of that one lesson in TEAMS (what a real step records in columnMap).
    await page.evaluate(([id, ref, name]) => {
      const store = window.__mmHarnessStore;
      const lesson = store.paths('assignments/').filter((entry) => entry.split('/').length === 2).find((entry) => store.get(entry).title === name).split('/')[1];
      const map = Object.fromEntries(['warmup', 'classwork', 'practice', 'dol', 'exitTicket'].map((part) => [`${id}__${lesson}__${part}@${ref}`, `X-${part}`]));
      store.set(`teamsSyncClasses/${id}`, { ...store.get(`teamsSyncClasses/${id}`), classId: id, columnMap: map });
    }, [classId, section, title]);
    // Linking the class is a write, so its sync state is asked for again.
    await tab(page, 'Sync');
    const card = page.locator(`[data-teams-sync-class="${classId}"]`);
    await card.locator('input').first().fill(section);
    await card.getByRole('button', { name: 'Save sections' }).click();
    await card.getByRole('button', { name: 'Send now' }).waitFor({ timeout: WAIT });
    await tab(page, 'Files (CSV)');
    await chip(/^In TEAMS/).waitFor({ timeout: 60_000 });
    await settled();
    if (await count(/^In TEAMS/) !== 1 || await count(/^To export/) !== before - 1) throw new Error(`${await count(/^In TEAMS/)} in TEAMS, ${await count(/^To export/)} of ${before} to export`);
    await chip(/^In TEAMS/).click();
    const row = page.locator('.tw-export-row');
    await page.waitForFunction(() => document.querySelectorAll('.tw-export-row').length === 1, null, { timeout: WAIT });
    if (await row.count() !== 1 || !(await row.innerText()).includes(title) || /Not exported/.test(await row.innerText())) throw new Error(await row.first().innerText());
    if (!await row.getByRole('button', { name: 'Export', exact: true }).isEnabled()) throw new Error('its file can no longer be made');
    await done('files');
    // The classic Grade Export keeps its own groups, though the sync has the same lesson.
    await page.locator('summary[aria-label="Account menu"]').click();
    await page.getByRole('button', { name: 'Classic view', exact: true }).click();
    await page.locator('nav, aside').getByRole('button', { name: /Grade Export$/ }).first().evaluate((button) => button.click());
    await page.getByRole('button', { name: /^To export\s*[1-9]/ }).waitFor({ timeout: WAIT });
    await page.waitForTimeout(1500);
    if (await page.getByRole('button', { name: /In TEAMS by the sync/ }).count()) throw new Error('the classic list has the new view\'s group');
  }, AT_SCALE],
];

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
const runOne = async ([id, says, run, address = BASE], viewport, scheme) => {
  const at = `${id} ${viewport.width} ${scheme}`;
  const context = await newSchoolContext(browser, { viewport, colorScheme: scheme, deviceScaleFactor: 2, hasTouch: viewport.width < 600 });
  await context.addInitScript((key) => { try { window.localStorage.setItem(key, 'on'); } catch { /* the choice is only not remembered */ } }, SWITCH_KEY);
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push(`${at}: page error: ${error.message}`));
  const unimplemented = watchUnimplementedCallables(page);
  const done = async (name) => {
    await settleForAudit(page);
    // A message still fading in is measured at the colour it ends on.
    await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((entry) => Number.isFinite(entry.effect?.getComputedTiming().endTime)).map((entry) => entry.finished)));
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) findings.push(`${at}: ${name} scrolls sideways`);
    const audit = await auditAccessibility(page, { name, viewport: String(viewport.width) });
Object.values(audit.details).forEach((entry) => findings.push(`${at}: ${name}: axe ${entry.ruleId}: ${entry.help} ${JSON.stringify(entry.examples.slice(0, 2).map((node) => node.html))}`));
    await page.screenshot({ path: path.join(ARTIFACTS, `${name}-${viewport.width}-${scheme}.png`) });
  };
  try {
    await page.goto(address, { waitUntil: 'load' });
    await page.getByRole('heading', { name: /^Good (morning|afternoon|evening)$/ }).waitFor({ timeout: 60_000 });
    await run(page, done);
    passed.push(`${at}: ${says}`);
  } catch (error) {
    findings.push(`${at}: ${says}: ${String(error.message).split('\n')[0]}`);
    await page.screenshot({ path: path.join(ARTIFACTS, `failed-${id}-${viewport.width}-${scheme}.png`) }).catch(() => {});
  }
  unimplemented().forEach((name) => findings.push(`${at}: reached a callable the harness cannot vouch for: ${name}`));
  await context.close();
};
const jobs = VIEWPORTS.flatMap((viewport) => SCHEMES.flatMap((scheme) => JOURNEYS
  .filter(([id]) => !process.env.ONLY || process.env.ONLY.split(',').includes(id)).map((journey) => [journey, viewport, scheme])));
await Promise.all(Array.from({ length: 2 }, async () => { while (jobs.length) await runOne(...jobs.shift()); }));
await browser.close();

passed.forEach((line) => console.log(`ok   ${line}`));
findings.forEach((line) => console.log(`FAIL ${line}`));
console.log(`\n${passed.length} journeys passed, ${findings.length} findings.`);
process.exit(findings.length ? 1 : 0);
