// MAKE-UP RULES WITH SEVERAL OPTIONS in Grade Export (make-up rules phase 3),
// in the REAL App over the in-memory Firebase fakes, signed in as the
// synthetic teacher, with `&gradeExport=scale` (one teacher's real load:
// gradeExportScaleFixture.js). Grade Export's callables are the harness's
// (fakeFunctions.js), which run the server's own module for make-up rules.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/teamsMakeupRulesJourneys.mjs
//
// On a desktop (1440×900) and a phone (390×844):
//
//   choose    a make-up for the first TEAMS assignment, then "Add another
//             option": the row shows both, "How many are needed" appears at
//             "Any one of them", and the one-line summary says so.
//   need      "All of them": saved, and the summary says "the average of all 2".
//   also      the same make-up on a second TEAMS assignment: each row says
//             "Also makes up: <the other>".
//   stored    what the server stored is the plan's shape: two options, need
//             'all'.
//   remove    "Remove" on the second option: back to a one-option rule,
//             saved exactly as phase 1b saved it (no `need` but 1).
//   layout    nothing scrolls sideways.
//
// TEAMS_MAKEUP_SHOTS=<folder> saves screenshots. Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { GRADE_EXPORT_SCALE, gradeExportScaleReadback } from './gradeExportScaleFixture.js';
import { newSchoolContext } from './schoolClock.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale`;
const SHOTS = process.env.TEAMS_MAKEUP_SHOTS || '';
const CLASS = 'c-alg1-p1';
const DESKTOP = { name: 'desktop 1440×900', viewport: { width: 1440, height: 900 } };
const PHONE = { name: 'phone 390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
  return Boolean(ok);
};
const flat = (text) => String(text || '').replace(/\s+/g, ' ').trim();
const shot = async (page, name, options = {}) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`), ...options });
};

for (const device of [DESKTOP, PHONE]) {
  const tag = device === DESKTOP ? 'desktop' : 'phone';
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const callable = (name, data) => page.evaluate(([callableName, payload]) => window.__mmHarness.call(callableName, payload), [name, data]);
  const stored = () => page.evaluate((id) => window.__mmHarnessStore.get(`teamsSyncClasses/${id}`)?.makeupRules || {}, CLASS);

  await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 180000 }).catch(() => {});
  await page.locator('nav, aside, body').first().waitFor();
  await callable('setTeamsSyncSections', { classId: CLASS, sections: GRADE_EXPORT_SCALE.teamsSections[CLASS] });
  // Grade Export (on a phone the menu may be folded away).
  const nav = page.locator('nav, aside').getByRole('button', { name: /^Grade Export(\s*\(\d+\))?$/ }).first();
  if (!(await nav.isVisible().catch(() => false))) await page.getByRole('button', { name: /menu/i }).first().click().catch(() => {});
  await nav.click();
  await page.locator('.tw-export-row').first().waitFor({ timeout: 120000 });
  await page.locator('[data-teams-sync-panel] > summary').click();
  const card = page.locator(`[data-teams-sync-class="${CLASS}"]`);
  await card.waitFor();
  await page.waitForFunction((id) => !/Checking…/.test(document.querySelector(`[data-teams-sync-class="${id}"]`)?.innerText || 'Checking…'), CLASS, { timeout: 120000 });
  // The class's grades go to the sync, then TEAMS is read (a Preview).
  await card.getByRole('button', { name: 'Send now' }).click();
  await card.getByText(/^Sent \d+ lesson section/).waitFor({ timeout: 120000 });
  const studentIds = await page.evaluate((id) => window.__mmHarnessStore.paths('grades/')
    .filter((entry) => entry.split('/').length === 2 && window.__mmHarnessStore.get(entry).classId === id)
    .map((entry) => entry.split('/')[1]).sort(), CLASS);
  const readbacks = Object.fromEntries(GRADE_EXPORT_SCALE.teamsSections[CLASS].map((sectionRef) => [sectionRef, gradeExportScaleReadback({ classId: CLASS, sectionRef, studentIds })]));
  await callable('teamsSyncStep', { classId: CLASS, readbacks, dryRun: true });

  await card.locator('[data-teams-sync-mirror] > summary').click();
  const mirror = page.locator(`[data-teams-gradebook-mirror="${CLASS}"]`);
  await mirror.locator('[data-teams-makeups]').waitFor({ timeout: 120000 });
  const rows = mirror.locator('[data-teams-makeups] > ul > li');
  const first = rows.nth(0);
  const second = rows.nth(1);
  const nameOf = async (row) => flat(await row.locator('label .tw-strong').first().innerText());
  const firstName = await nameOf(first);
  const secondName = await nameOf(second);
  const saved = async (pattern) => mirror.getByText(pattern).first().waitFor({ timeout: 60000 }).then(() => true).catch(() => false);

  // Choose the make-up, then add another option.
  const workSelect = first.locator('select').first();
  const choices = await workSelect.locator('option').evaluateAll((options) => options.map((option) => ({ value: option.value, label: option.textContent })).filter((option) => option.value && !option.value.startsWith('__')));
  const [workA, workB] = choices;
  await workSelect.selectOption(workA.value);
  check(await saved(/Saved\. The make-up for/), `${device.name}: a make-up is chosen and saved`);
  await first.locator('[data-teams-makeup-add]').click();
  await first.getByRole('combobox', { name: `Another option for ${firstName}` }).selectOption(workB.value);
  check(await saved(/Saved\. Raises .* to the best score, at most 70, once a student finishes any one of/), `${device.name}: a second option is saved as "any one"`);
  await first.locator('[data-teams-makeup-need-choice]').waitFor();
  const needLabels = await first.locator('[data-teams-makeup-need-choice] option').allInnerTexts();
  check(needLabels.join(' | ') === 'Any one of them | All of them', `${device.name}: "How many are needed" offers any one or all`, needLabels.join(' | '));
  check(await first.locator('[data-teams-makeup-option]').count() === 2, `${device.name}: the row shows both options`);
  await first.locator('[data-teams-makeup-need-choice]').selectOption('all');
  check(await saved(/Saved\. Raises .* to the average of all 2, at most 70, once a student finishes every one:/), `${device.name}: "All of them" is saved`);
  const summary = flat(await first.locator('[data-teams-makeup-summary]').innerText());
  check(summary === `Raises ${firstName} to the average of all 2, at most 70, once a student finishes every one: ${workA.label} and ${workB.label}.`, `${device.name}: the one-line summary says what the rule does`, summary);
  const rule = Object.values(await stored()).find((entry) => entry.options?.length === 2);
  check(rule && rule.need === 'all' && rule.options.map((entry) => entry.assignmentId).join() === `${workA.value},${workB.value}` && rule.cap === 70 && rule.effect === 'raise', `${device.name}: the server stored the plan's shape`, JSON.stringify(rule));

  // One make-up for a second TEAMS assignment.
  await second.locator('select').first().selectOption(workA.value);
  check(await saved(new RegExp(`Saved\\. The make-up for ${secondName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)), `${device.name}: the same make-up on a second TEAMS assignment`);
  const also = flat(await first.locator('[data-teams-makeup-also]').innerText().catch(() => ''));
  check(also.startsWith(`Also makes up: ${secondName}.`), `${device.name}: the first says "Also makes up" the second`, also);
  const alsoBack = flat(await second.locator('[data-teams-makeup-also]').innerText().catch(() => ''));
  check(alsoBack.startsWith(`Also makes up: ${firstName}.`), `${device.name}: and the second names the first`, alsoBack);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${device.name}: nothing scrolls sideways`);
  await first.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -80));
  await shot(page, `teacher-makeup-${tag}`);
  // The row itself, which can be taller than a phone's screen: through the helper, so touch stays on.
  if (SHOTS) await screenshotKeepingTouch(first, { path: path.join(SHOTS, `teacher-makeup-row-${tag}.png`) });

  // Remove the second option: back to one, saved as phase 1b saved it.
  await first.getByRole('button', { name: new RegExp(`^Remove .* from the make-up for `) }).nth(1).click();
  check(await saved(/Saved\. The make-up for .* It can raise a grade up to 70\./), `${device.name}: removing an option leaves a one-option make-up`);
  const one = Object.values(await stored()).filter((entry) => entry.options?.[0]?.assignmentId === workA.value);
  check(one.length >= 2 && one.every((entry) => entry.options.length === 1 && entry.need === 1), `${device.name}: stored with one option and need 1, as before`, JSON.stringify(one.map((entry) => [entry.options.length, entry.need])));
  check(await first.locator('[data-teams-makeup-need-choice]').count() === 0, `${device.name}: and "How many are needed" is gone`);
  await context.close();
}

await browser.close();
if (failures.length) {
  console.log(`\nteamsMakeupRulesJourneys: ${failures.length} failed`);
  failures.forEach((failure) => console.log(`  - ${failure}`));
  process.exit(1);
}
console.log('\nteamsMakeupRulesJourneys: all passed');
