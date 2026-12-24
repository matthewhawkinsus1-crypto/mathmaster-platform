// TOO FEW QUESTIONS TO JUDGE READS SO IN THE MATRIX.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/matrixTooFewQuestionsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The TEKS matrix showed a bold "100%" with "Insufficient" under it. Where
// there is too little to judge, the reason now leads and the percent is quiet.
// Every number is the one it was, and a judged cell looks as it did.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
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
};
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);
const STORE = 'mm-teacher-workflow-harness-db-v1';
const open = async (page, name) => {
  const item = page.locator('nav, aside').getByRole('button', { name }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
};

for (const [width, height] of [[1366, 768], [390, 844]]) {
  const label = width > 640 ? 'laptop' : 'phone';
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  // One student has answered one question, and nothing else.
  await page.addInitScript((key) => {
    const saved = localStorage.getItem(key);
    if (saved) localStorage.setItem(key, JSON.stringify(JSON.parse(saved).map(([where, data]) => {
      const lesson = data.gradesByAssignment?.['a-lastweek'];
      return [where, where === 'grades/910007' ? { ...data, gradesByAssignment: { 'a-lastweek': { 0: lesson[0] } } } : data];
    })));
  }, STORE);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await open(page, /TEKS & Mastery$/);
  await page.getByRole('button', { name: 'Student Matrix' }).waitFor({ timeout: 30000 });
  await page.waitForTimeout(2500);
  const cells = await page.evaluate(() => [...document.querySelectorAll('td')].flatMap((cell) => {
    const lines = [...cell.children].filter((child) => child.tagName === 'DIV' && !child.dataset.mathmasterRecord);
    const score = lines.find((line) => /^\d+%$/.test(line.textContent));
    if (!score || lines.length < 2) return [];
    const other = lines.find((line) => line !== score);
    return [{ score: score.textContent, label: other.textContent, first: lines[0] === score ? 'score' : 'label', bold: Number(getComputedStyle(score).fontWeight) >= 700 }];
  }));
  const few = cells.filter((cell) => /^Insufficient/.test(cell.label));
  const judged = cells.filter((cell) => !/^Insufficient/.test(cell.label));
  check(few.length > 0, `${label}: the matrix has cells with too few questions`, JSON.stringify(cells.slice(0, 3)));
  check(few.every((cell) => cell.label === 'Insufficient Evidence' && cell.first === 'label' && !cell.bold), `${label}: there the reason leads and the percent is quiet`, JSON.stringify(few[0]));
  check(judged.every((cell) => cell.first === 'score' && cell.bold), `${label}: a judged cell is as it was (${judged.length})`);
  console.log(`     ${cells.length} cells, ${few.length} with too few questions`);
  await page.evaluate(() => [...document.querySelectorAll('td > div')].find((line) => /^Insufficient/.test(line.textContent))?.scrollIntoView({ block: 'center', inline: 'center' }));
  await shot(page, `matrix-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nToo few questions reads as too few questions.');
