// A RECORD THE BACKFILL MISSED, AS A STUDENT SEES IT — AGAINST THE REAL APP.
//
//   TEACHER_HARNESS_PORT=5188 npx vite --config tests/browser/accessibilityAppHarness.vite.config.mjs &
//   node tests/browser/teacherWorkflow/districtListsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5188;
//    PLAYWRIGHT_MODULE=<path to playwright/index.mjs> and CHROMIUM_PATH=<chrome>
//    when the defaults are not installed; VIEWPORTS=1366x768,390x844.)
//
// From R4 the role-wide lists ask by the caller's district
// (QUERIES_ASK_BY_DISTRICT, src/platform/district/browserCarriesDistrict.js):
// a record without the district is not listed at all. The fake school is
// stamped as the backfill stamps a real one (fixture.js stampFixtureDistrict),
// and `&unstamped=<path>` leaves one record out on purpose.
//
//   L1  everything stamped: an Algebra II Period 3 student's Home offers
//       today's lesson ("Do this next")
//   L2  today's lesson left without the district: it is still in the store,
//       with no district, and Home still opens. With the lists' switch on,
//       Home does not offer the lesson (it offers My Math Path in its place);
//       off, Home offers it, as before the switch
//
// L2 with the switch on is exactly what an incomplete backfill would look
// like to a real student once R4's switch is on: the lesson is there, and the
// student cannot see it. So the backfill's dry count of unstamped records must
// be zero before that switch goes on (the R4 release gate).
//
// Exit code 1 on any finding.

import { QUERIES_ASK_BY_DISTRICT } from '../../../src/platform/district/browserCarriesDistrict.js';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const VIEWPORTS = (process.env.VIEWPORTS || '1366x768,390x844')
  .split(',').map((entry) => entry.split('x').map(Number)).map(([width, height]) => ({ width, height }));

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const passed = [];
const expect = (label, condition, detail) => {
  if (condition) passed.push(label);
  else findings.push(`${label}: ${detail}`);
};

// Algebra II Period 3 (fixture.js): today's lesson is its own, and Home's first offer.
const STUDENT = '910001';
const TODAY = { path: 'assignments/a-today', title: 'Systems of Equations — Lesson 3: Elimination' };
const SWITCH = QUERIES_ASK_BY_DISTRICT ? 'on' : 'off';

// Home, once it has opened: whether it offers today's lesson, and the store's own record of it.
const openHome = async (context, query, viewport) => {
  const page = await context.newPage();
  await page.setViewportSize(viewport);
  page.on('pageerror', (error) => findings.push(`page error (${query}): ${error.message}`));
  await page.goto(`${PAGE}?${query}`);
  await page.locator('[data-primary-action="true"]:visible').first().waitFor({ timeout: 20000 });
  // The lessons arrive after Home opens: give the lesson its time before saying it is not there.
  await page.getByText(TODAY.title).first().waitFor({ timeout: 10000 }).catch(() => {});
  const stored = await page.evaluate((path) => window.__mmHarnessStore.get(path) || null, TODAY.path);
  return { page, today: (await page.getByText(TODAY.title).count()) > 0, stored };
};

for (const viewport of VIEWPORTS) {
  const tag = `${viewport.width}x${viewport.height}`;
  const context = await newSchoolContext(browser);

  /* --------------------------------------------------- L1 all stamped */
  let home = await openHome(context, `reset=1&as=student&studentId=${STUDENT}`, viewport);
  expect(`L1 ${tag} today's lesson is stamped in the store`, home.stored?.district === CURRENT_DISTRICT_ID, JSON.stringify(home.stored?.district));
  expect(`L1 ${tag} Home offers today's lesson (switch ${SWITCH})`, home.today, `"${TODAY.title}" not on Home`);
  await home.page.close();

  /* ---------------------------- L2 today's lesson missed by the backfill */
  home = await openHome(context, `reset=1&as=student&studentId=${STUDENT}&unstamped=${TODAY.path}`, viewport);
  expect(`L2 ${tag} today's lesson is in the store, with no district`, home.stored !== null && home.stored.district === undefined && home.stored.title === TODAY.title, JSON.stringify(home.stored && { title: home.stored.title, district: home.stored.district }));
  expect(
    `L2 ${tag} Home ${QUERIES_ASK_BY_DISTRICT ? 'does not offer' : 'still offers'} the unstamped lesson (switch ${SWITCH})`,
    home.today === !QUERIES_ASK_BY_DISTRICT,
    `"${TODAY.title}" ${home.today ? 'is' : 'is not'} on Home`,
  );
  await home.page.close();
  await context.close();
}

await browser.close();
console.log(`${passed.length} checks passed (lists' switch ${SWITCH})`);
if (findings.length) {
  console.log(`${findings.length} findings:`);
  findings.forEach((finding) => console.log(`  - ${finding}`));
  process.exit(1);
}
