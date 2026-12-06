// MAKE-UPS WITH SEVERAL OPTIONS on the student's "My TEAMS grade" (make-up
// rules phase 3), in the REAL App (in-memory Firebase). getMyTeamsGrades is
// answered by the server's own rules (`&teamsGrades=makeupSet`,
// tests/platform/fixtures/myTeamsMakeupSet.mjs): "any one" of two make-ups on
// Quiz 3, "all" of three on Quiz 4 with one already done.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/teamsMakeupSetJourneys.mjs
//
// On a Chromebook (1440×900) and a phone (390×844):
//
//   card      Quiz 3 says "Finish 1 more of these to raise Quiz 3 (up to
//             70): … or …", Quiz 4 "Finish 2 more of these … Done: …"; each
//             option still open is a button that opens that work.
//   steps     each set is ONE step, "Make-up for Quiz 3", saying the same
//             sentence; no single option is claimed to raise it alone.
//   whatIf    the set's box takes the score expected on EACH open option
//             (review of #727); 95 is sent as a score for that step, and
//             the answer is the server's (put with the ones done, held to 70).
//   layout    nothing scrolls sideways; controls are 44px; axe finds no
//             WCAG 2.1 A/AA violation, light or dark.
//
// TEAMS_SET_SHOTS=<folder> saves screenshots. Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';
import { TEAMS_SET_NAMES as NAMES } from '../../platform/fixtures/myTeamsMakeupSet.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.TEAMS_SET_SHOTS || '';
const STUDENT = '910002';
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

