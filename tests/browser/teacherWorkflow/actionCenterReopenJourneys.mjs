// THE ACTION CENTER, REOPENED (the owner, 2026-11-28: "the action center needs
// to be super quick and responsive").
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/actionCenterReopenJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5188;
//    PLAYWRIGHT_MODULE=<path to playwright/index.mjs> and CHROMIUM_PATH=<chrome>
//    when the defaults are not installed; VIEWPORTS=1440x900,390x844.)
//
// The real App.jsx with `firebase/*` replaced by the in-memory fakes, and the
// full Algebra II Period 3 roster (`fullClass=1`), so Grade Export has rows.
// Live on 2026-11-29 every return to the Action Center waited 9-10 s for its
// grade exports with an empty table that said "No open actions match these
// filters.", and every move between two screens that need every student's
// records read all of them again.
//
//   R1  First open, from Home: whenever it shows no rows yet it says grade
//       exports are being checked, and it never says "No open actions…"
//       (either sentence) before its grade-export rows come.
//   R2  Back to Home and in again: the same rows are on the screen the moment
//       it opens, under "Updating grade exports…"; then the same rows, checked.
//   R3  Grade Export -> Grades -> Action Center -> Students: the one listener
//       on every student's grades (useTeacherRosterData's, the only listener
//       on the grades collection itself; screens follow grades/<id> paths)
//       is opened once, not once per screen. Checked on the harness built as production
//       (vite.production.config.mjs, served by scripts/serve-static-spa.mjs;
//       TEACHER_HARNESS_ORIGIN at it). The dev server renders under
//       StrictMode, which runs the app's mount effects again each time a
//       screen that suspended shows again (sign-in's roster fetch among
//       them), so there the count is reported, not checked
//       (sessionReadsProbe.mjs does the same).
//
// At each size: nothing scrolls the page sideways, and no page error.
// Exit code 1 on any finding. Screenshots in
// tests/browser/artifacts/actionCenterReopen/ (git-ignored).

import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { watchUnimplementedCallables } from './journeyChecks.mjs';
import { describeStop, keepStopPicture } from './journeyStop.mjs';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const ARTIFACTS = path.join(repo, 'tests/browser/artifacts/actionCenterReopen');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const BASE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const VIEWPORTS = (process.env.VIEWPORTS || '1440x900,390x844')
  .split(',').map((entry) => entry.split('x').map(Number)).map(([width, height]) => ({ width, height }));

