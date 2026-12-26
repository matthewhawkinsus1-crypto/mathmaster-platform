// A CONTENT UPGRADE SAYS IT SAVED ONCE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/contentUpgradeSaidOnceJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The dialog said "Upgrade complete." twice, and a notice said it a third time
// over the dialog's Done button. Here: once in the dialog, no notice, and Done
// is what a press on it reaches. When a panel did not refresh, the dialog
// still says so.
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

for (const failing of [false, true]) {
  const label = failing ? 'a panel did not refresh' : 'saved';
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  // The same school, with a newer library release of today's lesson.
  await page.addInitScript((key) => {
    const saved = localStorage.getItem(key);
    if (!saved || saved.includes('"familyId":"harness-family"')) return;
    localStorage.setItem(key, JSON.stringify(JSON.parse(saved).map(([where, data]) => {
      const version = { 'assignments/a-today': 1, 'assignments/a-library': 2 }[where];
      return [where, version ? { ...data, contentLineage: { familyId: 'harness-family', version } } : data];
    })));
  }, STORE);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await open(page, /Assignments$/);
  await page.getByRole('button', { name: /Elimination/ }).first().waitFor({ timeout: 20000 });
  await page.getByRole('button', { name: /^More actions for .*Elimination/ }).first().click();
  await page.getByRole('menuitem', { name: /Upgrade to Content V2/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Upgrade assignment content' });
  await dialog.getByRole('button', { name: /Upgrade and Save/ }).waitFor({ timeout: 20000 });
  if (failing) await page.evaluate(() => { window.__mmHarness.failCallables = { listSignInAccess: 9 }; });
  await dialog.getByRole('button', { name: /Upgrade and Save/ }).click();
  await dialog.getByRole('status').waitFor({ timeout: 20000 });
  await page.waitForTimeout(1200);
  const seen = await page.evaluate(() => {
    const box = document.querySelector('[role="dialog"][aria-label="Upgrade assignment content"]');
    const done = [...box.querySelectorAll('button')].filter((button) => button.textContent.trim() === 'Done');
    return {
      times: box.innerText.split('Upgrade complete.').length - 1,
      toasts: [...document.querySelectorAll('.mm-toast')].map((toast) => toast.innerText),
      reached: done.map((button) => { const at = button.getBoundingClientRect(); const hit = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2); return button.contains(hit); }),
      warned: /could not refresh every panel/.test(box.innerText),
    };
  });
  check(seen.times === 1, `${label}: "Upgrade complete." once in the dialog`, String(seen.times));
  check(!seen.toasts.length, `${label}: no notice over the dialog`, seen.toasts.join(' | '));
  check(seen.reached.length === 2 && seen.reached.every(Boolean), `${label}: a press on Done reaches Done`, JSON.stringify(seen.reached));
  check(seen.warned === failing, `${label}: the dialog ${failing ? 'says' : 'does not say'} a panel did not refresh`);
  await shot(page, `upgrade-${failing ? 'refresh-failed' : 'saved'}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe upgrade says it saved once, and Done is in the clear.');
