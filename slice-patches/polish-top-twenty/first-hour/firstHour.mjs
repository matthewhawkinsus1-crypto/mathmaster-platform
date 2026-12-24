// Rows 10, 13 and 6 of the coordinator's first hour, in both teacher views, on the repository's own made-up school.
// Inside the shared rig (DRIVERS=1), from a checkout:  PLAYWRIGHT_MODULE=<rig>/engine.mjs bash <rig>/in.sh node <this file> [ROW,ROW]
// Each line is one thing a teacher sees. Exit 1 if any is wrong: that is main; exit 0 is the patched app.
import path from 'node:path';
import { mkdirSync } from 'node:fs';

const TREE = process.env.RIG_TREE || process.cwd();
const { newSchoolContext } = await import(path.join(TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const APP = `${process.env.ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const only = process.argv[2]?.split(',');
const LAPTOP = { width: 1366, height: 768 }, PHONE = { width: 390, height: 844 };
const QUERY = '&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20';
const browser = await chromium.launch();
let wrong = 0;
const say = (ok, words) => { if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);

const open = async (view, size = LAPTOP) => {
  const context = await newSchoolContext(browser, { viewport: size, deviceScaleFactor: SHOTS ? 2 : 1, serviceWorkers: 'block' });
  const page = await context.newPage(); page.setDefaultTimeout(25_000);
  await page.goto(`${APP}?reset=1${QUERY}`);
  await page.getByRole('navigation').first().waitFor({ timeout: 90_000 });
  if (view === 'new') {
    await page.evaluate(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
    await page.goto(`${APP}?${QUERY.slice(1)}`);
    await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ state: 'attached', timeout: 90_000 });
  }
  await page.waitForTimeout(1200);
  const mark = await page.evaluate(() => document.documentElement.dataset.teacherView || 'classic');
  if (mark !== view) throw new Error(`the page is in the ${mark} view, not ${view}`);
  return page;
};
const PLACES = { 'Action Center': ['grading', 'To review'], Home: ['home', null], Grades: ['grading', 'Gradebook'], Students: ['students', null], 'Grade Export': ['grading', 'TEAMS'] };
const go = async (page, view, name) => {
  if (view === 'classic') await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: new RegExp(`${name}( \\(\\d+\\))?$`) }).first().click();
  else {
    const [place, tab] = PLACES[name];
    await page.locator(`nav[aria-label="Teacher places"] [data-place="${place}"]`).locator('visible=true').first().click();
    await page.waitForTimeout(700);
    if (tab) await page.locator('nav[aria-label$=" screens"] button').filter({ hasText: new RegExp(`^${tab}$`) }).first().click();
  }
  await page.waitForTimeout(1500);
};
const chooseClass = async (page, view, words, bar = null) => {
  if (view === 'new') {
    const select = page.locator('.tn-class__select');
    await select.selectOption(await select.locator('option').filter({ hasText: words }).first().getAttribute('value'));
  } else if (bar) { // the class bar over the page, once a class is chosen
    await page.locator('button[aria-haspopup="listbox"]').first().click();
    await page.locator('ul[aria-label="Class"] button').filter({ hasText: words }).first().click();
  } else await page.getByRole('button', { name: words }).locator('visible=true').last().click();
  await page.waitForTimeout(1500);
};
const ALGEBRA_2 = /Algebra II — Period 3/, OTHER = /Algebra I — Period 1/;
const picker = (page) => page.locator('select[aria-label="Gradebook assignment"]');
const lesson = (page) => picker(page).evaluate((e) => e.selectedOptions[0]?.textContent.split(' — due')[0] || '');
const chooseLesson = async (page, title) => {
  await picker(page).selectOption(await picker(page).locator('option').filter({ hasText: title }).first().getAttribute('value'));
  await page.waitForTimeout(900);
};
const scores = (page) => page.getByRole('region', { name: 'Gradebook scores by student' });

// How many follow-ups are owed: this student's rows in the Action Center; in the new view To review's own count, for the class.
const owedFor = async (page, view, name) => {
  await go(page, view, 'Action Center'); await page.waitForTimeout(3000);
  if (view === 'classic') return page.locator('main tr, article, li').filter({ hasText: name }).filter({ hasText: /parent follow-up/i }).count();
  const said = (await page.locator('main').first().innerText()).match(/(\d+) family follow-ups?/); return said ? Number(said[1]) : 0;
};

const ROWS = {
  // The lesson a teacher chose is still there when they come back; another class still starts on its own.
  10: async (view) => {
    const page = await open(view); await go(page, view, 'Grades'); await chooseClass(page, view, ALGEBRA_2);
    const first = await lesson(page); await chooseLesson(page, 'Linear Functions — Review'); const chosen = await lesson(page);
    if (chosen === first) throw new Error('the lesson chosen is the one it opened on: nothing is tested');
    await scores(page).getByRole('button', { name: 'Details' }).first().click(); await page.waitForTimeout(900);
    await shot(page, `row-10-${view}-1-chosen`);
    await go(page, view, 'Students'); await go(page, view, 'Grades');
    say(await lesson(page) === chosen, `10 ${view}: Students and back: chose "${chosen}", now "${await lesson(page)}"`);
    say(await scores(page).isVisible(), `10 ${view}: the whole class is listed again`);
    await page.evaluate(() => scrollTo(0, 0)); await shot(page, `row-10-${view}-2-back`);
    await chooseLesson(page, 'Linear Functions — Review');
    await page.getByRole('button', { name: 'Export grades' }).first().click(); await page.waitForTimeout(1500); await go(page, view, 'Grades');
    say(await lesson(page) === chosen, `10 ${view}: Export grades and back: now "${await lesson(page)}"`);
    await go(page, view, 'Students'); await chooseClass(page, view, OTHER, 'bar'); await go(page, view, 'Grades');
    const other = await lesson(page);
    say(other !== chosen && other !== '' && !/Choose/.test(other), `10 ${view}: another class chosen on the way opens on its own lesson: "${other}"`);
    await page.context().close();
  },
  // The student's name is in the window once Details has opened.
  13: async (view) => {
    for (const [width, size] of [['1366', LAPTOP], ['390', PHONE]]) {
      const page = await open(view, view === 'new' || width === '1366' ? size : size);
      if (width === '390') await page.setViewportSize(LAPTOP);
      await page.waitForTimeout(500); await go(page, view, 'Grades'); await chooseClass(page, view, ALGEBRA_2); await chooseLesson(page, 'Linear Functions — Review');
      if (width === '390') { await page.setViewportSize(PHONE); await page.waitForTimeout(1200); }
      const row = scores(page).locator('tbody tr').filter({ hasText: 'Reese Sato' }).or(scores(page).locator('tbody tr').filter({ hasText: 'Sato, Reese' })).first();
      const button = row.getByRole('button', { name: 'Details' }); await button.scrollIntoViewIfNeeded(); await button.click(); await page.waitForTimeout(1200);
      const back = page.getByRole('button', { name: 'Back to class list' });
      const at = await page.evaluate(() => [...document.querySelectorAll('h2,h3,h4')].filter((h) => /Sato/.test(h.textContent)).map((h) => Math.round(h.getBoundingClientRect().top)));
      await shot(page, `row-13-${view}-${width}`);
      const inside = at.some((top) => top >= 0 && top < (width === '390' ? 844 : 768) - 40);
      say(inside, `13 ${view} ${width}: the student's name is ${inside ? 'in the window' : 'out of sight'} (heading at ${at.join(', ')}; Back to class list at ${await back.evaluate((e) => Math.round(e.getBoundingClientRect().top))})`);
      await page.context().close();
    }
  },
  // One press on a classic tile lists the student in both views; "Take off this list" beside them takes it back. No dialog.
  6: async (view) => {
    const page = await open('classic');
    const card = page.getByText(/^Requires repeated teacher-confirmed/).locator('..');
    const list = async () => (await card.innerText()).split('\n').slice(2).join(' / ');
    const button = page.getByRole('button', { name: 'Parent follow-up', exact: true }).first(); await button.waitFor();
    const before = await list(); await button.click(); await page.waitForTimeout(1500);
    say(await page.getByRole('dialog').count() === 0, `6 ${view}: no question is asked`);
    if (view === 'new') { // the same card, folded away on To review
      // By the page's own button: the made-up school forgets what was saved when it is loaded again.
      await page.getByRole('button', { name: /try the new teacher view/i }).click();
      await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ state: 'attached', timeout: 90_000 }); await page.waitForTimeout(1500);
      await chooseClass(page, view, ALGEBRA_2);
      await page.locator('nav[aria-label="Teacher places"] [data-place="grading"]').locator('visible=true').first().click(); await page.waitForTimeout(700);
      await page.locator('nav[aria-label$=" screens"] button').filter({ hasText: /^To review$/ }).first().click(); await page.waitForTimeout(1500);
      await page.locator('summary').filter({ hasText: 'Productivity review and notes' }).click(); await page.waitForTimeout(1500);
    }
    // What is owed is read first, so that "none owed" after it means something.
    const owedBefore = await owedFor(page, view, 'Arden Fernhill'); say(owedBefore === 1, `6 ${view}: pressed once, the Action Center says ${owedBefore} owed for this student`);
    if (view === 'classic') await go(page, view, 'Home');
    else { await page.locator('details').filter({ hasText: 'Productivity review and notes' }).last().evaluate((e) => { e.open = true; }); await page.waitForTimeout(1500); }
    await card.waitFor(); const pressed = await list();
    say(pressed !== before, `6 ${view}: pressed once, the list says: ${pressed}`);
    const shown = card.locator('..'); await shown.evaluate((e) => scrollTo(0, scrollY + e.getBoundingClientRect().top - 60)); await shot(page, `row-6-${view}-1-pressed`);
    const undo = card.getByRole('button', { name: 'Take off this list' }); const offered = await undo.count() === 1;
    say(offered, `6 ${view}: a way to take it back is ${offered ? 'beside the student' : 'nowhere on the page'}`);
    if (offered) {
      await undo.click(); await page.waitForTimeout(1500);
      say(await list() === before, `6 ${view}: taken back, the list says: ${await list()}`); await shot(page, `row-6-${view}-2-taken-back`);
      if (view === 'new') { await go(page, view, 'Home'); }
      if (view === 'new') { // Families asks the server for a few kinds of record only (nextView/waitingReads.js)
        await page.locator('nav[aria-label="Teacher places"] [data-place="families"]').locator('visible=true').first().click(); await page.waitForTimeout(3500);
        const said = (await page.locator('main').first().innerText()).replace(/\s+/g, ' ').match(/Families to contact ?(\(\d+\))?/)?.[0];
        const named = await page.locator('.tn-needs__row, li').filter({ hasText: 'Arden Fernhill' }).filter({ hasText: /follow-up/i }).count();
        say(named === 0, `6 new: taken back, Families lists the student ${named} times ("${said}")`);
      }
      const owed = await owedFor(page, view, 'Arden Fernhill'); say(owed === 0, `6 ${view}: taken back, the Action Center says ${owed} owed for this student`);
    }
    await page.context().close();
  },
};
for (const [row, read] of Object.entries(ROWS)) if (!only || only.includes(row)) for (const view of ['classic', 'new']) {
  await read(view).catch((error) => { wrong += 1; console.log(`WRONG ${row} ${view}: could not finish: ${error.message.split('\n')[0]}`); });
}
await browser.close();
console.log(`\n${wrong} wrong`);
process.exit(wrong ? 1 : 0);
