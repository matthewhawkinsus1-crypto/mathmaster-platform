// EVERY PRINTED PAGE OF A CASE REVIEW SAYS WHOSE IT IS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/caseReviewPrintJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the PDF. Reads it with functions/'s pdfjs-dist.)
//
// Ten pages were printed, and pages 2 to 10 had no name, no title and no page
// number. The real button is pressed, the page is saved as a PDF as the print
// dialog saves it, and each sheet is read: the student and "Page 2 of 10" on
// every one, the title on every one and only once on the first, no sheet
// blank, and nothing of the app behind it. The class list, printed after the
// case review is closed, has none of it.
//
// Exit code 1 on any finding.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const functionsRequire = createRequire(new URL('../../../functions/index.js', import.meta.url));
const { getDocument } = await import(functionsRequire.resolve('pdfjs-dist/legacy/build/pdf.mjs'));
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
  return ok;
};
// A PDF places letters, not words: a reader may put a space inside one. Compared with none.
const squash = (text) => text.replace(/\s+/g, '').toLowerCase();
const has = (paper, words) => paper.includes(squash(words));

// The page as the print dialog saves it: each sheet's text.
const printed = async (page, name) => {
  const bytes = await page.pdf({ format: 'Letter' });
  if (SHOTS) writeFileSync(path.join(SHOTS, `${name}.pdf`), bytes);
  const task = getDocument({ data: new Uint8Array(bytes), verbosity: 0 });
  const document = await task.promise;
  const sheets = [];
  for (let number = 1; number <= document.numPages; number += 1) {
    const { items } = await (await document.getPage(number)).getTextContent();
    sheets.push(squash(items.map((item) => item.str).join('')));
  }
  await task.destroy();
  return sheets;
};


const NAME = 'Garza, Oakley'; // 910002 (fixture.js), invented
const TITLE = 'Student Case Review — Academic Evidence';
const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
const page = await context.newPage();
page.on('pageerror', (error) => failures.push(`page error ${error.message}`));
await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.locator('nav, aside').getByRole('button', { name: /Students(\s*\(\d+\))?$/ }).first().click({ timeout: 60000 });
await page.getByRole('button', { name: NAME, exact: true }).first().click();
await page.locator('[data-case-review-entry]').getByRole('button', { name: 'Open case review' }).click();
const review = page.locator('[data-case-review]');
await review.getByLabel('Marking period').selectOption('all');
await review.getByRole('button', { name: 'Build case review' }).click();
await review.getByRole('tab', { name: 'Print & export' }).click({ timeout: 30000 });
await page.evaluate(() => { window.printAsked = 0; window.print = () => { window.printAsked += 1; }; });
await review.getByRole('button', { name: 'Print / Save PDF' }).click();
await page.waitForFunction(() => window.printAsked === 1);
// The margins take the root's colour: black on white, whatever theme the screen is in.
await page.emulateMedia({ media: 'print' });
await page.evaluate(() => { document.documentElement.style.color = 'white'; });
check(await page.evaluate(() => getComputedStyle(document.documentElement).color) === 'rgb(0, 0, 0)', 'the margins are printed in black');
const sheets = await printed(page, 'case-review');
const lacking = (words) => sheets.map((text, index) => (has(text, words(index + 1)) ? 0 : index + 1)).filter(Boolean).join(', ');
check(sheets.length > 1, 'the case review is more than one page', String(sheets.length));
check(!lacking(() => `${NAME} (ID 910002)`), 'every page has the student\'s name and ID', `not pages ${lacking(() => `${NAME} (ID 910002)`)}`);
check(!lacking(() => TITLE), 'every page has the title', `not pages ${lacking(() => TITLE)}`);
check(!lacking((number) => `Page ${number} of ${sheets.length}`), 'every page has its number', `not pages ${lacking((number) => `Page ${number} of ${sheets.length}`)}`);
check(sheets[0].split(squash(TITLE)).length === 2, 'page 1 says the title once');
check(has(sheets.join(''), '1. Student and case overview') || has(sheets.join(''), 'Assigned'), 'the case review itself is on paper');
check(!sheets.some((text) => has(text, 'Skip to main content') || has(text, 'Change selection')), 'nothing of the app is on it');

await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
await page.locator('.cr-print-root').waitFor({ state: 'detached' });
const after = (await printed(page, 'after')).join('');
check(!/page1of\d/.test(after), 'once it is printed, no other page carries its margins');
await context.close();
await browser.close();
console.log(failures.length ? `\n${failures.length} finding(s)` : '\nEvery printed page of a case review says whose it is.');
process.exitCode = failures.length ? 1 : 0;