const openGrades = async (device, { colorScheme = 'light' } = {}) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades: 'makeupSet' });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.getByRole('link', { name: /^Grades\b/ }).first().click();
  await page.getByRole('heading', { name: 'My Grades' }).waitFor({ timeout: 60000 });
  await page.locator('[data-teams-grade]').waitFor({ timeout: 30000 });
  await page.waitForTimeout(500);
  return { context, page };
};
const item = (page, name) => page.locator('[data-teams-item]').filter({ has: page.getByText(name, { exact: true }) }).first();
const smallControls = (locator) => locator.locator('button, select, input:not([type="checkbox"])').evaluateAll((controls) => controls
  .map((control) => ({ label: (control.getAttribute('aria-label') || control.textContent || '').trim().slice(0, 40), box: control.getBoundingClientRect() }))
  .filter(({ box }) => box.height > 0 && box.height < 44)
  .map(({ label, box }) => `${label} ${Math.round(box.width)}×${Math.round(box.height)}`));
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const shot = async (page, name, options = {}) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`), ...options });
};

const QUIZ3 = `Finish 1 more of these to raise Quiz 3 (up to 70): ${NAMES.practiceA} or ${NAMES.practiceB}.`;
const QUIZ4 = `Finish 2 more of these to raise Quiz 4 (up to 70): ${NAMES.practiceA}, ${NAMES.practiceB}. Done: ${NAMES.practiceC}.`;

for (const device of [DESKTOP, PHONE]) {
  const tag = device === DESKTOP ? 'desktop' : 'phone';
  const { context, page } = await openGrades(device);
  // The card.
  const quiz3 = item(page, 'Quiz 3');
  await quiz3.scrollIntoViewIfNeeded();
  check(flat(await quiz3.locator('[data-teams-raise]').innerText()) === QUIZ3, `${device.name}: Quiz 3 says "Finish 1 more of these" with the cap`, flat(await quiz3.locator('[data-teams-raise]').innerText()));
  check(flat(await item(page, 'Quiz 4').locator('[data-teams-raise]').innerText()) === QUIZ4, `${device.name}: Quiz 4 says 2 more, and which is done`, flat(await item(page, 'Quiz 4').locator('[data-teams-raise]').innerText()));
  const buttons = await quiz3.locator('[data-teams-action]').allInnerTexts();
  check(buttons.slice(0, 2).join(' | ') === `${NAMES.practiceA} | ${NAMES.practiceB}`, `${device.name}: each option still open is a button`, buttons.join(' | '));
  await shot(page, `student-card-${tag}`);

  // Next steps: one step per set.
  const steps = page.locator('[data-teams-step]');
  const stepTexts = (await steps.allInnerTexts()).map(flat);
  const set3 = stepTexts.find((entry) => entry.includes('Make-up for Quiz 3')) || '';
  check(set3.includes(QUIZ3), `${device.name}: the set is one step, saying the same sentence`, set3.slice(0, 200));
  check(!stepTexts.some((entry) => entry.startsWith(NAMES.practiceA)), `${device.name}: no single option is a step that claims to raise Quiz 3 alone`, stepTexts.map((entry) => entry.slice(0, 40)).join(' | '));
  const best = flat(await page.locator('[data-teams-best]').innerText());
  check(/You can still reach 76\./.test(best) && /Get to 70: 1 step/.test(best), `${device.name}: the best the student can reach is the server's`, best.slice(0, 120));
  await page.locator('[data-teams-next-steps]').scrollIntoViewIfNeeded();
  await shot(page, `student-steps-${tag}`);

  // The what-if by the set.
  await page.locator('[data-teams-what-if]').getByRole('button', { name: /What if I earn/ }).click();
  await page.locator('[data-teams-what-if-tool]').waitFor({ timeout: 30000 });
  const setBox = page.locator('[data-teams-what-if-box]').filter({ hasText: 'Make-up for Quiz 3' });
  check(await setBox.count() === 1, `${device.name}: the what-if has one box for the set`);
  const hint = flat(await setBox.innerText());
  check(/Type the score you expect on each of these make-ups you still finish, 0 to 100\. It is counted with the ones you have done, the way your teacher's rule counts them, and changes Quiz 3\. It can go up to 70\./.test(hint), `${device.name}: the box says what it takes, and the limit`, hint);
  await setBox.locator('input').fill('95');
  await page.locator('[data-teams-what-if-ask]').click();
  await page.locator('[data-teams-what-if-answer] strong').waitFor({ timeout: 30000 });
  const sent = await page.evaluate(() => (window.__mmTeamsGradesCalls || []).filter((call) => call.kind === 'whatIf').at(-1));
  const moveKey = sent ? Object.keys(sent.moves || {})[0] || '' : '';
  check(Boolean(sent) && moveKey.startsWith('makeupSet|') && sent.moves[moveKey] === 95, `${device.name}: 95 is sent as a score for the set`, JSON.stringify(sent));
  const answer = flat(await page.locator('[data-teams-what-if-answer]').innerText().catch(() => ''));
  // 0.6 × 80 + 0.4 × (70 + 45) / 2 = 71
  check(/\b71\b/.test(answer), `${device.name}: the answer is the server's, with Quiz 3 held to 70`, answer.slice(0, 160));
  await shot(page, `student-whatif-${tag}`);

  check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
  const small = await smallControls(page.locator('[data-teams-grade]'));
  check(!small.length, `${device.name}: every control is at least 44px tall`, small.join(', '));
  await settleForAudit(page);
  const audit = await auditAccessibility(page, { name: 'teams-makeup-set', viewport: `${device.name} light`, include: ['[data-teams-grade]'] });
  check(!audit.violations?.length, `${device.name}: axe finds no WCAG 2.1 A/AA violation (light)`, (audit.violations || []).map((entry) => entry.id).join(', '));
  await context.close();

  const dark = await openGrades(device, { colorScheme: 'dark' });
  await settleForAudit(dark.page);
  const darkAudit = await auditAccessibility(dark.page, { name: 'teams-makeup-set', viewport: `${device.name} dark`, include: ['[data-teams-grade]'] });
  check(!darkAudit.violations?.length, `${device.name}: axe finds no violation (dark)`, (darkAudit.violations || []).map((entry) => entry.id).join(', '));
  await item(dark.page, 'Quiz 3').scrollIntoViewIfNeeded();
  await shot(dark.page, `student-card-${tag}-dark`);
  await dark.context.close();
}

await browser.close();
if (failures.length) {
  console.log(`\nteamsMakeupSetJourneys: ${failures.length} failed`);
  failures.forEach((failure) => console.log(`  - ${failure}`));
  process.exit(1);
}
console.log('\nteamsMakeupSetJourneys: all passed');
