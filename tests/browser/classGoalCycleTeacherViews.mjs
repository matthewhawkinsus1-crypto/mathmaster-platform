// The teacher's class goal cycle screen INSIDE THE NEW TEACHER VIEW AND TODAY'S TEACHER VIEW, reached as a teacher reaches
// it, in the real app (the teacher-workflow harness: in-memory fakes, nothing can reach a Firebase project), with the build
// switches forced on for this check only. The class is made up and the answers are the server's pure rules over it
// (teacherWorkflow/goalCycleFunctions.js).
//
//   node tests/browser/classGoalCycleTeacherViews.mjs [folder for pictures]      (needs pdftotext and pdfinfo)
//
// It starts its own harness (teacherWorkflow/goalCycles.vite.config.mjs, port 5297). In each view, on a laptop and a phone:
//   1. the way in (new view: Grading, Mastery, Goals; today's: TEKS & Mastery, Goals) opens the class's cycle, not the
//      earlier report, with the made-up class's goals;
//   2. a conference is recorded with a student and the row shows its day;
//   3. a setting is changed and the summary shows it;
//   4. PAPER, by the browser's own Print: with "No" chosen no name is on it; with Names the names are; back at No after;
//   5. the cycle is closed, a second one started in one press, and the first is still there to be shown;
//   6. the page's own Back leaves no copy behind; nothing scrolls sideways; no page error.
import path from 'node:path';
import { createServer } from 'vite';
import { checks, printed, root } from './goalScreensSupport.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const { chromium } = await import('./guardedBrowser.mjs');

const pictures = process.argv[2] || null;
const PORT = 5297;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const { check, done } = checks();
const server = await createServer({ configFile: path.join(root, 'tests/browser/teacherWorkflow/goalCycles.vite.config.mjs'), logLevel: 'error', server: { host: '127.0.0.1', port: PORT, strictPort: true, hmr: false, forwardConsole: false } });
await server.listen();
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const has = (text, words) => words.filter((word) => text.includes(word));

