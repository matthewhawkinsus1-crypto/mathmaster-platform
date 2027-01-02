// The teacher's goal evidence page INSIDE THE NEW TEACHER VIEW, reached as a teacher reaches it: Grading, Mastery, Goals. In the
// real app (the teacher-workflow harness: in-memory fakes, nothing can reach a Firebase project), goals on for this check only.
//
//   node tests/browser/goalEvidenceNewTeacherView.mjs [folder for pictures]      (needs pdftotext and pdfinfo)
//
// It starts its own harness (teacherWorkflow/studentGoals.vite.config.mjs, port 5293). The class is made up
// (teacherWorkflow/goalFunctions.js). On a laptop and a phone:
//   1. Grading, then Mastery, then Goals opens the page, on the class chosen in the top bar, and follows it when it changes;
//   2. PAPER, by the browser's own Print: with "No" chosen, no name, no initials, no id and nothing of the screen; then Initials,
//      then Names; back at No after a print, and after the dates change;
//   3. the page's own Back returns to Mastery, with no copy left behind; no sideways scroll; no page error.
import path from 'node:path';
import { createServer } from 'vite';
import { initialsOf } from '../../src/platform/teacher/goalEvidenceModel.js';
import { checks, printed, root } from './goalScreensSupport.mjs';

const { chromium } = await import('./guardedBrowser.mjs');
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const pictures = process.argv[2] || null;
const PORT = 5293;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const { check, done } = checks();
const server = await createServer({ configFile: path.join(root, 'tests/browser/teacherWorkflow/studentGoals.vite.config.mjs'), logLevel: 'error', server: { host: '127.0.0.1', port: PORT, strictPort: true, hmr: false, forwardConsole: false } });
await server.listen();
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const has = (text, words) => words.filter((word) => text.includes(word));

try {
  for (const [name, viewport] of [['laptop', { width: 1366, height: 768 }], ['phone', { width: 390, height: 844 }]]) {
    const context = await newSchoolContext(browser, { viewport, isMobile: name === 'phone', hasTouch: name === 'phone', deviceScaleFactor: pictures ? 2 : 1 });
    await context.route('**/*', (route) => (/^(https?|wss?):\/\/127\.0\.0\.1[:/]|^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort()));
    await context.addInitScript(() => { try { localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'); } catch { /* then the new view's places are not found, and this fails */ } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1`, { waitUntil: 'load', timeout: 180000 });

    // The new view's own places, by what a teacher reads on them.
    const place = async (words) => {
      const link = page.locator('a, button, [role="tab"]').filter({ hasText: new RegExp(`^${words}$`) }).filter({ visible: true }).first();
      await link.waitFor({ timeout: 90000 });
      await link.click();
    };
    await place('Grading');
    await place('Mastery');
    const goals = page.getByRole('button', { name: 'Goals', exact: true });
    await goals.waitFor();
    await goals.click();
    const evidence = page.locator('[data-goal-evidence-page]');
    await evidence.locator('[data-goal-evidence]').waitFor();
    check(true, `${name}: Grading, Mastery, Goals opens the page`);
    const people = await page.evaluate(async () => (await import('/tests/browser/teacherWorkflow/goalFunctions.js')).MADE_UP_CLASS.map(([who]) => who));
    const words = people.flatMap((who) => who.split(/[\s-]/));
    const withGoals = people.slice(0, 10);
    check(people.length === 12 && has(await evidence.innerText(), withGoals).length === 10, `${name}: the screen names the 10 made-up students with a goal`);
    if (pictures) await page.screenshot({ path: path.join(pictures, `${name}-goals.png`) });

    const no = page.getByLabel('No', { exact: true });
    check(await no.isChecked(), `${name}: "No" is chosen to begin with`);
    let copy = await printed(page, pictures && name === 'laptop' ? path.join(pictures, 'copy-no-students.pdf') : null);
    check(copy.text.includes('12 students in the class. 10 set a goal') && copy.text.includes('A.3C'), `${name}: the class is on the paper: ${copy.text.slice(0, 90)}…`);
    const initials = people.map((who) => initialsOf(who));
    check(!has(`${copy.text} ${copy.title}`, [...words, ...initials, 'made-up']).length, `${name}: with "No" chosen, no name, no initials and no id is on the paper or in its title ${has(copy.text, [...words, ...initials, 'made-up'])}`);
    check(!/Find|Gradebook|Class grid|Back to TEKS|Include students/.test(copy.text), `${name}: nothing of the screen or the new view's frame is on the paper`);

    await page.getByLabel('Initials').check();
    copy = await printed(page);
    check(has(copy.text, initials).length >= 10 && !has(copy.text, words).length, `${name}: Initials puts initials on it, and no name`);
    check(await no.isChecked(), `${name}: back at "No" after a print`);
    await page.getByLabel('Names').check();
    copy = await printed(page);
    check(has(copy.text, withGoals).length === 10, `${name}: Names puts the names on it`);
    await page.getByLabel('Names').check();
    await page.getByRole('button', { name: 'Change dates' }).click();
    await evidence.locator('[data-goal-evidence]').waitFor();
    copy = await printed(page);
    check(await no.isChecked() && copy.text.includes('12 students in the class') && !has(copy.text, words).length, `${name}: after the dates change, "No" again and no name on the paper`);

    const bar = page.locator('select').filter({ hasText: 'Period 5' }).filter({ visible: true }).first();
    await bar.selectOption({ label: await bar.locator('option', { hasText: 'Period 5' }).first().innerText() });
    await evidence.getByRole('heading', { name: /^Goals: .*Period 5/ }).waitFor();
    check(true, `${name}: the page follows the class chosen in the top bar`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${name}: nothing scrolls sideways`);
    await evidence.getByRole('button', { name: /^Back to/ }).click();
    await page.getByRole('button', { name: 'TEKS Registry' }).waitFor();
    check(await page.locator('.goal-evidence-copy').count() === 0, `${name}: its own Back returns to Mastery, and leaves no copy behind`);
    check(!errors.length, `${name}: no page error ${errors.join(' | ')}`);
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(done());
