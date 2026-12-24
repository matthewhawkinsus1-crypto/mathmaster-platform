// THE SUPPORT EVIDENCE REPORT, ON PAPER.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/supportReportPrintJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the PDFs. Reads them with functions/'s pdfjs-dist.)
//
// "Print / Save PDF" printed seven white pages: the rule that hides the rest of
// the page outweighed the one that shows the report. A computed style on the
// controls said nothing of it, so this prints: the real button is pressed, the
// page is saved as a PDF as the print dialog saves it, and the PDF is read.
// In the usual teacher view and in the new one:
//
//   - every section of the report is in it, with the student and an assignment
//     opened out, and no control;
//   - nothing of the screens behind it is, and no page is blank, however long
//     the class list behind the report;
//   - with the report closed, the class list prints as it always did.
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

const NAME = 'Garza, Oakley'; // 910002 (fixture.js), invented, with a support profile and evidence
const SOMEONE_ELSE = 'Exampleton, Rowan'; // in the class list behind the report
const SECTIONS = ['1. Student support profile', '2. Executive evidence summary', '3. Assignment evidence', '4. Support timeline',
  '5. Service / support summary', '6. Evidence legend', '7. Report limitations'];
const CONTROLS = ['Print / Save PDF', 'Regenerate', 'From (optional)'];

const journey = async (view) => {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  if (view === 'new') await context.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'networkidle' });
    await page.locator('nav, aside').getByRole('button', { name: /Students(\s*\(\d+\))?$/ }).first().click();
    await page.getByRole('button', { name: NAME, exact: true }).first().click();
    await page.getByRole('button', { name: 'Support evidence report' }).last().click();
    const report = page.locator('[data-support-report]');
    await report.getByRole('button', { name: /Generate report/ }).click();
    await report.locator('#report-summary').waitFor({ timeout: 30_000 });
    // A school's list is far longer than the harness's: the names behind the report run on.
    const listed = page.getByRole('button', { name: SOMEONE_ELSE, exact: true }).first();
    await listed.evaluate((node) => { (node.closest('table') || node.parentElement.parentElement).style.marginBottom = '12000px'; });
    // The button's own print call, held so the page can be saved while it asks.
    await page.evaluate(() => { window.printAsked = 0; window.print = () => { window.printAsked += 1; }; });
    await report.getByRole('button', { name: 'Print / Save PDF' }).click();
    await page.waitForFunction(() => window.printAsked === 1);
    const sheets = await printed(page, `${view}-report`);
    const paper = sheets.join('');
    const missing = ['Student Support Evidence Report', 'ID 910002', 'MathMaster grade contribution', ...SECTIONS]
      .filter((words) => !has(paper, words));
    check(!missing.length, `${view} view: the whole report is on paper`, `missing ${missing.join('; ')}`);
    const blank = sheets.filter((text) => !text).length;
    check(!blank, `${view} view: no page is blank`, `${blank} of ${sheets.length}`);
    const extra = [SOMEONE_ELSE, 'All students', 'Skip to main content', ...CONTROLS].filter((words) => has(paper, words));
    check(!extra.length, `${view} view: nothing else is on it`, extra.join('; '));

    await report.getByRole('button', { name: 'Close' }).first().click();
    await report.waitFor({ state: 'detached' });
    const list = (await printed(page, `${view}-list`)).join('');
    check(has(list, SOMEONE_ELSE) && has(list, NAME), `${view} view: with the report closed, the class list prints`);
    check(!errors.length, `${view} view: no page errors`, errors.join(' | '));
  } finally {
    await context.close();
  }
};
await Promise.all(['usual', 'new'].map(journey));

await browser.close();
console.log(failures.length ? `\n${failures.length} finding(s)` : '\nThe support evidence report prints, whole and alone, in both views.');
process.exitCode = failures.length ? 1 : 0;
