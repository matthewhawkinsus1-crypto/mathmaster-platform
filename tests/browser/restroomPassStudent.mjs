// THE STUDENT'S RESTROOM PASS, IN A BROWSER (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.2 to 2.4;
// build step 3).
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/restroomPassStudent.mjs [--pictures <dir>]
//
// At 1366×768 and 390×844, through rendered controls only, against a stand-in server
// (tests/browser/restroomPassStudentMain.jsx):
//
//   journeys   Ask to go -> in line (number 4) -> the teacher approves -> the timer counts up from 0:00 -> I'm back ->
//              "Welcome back" -> the teacher clears it -> "Your pass is closed." -> the class's state again;
//              Emergency asks once (Cancel goes back, Go now goes) and the timer says the teacher has been told,
//              after a reload too; Escape on the timer changes nothing (only "I'm back" ends the pass);
//              Leave the line; two passes open "Which pass?" and the chosen one is the one asked with;
//              "My passes this year" asks listMyRestroomPasses only when pressed and lists date, period, time out and
//              type, with no total or count; an empty year and a failed load each say so plainly.
//   every state  its words end with "You can always ask your teacher in person.", axe finds nothing (WCAG 2.1 A and
//              AA), every button is reached by Tab and pressed with Enter, nothing scrolls sideways, and a picture.
//   the timer  a role="timer" that is not announced (aria-live off); the card's words are in a polite live region.
//   as shipped the real WorkAtAGlance.jsx (RESTROOM_PASS_MAY_ASK false), on a page that imports nothing of the pass
//              (restroomPassStarter.html), makes no call and fetches no file of the pass.
//
// Exits non-zero on any failure.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditAccessibility } from './accessibilityAudit.mjs';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const here = path.dirname(fileURLToPath(import.meta.url));
const picturesAt = process.argv.includes('--pictures') ? process.argv[process.argv.indexOf('--pictures') + 1] : null;
const ARTIFACTS = picturesAt || process.env.ARTIFACTS_DIR || path.join(here, 'artifacts/restroomPassStudent');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const DEVICES = [
  { name: 'laptop', viewport: { width: 1366, height: 768 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];
const IN_PERSON = 'You can always ask your teacher in person.';

const open = async (device, query) => {
  const context = await browser.newContext({ viewport: device.viewport, isMobile: device.isMobile || false, hasTouch: device.hasTouch || false, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => check(false, `${device.name} ${query}: page error`, error.message));
  await page.goto(`${ORIGIN}/tests/browser/restroomPassStudent.html?${query}`, { waitUntil: 'networkidle' });
  return { page, context };
};
const stateOf = async (page) => page.locator('[data-restroom-pass]').first().getAttribute('data-restroom-pass');
const waitState = async (page, state) => page.locator(`[data-restroom-pass="${state}"]`).waitFor();
const press = async (page, id) => { await page.locator(`[data-restroom-pass-action="${id}"]`).first().click(); };

/** Everything every state must hold, and its picture. */
const holds = async (page, device, label, { fullPage = false } = {}) => {
  const state = await stateOf(page);
  const text = await page.locator('[data-restroom-pass]').first().innerText();
  check(text.trim().endsWith(IN_PERSON), `${device.name} ${label} (${state}): ends with the in-person line`);
  check(!/\{|undefined|NaN/.test(text), `${device.name} ${label} (${state}): reads cleanly`, text.replace(/\s+/g, ' ').slice(0, 120));
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(sideways <= 0, `${device.name} ${label} (${state}): nothing scrolls sideways`, `${sideways}px`);
  const audit = await auditAccessibility(page, { name: `restroom-pass-${state}`, viewport: device.name, include: '[data-restroom-pass]' });
  const found = Object.entries(audit.counts || {});
  check(found.length === 0, `${device.name} ${label} (${state}): axe finds nothing`, found.map(([key, count]) => `${key}×${count}`).join(', '));
  // Every button is reached by Tab, in order, and is at least 44 pixels tall.
  const buttons = page.locator('[data-restroom-pass] button');
  const count = await buttons.count();
  for (let index = 0; index < count; index += 1) {
    const box = await buttons.nth(index).boundingBox();
    check(box && box.height >= 44, `${device.name} ${label} (${state}): button ${index + 1} is at least 44px tall`);
  }
  if (count) {
    await page.evaluate(() => document.activeElement?.blur());
    await page.locator('body').focus();
    const reached = [];
    for (let tab = 0; tab < count + 2; tab += 1) {
      await page.keyboard.press('Tab');
      reached.push(await page.evaluate(() => document.activeElement?.getAttribute('data-restroom-pass-action')));
    }
    const wanted = await buttons.evaluateAll((list) => list.map((button) => button.getAttribute('data-restroom-pass-action')));
    check(wanted.every((id) => reached.includes(id)), `${device.name} ${label} (${state}): every button is reached by Tab`, `${reached.join(',')}`);
  }
  // A full-page picture resizes the page, which drops the phone's touch emulation; the helper puts it back.
  await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${state}-${label}-${device.name}.png`), fullPage });
  return state;
};

const SCENARIOS = [
  ['open', 'S6'], ['line', 'S7'], ['beforeOpen', 'S2'], ['notInSession', 'S1'], ['afterClose', 'S3'], ['lunch', 'S4'], ['short', 'S5'],
  ['closedToday', 'S19'], ['unknownTimes', 'S21'], ['broken', 'S20'], ['limit', 'S13'], ['noPasses', 'S23'], ['passUsed', 'S24'],
  ['inLine', 'S8'], ['next', 'S9'], ['notNow', 'S12'], ['out', 'S10'], ['back', 'S11'], ['inLineBeforeOpen', 'S25'],
  // After a reload, an Emergency pass still says the teacher has been told (the server's answer carries it).
  ['emergencyOut', 'S17'],
  // A pass the teacher gave, after a reload: the ordinary timer, never the Emergency words.
  ['givenOut', 'S10'],
];

for (const device of DEVICES) {
  // Each state the server's answer can put the card in.
  for (const [scenario, state] of SCENARIOS) {
    const { page, context } = await open(device, `scenario=${scenario}`);
    await waitState(page, state).catch(() => {});
    check(await stateOf(page) === state, `${device.name} ${scenario}: shows ${state}`, await stateOf(page));
    if (state === 'S10') {
      const timer = page.locator('[role="timer"]');
      check(!/told/i.test(await page.locator('[data-restroom-pass-timer]').innerText()), `${device.name} ${scenario}: not shown as an Emergency pass`);
      check(await timer.getAttribute('aria-live') === 'off', `${device.name} the timer is never announced`);
      check(/^3:0\d$/.test((await timer.innerText()).trim()), `${device.name} the timer counts from the approval`, await timer.innerText());
      check(await page.evaluate(() => document.activeElement?.getAttribute('data-restroom-pass-action')) === 'back', `${device.name} focus starts on I'm back`);
      // Escape never ends the pass: the timer stays, focus stays in it, and nothing is asked of the server.
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      check(await stateOf(page) === 'S10' && await page.locator('[data-restroom-pass-timer]').count() === 1, `${device.name} Escape leaves the timer open`);
      check(!(await page.evaluate(() => window.__calls)).includes('markRestroomPassBack'), `${device.name} Escape does not say "I'm back"`);
      check(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-restroom-pass-timer]'))), `${device.name} focus stays in the timer after Escape`);
    } else if (state === 'S17') {
      check(await page.locator('[role="timer"]').getAttribute('aria-live') === 'off', `${device.name} after a reload: the Emergency timer is never announced`);
      check(/told/i.test(await page.locator('[data-restroom-pass-timer]').innerText()), `${device.name} after a reload: an Emergency pass still says the teacher has been told`);
    } else {
      check(await page.locator('[data-restroom-pass] [aria-live="polite"] h2').count() === 1, `${device.name} ${state}: its words are in a polite live region`);
    }
    await holds(page, device, scenario);
    await context.close();
  }

  // The whole journey: ask, wait, go, come back, cleared.
  {
    const { page, context } = await open(device, 'scenario=line');
    await waitState(page, 'S7');
    await press(page, 'request');
    await waitState(page, 'S8');
    check((await page.locator('#mm-restroom-pass-title').innerText()) === 'You are number 4 in line.', `${device.name} journey: number 4 in line`);
    await page.evaluate(() => window.__push({ board: { waiting: ['mine'], outCount: 1 } }));
    await waitState(page, 'S9');
    await page.evaluate(() => window.__push({ ticket: { status: 'out', goAt: new Date().toISOString() }, board: { waiting: [], outCount: 1 } }));
    await waitState(page, 'S10');
    const first = (await page.locator('[role="timer"]').innerText()).trim();
    await page.waitForTimeout(2200);
    const later = (await page.locator('[role="timer"]').innerText()).trim();
    check(first.startsWith('0:0') && later !== first, `${device.name} journey: the timer counts up from 0:00`, `${first} -> ${later}`);
    await holds(page, device, 'journey-out');
    // I'm back, from the keyboard.
    await page.locator('[data-restroom-pass-action="back"]').focus();
    await page.keyboard.press('Enter');
    await waitState(page, 'S11');
    await page.evaluate(() => window.__push({ ticket: null, board: { waiting: [], outCount: 0 } }));
    await waitState(page, 'S26');
    await holds(page, device, 'journey-closed');
    // "Your pass is closed." stays 8 seconds; then the class's state again, from the live line (empty now).
    await page.locator('[data-restroom-pass="S6"]').waitFor({ timeout: 15000 });
    check(true, `${device.name} journey: the class's state again after the pass is closed`);
    check(JSON.stringify(await page.evaluate(() => window.__calls)) === JSON.stringify(['restroomPassState', 'requestRestroomPass:regular', 'markRestroomPassBack', 'restroomPassState']), `${device.name} journey: the calls`, JSON.stringify(await page.evaluate(() => window.__calls)));
    await context.close();
  }

  // Emergency: one confirm, Cancel goes back, Go now goes.
  {
    const { page, context } = await open(device, 'scenario=open');
    await waitState(page, 'S6');
    await press(page, 'confirmEmergency');
    await waitState(page, 'S16');
    await holds(page, device, 'emergency-confirm');
    await press(page, 'cancel');
    await waitState(page, 'S6');
    check(!(await page.evaluate(() => window.__calls)).some((call) => call.startsWith('requestRestroomPass')), `${device.name} Cancel asks nothing`);
    await press(page, 'confirmEmergency');
    await press(page, 'emergency');
    await waitState(page, 'S17');
    await holds(page, device, 'emergency-out');
    check((await page.evaluate(() => window.__calls)).includes('requestRestroomPass:emergency'), `${device.name} Go now takes an Emergency pass`);
    await context.close();
  }

  // Leave the line.
  {
    const { page, context } = await open(device, 'scenario=inLine');
    await waitState(page, 'S8');
    await press(page, 'leave');
    await waitState(page, 'S7');
    check((await page.evaluate(() => window.__calls)).includes('leaveRestroomPassLine'), `${device.name} Leave the line`);
    await context.close();
  }

  // Two passes: the choice, and the pass chosen is the one asked with.
  {
    const { page, context } = await open(device, 'scenario=twoPasses');
    await waitState(page, 'S6');
    await press(page, 'chooseTier');
    await waitState(page, 'S22');
    await holds(page, device, 'which-pass');
    await page.getByRole('button', { name: 'Use Bronze' }).click();
    await waitState(page, 'S9');
    check((await page.evaluate(() => window.__calls)).includes('requestRestroomPass:regular:bronze'), `${device.name} the chosen pass is the one asked with`);
    await context.close();
  }

  // The student's own passes this year (item 4): asked for only when pressed; a list with no total and no count.
  {
    const { page, context } = await open(device, 'scenario=open&history=some');
    await waitState(page, 'S6');
    check(!(await page.evaluate(() => window.__calls)).includes('listMyRestroomPasses'), `${device.name} history: nothing asked before the press`);
    const toggle = page.locator('[data-restroom-pass-action="history"]');
    check(await toggle.getAttribute('aria-expanded') === 'false', `${device.name} history: closed at first`);
    check((await toggle.innerText()).trim() === 'My passes this year', `${device.name} history: the button's words`);
    await toggle.focus();
    await page.keyboard.press('Enter');
    await page.locator('[data-restroom-pass-history="list"]').waitFor();
    check(await toggle.getAttribute('aria-expanded') === 'true', `${device.name} history: open after the press`);
    check(await toggle.getAttribute('aria-controls') === 'mm-restroom-pass-history', `${device.name} history: the button names the list`);
    const rows = await page.locator('[data-restroom-pass-history-row]').evaluateAll((list) => list.map((row) => [...row.cells].map((cell) => cell.innerText.trim())));
    check(JSON.stringify(rows) === JSON.stringify([
      ['Mon, Jan 11', 'Period 3', '4 minutes', 'Pass'], ['Fri, Jan 8', 'Period 3', '1 minute', 'Emergency'],
      ['Thu, Jan 7', 'Period 5', 'Under 1 minute', 'Pass'], ['Tue, Dec 15', 'Period 3', '7 minutes', 'Pass'],
    ]), `${device.name} history: one row a pass, newest first`, JSON.stringify(rows));
    const headers = await page.locator('#mm-restroom-pass-history th').allInnerTexts();
    check(JSON.stringify(headers.map((text) => text.trim())) === JSON.stringify(['Date', 'Period', 'Time out', 'Type']), `${device.name} history: the columns`, headers.join(','));
    // The heading is exactly the title, and no number appears anywhere in the list but in its rows.
    check((await page.locator('#mm-restroom-pass-history-title').innerText()).trim() === 'My passes this school year', `${device.name} history: the heading is the title, with no count`);
    const outsideRows = await page.locator('#mm-restroom-pass-history').evaluate((list) => {
      const copy = list.cloneNode(true);
      copy.querySelectorAll('tbody').forEach((body) => body.remove());
      return copy.textContent;
    });
    check(!/\d/.test(outsideRows), `${device.name} history: no number outside the rows`, outsideRows.replace(/\s+/g, ' ').slice(0, 120));
    check((await toggle.innerText()).trim() === 'Hide my passes', `${device.name} history: the button has no count either`);
    const listText = await page.locator('#mm-restroom-pass-history').innerText();
    check(!/total|average|count|limit|left this week|class/i.test(listText), `${device.name} history: no total, count or comparison`, listText.replace(/\s+/g, ' ').slice(0, 160));
    await holds(page, device, 'history-list', { fullPage: true });
    check((await page.evaluate(() => window.__calls)).filter((call) => call === 'listMyRestroomPasses').length === 1, `${device.name} history: asked once`);
    await toggle.click();
    await page.locator('#mm-restroom-pass-history').waitFor({ state: 'detached' });
    check((await toggle.innerText()).trim() === 'My passes this year', `${device.name} history: closes again`);
    await context.close();
  }
  for (const [history, shownAs, words] of [['empty', 'empty', 'You have no passes this school year.'], ['broken', 'problem', 'Your passes could not load. Try again later.']]) {
    const { page, context } = await open(device, `scenario=open&history=${history}`);
    await waitState(page, 'S6');
    await press(page, 'history');
    await page.locator(`[data-restroom-pass-history="${shownAs}"]`).waitFor();
    check((await page.locator('#mm-restroom-pass-history').innerText()).includes(words), `${device.name} history ${history}: says so plainly`);
    await holds(page, device, `history-${history}`, { fullPage: true });
    await context.close();
  }

  // As shipped: the real starter asks nothing and fetches nothing.
  {
    const context = await browser.newContext({ viewport: device.viewport });
    const page = await context.newPage();
    const fetched = [];
    page.on('request', (request) => fetched.push(request.url()));
    await page.goto(`${ORIGIN}/tests/browser/restroomPassStarter.html`, { waitUntil: 'networkidle' });
    await page.locator('[data-starter-mounted]').waitFor();
    await page.waitForTimeout(1500);
    const pass = fetched.filter((url) => !url.includes('/tests/browser/') && /restroomPass|RestroomPass|studentPassModel|hallPass/.test(url));
    check(pass.length === 0, `${device.name} as shipped: no file of the pass is fetched`, pass.join(', '));
    check(fetched.every((url) => !/restroomPassState|cloudfunctions|callable/.test(url)), `${device.name} as shipped: no call`);
    check(await page.locator('[data-restroom-pass]').count() === 0, `${device.name} as shipped: no card`);
    await context.close();
  }
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED` : '\nall passed');
console.log(`Pictures: ${ARTIFACTS}`);
process.exit(failures.length ? 1 : 0);
