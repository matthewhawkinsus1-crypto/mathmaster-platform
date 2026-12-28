// THE PRACTICE PASS IN TEAMS: THE TEACHER'S CONTROL IN GRADE EXPORT (owner 2026-12-04).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs --port 5191 &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5191 node tests/browser/teacherWorkflow/practicePassTeamsJourneys.mjs
//
// The real App.jsx with `firebase/*` replaced by the in-memory fakes; the
// callable runs the real pure server module
// (functions/shared/teamsPracticePass.mjs).
//
//   P1  Link Period 1 to TEAMS and open its TEAMS gradebook: "Practice Passes
//       in ..." shows 100 and 3 per marking period (the defaults), with
//       nothing stored yet.
//   P2  Choose "Excused": one request, the class stores practicePassGrade
//       'excused', and the notice says a 100 already in TEAMS stays.
//   P3  Choose 5 passes: the class stores practicePassLimit 5 and keeps the
//       grade choice; back to 100 says passes already used are included.
//   P4  Classes workspace → the class's rewards → "Practice Passes": the limit
//       is there for every class, and saving 2 stores it and nothing else.
//
// At each size: nothing scrolls the page sideways, and no page error.
// Exit code 1 on any finding. Screenshots in
// tests/browser/artifacts/practicePassTeams/ (git-ignored).

import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { watchUnimplementedCallables } from './journeyChecks.mjs';
import { describeStop, keepStopPicture } from './journeyStop.mjs';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const ARTIFACTS = path.join(repo, 'tests/browser/artifacts/practicePassTeams');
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

const CLASS = 'c-alg1-p1';
const SECTION = '15001/01';

const findings = [];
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
    const menu = page.getByRole('button', { name: /menu|navigation/i }).first();
    if (await menu.isVisible().catch(() => false)) { await menu.click(); await settle(page, 400); }
  }
  await nav.click();
  await settle(page, 1500);
};
const classState = (page) => page.evaluate((id) => JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).find(([key]) => key === `teamsSyncClasses/${id}`)?.[1] || null, CLASS);
const calls = (page) => page.evaluate(() => window.__mmHarness.calls.filter((call) => call.name === 'setTeamsSyncPracticePass').length);
const card = (page) => page.locator(`[data-teams-sync-class="${CLASS}"]`);

