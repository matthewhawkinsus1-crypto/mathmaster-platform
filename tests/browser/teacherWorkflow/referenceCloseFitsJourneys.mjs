// THE REFERENCE SHEET'S CLOSE FITS ITS BUTTON (polish walk, row 482), in the
// real App (in-memory Firebase, synthetic school), as a student.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/referenceCloseFitsJourneys.mjs
//
// Beside a long title the button shrank to 44 pixels, and "Close" ran past its
// edge. Every word and mark in it is now inside it, the title is whole, and the
// button closes the sheet: on a laptop, a tablet and a phone, and on a laptop
// with the text at its largest.
//
// Exits non-zero on any failure. Pictures: SHOTS.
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
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

for (const { name, large, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 768 } },
  { name: 'laptop, largest text', large: true, viewport: { width: 1366, height: 768 } },
  { name: 'tablet', viewport: { width: 768, height: 1024 }, hasTouch: true },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const context = await newSchoolContext(browser, device);
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  await page.goto(`${ORIGIN}/?reset=1&as=student&studentId=910003&questions=real`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    const store = window.__mmHarnessStore;
    const lesson = structuredClone(store.get('assignments/a-today'));
    lesson.sections.forEach((section) => section.questions.forEach((question) => { question.referenceSheet = 'staarAlgebra1'; }));
    store.set('assignments/a-today', lesson);
  });
  await page.goto(`${ORIGIN}/assignments/a-today/classwork/1?as=student&studentId=910003&questions=real`);
  const opener = page.getByRole('button', { name: /References$/ }).filter({ visible: true });
  const more = page.getByRole('button', { name: /More$/ }).filter({ visible: true });
  await opener.or(more).first().waitFor({ timeout: 30_000 });
  if (!await opener.count()) await more.first().click();
  await opener.first().click();
  const close = page.getByRole('button', { name: 'Close reference sheet' });
  await close.waitFor({ timeout: 15_000 });
  if (large) await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.waitForTimeout(400);
  const out = await close.evaluate((button) => {
    const box = button.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(button);
    const text = range.getBoundingClientRect();
    const title = button.closest('header').querySelector('h2');
    return { over: Math.round(Math.max(text.right - box.right, box.left - text.left, text.bottom - box.bottom)), offScreen: Math.round(box.right - window.innerWidth), width: Math.round(box.width), height: Math.round(box.height), title: title.scrollWidth - title.clientWidth };
  });
  check(out.over < 0, `${name}: "Close" is inside its button`, JSON.stringify(out));
  check(out.offScreen <= 0 && out.width >= 44 && out.height >= 44 && out.title <= 0, `${name}: the button is on the screen, 44 pixels or more, and the title is whole`, JSON.stringify(out));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `reference-close-${name.replace(/\W+/g, '-')}.png`) });
  await close.click();
  check(await close.count() === 0, `${name}: it closes the sheet`);
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nThe reference sheet\'s Close fits its button: all checks pass.');
