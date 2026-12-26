// WORKED, THEN LEFT: NOT "NOT STARTED".
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/leftTheLessonJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A student who answered in class and left the lesson read "Not started" on Home,
// in red, with "Check the device and the sign-in". Their live record is deleted
// when they leave; the visit's summary (the server's own function writes it here)
// is what Home already holds. One with no work still reads "Not started".
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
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

const { buildMergedSessionSummary } = createRequire(import.meta.url)('../../../functions/lib/studentSessionSummary.js');
const STORE = 'mm-teacher-workflow-harness-db-v1';
for (const [width, height] of [[1366, 768], [390, 844]]) {
  const label = width > 640 ? 'laptop' : 'phone';
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const db = await page.evaluate((key) => Object.fromEntries(JSON.parse(localStorage.getItem(key))), STORE);
  const inClass = Object.entries(db).filter(([where, data]) => /^grades\/[^/]+$/.test(where) && data.classId === 'c-alg2-p3').map(([where, data]) => ({ id: where.split('/')[1], ...data }));
  const left = inClass.filter((student) => db[`presence/${student.id}`]?.answeredCount === 2 && !db[`presence/${student.id}`].currentAttempts)[0];
  const never = inClass.find((student) => !db[`presence/${student.id}`]);
  const nameOf = (student) => [student.firstName, student.lastName].filter(Boolean).join(' ') || student.name;
  // They leave: the browser deletes the live record, and the server keeps the visit.
  const live = db[`presence/${left.id}`];
  const visit = { ...buildMergedSessionSummary({ live, gradeData: left, studentId: left.id, observedAt: live.updatedAt }), authorizedTeacherEmails: [left.assignedTeacherEmail || Object.values(db).find((data) => data?.teacherOfRecord)?.teacherOfRecord].filter(Boolean) };
  await page.addInitScript(([key, id, summary]) => {
    const rows = JSON.parse(localStorage.getItem(key) || 'null');
    if (rows) localStorage.setItem(key, JSON.stringify([...rows.filter(([where]) => where !== `presence/${id}` && where !== 'studentSessionSummaries/left'), ['studentSessionSummaries/left', summary]]));
  }, [STORE, left.id, visit]);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const tile = (student) => page.locator(`[data-live-tile="${student.id}"]`);
  await tile(left).waitFor({ timeout: 60000 });
  await page.waitForTimeout(3000);
  const said = (await tile(left).innerText()).replace(/\s+/g, ' ');
  check(/No assignment open/.test(said) && /Lesson 3: Elimination · 2 answered/.test(said), `${label}: ${nameOf(left)} worked and left: the tile says so`, said);
  check(!/Not started|Has not started|Check the device/.test(said), `${label}: it does not say "Not started"`, said);
  // On a phone, one who has not started is one line; a press opens the card.
  if (label === 'phone') await page.locator(`[data-not-started-line="${never.id}"] > summary`).click();
  const other = (await tile(never).innerText()).replace(/\s+/g, ' ');
  check(/Not started/.test(other) && /Has not started/.test(other), `${label}: ${nameOf(never)}, who did not work, still reads "Not started"`, other);
  await tile(left).scrollIntoViewIfNeeded();
  await shot(page, `left-${label}`);
  const newView = page.getByRole('button', { name: 'Try the new teacher view' });
  await newView.scrollIntoViewIfNeeded();
  await newView.click();
  await page.locator('.tn-roster').waitFor({ timeout: 60000 });
  await page.waitForTimeout(2500);
  const count = async (name) => Number(await page.locator('.tn-count').filter({ hasText: name }).locator('.tn-count__value').innerText());
  await page.locator('.tn-count').filter({ hasText: 'need you' }).click();
  check(!(await page.locator('.tn-roster').innerText()).includes(nameOf(left)), `${label}: the new Home does not list them under "need you"`);
  const working = await count('working');
  await page.locator('.tn-count').filter({ hasText: 'all here' }).click();
  const row = (await page.locator('.tn-roster').innerText()).split(nameOf(left))[1]?.slice(0, 60).replace(/\s+/g, ' ');
  check(/^ ?No assignment open · 2 answered/.test(row || ''), `${label}: under "all here" it says the same`, row);
  check(working === 2, `${label}: and they are not counted as working`, String(working));
  await shot(page, `left-new-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA student who worked and left is not called "Not started".');
