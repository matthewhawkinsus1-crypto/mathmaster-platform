// The student's "My goal" panel INSIDE THE NEW STUDENT VIEW, in the real app (the teacher-workflow harness: in-memory
// fakes, nothing can reach a Firebase project), with both build switches forced on for this check only.
//
//   node tests/browser/studentGoalNewView.mjs [--shots=<dir>]
//
// It starts its own harness (teacherWorkflow/studentGoals.vite.config.mjs, port 5291) and stops it at the end; with
// STUDENT_GOALS_HARNESS_ORIGIN set it uses that server. On a phone and a laptop, light and dark:
//   1. the student gets there as a student does: the frame's My Path place, then My Progress;
//   2. the panel is the first card, once, inside the frame, and today's view shows the same panel;
//   3. a goal is set through the three steps. Each step's heading, and every control used, is where the student can see and
//      press it: not under the frame's bottom bar or top bar, once scrolled to;
//   4. the goal is there after leaving My Path and coming back by the frame, and after a reload;
//   5. "Practice this skill" asks My Path for that skill. The harness's school has published no practice, so what comes is
//      My Path's own notice; a session really starting is not shown here;
//   6. nothing scrolls sideways or is cut off at the side; no page error, and no console error or warning beyond the harness's own.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5291;
const ORIGIN = process.env.STUDENT_GOALS_HARNESS_ORIGIN || `http://127.0.0.1:${PORT}`;
const SHOTS = process.argv.find((entry) => entry.startsWith('--shots='))?.slice(8) || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const server = process.env.STUDENT_GOALS_HARNESS_ORIGIN ? null : await createServer({
  configFile: path.join(repo, 'tests/browser/teacherWorkflow/studentGoals.vite.config.mjs'), logLevel: 'error', server: { host: '127.0.0.1', port: PORT, strictPort: true, hmr: false, forwardConsole: false },
});
await server?.listen();
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