rmSync(ARTIFACTS, { recursive: true, force: true });
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const passed = [];
const squash = (value) => String(value || '').replace(/\s+/g, ' ').trim();
const expect = (journey, condition, detail) => {
  if (!condition) findings.push({ journey, detail });
  return Boolean(condition);
};
const settle = (page, ms = 600) => page.waitForTimeout(ms);
const shot = (page, name) => page.screenshot({ path: path.join(ARTIFACTS, `${name}-${page.viewportSize().width}.png`), fullPage: false }).catch(() => {});
const sidebar = async (page, name) => {
  const nav = page.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}(\\s*\\(\\d+\\))?$`) }).first();
  if (!(await nav.isVisible().catch(() => false))) {
    // A phone keeps the sidebar behind its menu button.
    const menu = page.getByRole('button', { name: /menu|navigation/i }).first();
    if (await menu.isVisible().catch(() => false)) { await menu.click(); await settle(page, 400); }
  }
  await nav.click();
};

// Watches the Action Center from before the click that opens it: what the
// screen showed the first time its heading was in the page, and whether it
// ever said there was nothing while grade exports were being checked.
const watchOpening = (page) => page.evaluate(() => {
  const read = () => {
    const heading = document.getElementById('teacher-action-heading');
    if (!heading) return null;
    const section = heading.closest('section');
    const status = section.querySelector('[data-action-grade-exports-loading]');
    const none = [...section.querySelectorAll('p')].some((p) => /No open actions match these filters|No open actions to show right now/.test(p.textContent));
    const rows = [...section.querySelectorAll('[aria-label="Teacher actions"] tbody tr')]
      .map((row) => [...row.children].slice(1, 3).map((cell) => cell.textContent.replace(/\s+/g, ' ').trim()).join(' | '));
    return { checking: status ? status.textContent.trim() : '', none, rows };
  };
  // first: the screen when its heading first appeared. none: it said "No open
  // actions…", either sentence, at some point. unexplained: no rows and no word of checking.
  const seen = { first: null, none: false, unexplained: false };
  window.__mmActionCenterOpening = seen;
  const observer = new MutationObserver(() => {
    const now = read();
    if (!now) return;
    seen.first ??= now;
    if (now.none) seen.none = true;
    if (!now.rows.length && !now.checking) seen.unexplained = true;
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  window.__mmStopWatchingActionCenter = () => observer.disconnect();
});
const openActionCenter = async (page) => {
  await watchOpening(page);
  await sidebar(page, 'Action Center');
  await page.locator('#teacher-action-heading').waitFor({ timeout: 30000 });
  await page.waitForFunction(() => !document.querySelector('[data-action-grade-exports-loading]'), null, { timeout: 60000 });
  await settle(page, 300);
  return page.evaluate(() => {
    window.__mmStopWatchingActionCenter?.();
    const section = document.getElementById('teacher-action-heading').closest('section');
    const rows = [...section.querySelectorAll('[aria-label="Teacher actions"] tbody tr')]
      .map((row) => [...row.children].slice(1, 3).map((cell) => cell.textContent.replace(/\s+/g, ' ').trim()).join(' | '));
    return { ...window.__mmActionCenterOpening, rows };
  });
};
const gradeRows = (rows) => rows.filter((row) => /Upload grade package|Prepare grade export/.test(row));
// Listeners opened on the grades collection itself: the full-records one.
const gradesListens = (page) => page.evaluate(() => window.__mmHarnessStore.stats().subscriptions.grades || 0);

// The dev server serves its client and main.jsx as modules of their own
// (main.jsx with ?t= once a file changed); a build serves neither.
let devBuild = true;

const run = async (page) => {
  devBuild = await page.evaluate(() => Boolean(document.querySelector('script[type="module"][src^="/@vite/client"], script[type="module"][src^="/src/main.jsx"]')));
  // R1: the first opening, from Home.
  const first = await openActionCenter(page);
  await shot(page, 'r1-first-open');
  const checked = gradeRows(first.rows);
  expect('R1', checked.length >= 5, `grade-export rows once checked (${checked.length})`);
  expect('R1', !first.unexplained, 'whenever it shows no rows yet, it says grade exports are being checked');
  expect('R1', !first.none, 'it never says "No open actions to show right now." or "No open actions match these filters." before its grade-export rows come');

  // R2: back to Home, and in again.
  await sidebar(page, 'Home');
  await page.locator('#teacher-action-heading').waitFor({ state: 'detached', timeout: 30000 });
  await settle(page, 800);
  const again = await openActionCenter(page);
  await shot(page, 'r2-reopened');
  const shownAtOnce = gradeRows(again.first?.rows || []);
  expect('R2', /Updating grade exports…/.test(again.first?.checking || ''), `it says the grade exports are being updated as it opens (it showed "${again.first?.checking}")`);
  expect('R2', shownAtOnce.length === checked.length && shownAtOnce.every((row, index) => row === checked[index]), `last time's ${checked.length} grade-export rows are there the moment it opens (${shownAtOnce.length} were)`);
  expect('R2', !again.none && !again.unexplained, 'it never shows an empty Action Center while updating');
  const rechecked = gradeRows(again.rows);
  expect('R2', rechecked.length === checked.length && rechecked.every((row, index) => row === checked[index]), `then the same rows, checked (${rechecked.length} of ${checked.length})`);

  // R3: four screens that need every student's records, one listener.
  await sidebar(page, 'Grade Export');
  await page.waitForFunction(() => /Grade Export/.test(document.querySelector('main h2, main h1')?.textContent || document.body.innerText), null, { timeout: 30000 });
  await settle(page, 1500);
  const opened = await gradesListens(page);
  for (const screen of ['Grades', 'Action Center', 'Students']) {
    await sidebar(page, screen);
    await settle(page, 1500);
  }
  const afterMoves = await gradesListens(page);
  const reopened = `moving Grade Export -> Grades -> Action Center -> Students opened the full-records grades listener ${afterMoves - opened} more time(s) (${opened} before)`;
  if (devBuild) console.log(`[R3] development build, not checked: ${reopened}`);
  else expect('R3', opened >= 1 && afterMoves === opened, `${reopened}, not 0`);

  const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth);
  expect('R3', overflow <= 1, `no sideways scrolling at ${page.viewportSize().width}px (${overflow}px)`);
};

for (const viewport of VIEWPORTS) {
  const context = await newSchoolContext(browser, { viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const unimplemented = watchUnimplementedCallables(page);
  const label = `action-center-reopen@${viewport.width}`;
  const before = findings.length;
  try {
    await page.goto(`${BASE}?reset=1&fullClass=1`, { waitUntil: 'domcontentloaded' });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    await settle(page, 800);
    await run(page);
    expect(label, !unimplemented().length, `reached a callable the harness does not implement: ${unimplemented().join(', ')}`);
  } catch (error) {
    const where = await page.locator('main').innerText({ timeout: 2000 }).catch(() => '(no main)');
    findings.push({ journey: label, detail: `${describeStop(error, import.meta.url)} | ${await keepStopPicture(page, path.join(ARTIFACTS, `stopped-${page.viewportSize().width}.png`), { repo })} — ${squash(where).slice(0, 400)}` });
  }
  errors.forEach((message) => findings.push({ journey: label, detail: `page error: ${message}` }));
  if (findings.length === before) passed.push(label);
  await context.close();
}
await browser.close();

console.log(`passed: ${passed.join(', ') || 'none'}`);
if (findings.length) {
  console.log(`\n${findings.length} finding(s):`);
  findings.forEach(({ journey, detail }) => console.log(`  [${journey}] ${detail}`));
  process.exit(1);
}
console.log('All Action Center reopen journeys passed.');
