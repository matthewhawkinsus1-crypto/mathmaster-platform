// "y =" STANDS BESIDE ITS ANSWER BOX.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/labelBesideItsBoxJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// On an equation question the "y =" stood at the far left of the row and its answer
// box in the middle: the box's own automatic margins took the space between them.
// Here, on a laptop, a tablet and a phone: the two are close together, the box is
// as wide as it was, and nothing runs off the screen.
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

for (const [label, width, height] of [['laptop', 1366, 768], ['small-laptop', 1024, 768], ['tablet', 820, 1180], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1&questions=real&as=student&studentId=910002`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByRole('button', { name: /^(Continue|Start assignment)$/ }).first().click({ timeout: 90000 });
  const back = page.getByRole('button', { name: 'Previous question' }).first();
  await back.waitFor({ timeout: 60000 });
  for (let i = 0; i < 8 && !(await page.getByText('Solve 2y = 10 for y.').first().isVisible()); i += 1) { if (await back.isEnabled()) await back.click(); await page.waitForTimeout(700); }
  const field = page.locator('math-field').first();
  await field.waitFor({ timeout: 60000 });
  await page.waitForTimeout(1200);
  const at = await page.evaluate(() => {
    const input = document.querySelector('math-field');
    const row = input.closest('.mathmaster-math-input-row');
    let node = row.parentElement;
    while (node && !/y\s*=/.test(node.parentElement.textContent.slice(0, 40)) ) node = node.parentElement;
    const name = [...node.parentElement.children].find((child) => !child.contains(input));
    const box = (item) => { const { left, right, top, bottom, width: wide } = item.getBoundingClientRect(); return { left, right, top, bottom, wide }; };
    return { name: box(name), said: name.textContent.trim(), row: box(row), page: document.documentElement.scrollWidth };
  });
  const sameLine = at.name.bottom > at.row.top && at.name.top < at.row.bottom;
  const gap = at.row.left - at.name.right;
  check(/^y\s*=/.test(at.said), `${label}: the "y =" is there`, at.said);
  if (sameLine) check(gap >= 0 && gap <= 24, `${label}: it stands beside its box`, `${Math.round(gap)} pixels apart`);
  else check(at.row.top - at.name.bottom <= 24 && Math.abs((at.name.left + at.name.right) / 2 - (at.row.left + at.row.right) / 2) < 30, `${label}: it stands over its box`, JSON.stringify(at));
  check(at.row.wide >= Math.min(540, width * 0.6), `${label}: the box is as wide as it was`, `${Math.round(at.row.wide)} pixels`);
  check(at.page <= width, `${label}: nothing runs off the screen`, `${at.page} pixels`);
  await shot(page, `label-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe label stands beside its box.');