const problems = [];
const check = (ok, words) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${words}`); if (!ok) problems.push(words); };
/** Whether the middle of an element is on the screen with nothing drawn over it, where it is now. */
const inSight = (locator) => locator.evaluate((node) => {
  const box = node.getBoundingClientRect();
  const over = document.elementFromPoint(box.left + Math.min(box.width / 2, 60), box.top + box.height / 2);
  return Boolean(over && (over === node || node.contains(over) || over.contains(node)));
});

try {
  for (const [size, viewport] of [['phone', { width: 375, height: 740 }], ['laptop', { width: 1366, height: 768 }]]) for (const theme of ['light', 'dark']) {
    const name = `${size} ${theme}`;
    const context = await newSchoolContext(browser, { viewport, isMobile: size === 'phone', hasTouch: size === 'phone', colorScheme: theme, reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
    await context.route('**/*', (route) => (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort()));
    await context.addInitScript((value) => { try { localStorage.setItem('mathmaster:theme', value); } catch { /* the media query decides */ } }, theme);
    const page = await context.newPage();
    const said = [];
    page.on('pageerror', (error) => said.push(error.message));
    page.on('console', (message) => { if (['error', 'warning'].includes(message.type()) && !/^Failed to load resource|\[teacher harness\]|no fake for the callable "resolveWeeklyPathGoalSnapshot"/.test(message.text())) said.push(message.text().slice(0, 200)); });
    const address = (more) => `${ORIGIN}/tests/browser/teacherWorkflow/index.html?as=student&studentId=910002${more}`;
    const panel = page.locator('[data-goal-panel]');
    const toProgress = async (inFrame) => {
      if (inFrame) await page.locator('[data-student-frame-places] .sv-place', { hasText: 'My Path' }).first().click();
      await page.getByRole('navigation', { name: 'My Math Path navigation' }).getByRole('button', { name: 'My Progress' }).click();
      await panel.waitFor();
    };
    const shot = async (words) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}-${words}.png`.replace(/ /g, '-')) }); };

    await page.goto(address('&reset=1&studentView=new'), { waitUntil: 'load', timeout: 180000 });
    await page.locator('[data-student-frame-places] .sv-place').first().waitFor({ timeout: 90000 });
    await toProgress(true);
    await page.locator('[data-goal-offer]').waitFor();
    check(await panel.count() === 1 && await page.locator('[data-student-frame-places]').count() > 0, `${name}: the panel is there once, inside the new view's frame`);
    check(await panel.evaluate((node) => node.parentElement.firstElementChild === node), `${name}: it is the first card of My Progress`);
    await shot('1-offer');

    const press = async (button) => {
      const target = panel.getByRole('button', { name: button, exact: true });
      await target.evaluate((node) => node.scrollIntoView({ block: 'end' }));
      // A student scrolls to the end of the page: whatever is last must come clear of the frame's bars.
      if (!await inSight(target)) await target.evaluate((node) => { let at = node; while (at && at.scrollHeight <= at.clientHeight + 1) at = at.parentElement; (at || document.scrollingElement).scrollBy(0, 140); });
      check(await inSight(target), `${name}: "${button}" can be scrolled clear of the frame and pressed`);
      await target.click();
    };
    await press('Set a goal');
    for (const step of [1, 2, 3]) {
      const heading = panel.getByRole('heading', { name: `Step ${step} of 3` });
      await heading.waitFor();
      await page.waitForTimeout(150);
      check(await inSight(heading) && await heading.evaluate((node) => node === document.activeElement), `${name}: step ${step}'s heading is in sight and has the focus`);
      if (step === 1) await panel.getByRole('radio').first().check();
      if (step === 2) await panel.getByRole('radio').first().check();
      if (step === 3) { await panel.getByLabel('get one wrong').check(); await panel.getByLabel('use Ask my teacher').check(); }
      await shot(`2-step-${step}`);
      await press(step === 3 ? 'Set my goal' : 'Next');
    }
    await page.locator('[data-goal-running]').waitFor();
    check(await page.evaluate(() => window.__mmGoalCalls.filter((call) => call === 'setMyGoal').length) === 1, `${name}: one goal is set`);
    await shot('3-running');
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${name}: nothing scrolls sideways`);
    // My Path cuts off what is too wide rather than scrolling, so the panel's own edges are measured too.
    check(await panel.evaluate((node) => [node, ...node.querySelectorAll('*')].every((part) => { const box = part.getBoundingClientRect(); return box.left >= 0 && box.right <= window.innerWidth + 0.5; })), `${name}: nothing of the panel is cut off at the side`);

    await page.locator('[data-student-frame-places] .sv-place', { hasText: 'Grades' }).first().click();
    await panel.waitFor({ state: 'detached' });
    await toProgress(true);
    await page.locator('[data-goal-running]').waitFor();
    check(true, `${name}: the goal is still there after going to Grades and back by the frame`);
    await page.goto(address(''), { waitUntil: 'load', timeout: 180000 });
    await page.locator('[data-student-frame-places] .sv-place').first().waitFor({ timeout: 90000 });
    await toProgress(true);
    await page.locator('[data-goal-running]').waitFor();
    check(true, `${name}: and after a reload`);
    const running = await page.locator('[data-goal-running]').innerText();
    await panel.getByRole('button', { name: 'Practice this skill' }).click();
    // The harness's school has published no My Math Path practice, so My Path answers with its own notice, naming the skill.
    const notice = page.getByText(/^Graphing linear functions does not have enough published course practice/);
    // Where the notice lands is My Path's business, not the panel's: reported, not judged.
    const answered = async (view) => {
      const came = await notice.waitFor({ timeout: 15000 }).then(() => true, () => false);
      check(came, `${name}: "Practice this skill" in ${view} asks My Path for that skill`);
      if (came) console.log(`note ${name}: in ${view} that notice is ${await inSight(notice) ? 'on the screen' : 'OFF the screen'} (its top at ${Math.round((await notice.boundingBox()).y)}px)`);
    };
    await answered('the new view');
    await shot('4-practice');

    await page.goto(address('&classic=1'), { waitUntil: 'load', timeout: 180000 });
    const door = page.locator('nav.mm-student-nav a', { hasText: 'My Math Path' });
    const more = page.locator('.mm-student-nav__more'); // a phone folds My Math Path under it
    await page.locator('nav.mm-student-nav').waitFor({ timeout: 90000 });
    check(await page.locator('[data-student-frame-places]').count() === 0, `${name}: today's view has no frame`);
    if (!await door.isVisible()) await more.click();
    await door.click();
    await toProgress(false);
    await page.locator('[data-goal-running]').waitFor();
    check(await page.locator('[data-goal-running]').innerText() === running, `${name}: today's view shows the same goal, word for word`);
    await panel.getByRole('button', { name: 'Practice this skill' }).click();
    await answered("today's view");
    check(!said.length, `${name}: no page error, console error or warning ${[...new Set(said)].join(' | ').slice(0, 500)}`);
    await context.close();
  }
} finally {
  await browser.close();
  await server?.close();
}
console.log(problems.length ? `\n${problems.length} problem(s)` : '\nAll checks passed.');
process.exit(problems.length ? 1 : 0);
