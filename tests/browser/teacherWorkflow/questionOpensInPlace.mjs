// A QUESTION OPENS ON ITS WORK, HOWEVER LATE ITS TOOL ARRIVES.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/questionOpensInPlace.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The page brings an opened question into view, and used to stop aiming after
// a second and a half. On a slow computer the tool came later than that; the
// browser then held the lines under it still, so the tool grew upwards: the
// turning planes opened with their top above a 1366x768 screen, by 133 to 167 px. Here the
// tool's file is held back, in the real student app, and the question must open
// exactly where it does when the file is at hand. A student who scrolls while
// it loads is left where they scrolled to. A tool that goes on filling in for a
// moment after it arrives does not push the question away either.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
// The first Classwork question of "3×3 Systems: Planes & Elimination".
const PLANES = {
  type: 'systemsWorkspace', mode: 'spatial', equations: ['2x - y + 2z = 15', '-x + y + z = 3', '3x - y + 2z = 18'], variables: ['x', 'y', 'z'],
  prompt: 'With your teacher, rotate the 3D model and show or hide the three planes. Before any coordinates are revealed, decide what a solution to all three equations must represent.',
  activityRole: 'classwork', questionId: '3x3-d1-cw-1', spatialModel: { kind: 'threePlanes' },
  answerFields: [{ id: 'meaning', type: 'choice', inputProfile: 'choice', label: 'What does a solution to all three equations represent?', options: ['A point that lies on all three planes.', 'A different point on each plane.', 'Three separate intercepts.', 'A point that only has to lie on two planes.'], answer: 'A point that lies on all three planes.' }],
};
const MODEL = '.mathmaster-threeplane-viewport svg[role="application"]';

/** Opens the question with its tool's file `late` ms late; where the model is once the page is at rest. */
const open = async (size, late, { scrolls = false, slow = false, grows = false, shot = '' } = {}) => {
  const context = await newSchoolContext(browser, { viewport: size });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${size.width}: page error ${error.message}`));
  // A computer six times slower than this one.
  if (slow) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
  if (late) {
    await page.route('**/SystemsWorkspace.jsx*', async (route) => {
      await new Promise((done) => { setTimeout(done, late); });
      await route.continue().catch(() => {});
    });
  }
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&questions=real`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ state: 'attached', timeout: 180000 });
  await page.waitForTimeout(800);
  await page.evaluate((question) => {
    const store = window.__mmHarnessStore;
    const sections = store.get('assignments/a-today').sections.map((section) => (section.role === 'classwork' ? { ...section, questions: [question] } : section));
    store.update('assignments/a-today', { sections });
    store.update('grades/910002', { gradesByAssignment: { ...(store.get('grades/910002')?.gradesByAssignment || {}), 'a-today': {} } });
  }, PLANES);
  await page.waitForTimeout(600);
  const start = page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first();
  await start.waitFor({ timeout: 60000 });
  await start.evaluate((button) => button.click());
  const choose = page.locator('select[aria-label="Choose a question"]').first();
  await choose.waitFor({ state: 'attached', timeout: 60000 });
  await choose.evaluate((select) => {
    select.value = [...select.options].find((option) => option.textContent.trim().startsWith('Classwork Q1')).value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  if (grows) {
    // A tool goes on filling in after it arrives: 160 px more at the head of the question, 1.45 s after the model is drawn.
    await page.evaluate((selector) => {
      const watch = new MutationObserver(() => {
        if (!document.querySelector(selector)) return;
        watch.disconnect();
        setTimeout(() => {
          const more = document.createElement('div');
          more.style.height = '160px';
          document.querySelector('.mathmaster-question-stage').prepend(more);
        }, 1450);
      });
      watch.observe(document.body, { childList: true, subtree: true });
    }, MODEL);
  }
  if (scrolls) {
    await page.waitForTimeout(700);
    await page.mouse.move(size.width / 2, size.height / 2);
    await page.mouse.wheel(0, -4000);
  }
  await page.locator(MODEL).waitFor({ timeout: 60000 });
  await page.waitForTimeout(slow ? 4500 : 2200);
  const seen = await page.evaluate((selector) => ({ top: Math.round(document.querySelector(selector).getBoundingClientRect().top), head: Math.round(document.querySelector('.mathmaster-question-stage').getBoundingClientRect().top), scrollY: Math.round(window.scrollY) }), MODEL);
  if (SHOTS && shot) await page.screenshot({ path: path.join(SHOTS, `${shot}-${size.width}.png`) });
  await context.close();
  return seen;
};

for (const size of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
  const at = `${size.width}x${size.height}`;
  const ready = await open(size, 0);
  const late = await open(size, 3500, { shot: 'late-tool' });
  check(ready.top > 0 && late.top > 0, `${at}: the model opens on the screen`, `top at ${ready.top} px with the tool at hand, ${late.top} px with it late`);
  check(Math.abs(ready.top - late.top) <= 4, `${at}: and in the same place, however late the tool arrives`);
  if (size.width === 1366) {
    const grown = await open(size, 3500, { grows: true });
    check(Math.abs(ready.head - grown.head) <= 4, `${at}: and still there when a late tool goes on filling in`, `the question's head at ${ready.head} px, ${grown.head} px after it grew`);
  }
}
for (const size of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
  const slow = await open(size, 0, { slow: true, shot: 'slow-computer' });
  check(slow.top > 300, `${size.width}x${size.height}: on a slow computer the model opens on the screen`, `top at ${slow.top} px`);
}
const scrolled = await open({ width: 1366, height: 768 }, 3500, { scrolls: true });
check(scrolled.scrollY < 60, '1366x768: a student who scrolls while it loads stays where they scrolled to', `${scrolled.scrollY} px down`);

await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA question opens on its work, however late its tool arrives.');
