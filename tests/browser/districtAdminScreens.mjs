/*
 * THE DISTRICT ADMINISTRATORS' SCREENS, IN THE REAL APP (docs/design/district-admin-2026-12/design.md, approved by the
 * owner with W2; the switch src/platform/roles/districtAdminScreens.js). The teacher harness (the real App.jsx over
 * in-memory fakes) defines no switch, so each page turns it on, or leaves it off, before the app loads. At Chromebook
 * 1366x768 and phone 390x844. Fails (exit 1) unless:
 *
 *   OFF1 switch off, a district administrator (?districtAdmin=1): no Administration button; the teacher app as today
 *   OFF3 switch off, today's administrator (?rootAdmin=1): the five tabs, as today
 *   ON1  on, a district administrator: their own teacher screens (Live Class) first, then Administration with exactly
 *        two tabs, Classes and Accounts; no Platform health, no migrations, no Add-a-class form, no Delete
 *   ON2  on, Accounts: the district's students, Add a student unusable with its reason, no join codes, no Grant-access
 *        form, the district's teachers with their own row and the other district administrator's row "Changed by the
 *        MathMaster administrator", and the audit log with the district note
 *   ON4  on, today's administrator: the five tabs, as today
 *
 *   TEACHER_HARNESS_PORT=5188 npx vite --config tests/browser/accessibilityAppHarness.vite.config.mjs &
 *   node tests/browser/districtAdminScreens.mjs [--pictures <dir>]
 *
 * With --pictures, it also saves each switch-on screen at both sizes (the design's pictures, of the real screens).
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { VIEWPORTS } from './accessibilityCertification.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const origin = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const picturesAt = process.argv.indexOf('--pictures');
const pictures = picturesAt >= 0 ? path.resolve(process.argv[picturesAt + 1]) : null;
if (pictures) mkdirSync(pictures, { recursive: true });

const browser = await chromium.launch(launchOptions);
const failures = [];
const check = (where, ok, message) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} [${where}] ${message}`);
  if (!ok) failures.push(`[${where}] ${message}`);
};

const open = async (viewport, query, switchOn) => {
  const context = await newSchoolContext(browser, { viewport: { width: viewport.width, height: viewport.height }, isMobile: viewport.isMobile, hasTouch: viewport.hasTouch, deviceScaleFactor: pictures ? 2 : 1 });
  if (switchOn) await context.addInitScript(() => { globalThis.__DISTRICT_ADMIN_SCREENS__ = true; });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/tests/browser/teacherWorkflow/index.html?reset=1${query}`, { timeout: 180_000 });
  return { context, page, errors };
};
const liveClass = (page) => page.getByRole('heading', { name: 'Live Class', exact: true });
const text = (page) => page.evaluate(() => document.body.innerText);
const tabs = (page, list) => page.evaluate((label) => [...document.querySelectorAll(`[role="tablist"][aria-label="${label}"] [role="tab"]`)].map((tab) => tab.textContent.trim()), list);
const openAdministration = async (page) => {
  await page.getByRole('button', { name: 'Administration', exact: true }).first().evaluate((button) => button.click());
  await page.locator('[role="tablist"][aria-label="Administration sections"]').waitFor({ timeout: 60_000 });
  await page.waitForTimeout(900);
};
const openTab = async (page, name) => {
  await page.getByRole('tab', { name, exact: true }).evaluate((tab) => tab.click());
  await page.waitForTimeout(1200);
};
// A whole page, or (a long one: the harness school has dozens of students) the screen as it stands, scrolled to `at`.
const picture = async (page, name, viewport, { at = null } = {}) => {
  if (!pictures) return;
  if (at) await page.getByRole('heading', { name: at, exact: true }).first().evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
  else await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await screenshotKeepingTouch(page, { path: path.join(pictures, `${name}-${viewport.id === 'desktop' ? 'laptop' : 'phone'}.png`), fullPage: !at && !['d2-district-admin-accounts', 'd5-todays-admin-accounts'].includes(name) });
};
const ROOT_TABS = ['Classes & rosters', 'Accounts & sign-in', 'Path content coverage', 'Assignment AI health', 'Pre-production reset'];

try {
  for (const viewport of VIEWPORTS) {
    const at = (label) => `${viewport.id} ${label}`;
    {
      const { context, page, errors } = await open(viewport, '&districtAdmin=1', false);
      await liveClass(page).waitFor({ timeout: 180_000 });
      await page.waitForTimeout(900);
      check(at('OFF1'), await page.getByRole('button', { name: 'Administration', exact: true }).count() === 0, 'switch off: a district administrator has no Administration button');
      check(at('OFF1'), errors.length === 0, `no page errors (${errors.join(' | ')})`);
      await context.close();
    }
    {
      const { context, page } = await open(viewport, '&rootAdmin=1', false);
      await liveClass(page).waitFor({ timeout: 180_000 });
      await openAdministration(page);
      check(at('OFF3'), JSON.stringify(await tabs(page, 'Administration sections')) === JSON.stringify(ROOT_TABS), 'switch off: today\'s administrator has the five tabs');
      await context.close();
    }
    {
      const { context, page, errors } = await open(viewport, '&districtAdmin=1', true);
      await liveClass(page).waitFor({ timeout: 180_000 });
      // (Home's own "Open Administration" is walked by teacherWorkflow/districtSetupJourneys.mjs.)
      check(at('ON1'), true, 'a district administrator opens on their own teacher screens (Live Class)');
      await openAdministration(page);
      check(at('ON1'), JSON.stringify(await tabs(page, 'Administration sections')) === JSON.stringify(['Classes', 'Accounts']), 'Administration has exactly Classes and Accounts');
      await page.getByRole('heading', { name: 'Classes', exact: true }).waitFor({ timeout: 60_000 });
      const classes = await text(page);
      check(at('ON1'), classes.includes('DISTRICT ADMINISTRATOR'), 'the header says district administrator');
      check(at('ON1'), classes.includes('New classes are added by the MathMaster administrator for now.'), 'Add a class is unusable, with its reason');
      check(at('ON1'), await page.getByRole('button', { name: 'Add a class' }).isDisabled(), 'the Add a class button is disabled');
      check(at('ON1'), !/Roster migration check|Evidence & mastery access|Student privacy on assignments|Platform health/.test(classes), 'no migrations, scopes or Platform health');
      check(at('ON1'), await page.getByRole('button', { name: 'Delete', exact: true }).count() === 0 && await page.getByRole('button', { name: 'Manage roster' }).count() === 0, 'no Delete and no Manage roster');
      check(at('ON1'), await page.getByRole('button', { name: 'Edit', exact: true }).count() > 0 && await page.getByRole('button', { name: 'Archive', exact: true }).count() > 0, 'Edit and Archive on each class');
      await picture(page, 'd1-district-admin-classes', viewport);
      await page.getByRole('button', { name: 'Edit', exact: true }).first().evaluate((button) => button.click());
      await page.waitForTimeout(500);
      const picker = await page.evaluate(() => [...document.querySelectorAll('select')].find((select) => [...select.options].some((option) => option.value === ''  && option.textContent === 'No teacher yet')));
      const pickerOptions = await page.evaluate(() => {
        const select = [...document.querySelectorAll('select')].find((element) => [...element.options].some((option) => option.textContent === 'No teacher yet'));
        return select ? [...select.options].map((option) => option.value).filter(Boolean) : null;
      });
      check(at('ON1'), picker !== undefined && JSON.stringify(pickerOptions) === JSON.stringify(['coordinator.two@harness.example', 'teacher.chen@harness.example', 'teacher.ortiz@harness.example', 'teacher@harness.example']),
        `the teacher picker offers the district's active teachers (${JSON.stringify(pickerOptions)})`);
      await openTab(page, 'Accounts');
      await page.getByRole('heading', { name: 'Teacher accounts' }).waitFor({ timeout: 60_000 });
      const accounts = await text(page);
      check(at('ON2'), accounts.includes('Your district\u2019s accounts'), 'Accounts names the district');
      check(at('ON2'), await page.getByRole('button', { name: 'Add a student' }).isDisabled() && accounts.includes('New students are added by the MathMaster administrator for now.'), 'Add a student is unusable, with its reason');
      check(at('ON2'), !accounts.includes('Class join codes') && await page.getByRole('button', { name: 'Grant teacher access' }).count() === 0, 'no join codes and no Grant-access form');
      check(at('ON2'), await page.getByRole('button', { name: 'Reset PIN' }).count() > 0 && await page.getByRole('button', { name: 'Turn off' }).count() > 0 && await page.getByRole('button', { name: 'Permanently delete' }).count() === 0, 'students: Reset PIN and Turn off, and no Permanently delete');
      check(at('ON2'), (accounts.match(/Changed by the MathMaster administrator/g) || []).length === 2, 'their own row and the other district administrator\'s say "Changed by the MathMaster administrator"');
      const badges = await page.evaluate(() => [...document.querySelectorAll('span')].filter((span) => span.textContent === 'District administrator').length);
      check(at('ON2'), badges === 2, `both district administrators carry the badge (${badges})`);
      check(at('ON2'), accounts.includes('Your district\u2019s changes only'), 'the audit log says it is the district\'s only');
      check(at('ON2'), !accounts.includes('Last sign-in') && accounts.includes('Has signed in') && accounts.includes('Has not signed in yet'), 'teachers: signed in yet, never when');
      check(at('ON2'), errors.length === 0, `no page errors (${errors.join(' | ')})`);
      await picture(page, 'd2-district-admin-accounts', viewport);
      await picture(page, 'd2b-district-admin-teachers-audit', viewport, { at: 'Teacher accounts' });
      await context.close();
    }
    {
      const { context, page } = await open(viewport, '&rootAdmin=1', true);
      await liveClass(page).waitFor({ timeout: 180_000 });
      await openAdministration(page);
      check(at('ON4'), JSON.stringify(await tabs(page, 'Administration sections')) === JSON.stringify(ROOT_TABS), 'switch on: today\'s administrator still has the five tabs');
      await openTab(page, 'Accounts & sign-in');
      await page.getByRole('heading', { name: 'Administrative audit log' }).waitFor({ timeout: 60_000 });
      await picture(page, 'd5-todays-admin-accounts', viewport);
      await context.close();
    }
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.log(`\n${failures.length} failure(s):\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('\nAll district administrator screen checks passed.');
