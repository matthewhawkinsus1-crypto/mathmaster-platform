/*
 * A STUDENT'S DETAIL PAGE, ITS VIEWS BY KEYBOARD (TT27, fifth slice) — the real App.jsx, signed in as the
 * synthetic teacher, Students -> "Open" on a student, at Chromebook 1366×768 and phone 390×844. The seven views were
 * plain buttons whose selected one was shown by colour alone; they are a tab list, as the administrator's sections
 * are (accessibilityTeacherAdminTabs.mjs). Fails (exit 1) unless:
 *
 *   D1  seven tabs in order, exactly one in the Tab order, and it is the selected one (Overview, as the page opens);
 *   D2  each tab controls the tab panel, and the panel is named by the selected tab;
 *   D3  Tab from the selected tab leaves the list (one stop, not seven), and Shift+Tab comes back to it; with a view
 *       that holds controls (Assignments), Tab goes from its tab into the panel;
 *   D4  Right / Left wrap, Home / End jump, Up / Down do not move focus;
 *   D5  moving selects nothing;
 *   D6  Enter and Space select, and the Tab stop, the panel's name and the view under it follow;
 *   D7  My Math Path states the count and the "Grade so far" the student's own page states, from the same records (it
 *       read "0 of 4 sessions complete" and 0 for a student who had done some, by planning the week again), and
 *       states neither when the server refuses to answer;
 *   D8  and it does not speak to the teacher as the student ("Your weekly target", "This goes to your teacher"), on
 *       the overview or on the Path tab, while the student's own page keeps those words.
 *
 *   TEACHER_HARNESS_PORT=5188 npx vite --config tests/browser/accessibilityAppHarness.vite.config.mjs &
 *   node tests/browser/accessibilityTeacherStudentDetailTabs.mjs
 */