const run = async (page) => {
  // P1 ------------------------------------------------------------------------
  await sidebar(page, 'Grade Export');
  const panel = page.locator('[data-teams-sync-panel]');
  await panel.waitFor({ timeout: 30000 });
  if (!(await page.evaluate(() => document.querySelector('[data-teams-sync-panel]')?.open === true))) await panel.locator('summary').first().click();
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).waitFor();
  await page.waitForFunction((id) => !/Checking…/.test(document.querySelector(`[data-teams-sync-class="${id}"]`)?.innerText || 'Checking…'), CLASS, { timeout: 20000 });
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).fill(SECTION);
  await card(page).getByRole('button', { name: 'Save sections' }).click();
  await card(page).getByText(`Linked to TEAMS ${SECTION}.`).waitFor({ timeout: 10000 });
  const mirror = card(page).locator('[data-teams-sync-mirror]');
  await mirror.waitFor({ timeout: 10000 });
  await mirror.locator('summary').first().click();
  const setting = card(page).locator(`[data-teams-practice-pass="${CLASS}"]`);
  await setting.waitFor({ timeout: 30000 });
  await setting.scrollIntoViewIfNeeded();
  const grade = setting.getByRole('combobox', { name: 'A used Practice Pass gives' });
  const limit = setting.getByRole('combobox', { name: 'Passes a student may use' });
  expect('P1', (await grade.inputValue()) === 'hundred', `100 is the default (${await grade.inputValue()})`);
  expect('P1', (await limit.inputValue()) === '3', `3 per marking period is the default (${await limit.inputValue()})`);
  const stored = await classState(page);
  expect('P1', stored?.practicePassGrade === undefined && stored?.practicePassLimit === undefined, 'nothing is stored until the teacher chooses');
  expect('P1', /MathMaster and Google Classroom still show the Practice as excused/.test(squash(await setting.innerText())), 'the control says what does not change');
  await shot(page, 'P1-default');

  // P2 ------------------------------------------------------------------------
  const before = await calls(page);
  await grade.selectOption('excused');
  await setting.getByRole('status').filter({ hasText: /^Saved\./ }).waitFor({ timeout: 10000 });
  const saved = squash(await setting.getByRole('status').innerText());
  expect('P2', /sends no grade to TEAMS/.test(saved) && /A 100 already in TEAMS stays there until you clear it in TEAMS/.test(saved), `the notice says what excused means (${saved})`);
  expect('P2', (await calls(page)) === before + 1, 'one request');
  expect('P2', (await classState(page))?.practicePassGrade === 'excused', 'the class stores "excused"');
  expect('P2', (await grade.inputValue()) === 'excused', 'the control shows it');
  await shot(page, 'P2-excused');

  // P3 ------------------------------------------------------------------------
  await limit.selectOption('5');
  await setting.getByRole('status').filter({ hasText: /5 in one marking period/ }).waitFor({ timeout: 10000 });
  let state = await classState(page);
  expect('P3', state?.practicePassLimit === 5 && state?.practicePassGrade === 'excused', `the limit is stored and the grade choice kept (${state?.practicePassLimit}, ${state?.practicePassGrade})`);
  await grade.selectOption('hundred');
  await setting.getByRole('status').filter({ hasText: /puts 100 on that Practice in TEAMS/ }).waitFor({ timeout: 10000 });
  const back = squash(await setting.getByRole('status').innerText());
  expect('P3', /passes already used/.test(back), `going back to 100 says passes already used are included (${back})`);
  state = await classState(page);
  expect('P3', state?.practicePassGrade === 'hundred' && state?.practicePassLimit === 5, 'both are stored');
  expect('P3', Array.isArray(state?.sections) && state.sections.length === 1, 'the link to TEAMS is untouched');
  await shot(page, 'P3-hundred');
  // After a reload the saved choice is what shows.
  // (Not page.reload(): the address still carries ?reset=1, which empties the harness.)
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await sidebar(page, 'Grade Export');
  await page.locator('[data-teams-sync-panel]').waitFor({ timeout: 30000 });
  if (!(await page.evaluate(() => document.querySelector('[data-teams-sync-panel]')?.open === true))) await page.locator('[data-teams-sync-panel]').locator('summary').first().click();
  await card(page).locator('[data-teams-sync-mirror]').waitFor({ timeout: 20000 });
  if (!(await page.evaluate((id) => document.querySelector(`[data-teams-sync-class="${id}"] [data-teams-sync-mirror]`)?.open === true, CLASS))) await card(page).locator('[data-teams-sync-mirror]').locator('summary').first().click();
  await setting.waitFor({ timeout: 30000 });
  expect('P3', (await limit.inputValue()) === '5' && (await grade.inputValue()) === 'hundred', 'the saved setting shows after a reload');
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect('P3', sideways <= 1, `the page does not scroll sideways (${sideways}px)`);
  // P4 ------------------------------------------------------------------------
  // The limit applies in every class (decision C), so it is also under the
  // class's rewards in the Classes workspace (review of #690 (2), finding 7).
  // Period 5 is not linked to TEAMS.
  await sidebar(page, 'Classes');
  await page.getByText('Algebra I — Period 5', { exact: true }).first().click();
  await settle(page, 1200);
  const own = page.locator('[data-qa="practice-pass-limit"]');
  await own.waitFor({ timeout: 30000 });
  await own.scrollIntoViewIfNeeded();
  const ownClass = await own.getAttribute('data-practice-pass-limit');
  const ownLimit = own.getByRole('combobox', { name: 'Passes a student may use' });
  await ownLimit.waitFor({ timeout: 20000 });
  const storedBefore = await page.evaluate((id) => JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).find(([key]) => key === `teamsSyncClasses/${id}`)?.[1] || null, ownClass);
  expect('P4', (await ownLimit.inputValue()) === String(storedBefore?.practicePassLimit ?? 3), `it shows the class's limit (${await ownLimit.inputValue()})`);
  await ownLimit.selectOption('2');
  await own.getByRole('status').filter({ hasText: /^Saved\./ }).waitFor({ timeout: 10000 });
  const storedAfter = await page.evaluate((id) => JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).find(([key]) => key === `teamsSyncClasses/${id}`)?.[1] || null, ownClass);
  expect('P4', storedAfter?.practicePassLimit === 2, `the class stores the limit (${storedAfter?.practicePassLimit})`);
  expect('P4', storedAfter?.practicePassGrade === storedBefore?.practicePassGrade, 'what a pass gives in TEAMS is untouched');
  expect('P4', ownClass !== CLASS && !(storedAfter?.sections || []).length, `a class not linked to TEAMS (${ownClass})`);
  expect('P4', /2 Practice Passes in one marking period/.test(squash(await own.getByRole('status').innerText())), 'the notice says the new limit');
  await shot(page, 'P4-classes-limit');
  const sidewaysHere = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect('P4', sidewaysHere <= 1, `the page does not scroll sideways (${sidewaysHere}px)`);
};

for (const viewport of VIEWPORTS) {
  const context = await newSchoolContext(browser, { viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const unimplemented = watchUnimplementedCallables(page);
  const label = `practice-pass-teams@${viewport.width}`;
  try {
    await page.goto(`${BASE}?reset=1`, { waitUntil: 'domcontentloaded' });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    await settle(page, 800);
    await run(page);
    expect(label, !unimplemented().length, `reached a callable the harness does not implement: ${unimplemented().join(', ')}`);
  } catch (error) {
    findings.push({ journey: label, detail: `${describeStop(error, import.meta.url)} | ${await keepStopPicture(page, path.join(ARTIFACTS, `stopped-${page.viewportSize().width}.png`), { repo })}` });
  }
  expect(label, !errors.length, `page errors: ${errors.join(' | ')}`);
  await context.close();
}
await browser.close();

if (findings.length) {
  console.error(`practicePassTeamsJourneys: ${findings.length} finding(s)`);
  findings.forEach((finding) => console.error(`  [${finding.journey}] ${finding.detail}`));
  process.exit(1);
}
console.log(`practicePassTeamsJourneys: every check passed at ${VIEWPORTS.map((viewport) => `${viewport.width}x${viewport.height}`).join(', ')}`);
