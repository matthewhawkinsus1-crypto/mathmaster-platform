// GRADE EXPORT SAYS WHAT THE FILES ARE FOR (polish walk, row 378; owner, Q293).
// In the real App (in-memory Firebase, synthetic school), as its teacher.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/gradeExportWordsJourneys.mjs
//
//   the opening words   say "files for the district's gradebook (TEAMS format)",
//                       and no company's name
// Laptop and phone. Exits non-zero on any failure. Pictures: SHOTS.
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
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const open = async (page, tab) => {
  const button = page.getByRole('button', { name: new RegExp(`${tab}$`) }).filter({ visible: true });
  // A phone keeps the sidebar behind its menu button.
  const menu = page.locator('button[aria-expanded="false"]').filter({ hasText: /☰|Menu/i, visible: true });
  await button.or(menu).first().waitFor({ timeout: 30_000 });
  if (!await button.count()) await menu.first().click();
  await button.first().click();
};

for (const { name, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 768 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const context = await newSchoolContext(browser, device);
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  await open(page, 'Grade Export');
  const sentence = page.getByText(/^Final grades as /).first();
  await sentence.waitFor({ state: 'attached', timeout: 60000 });
  const words = (await sentence.evaluate((element) => { element.closest('details')?.setAttribute('open', ''); return element.innerText; })).replace(/\s+/g, ' ').trim();
  check(words.startsWith("Final grades as files for the district's gradebook (TEAMS format): one folder per lesson with separate two-column CSVs for Warm-Up, Classwork, Practice and DOL."), `${name}: the opening sentence`, words);
  check(!/Frontline/i.test(await page.locator('main').first().innerText()), `${name}: no company is named`);
  await sentence.scrollIntoViewIfNeeded();
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `export-words-${name}.png`) });
  await context.close();
}

await browser.close();
if (failures.length) { console.error(`\n${failures.length} check(s) failed.`); process.exit(1); }
console.log('\nThe words of Grade Export: all checks pass.');