import { VIEWPORTS } from './accessibilityCertification.mjs';
import { openStudentDetailView, openTeacherApp } from './accessibilityTeacherScreens.mjs';
import { weekKeyFor } from '../../functions/shared/weeklyPathGrade.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const origins = { app: process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188' };
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const failures = [];
const check = (viewport, ok, message) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} [${viewport}] ${message}`);
  if (!ok) failures.push(`[${viewport}] ${message}`);
};
const LIST = '[role="tablist"][aria-label="Student details"]';
const NAMES = ['Overview', 'Learning Profile', 'Progress', 'Assignments', 'My Math Path', 'Supports', 'Account'];
// Each view's own heading, which the panel shows when its tab is chosen.
const VIEW_HEADING = { Overview: 'Overview', Progress: 'Domain readiness', Account: 'Account' };
const readTabs = (page) => page.evaluate((list) => [...document.querySelectorAll(`${list} [role="tab"]`)].map((tab) => {
  const panel = document.getElementById(tab.getAttribute('aria-controls') || '');
  return { name: tab.textContent.trim(), selected: tab.getAttribute('aria-selected') === 'true', tabindex: tab.tabIndex, id: tab.id, panelRole: panel?.getAttribute('role') || null, panelLabelledBy: panel?.getAttribute('aria-labelledby') || null, focused: document.activeElement === tab };
}), LIST);
const focused = async (page) => (await readTabs(page)).find((tab) => tab.focused)?.name ?? null;
const selected = async (page) => (await readTabs(page)).find((tab) => tab.selected)?.name ?? null;
const press = async (page, key) => { await page.keyboard.press(key); await page.waitForTimeout(150); };
// What a My Math Path overview says of the week, or that it says nothing.
const weekStated = async (scope) => {
  const text = (await scope.innerText()).replace(/\s+/g, ' ');
  return `${text.match(/\d+ of \d+ sessions complete/)?.[0] ?? 'no count'}, grade ${text.match(/grade so far ([\d.]+)/i)?.[1] ?? 'none'}`;
};
// The week's words that are said to the student, and only to the student.
const TO_THE_STUDENT = /Your weekly target|Your Weekly Math Path|goes to your teacher|Your skills map|View and continue|Your \d+ weekly sessions|Recommended for you|Want something else/gi;
const saidToTheStudent = async (scope) => [...new Set((await scope.innerText()).replace(/\s+/g, ' ').match(TO_THE_STUDENT) || [])];
const panelShows = async (page, name) => (await page.getByRole('tabpanel', { name, exact: true }).count()) === 1
  && (await page.getByRole('tabpanel', { name, exact: true }).getByRole('heading', { name: VIEW_HEADING[name], exact: true }).count()) === 1;

try {
  for (const viewport of VIEWPORTS) {
    const tag = viewport.id;
    const context = await newSchoolContext(browser, { viewport: { width: viewport.width, height: viewport.height }, isMobile: Boolean(viewport.isMobile), hasTouch: Boolean(viewport.hasTouch), colorScheme: 'light', reducedMotion: 'reduce' });
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      return route.abort();
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    try {
      await openTeacherApp(page, origins);
      await openStudentDetailView('Overview')(page);
      await page.locator(LIST).waitFor({ timeout: 30_000 });

      let tabs = await readTabs(page);
      check(tag, tabs.length === 7 && tabs.every((tab, i) => tab.name === NAMES[i]), 'D1 seven tabs in order');
      check(tag, tabs.filter((tab) => tab.tabindex >= 0).length === 1 && tabs.find((tab) => tab.tabindex >= 0)?.name === 'Overview' && (await selected(page)) === 'Overview', 'D1 one Tab stop, the selected tab (Overview)');
      const sel = tabs.find((tab) => tab.selected);
      check(tag, tabs.every((tab) => tab.panelRole === 'tabpanel') && sel?.panelLabelledBy === sel?.id, 'D2 each tab controls the tabpanel, labelled by the selected tab');
      check(tag, await panelShows(page, 'Overview'), 'D2 Chromium names the panel "Overview", and it holds the overview');

      // The overview holds no control, so what follows the list may be the end of the page: off the list is the point.
      await page.locator(`${LIST} [role="tab"][aria-selected="true"]`).focus();
      await press(page, 'Tab');
      check(tag, await page.evaluate((list) => !document.activeElement?.closest(list), LIST), 'D3 Tab leaves the tab list');
      await press(page, 'Shift+Tab');
      check(tag, (await focused(page)) === 'Overview', 'D3 Shift+Tab comes back to the selected tab');

      await press(page, 'ArrowRight');
      check(tag, (await focused(page)) === NAMES[1], 'D4 Right moves to the next tab');
      await press(page, 'ArrowLeft'); await press(page, 'ArrowLeft');
      check(tag, (await focused(page)) === NAMES[6], 'D4 Left wraps first to last');
      await press(page, 'ArrowRight');
      check(tag, (await focused(page)) === NAMES[0], 'D4 Right wraps last to first');
      await press(page, 'End');
      check(tag, (await focused(page)) === NAMES[6], 'D4 End goes to the last');
      await press(page, 'Home');
      check(tag, (await focused(page)) === NAMES[0], 'D4 Home goes to the first');
      await press(page, 'ArrowDown'); await press(page, 'ArrowUp');
      check(tag, (await focused(page)) === NAMES[0], 'D4 Up and Down leave focus');
      await press(page, 'End');
      check(tag, (await selected(page)) === 'Overview' && (await panelShows(page, 'Overview')), 'D5 moving selected nothing');

      await press(page, 'Enter');
      tabs = await readTabs(page);
      check(tag, (await selected(page)) === 'Account' && tabs.find((tab) => tab.tabindex >= 0)?.name === 'Account' && (await panelShows(page, 'Account')), 'D6 Enter selects; Tab stop, panel name and view follow');
      check(tag, (await focused(page)) === 'Account', 'D6 focus stays on the tab');
      await press(page, 'Home'); await press(page, 'ArrowRight'); await press(page, 'ArrowRight'); await press(page, ' ');
      check(tag, (await selected(page)) === 'Progress' && (await panelShows(page, 'Progress')), 'D6 Space selects');
      await press(page, 'ArrowRight'); await press(page, 'Enter');
      check(tag, (await selected(page)) === 'Assignments', 'D6 Enter selects Assignments');
      await press(page, 'Tab');
      check(tag, await page.evaluate(() => Boolean(document.activeElement?.closest('[role="tabpanel"]')) && document.activeElement?.getAttribute('role') !== 'tab'), 'D3 Tab goes from the selected tab into its panel');

      // A week of three sessions the server gave this student, two of them finished: 4 of 5 and 3 of 5 right.
      const weekKey = weekKeyFor(await page.evaluate(() => Date.now()));
      await page.evaluate((week) => {
        const store = window.__mmHarnessStore;
        const sessions = ['A.2A', 'A.3B', 'A.5A'].map((teksCode, index) => ({ slot: index + 1, weeklySlotKey: `given:${index + 1}`, skillId: `teks:${teksCode}`, teksCode, studentLabel: `Given skill ${index + 1}`, purpose: 'currentLearning' }));
        store.set(`weeklyPathGoalSnapshots/910001__${week}`, { studentId: '910001', classId: store.get('grades/910001').classId, weekKey: week, goalSessions: 3, dueAt: Date.now() + 86_400_000, assignmentState: 'assigned', sessions });
        [4, 3].forEach((correctQuestions, index) => store.set(`pathSessions/given-${index + 1}`, { studentId: '910001', status: 'completed', completedAt: Date.now(), weekKey: week, weeklySlotKey: `given:${index + 1}`, weeklySlot: index + 1, sessionKind: 'practice', target: { alignmentKey: `teks:${sessions[index].teksCode}` }, summary: { completedQuestions: 5, correctQuestions } }));
      }, weekKey);
      // The student's own page, on the same records (the harness keeps them in this browser).
      const own = await context.newPage();
      await own.goto(`${origins.app}/tests/browser/teacherWorkflow/index.html?as=student&studentId=910001&questions=real`, { timeout: 180_000 });
      await own.locator('nav[aria-label="Student navigation"] a').filter({ hasText: 'My Math Path' }).first().evaluate((link) => link.click());
      await own.getByRole('button', { name: 'Mastery Overview', exact: true }).evaluate((button) => button.click());
      await own.getByText(/grade so far/i).first().waitFor({ timeout: 30_000 }).catch(() => {});
      await own.waitForTimeout(1500);
      const ownWeek = await weekStated(own.locator('body'));
      const ownWords = await saidToTheStudent(own.locator('body'));
      await own.close();

      const pathPanel = page.getByRole('tabpanel', { name: 'My Math Path', exact: true });
      const openPath = async () => { await page.locator(`${LIST} [role="tab"]`, { hasText: 'My Math Path' }).evaluate((tab) => tab.click()); await pathPanel.getByText('TEACHER · READ ONLY').waitFor({ timeout: 60_000 }); };
      await page.evaluate(() => { window.__mmHarness.weeklyPathFails = false; });
      await openPath();
      await pathPanel.getByText(/grade so far/i).first().waitFor({ timeout: 20_000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const teacherWeek = await weekStated(pathPanel);
      check(tag, /^2 of 3 sessions complete, grade [1-9]/.test(ownWeek), `D7 the student's own page states the week they were given (${ownWeek})`);
      check(tag, teacherWeek === ownWeek, `D7 the teacher's My Math Path states the same (${teacherWeek})`);
      check(tag, ownWords.length >= 4, `D8 the student's own overview speaks to the student (${ownWords.join(' / ') || 'nothing'})`);
      const overviewWords = await saidToTheStudent(pathPanel);
      check(tag, overviewWords.length === 0, `D8 the teacher's overview does not (${overviewWords.join(' / ') || 'nothing'})`);
      await pathPanel.getByRole('button', { name: "View this week's Path", exact: true }).or(pathPanel.getByRole('button', { name: "View and continue this week's Path", exact: true })).evaluate((button) => button.click());
      await pathPanel.getByText(/Weekly session 3 of 3/).waitFor({ timeout: 20_000 });
      const pathWords = await saidToTheStudent(pathPanel);
      check(tag, pathWords.length === 0, `D8 nor does the teacher's Path tab (${pathWords.join(' / ') || 'nothing'})`);
      await page.locator(`${LIST} [role="tab"]`, { hasText: 'Overview' }).evaluate((tab) => tab.click());
      await page.evaluate(() => { window.__mmHarness.weeklyPathFails = true; });
      await openPath();
      await page.waitForTimeout(3000);
      const refused = await weekStated(pathPanel);
      check(tag, refused === 'no count, grade none', `D7 and states neither when the server refuses (${refused})`);
      check(tag, pageErrors.length === 0, `no page errors${pageErrors.length ? `: ${pageErrors.join(' | ')}` : ''}`);
    } catch (error) {
      check(tag, false, `could not drive the tabs: ${error.message.split('\n')[0]}`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
if (failures.length) { console.error(`\nA student's detail views by keyboard FAILED (${failures.length}).`); process.exitCode = 1; } else console.log('\nA student\'s detail views by keyboard passed at both viewports.');
