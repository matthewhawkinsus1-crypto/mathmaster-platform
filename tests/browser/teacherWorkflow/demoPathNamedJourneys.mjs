// THE DEMO SCHOOL NAMES THE SKILL.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/demoPathNamedJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// In the demo school a visitor opens a student's My Math Path. The session was
// headed "this skill" and labelled "LIVE · CLIENT ONLY · NO SERVER DATA", and its
// last screen spoke of servers and writes. Here: the skill's own name, and no
// programmer's label, from the first question to the last screen.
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
const open = async (page, name) => {
  const item = page.locator('nav, aside').getByRole('button', { name }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
};

const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
const page = await context.newPage();
page.on('pageerror', (error) => failures.push(`page error ${error.message}`));
await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
await open(page, /Demo Experience/);
await page.getByRole('navigation', { name: 'Demo teacher account sections' }).getByRole('button', { name: 'Students', exact: true }).click();
await page.getByRole('button', { name: /View as/ }).first().click();
await page.getByRole('navigation', { name: 'Demo student sections' }).getByRole('button', { name: 'My Math Path' }).click();
const skill = (await page.getByText('CURRENT PATH').locator('xpath=following-sibling::h3').innerText()).trim();
await page.getByRole('button', { name: /(Start|Continue) live path/ }).click();
const heading = page.locator('main header strong').first();
await heading.waitFor({ timeout: 30000 });
await page.waitForTimeout(800);
check((await heading.innerText()).trim() === skill, `the session is headed with the skill, ${skill}`, await heading.innerText());
const LABEL = /CLIENT[- ]ONLY|SERVER DATA|server request|recommendation write/i;
const main = page.locator('main').last();
check(!LABEL.test(await main.innerText()), 'no programmer\'s label on the session');
await shot(page, 'demo-path');
// Every question, answered wrongly until it closes, to the last screen.
const over = page.getByRole('heading', { name: 'Path session complete' });
for (let press = 0; press < 40 && !(await over.isVisible()); press += 1) {
  const box = page.getByRole('textbox').last();
  if (await box.isVisible().catch(() => false)) await box.fill('0').catch(() => {});
  await page.getByRole('button', { name: /^(Check|Submit|Next|Try)/ }).first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(150);
}
check(await over.isVisible(), 'the last screen is reached');
check(!LABEL.test(await main.innerText()), 'no programmer\'s label on the last screen');
await shot(page, 'demo-path-over');
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe demo session is named for its skill.');
