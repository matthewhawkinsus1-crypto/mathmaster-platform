// ADMINISTRATION'S "YOUR SCHOOL" (docs/plans/2026-12-23-school-page-design.md, the first slice), SWITCHED ON.
//
//   npx vite --config tests/browser/teacherWorkflow/yourSchool.vite.config.mjs --port 5293 &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5293 node tests/browser/teacherWorkflow/yourSchoolJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures.)
//
// On a laptop and a phone, in light and dark:
//
//   - the root administrator finds the page as the first tab, by keyboard and at its own address;
//   - it says what is set, and "Not set yet" for what is not;
//   - no student's name or ID and no email is in it;
//   - each button, pressed with Enter, opens the screen it names and leaves the focus on it;
//   - counts that cannot be read say so, and Try again reads them;
//   - the demo school has its name and says its people are made up;
//   - axe finds nothing in it, every button is at least 44px tall and nothing scrolls sideways;
//   - a teacher who is not the administrator cannot open it.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5293';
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
const HARNESS = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const open = async (page, query = '') => {
  await page.goto(`${HARNESS}?reset=1${query}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 90000 });
  // Three teacher accounts on file, one of them revoked: the page counts two.
  await page.evaluate(() => {
    for (const [name, active] of [['first', true], ['second', true], ['third', false]]) window.__mmHarnessStore.set(`teacherDirectory/${name}@harness.example`, { active });
  });
};

for (const device of [
  { name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 },
  { name: 'laptop, dark', width: 1366, height: 768, dark: true }, { name: 'phone, dark', width: 390, height: 844, dark: true },
]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height }, colorScheme: device.dark ? 'dark' : 'light', deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', (error) => check(false, `${device.name}: no page error`, error.message));
  const say = (label) => `${device.name}: ${label}`;
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${device.name.replace(', ', '-')}-${name}.png`), fullPage: true }); };
  const panel = page.getByRole('tabpanel');
  const tab = page.getByRole('tab', { name: 'Your school', exact: true });
  const pressEnter = async (name) => { await panel.getByRole('button', { name }).first().focus(); await page.keyboard.press('Enter'); };
  const focusName = () => page.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.id}`);
  const focusOn = async (selector) => page.waitForFunction((at) => document.activeElement?.matches(at), selector, { timeout: 5000 }).then(() => true, () => false);
  const toPage = async () => { await page.goto(`${ORIGIN}/teacher/admin/school?rootAdmin=1`, { waitUntil: 'domcontentloaded' }); await panel.getByText('Teacher accounts').waitFor(); };
  try {
    await open(page, '&rootAdmin=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).click();
    const tabs = page.getByRole('tablist', { name: 'Administration sections' }).getByRole('tab');
    await tabs.first().waitFor();
    check((await tabs.first().innerText()) === 'Your school', say('it is the first tab'));
    await page.getByRole('tab', { selected: true }).focus();
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await panel.getByText('Teacher accounts').waitFor();
    check(await tab.getAttribute('aria-selected') === 'true', say('it opens by keyboard'));
    const words = await panel.innerText();
    check(/School name\s+Not set yet/.test(words), say('a school with no name on record says so'), words);
    check(/Time zone\s+Central Time \(America\/Chicago\)/.test(words) && /Periods in a day\s+8/.test(words), say('it says the time zone and the periods in a day'));
    check(/Classes\s+[1-9]/.test(words) && /Teacher accounts\s+2\b/.test(words) && /Students\s+[1-9]/.test(words), say('and how many classes, teacher accounts and students'));
    check(/Current marking period\s+(?!Not set yet)\S/.test(words), say('and the current marking period'));
    check(/Today's bell schedule: (A day|B day|Special schedule)/.test(words) && /Period \d\s+\d+:\d\d [AP]M to \d+:\d\d [AP]M/.test(words), say("and today's bells"));
    // Every name, ID and email on file, against the words on the page.
    const people = await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      return store.paths('grades/').filter((entry) => entry.split('/').length === 2).flatMap((entry) => {
        const student = store.get(entry);
        return [entry.split('/')[1], student.displayName, student.name, student.lastName, student.googleName];
      }).filter((value) => typeof value === 'string' && value.length > 3);
    });
    const shown = people.filter((value) => words.includes(value));
    check(people.length > 10 && !shown.length && !words.includes('@'), say("no student's name or ID, and no email"), `${people.length} looked for: ${shown.join(', ')}`);
    const small = await panel.getByRole('button').evaluateAll((nodes) => nodes.filter((node) => node.getBoundingClientRect().height < 44).map((node) => node.innerText));
    check(!small.length, say('every button is at least 44px tall'), small.join(', '));
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), say('no sideways scroll'));
    await shot('page');
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    const axe = await page.evaluate(() => window.axe.run('[role="tabpanel"]', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }).then((report) => report.violations.map((rule) => `${rule.id} (${rule.nodes.length})`)));
    check(!axe.length, say('axe finds nothing'), axe.join(', '));

    await pressEnter('Open Classes & rosters');
    check(await page.getByRole('tab', { name: 'Classes & rosters' }).getAttribute('aria-selected') === 'true', say('"Open Classes & rosters" does'));
    check(await focusOn('[role="tabpanel"]'), say('and the focus is on it'), await focusName());
    await shot('opened');
    await page.goBack();
    await panel.getByText('Teacher accounts').waitFor();
    check(true, say('and Back returns to the page'));
    await pressEnter('Open Accounts & sign-in');
    check(await page.getByRole('tab', { name: 'Accounts & sign-in' }).getAttribute('aria-selected') === 'true', say('"Open Accounts & sign-in" does'));
    check(await focusOn('[role="tabpanel"]'), say('and the focus is on it'), await focusName());
    for (const [button, address] of [['Open Class & Bell Schedule', /\/teacher\/classes$/], ['Open Grades', /\/teacher\/grades$/]]) {
      await toPage(); // At its own address.
      await pressEnter(button);
      await page.waitForURL((url) => address.test(url.pathname), { timeout: 10000 }).catch(() => {});
      check(address.test(new URL(page.url()).pathname), say(`"${button}" does`), page.url());
      check(await focusOn('main, main h1, main h2'), say('and the focus is on it'), await focusName());
    }

    // Something missing: a class that loses its teacher.
    await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      store.set('classes/c-bare', { name: 'Geometry', period: 'Period 7', course: 'algebra1', status: 'active', teacherOfRecord: '' });
    });
    await toPage();
    const missing = await panel.getByRole('region', { name: 'What is missing' }).innerText();
    check(/1 class has no teacher\./.test(missing), say('a class with no teacher is a line under "What is missing"'), missing);
    await shot('missing');

    // The list cannot be read, then can.
    await page.evaluate(() => { window.__mmHarness.failCallables = { listSignInAccess: 1 }; });
    await page.getByRole('tab', { name: 'Assignment AI health' }).click();
    await tab.click();
    const alert = panel.getByRole('alert');
    await alert.waitFor({ timeout: 8000 }).catch(() => {});
    check(await alert.count() === 1 && /The counts could not be read\./.test(await alert.innerText()) && !/\b0\b/.test(await panel.getByRole('region', { name: 'Classes and people' }).innerText()), say('counts that cannot be read say so, and are not shown as 0'));
    await shot('not-read');
    await panel.getByRole('button', { name: 'Try again' }).click();
    await panel.getByText('Teacher accounts').waitFor();
    check(true, say('and Try again reads them'));

    await open(page, '&rootAdmin=1&demo=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).click();
    await tab.click();
    await panel.getByText('Teacher accounts').waitFor();
    const demo = await panel.innerText();
    check(/Demo school: made-up people/.test(demo) && /Bluebonnet Ridge High School/.test(demo) && !/School name/.test(demo), say('the demo school has its name, and says its people are made up'), demo);
    await shot('demo');

    await open(page);
    // Home is drawn, so what an administrator has there would be: the way in, and then the tab.
    check(!(await page.getByRole('button', { name: 'Administration' }).count()), say('a teacher who is not the administrator has no way into Administration'));
    await page.goto(`${ORIGIN}/teacher/admin/school`, { waitUntil: 'domcontentloaded' });
    await page.getByText('IN SESSION NOW').waitFor();
    check(!(await tab.count()) && !(await page.getByText('Teacher accounts').count()) && !(await page.getByRole('button', { name: 'Administration' }).count()), say('nor by the address: it opens their Home'));
  } catch (error) {
    check(false, say('the walk ran to the end'), error.message.split('\n')[0]);
    await shot('stopped');
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\n"Your school" shows facts and counts, and nobody.');
