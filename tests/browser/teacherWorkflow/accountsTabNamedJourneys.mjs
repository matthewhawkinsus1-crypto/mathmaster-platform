// CLASSES & ROSTERS SENDS AN ADMINISTRATOR TO A TAB THAT IS THERE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/accountsTabNamedJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Two lines on the Classes & rosters tab said "under Sign-in access". No tab has
// that name: it is "Accounts & sign-in". Here: each tab the page names is one of
// the tabs beside it.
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

const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
const page = await context.newPage();
page.on('pageerror', (error) => failures.push(`page error ${error.message}`));
await page.goto(`${PAGE}?reset=1&rootAdmin=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.getByRole('button', { name: /^Administration$/ }).first().click({ timeout: 90000 });
const tabs = page.getByRole('tablist', { name: 'Administration sections' });
await tabs.waitFor({ timeout: 60000 });
const names = (await tabs.getByRole('tab').allInnerTexts()).map((name) => name.trim());
const note = page.getByText(/Permanent deletion lives with/);
await note.waitFor({ timeout: 30000 });
await note.scrollIntoViewIfNeeded();
const said = (await note.innerText()).match(/under (.+?), and/)?.[1];
check(names.includes(said), 'the tab it names is a tab', `"${said}" is not one of ${names.join(' | ')}`);
check(!/Sign-in access/.test(await page.locator('main').last().innerText()), 'the old name is gone');
await shot(page, 'accounts-tab');

// What a listed teacher sees, in the owner's words (Q425). The list keeps a
// revoked teacher, so the words must not say everyone on it can sign in.
await page.evaluate(() => {
  window.__mmHarnessStore.set('teacherDirectory/first@harness.example', { active: true });
  window.__mmHarnessStore.set('teacherDirectory/second@harness.example', { active: false });
});
await tabs.getByRole('tab', { name: /Accounts/ }).click();
const section = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Teacher accounts', exact: true }) }).last();
await section.getByText('second@harness.example').waitFor({ timeout: 30000 });
const words = (await section.locator('p').first().innerText()).replace(/\s+/g, ' ').trim();
check(words === 'Each teacher listed here can sign in, unless marked Revoked. A teacher sees the roster, grades and work of their own students, and the lessons other teachers have made. Only the root administrator sees every student.', 'Teacher accounts says what a listed teacher sees', words);
check(await section.getByText('Revoked', { exact: true }).count() === 1, 'one teacher listed is marked Revoked');
await section.scrollIntoViewIfNeeded();
await shot(page, 'teacher-accounts');
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nEvery tab the page names is there.');