try {
  for (const view of ['new view', "today's view"]) for (const [size, viewport] of [['laptop', { width: 1366, height: 768 }], ['phone', { width: 390, height: 844 }]]) {
    const name = `${view}, ${size}`;
    const context = await newSchoolContext(browser, { viewport, isMobile: size === 'phone', hasTouch: size === 'phone', deviceScaleFactor: pictures ? 2 : 1 });
    await context.route('**/*', (route) => (/^(https?|wss?):\/\/127\.0\.0\.1[:/]|^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort()));
    if (view === 'new view') await context.addInitScript(() => { try { localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'); } catch { /* then the new view's places are not found, and this fails */ } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1`, { waitUntil: 'load', timeout: 180000 });
    const shot = async (words) => { if (pictures) await page.screenshot({ path: path.join(pictures, `${name}-${words}.png`.replace(/[ ,']+/g, '-')), fullPage: true }); };

    // 1. The way in, by what a teacher reads.
    const place = async (words) => {
      const link = page.locator('a, button, [role="tab"]').filter({ hasText: new RegExp(`${words}$`) }).filter({ visible: true }).first();
      await link.waitFor({ timeout: 90000 });
      await link.click();
    };
    if (view === 'new view') { await place('^Grading'); await place('^Mastery'); } else {
      await page.locator('a, button').filter({ hasText: /Home$/ }).first().waitFor({ state: 'attached', timeout: 90000 });
      const door = page.locator('a, button').filter({ hasText: /TEKS & Mastery$/ }).first();
      if (!await door.isVisible()) await page.locator('button').filter({ visible: true }).first().click(); // a phone folds the places under its first button
      await door.click();
    }
    const goals = page.getByRole('button', { name: 'Goals', exact: true });
    await goals.waitFor({ timeout: 90000 });
    await goals.click();
    const screen = page.locator('[data-goal-cycle]');
    await screen.locator('[data-cycle-students]').waitFor();
    const calls = await page.evaluate(() => window.__mmGoalCalls);
    check(calls.includes('getClassGoalProgress') && !calls.includes('getGoalEvidenceReport'), `${name}: the way in opens the class's cycle, not the earlier report`);
    const people = await page.evaluate(async () => (await import('/tests/browser/teacherWorkflow/goalFunctions.js')).MADE_UP_CLASS.map(([who]) => who));
    const words = people.flatMap((who) => who.split(/[\s-]/));
    const students = screen.locator('[data-cycle-students]');
    check(people.length === 12 && has(await students.innerText(), people).length === 12 && (await students.innerText()).includes('7 of 12 students have set a goal.'), `${name}: the made-up class is listed: 7 of 12 students have set a goal`);
    check((await page.locator('[data-goal-evidence-page]').innerText()).includes('These are goals students chose for themselves. This page is not a rating, of a student or of a teacher.'), `${name}: the page says it is not a rating`);
    await shot('1-cycle');

    // 2. A conference.
    const row = screen.locator('[data-cycle-row="made-up-2"]');
    await row.getByRole('button', { name: `Confer with ${people[1]}` }).click();
    const form = screen.locator('[data-cycle-conference="made-up-2"]');
    await form.getByLabel('Change the plan').check();
    await form.getByLabel('feel stuck').check();
    await form.getByLabel('do my Corrections').check();
    await form.getByLabel(/My note/).fill('A made-up note for this check.');
    await shot('2-conference');
    await form.getByRole('button', { name: 'Save the conference' }).click();
    await form.waitFor({ state: 'detached' });
    const conferred = row.locator('td').nth(3);
    await conferred.getByText('Not yet').waitFor({ state: 'detached' });
    check(/^[A-Z][a-z]+ \d+/.test(await conferred.innerText()) && (await students.innerText()).includes('2 conferences with 2 students.'), `${name}: the conference is saved and the row shows its day: "${await conferred.innerText()}"`);

    // 3. A setting.
    const cycleCard = screen.locator('[data-cycle-card]');
    await cycleCard.getByRole('button', { name: 'Change settings' }).click();
    await cycleCard.locator('[data-cycle-setting="studentMayChangeAlone"]').getByLabel('Yes').check();
    await cycleCard.locator('[data-cycle-setting="kinds"]').getByRole('button', { name: 'The next Test' }).click();
    await cycleCard.getByRole('button', { name: 'Save settings' }).click();
    await cycleCard.locator('[data-cycle-settings-summary]').waitFor();
    const summary = (await cycleCard.locator('[data-cycle-settings-summary]').innerText()).replace(/\s+/g, ' ');
    check(/change their goal without you: ?Yes/.test(summary) && !summary.includes('The next Test'), `${name}: the changed settings are saved and shown: ${summary.slice(0, 160)}`);

    // 4. Paper.
    const card = screen.locator('[data-cycle-record]');
    const no = card.getByLabel('No', { exact: true });
    check(await no.isChecked(), `${name}: "No" is chosen to begin with`);
    let copy = await printed(page, pictures && size === 'laptop' ? path.join(pictures, `${view.replace(/\W+/g, '-')}-record-no-students.pdf`) : null);
    check(copy.text.includes('I may use this page as my own evidence for my appraisal. It is not a rating.') && !has(`${copy.text} ${copy.title}`, [...words, 'made-up']).length, `${name}: with "No" chosen, the record is on the paper and no name or id is: ${copy.text.slice(0, 80)}…`);
    check(!/Find|Gradebook|Class grid|Back to TEKS|Include students|Log Out|Attendance/.test(copy.text), `${name}: nothing of the screen or of the view's frame is on the paper`);
    await card.getByLabel('Names', { exact: true }).check();
    copy = await printed(page);
    check(has(copy.text, people.slice(0, 7)).length === 7 && !copy.text.includes('A made-up note'), `${name}: Names puts the seven students with goals on it, and no conference note unless asked for`);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    check(await no.isChecked(), `${name}: back at "No" after a print`);

    // 5. Close, start again, and the first is still there.
    await cycleCard.getByRole('button', { name: 'Close the cycle', exact: true }).click();
    await cycleCard.getByRole('button', { name: 'Close the cycle now' }).click();
    await cycleCard.getByRole('button', { name: 'Start a goal cycle' }).click();
    await cycleCard.getByText(/^Goal cycle 2: started/).waitFor();
    check((await students.innerText()).includes('0 of 12 students have set a goal.'), `${name}: a second cycle starts in one press, with nobody's goal yet`);
    const show = screen.getByLabel('Show');
    await show.selectOption({ index: 1 });
    await students.getByText(/^Goal cycle 1: .* It has ended\.$/).waitFor();
    check((await students.innerText()).includes('7 of 12 students have set a goal.') && await students.getByRole('button').count() === 0, `${name}: the first cycle is still there to be shown, and nobody can be conferred with in it`);
    await shot('3-past-cycle');

    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${name}: nothing scrolls sideways`);
    await page.locator('[data-goal-evidence-page]').getByRole('button', { name: /^Back to/ }).click();
    await page.getByRole('button', { name: 'Goals', exact: true }).waitFor();
    check(await page.locator('.goal-cycle-copy').count() === 0, `${name}: its own Back leaves no copy behind`);
    check(!errors.length, `${name}: no page error ${errors.join(' | ')}`);
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(done());
