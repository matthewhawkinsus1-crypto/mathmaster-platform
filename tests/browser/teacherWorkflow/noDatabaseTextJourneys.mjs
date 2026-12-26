// NO DATABASE TEXT ON A MATH PATH.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/noDatabaseTextJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// When the server refused to give a student's mastery record, My Math Path showed
// the database's own words in a red box ("evaluation error at L1204:26"). Here:
// the screen's own sentence, for the teacher and for the student.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { QUERIES_ASK_BY_DISTRICT } from '../../../src/platform/district/browserCarriesDistrict.js';
import { STUDENT_WORK_LOAD_FAILED } from '../../../src/platform/student/studentErrorWords.js';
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
const open = async (page, name) => {
  const item = page.locator('nav, aside').getByRole('button', { name }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
};

// The student's is the owner's sentence once the lists ask by district (docs/plans/switch-ledger/notes/r4-lists-ask-by-district.md).
const SENTENCE = {
  teacher: 'Mastery data is unavailable.',
  student: QUERIES_ASK_BY_DISTRICT ? STUDENT_WORK_LOAD_FAILED : 'Mastery data is unavailable.',
};
// Once the sentence is on the page, a refused read takes this long to answer, as a real one takes time: answered
// at once, the page's two updates can land in one frame, and a sentence that leaves and returns is seen only now
// and then (1 CI run in 14). The reads before it shows answer at once, so the first load is over before the next.
const READ_TAKES_MS = 150;
// In the page, from before it loads: when an alert first holds the sentence, note the reads made by then; after
// that, note each moment no alert holds it. (Set up after the sentence is seen, this starts too late: the page
// reads again within a tenth of a second.)
const watchTheSentence = (sentence) => {
  window.__sentence = { firstReads: null, left: [] };
  let began = 0;
  let there = false;
  const look = () => {
    const now = [...document.querySelectorAll('[role="alert"]')].some((box) => (box.textContent || '').includes(sentence));
    if (now && window.__sentence.firstReads === null) { window.__sentence.firstReads = window.__masteryReads || 0; began = performance.now(); }
    if (there && !now) window.__sentence.left.push(Math.round(performance.now() - began));
    there = now;
  };
  new MutationObserver(look).observe(document, { childList: true, subtree: true, characterData: true });
};

const RAW = "evaluation error at L1204:26 for 'get' @ L1204, false for 'get' @ L1311";
const refuse = async (page) => page.route(/teacherWorkflow\/fakeFirestore\.js/, async (route) => {
  const response = await route.fetch();
  const body = (await response.text()).replace(/traceCall\(['"]getDoc['"], ref\.path\);/, `$& if (/mastery/i.test(ref.path)) { window.__masteryReads = (window.__masteryReads || 0) + 1; if (window.__sentence && window.__sentence.firstReads !== null) await new Promise((answered) => { setTimeout(answered, ${READ_TAKES_MS}); }); const refused = new Error(${JSON.stringify(RAW)}); refused.name = 'FirebaseError'; refused.code = 'permission-denied'; throw refused; }`);
  await route.fulfill({ response, body });
});
for (const who of ['teacher', 'student']) {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${who}: page error ${error.message}`));
  await refuse(page);
  await page.addInitScript(watchTheSentence, SENTENCE[who]);
  if (who === 'teacher') {
    await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    await open(page, /Students$/);
    await page.locator('table tbody tr').filter({ hasText: 'Harper' }).first().getByRole('button', { name: 'Open', exact: true }).click({ timeout: 30000 });
    await page.getByRole('tab', { name: 'My Math Path', exact: true }).click({ timeout: 30000 });
  } else {
    await page.goto(`${PAGE}?reset=1&as=student&studentId=910001&questions=real`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText(/Welcome, /).first().waitFor({ timeout: 60000 });
    await page.getByRole('link', { name: /My Math Path/ }).or(page.getByRole('button', { name: /My Math Path/ })).first().click();
  }
  const alert = page.getByRole('alert').filter({ hasText: /\S/ }).first();
  await alert.waitFor({ timeout: 45000 }).catch(() => {});
  // THE SENTENCE STAYS. The page reads the record again a moment later; the alert used to leave the page for as long
  // as that read took and come back (25 ms here, a whole read on a real connection, and a screen reader hears it
  // twice). Every moment without it after its first showing is on record, until the reads have been quiet for 1.5 s.
  let reads = -1;
  for (let quietSince = Date.now(), until = Date.now() + 20000; Date.now() - quietSince < 1500 && Date.now() < until;) {
    // eslint-disable-next-line no-await-in-loop
    await page.waitForTimeout(100);
    // eslint-disable-next-line no-await-in-loop
    const now = await page.evaluate(() => window.__masteryReads || 0);
    if (now !== reads) { reads = now; quietSince = Date.now(); }
  }
  const seen = await page.evaluate(() => window.__sentence);
  check(seen.firstReads !== null && seen.left.length === 0, `${who}: the sentence never leaves the page once shown`, seen.firstReads === null ? 'it never showed' : `gone at ${seen.left.join(', ')} ms after it first showed`);
  // Not an empty promise: on the student's page a re-read does happen after the first showing.
  if (who === 'student') check(reads > seen.firstReads, `${who}: the record was read again after the sentence showed (${seen.firstReads} then ${reads} reads)`, 'no re-read happened, so the check above watched nothing: find what re-reads the Path now');
  const words = (await page.locator('main').last().innerText());
  check(!/evaluation error|@ L\d/.test(words), `${who}: no database text`, (words.match(/.*evaluation error.*/) || [''])[0]);
  check(words.includes(SENTENCE[who]), `${who}: the screen's own sentence is there`);
  await alert.scrollIntoViewIfNeeded().catch(() => {});
  await shot(page, `path-refused-${who}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA refusal is said in words.');
