// The student's goal in a class goal cycle, INSIDE THE NEW STUDENT VIEW AND TODAY'S VIEW, in the real app (the
// teacher-workflow harness: in-memory fakes, nothing can reach a Firebase project), with the build switches forced on for
// this check only. The cycle's answers are the server's pure rules over a made-up class (teacherWorkflow/goalCycleFunctions.js).
//
//   node tests/browser/cycleGoalNewView.mjs [--shots=<dir>]
//
// It starts its own harness (teacherWorkflow/goalCycles.vite.config.mjs, port 5295) and stops it at the end. On a phone
// and a laptop, light and dark:
//   1. the student gets there as a student does: the frame's My Path place, then My Progress. The cycle panel is the
//      first card, once, inside the frame, and the earlier goal panel's calls are never made;
//   2. a goal is set through the three steps. Each step's heading has the focus and is in sight, and every control used
//      can be scrolled clear of the frame's bars and pressed;
//   3. the goal is there after leaving My Path and coming back by the frame, and after a reload;
//   4. today's view shows the same goal, word for word;
//   5. in a cycle's last days the student looks back, in the new view, and the answers are there after a reload; the
//      teacher's note is nowhere on the page;
//   6. nothing scrolls sideways or is cut off at the side; no page error, and no console error or warning beyond the harness's own.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5295;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOTS = process.argv.find((entry) => entry.startsWith('--shots='))?.slice(8) || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const server = await createServer({
  configFile: path.join(repo, 'tests/browser/teacherWorkflow/goalCycles.vite.config.mjs'), logLevel: 'error', server: { host: '127.0.0.1', port: PORT, strictPort: true, hmr: false, forwardConsole: false },
});
await server.listen();
const { chromium } = await import('./guardedBrowser.mjs');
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
    const panel = page.locator('[data-cycle-goal-panel]');
    const toProgress = async (inFrame) => {
      if (inFrame) await page.locator('[data-student-frame-places] .sv-place', { hasText: 'My Path' }).first().click();
      await page.getByRole('navigation', { name: 'My Math Path navigation' }).getByRole('button', { name: 'My Progress' }).click();
      await panel.waitFor();
    };
    const open = async (more, inFrame = true) => {
      await page.goto(address(more), { waitUntil: 'load', timeout: 180000 });
      if (inFrame) await page.locator('[data-student-frame-places] .sv-place').first().waitFor({ timeout: 90000 });
    };
    const shot = async (words) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}-${words}.png`.replace(/ /g, '-')) }); };
    const press = async (within, button) => {
      const target = within.getByRole('button', { name: button, exact: true });
      await target.evaluate((node) => node.scrollIntoView({ block: 'end' }));
      // A student scrolls to the end of the page: whatever is last must come clear of the frame's bars.
      if (!await inSight(target)) await target.evaluate((node) => { let at = node; while (at && at.scrollHeight <= at.clientHeight + 1) at = at.parentElement; (at || document.scrollingElement).scrollBy(0, 140); });
      check(await inSight(target), `${name}: "${button}" can be scrolled clear of the frame and pressed`);
      await target.click();
    };
    const fits = async (words) => {
      check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${name}: ${words}: nothing scrolls sideways`);
      // My Path cuts off what is too wide rather than scrolling, so the panel's own edges are measured too.
      check(await panel.evaluate((node) => [node, ...node.querySelectorAll('*')].every((part) => { const box = part.getBoundingClientRect(); return box.left >= 0 && box.right <= window.innerWidth + 0.5; })), `${name}: ${words}: nothing of the panel is cut off at the side`);
    };

    // 1. The way in.
    await open('&reset=1&studentView=new');
    await toProgress(true);
    await panel.locator('[data-cycle-goal-offer]').waitFor();
    check(await panel.count() === 1 && await page.locator('[data-student-frame-places]').count() > 0, `${name}: the cycle panel is there once, inside the new view's frame`);
    check(await panel.evaluate((node) => node.parentElement.firstElementChild === node), `${name}: it is the first card of My Progress`);
    check((await panel.locator('[data-cycle-line]').innerText()).startsWith('Goal cycle 1'), `${name}: it names the class's cycle: "${await panel.locator('[data-cycle-line]').innerText()}"`);
    await shot('1-offer');

    // 2. Three steps.
    await press(panel, 'Set a goal');
    for (const step of [1, 2, 3]) {
      const heading = panel.getByRole('heading', { name: `Step ${step} of 3` });
      await heading.waitFor();
      await page.waitForTimeout(150);
      check(await inSight(heading) && await heading.evaluate((node) => node === document.activeElement), `${name}: step ${step}'s heading is in sight and has the focus`);
      if (step === 1) await panel.getByLabel(/Turn in my work on time/).check();
      if (step === 2) await panel.getByLabel('Turn in all my work on time', { exact: true }).check();
      if (step === 3) { await panel.getByLabel('get one wrong').check(); await panel.getByLabel('use Ask my teacher').check(); }
      await shot(`2-step-${step}`);
      await press(panel, step === 3 ? 'Set my goal' : 'Next');
    }
    const card = panel.locator('[data-cycle-goal="running"]');
    await card.waitFor();
    const calls = await page.evaluate(() => window.__mmGoalCalls);
    check(calls.filter((call) => call === 'setMyCycleGoal').length === 1, `${name}: one goal is set`);
    check(!calls.some((call) => ['getMyGoal', 'setMyGoal', 'suggestMyGoals'].includes(call)), `${name}: the earlier goal panel's calls are never made`);
    check((await card.innerText()).includes('Turn in all my work on time') && (await card.innerText()).includes('When I get one wrong, I will use Ask my teacher.'), `${name}: the card shows the goal and the plan`);
    await shot('3-running');
    await fits('with a goal');

    // 3. Away and back, and a reload.
    await page.locator('[data-student-frame-places] .sv-place', { hasText: 'Grades' }).first().click();
    await panel.waitFor({ state: 'detached' });
    await toProgress(true);
    await card.waitFor();
    check(true, `${name}: the goal is still there after going to Grades and back by the frame`);
    await open('');
    await toProgress(true);
    await card.waitFor();
    const running = await card.innerText();
    check(running.includes('Turn in all my work on time'), `${name}: and after a reload`);

    // 4. Today's view.
    await open('&classic=1', false);
    const door = page.locator('nav.mm-student-nav a', { hasText: 'My Math Path' });
    const more = page.locator('.mm-student-nav__more'); // a phone folds My Math Path under it
    await page.locator('nav.mm-student-nav').waitFor({ timeout: 90000 });
    check(await page.locator('[data-student-frame-places]').count() === 0, `${name}: today's view has no frame`);
    if (!await door.isVisible()) await more.click();
    await door.click();
    await toProgress(false);
    await card.waitFor();
    check(await card.innerText() === running, `${name}: today's view shows the same goal, word for word`);
    await fits("today's view");
    await shot('4-todays-view');

    // 5. The cycle's last days: looking back, in the new view.
    await open('&reset=1&cycle=lookingBack&studentView=new');
    await toProgress(true);
    await card.waitFor();
    check((await panel.locator('[data-cycle-goal-conferences]').innerText()).includes('you and your teacher agreed: Keep going with this goal.'), `${name}: the student sees what was agreed with the teacher`);
    check(!(await page.content()).includes('Made-up note'), `${name}: the teacher's note is nowhere on the page`);
    const lookBack = panel.locator('[data-cycle-look-back]');
    await press(lookBack, 'Look back on my goal');
    const heading = lookBack.getByRole('heading', { name: 'Looking back' });
    await page.waitForTimeout(150);
    check(await heading.evaluate((node) => node === document.activeElement), `${name}: "Looking back" has the focus`);
    for (const index of [0, 1, 2]) await lookBack.locator('fieldset').nth(index).getByRole('radio').nth(1).check(); // eslint-disable-line no-await-in-loop
    await shot('5-look-back');
    await press(lookBack, 'Save my look back');
    await lookBack.getByRole('button', { name: 'Change my answers' }).waitFor();
    const answers = await lookBack.innerText();
    await fits('looking back');
    await open('&cycle=lookingBack&studentView=new');
    await toProgress(true);
    await lookBack.getByRole('button', { name: 'Change my answers' }).waitFor();
    check(await lookBack.innerText() === answers && /What helped: /.test(answers), `${name}: the look back is there after a reload: "${answers.replace(/\s+/g, ' ').slice(0, 110)}"`);
    check(!said.length, `${name}: no page error, console error or warning ${[...new Set(said)].join(' | ').slice(0, 500)}`);
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(problems.length ? `\n${problems.length} problem(s)` : '\nAll checks passed.');
process.exit(problems.length ? 1 : 0);
