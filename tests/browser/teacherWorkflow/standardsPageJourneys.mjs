// THE STANDARDS PAGE, ONE CLASS CHOSEN (polish walk rows 663 and 664).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/standardsPageJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// With one class chosen, Item Analysis listed every class's lessons: 474 lines,
// half of them never given to it. And on a laptop the matrix cut its second
// standard in half, with nothing to say the table slides.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&p3StartMin=20`;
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
// The made-up school's Algebra I lessons are its other class's, but for these: given to nobody, or not yet to both.
const OTHERS = /M\d T\d L\d\) \[0\]|Quadratics — Lesson 1|Linear Equations — Lesson 5/;
const SLIDES = /Slide the table sideways to see every standard\./;

const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: SHOTS ? 2 : 1 });
await context.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
const page = await context.newPage();
page.on('pageerror', (error) => failures.push(`page error ${error.message}`));
await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180_000 });
const classBar = page.locator('.tn-class__select');
await classBar.waitFor({ timeout: 90_000 });
const every = await classBar.locator('option').first().getAttribute('value');
await classBar.selectOption('c-alg2-p3');
await page.locator('nav[aria-label="Teacher places"] button[data-place="grading"]').first().evaluate((button) => button.click());
await page.locator('.tn-tabs').getByRole('button', { name: 'Mastery', exact: true }).click();
const screen = page.locator('[data-screen="mastery"]');
await screen.waitFor({ timeout: 60_000 });
const matrix = screen.getByRole('region', { name: 'Student mastery matrix' });
// The made-up answers are on Algebra I standards, whichever course the page opens on.
await screen.getByRole('button', { name: 'Algebra I', exact: true }).click();
await matrix.locator('tbody tr').first().waitFor({ timeout: 60_000 });
const cut = () => matrix.evaluate((box) => {
  const edge = box.getBoundingClientRect().left + box.clientWidth;
  return [...box.querySelectorAll('th')].filter((head) => head.getBoundingClientRect().right > edge + 1).map((head) => head.innerText);
});
const says = async () => SLIDES.test(await screen.innerText());
const picture = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); };

check((await matrix.locator('th').count()) === 6, 'the class has two standards with results');
check((await cut()).length === 0, 'on a laptop both standards are whole', (await cut()).join(', '));
check(!await says(), 'and nothing says to slide a table that fits');
// Row 586: 77% here and 26% in the Gradebook, on a lesson with 9 of 29 questions answered, and nothing said why.
const LEFT_OUT = 'Questions a student has not answered are left out.';
check(await screen.getByText(LEFT_OUT, { exact: true }).count() === 1, 'the page says that unanswered questions are left out');
await matrix.evaluate((box) => window.scrollTo(0, box.getBoundingClientRect().top + window.scrollY - 200));
await picture('matrix-1366');
await page.setViewportSize({ width: 1024, height: 768 });
await page.waitForTimeout(400);
check((await cut()).length === 0 || await says(), 'narrower, a table that is cut says that it slides');
await page.setViewportSize({ width: 600, height: 768 });
await page.waitForTimeout(400);
check((await cut()).length > 0 && await says(), 'in a narrow window it is cut, and says that it slides');
await matrix.focus();
for (let press = 0; press < 20; press += 1) await page.keyboard.press('ArrowRight');
await page.waitForTimeout(400);
check(await matrix.evaluate((box) => box.scrollLeft > 0), 'the arrow keys slide it');
check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'the page itself does not slide');
for (const width of [390, 520, 700, 900, 1366]) {
  await page.setViewportSize({ width, height: 768 });
  await page.waitForTimeout(300);
  const [table, card, room] = await matrix.evaluate((box) => [box, box.parentElement.querySelector('aside'), box.parentElement].map((element) => element.getBoundingClientRect().width));
  check(table >= 200 && card >= Math.min(279, room - 1), `${width} wide: neither the matrix nor the student's panel is squeezed`, `${table}, ${card} in ${room}`);
}

await screen.getByRole('button', { name: 'Item Analysis' }).click();
check(await screen.getByText(LEFT_OUT, { exact: true }).count() === 0, 'and says it over the matrix alone');
const items = screen.getByRole('region', { name: 'Question item analysis' }).locator('tbody tr');
const lessons = () => items.evaluateAll((rows) => [...new Set(rows.map((row) => `${row.querySelector('strong').innerText}${row.children[6].innerText === '0' ? ' [0]' : ''}`))]);
const mine = await lessons();
const count = await items.count();
check(!mine.some((name) => OTHERS.test(name)), 'Item Analysis lists no other class\'s lesson', mine.filter((name) => OTHERS.test(name)).slice(0, 4).join(', '));
check(mine.some((name) => /Matrices \(M1 T2 L1\)/.test(name)) && mine.some((name) => /Lesson 3: Elimination/.test(name)), 'and lists the class\'s own', mine.join(', ').slice(0, 300));
check((await screen.innerText()).includes(`${count} Algebra I question records`), 'the count above says the same number', String(count));
const saved = async (name) => {
  const [download] = await Promise.all([page.waitForEvent('download'), screen.getByRole('button', { name, exact: true }).click()]);
  return readFile(await download.path(), 'utf8');
};
const full = JSON.parse(await saved('Full JSON')).itemAnalytics;
check(full.length >= count && !full.some((row) => OTHERS.test(`${row.assignmentTitle}${row.responseCount ? '' : ' [0]'}`)), 'Full JSON holds no other class\'s lesson', String(full.length));
const sheet = (await saved('Export Items')).trim().split('\n');
check(sheet.length === count + 1, 'Export Items has the lines on the screen', String(sheet.length));
await page.evaluate(() => window.scrollTo(0, 0));
await picture('items-1366');
await classBar.selectOption(every);
await screen.getByRole('button', { name: 'Algebra I', exact: true }).click();
await page.waitForTimeout(1500);
check(await items.count() > count && (await lessons()).some((name) => OTHERS.test(name)), 'with every class chosen, every lesson is listed, as before', String(await items.count()));
await screen.getByRole('combobox', { name: 'Class', exact: true }).selectOption('c-alg2-p3');
await screen.getByRole('button', { name: 'Algebra I', exact: true }).click();
await page.waitForTimeout(1500);
check(await items.count() === count, 'and the page\'s own list of classes does the same as the class bar', String(await items.count()));
await context.close();

// The classic view leaves the page a narrower column.
{
  const classic = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const usual = await classic.newPage();
  usual.on('pageerror', (error) => failures.push(`classic: page error ${error.message}`));
  await usual.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180_000 });
  const open = usual.getByRole('button', { name: /TEKS & Mastery/ }).first();
  await open.waitFor({ timeout: 90_000 });
  await open.evaluate((button) => button.click());
  const box = usual.getByRole('region', { name: 'Student mastery matrix' });
  await usual.locator('[data-screen="mastery"]').getByRole('button', { name: 'Algebra I', exact: true }).click();
  await box.locator('tbody tr').first().waitFor({ timeout: 60_000 });
  await usual.waitForTimeout(500);
  check(await box.evaluate((element) => element.scrollWidth - element.clientWidth) <= 1, 'classic view on a laptop: both standards are whole', JSON.stringify(await box.evaluate((element) => [element.clientWidth, element.scrollWidth])));
  if (SHOTS) {
    await box.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 120));
    await usual.screenshot({ path: path.join(SHOTS, 'matrix-classic-1366.png') });
  }
  await classic.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe standards page shows the class that was chosen, and shows it whole.');
