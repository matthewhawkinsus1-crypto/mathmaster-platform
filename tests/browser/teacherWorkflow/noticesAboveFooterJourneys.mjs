// A NOTICE NEVER COVERS THE BUTTONS OF THE DIALOG IT IS ABOUT.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/noticesAboveFooterJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// "Save Assignment Questions when you are ready" lay over "Save Assignment
// Questions", and "Review before assigning" over "Create & Assign". At three
// sizes, in both dialogs: a press on each footer button reaches that button,
// with the notice on screen. When a save fails, the reason above the buttons
// is clear of the notice as well. Closed again, the notices are back in the corner.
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

const reachable = (page, name) => page.evaluate((label) => {
  const footer = document.querySelector(`[role="dialog"][aria-label="${label}"] footer`) || [...document.querySelectorAll('[role="dialog"] footer')].at(-1);
  const toasts = [...document.querySelectorAll('.mm-toast')].map((toast) => toast.getBoundingClientRect());
  const buttons = [...footer.querySelectorAll('button')].map((button) => {
    const at = button.getBoundingClientRect();
    return { text: button.textContent.trim(), covered: toasts.some((toast) => toast.left < at.right && toast.right > at.left && toast.top < at.bottom && toast.bottom > at.top) };
  });
  return { toasts: toasts.length, onScreen: toasts.every((toast) => toast.top >= 0), buttons, covered: buttons.filter((button) => button.covered).map((button) => button.text) };
}, name);

for (const [width, height] of [[1366, 768], [1024, 768], [1920, 1080]]) {
  const label = `${width}x${height}`;
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }); });
  await page.goto(`${PAGE}?reset=1&questions=real`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await page.addInitScript((key) => {
    // Two of the harness's lessons, with the course and answers the editor and Assignment Review ask for.
    const saved = localStorage.getItem(key);
    if (!saved || saved.includes('"courseId":"algebra2"')) return;
    localStorage.setItem(key, JSON.stringify(JSON.parse(saved).map(([where, data]) => (!['assignments/a-library', 'assignments/a-today'].includes(where) ? [where, data] : [where, {
      ...data, courseId: 'algebra2', standards: ['A2.6E'],
      sections: data.sections.map((section) => ({ ...section, questions: section.questions.map((question) => (question.type === 'literal' ? { ...question, answer: question.acceptedAnswers[0] } : question)) })),
    }]))));
  }, STORE);
  await page.goto(`${PAGE}?questions=real`, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });

  await open(page, /Assignments$/);
  await page.getByRole('button', { name: /^More actions for .*Elimination/ }).first().click();
  await page.getByRole('menuitem', { name: /Edit Questions/ }).click();
  const editor = page.getByRole('dialog', { name: 'Edit assignment questions' });
  await editor.waitFor({ timeout: 30000 });
  await editor.getByRole('button', { name: /Copy Safe Repair Pack Prompt|Copy AI Weight Review/ }).first().click();
  await page.locator('.mm-toast').first().waitFor({ timeout: 10000 });
  await page.waitForTimeout(500);
  const inEditor = await reachable(page, 'Edit assignment questions');
  check(inEditor.toasts > 0 && inEditor.onScreen && inEditor.buttons.length === 2 && !inEditor.covered.length, `${label}: the question editor's buttons are clear of its notice`, JSON.stringify(inEditor));
  await shot(page, `editor-${label}`);
  await editor.getByRole('button', { name: 'Close', exact: true }).click();
  await editor.waitFor({ state: 'detached' });
  check((await page.evaluate(() => document.documentElement.style.getPropertyValue('--mm-action-bar-height'))) === '', `${label}: closed, the notices are back in the corner`);
  await page.locator('.mm-toast').first().waitFor({ state: 'detached', timeout: 15000 });

  await open(page, /Library$/);
  await page.getByRole('button', { name: 'Assign to class' }).first().click();
  await page.locator('label', { hasText: 'Algebra II Lab — Period 3' }).locator('input[type="checkbox"]').last().check();
  await page.getByRole('button', { name: 'Save Dates' }).click();
  await page.getByRole('dialog', { name: 'Lesson pre-flight review' }).getByRole('button', { name: 'Create & Assign' }).waitFor({ timeout: 60000 });
  await page.locator('.mm-toast', { hasText: 'Review before assigning' }).waitFor({ timeout: 10000 });
  await page.waitForTimeout(500);
  const inReview = await reachable(page, 'Lesson pre-flight review');
  check(inReview.toasts > 0 && inReview.onScreen && inReview.buttons.length >= 2 && !inReview.covered.length, `${label}: Assignment Review's buttons are clear of its notice`, JSON.stringify(inReview));
  await shot(page, `review-${label}`);

  // Review / Edit Setup says above its buttons why nothing was saved. A notice the teacher is still reading is clear of that too.
  await page.goto(`${PAGE}?questions=real`, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await open(page, /Assignments$/);
  await page.getByRole('button', { name: /^More actions for .*Elimination/ }).first().click();
  await page.getByRole('menuitem', { name: /Edit Questions/ }).click();
  await editor.getByRole('button', { name: /Copy Safe Repair Pack Prompt|Copy AI Weight Review/ }).first().click();
  // The pointer rests on the notice, so it stays. The app hears a mouse's pointer event (ui/Toast.jsx ToastRow);
  // a "mouseover", sent here before, held nothing, and on a slow machine the notice left before it was looked at.
  await page.locator('.mm-toast').first().dispatchEvent('pointerover', { pointerType: 'mouse' });
  await editor.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: /^More actions for .*Elimination/ }).first().click();
  await page.getByRole('menuitem', { name: 'Review / Edit Setup' }).first().click();
  const review = page.getByRole('dialog', { name: 'Lesson pre-flight review' });
  await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Delivery/ }).click({ timeout: 60000 });
  const calculator = review.locator('[data-preflight-calculator] select');
  const now = await calculator.inputValue();
  await calculator.selectOption((await calculator.locator('option').evaluateAll((options) => options.map((option) => option.value))).find((value) => value !== now));
  await page.evaluate(() => { window.__mmHarness.failStudentWorkCheck = true; });
  await review.locator('footer').getByRole('button', { name: 'Save Setup' }).click({ timeout: 60000 });
  await page.locator('[data-preflight-save-problem]').waitFor({ timeout: 60000 });
  await page.waitForTimeout(500);
  const refused = await reachable(page, 'Lesson pre-flight review');
  const reason = await page.evaluate(() => ({ top: document.querySelector('[data-preflight-save-problem]').getBoundingClientRect().top, notices: [...document.querySelectorAll('.mm-toast')].map((toast) => toast.getBoundingClientRect().bottom) }));
  check(refused.toasts > 0 && refused.onScreen && !refused.covered.length && reason.notices.every((bottom) => bottom <= reason.top), `${label}: why nothing was saved, and the buttons under it, are clear of a notice`, JSON.stringify({ refused, reason }));
  await shot(page, `setup-refused-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nEvery notice is clear of the dialog\'s buttons.');
