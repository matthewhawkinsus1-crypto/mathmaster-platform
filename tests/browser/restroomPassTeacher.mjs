// THE TEACHER'S RESTROOM PASS STRIP, IN A BROWSER (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.1;
// build step 4).
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/restroomPassTeacher.mjs [--pictures <dir>]
//
// At 1366×768 and 390×844, through rendered controls only, against a stand-in server shared by the strip and a
// student's card (tests/browser/restroomPassTeacherMain.jsx):
//
//   every state  quiet, one out, a line (amber), an Emergency (red), "says they are back": axe finds nothing (WCAG 2.1
//                A and AA), every button is reached by Tab and is at least 44 pixels tall, nothing scrolls sideways,
//                and a picture; on a laptop the strip sits at the top, on a phone at the bottom (above the new view's
//                rail)
//   Names off    no name anywhere on the strip or its line; the browser tab never carries a name, on or off
//   the line     Approve, refused over the class's limit with "Approve anyway"; Not now; Clear and approve next
//   Back, Clear, Not back yet, Give a pass (counted when chosen), the "no limits apply" mark and its yearly "Still
//                applies?" (T4), the class's history
//   R-CLOSE      the district's switch off and a student still out: the strip says the pass is off and who is out,
//                Back closes it; no Give a pass, no line, no mark, no history
//   T1 to T3     the class settings (the owner's yes of 2026-12-18): with no class on but one that may be turned on,
//                the quiet strip offers only Class settings; the form offers only the answer's bounds; a class whose
//                school does not have the pass shows why, with nothing to press; turn a class on (a weekly limit, two
//                out at once, closed today), the strip comes on; turn it off again from More; the server refuses
//                what the district no longer allows, in its own words; a device 5 minutes slow still shows the
//                server's time out
//   a journey    a student asks on their card -> the teacher's strip shows the line -> Approve -> the student's timer
//                -> "I'm back" -> the teacher clears -> both quiet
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
const ARTIFACTS = picturesAt || process.env.ARTIFACTS_DIR || path.join(here, 'artifacts/restroomPassTeacher');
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
const NAMES = ['Ada', 'Lovelace', 'Ben', 'Okafor', 'Cy', 'Young', 'Dee', 'Park'];

const open = async (device, query) => {
  const context = await browser.newContext({ viewport: device.viewport, isMobile: device.isMobile || false, hasTouch: device.hasTouch || false, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => check(false, `${device.name} ${query}: page error`, error.message));
  await page.goto(`${ORIGIN}/tests/browser/restroomPassTeacher.html?${query}`, { waitUntil: 'networkidle' });
  await page.locator('[data-restroom-pass-strip]').waitFor();
  return { page, context };
};
const toneOf = async (page) => page.locator('[data-restroom-pass-strip]').getAttribute('data-restroom-pass-strip');
const waitTone = async (page, tone) => page.locator(`[data-restroom-pass-strip="${tone}"]`).waitFor();
const press = async (page, action) => page.locator(`[data-restroom-pass-action="${action}"]`).first().click();
const calls = async (page) => page.evaluate(() => window.__calls);

/** What every state must hold, and its picture. */
const holds = async (page, device, label, include = '[data-restroom-pass-strip]') => {
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(sideways <= 0, `${device.name} ${label}: nothing scrolls sideways`, `${sideways}px`);
  const audit = await auditAccessibility(page, { name: `restroom-pass-teacher-${label}`, viewport: device.name, include });
  const found = Object.entries(audit.counts || {});
  check(found.length === 0, `${device.name} ${label}: axe finds nothing`, found.map(([key, count]) => `${key}×${count}`).join(', '));
  const buttons = page.locator(`${include} button`);
  const count = await buttons.count();
  for (let index = 0; index < count; index += 1) {
    const box = await buttons.nth(index).boundingBox();
    check(box && box.height >= 44, `${device.name} ${label}: button ${index + 1} is at least 44px tall`);
  }
  const title = await page.title();
  check(!NAMES.some((name) => title.includes(name)), `${device.name} ${label}: no name in the browser tab`, title);
  await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${label}-${device.name}.png`), fullPage: false });
};

for (const device of DEVICES) {
  // Each state, its place on the screen, its words.
  for (const [scenario, tone, words] of [
    ['quiet', 'quiet', 'Nobody is out.'],
    ['out', 'out', 'Ada L. is out.'],
    ['line', 'line', '1 out · 2 waiting · next: Ben O.'],
    ['emergency', 'emergency', 'Emergency: Dee P. went at once.'],
    ['backClaimed', 'line', '1 out · 1 waiting · next: Ben O.'],
  ]) {
    const { page, context } = await open(device, `scenario=${scenario}`);
    check(await toneOf(page) === tone, `${device.name} ${scenario}: the strip is ${tone}`, await toneOf(page));
    const summary = (await page.locator('[data-restroom-pass-summary]').innerText()).trim();
    check(summary.includes(words), `${device.name} ${scenario}: "${words}"`, summary);
    const box = await page.locator('[data-restroom-pass-strip]').boundingBox();
    if (device.name === 'phone') check(Math.abs(box.y + box.height - device.viewport.height) <= 2, `${device.name} ${scenario}: at the bottom of the screen`, `${box.y}+${box.height}`);
    else check(box.y <= 40, `${device.name} ${scenario}: at the top`, `${box.y}`);
    check(box.height >= 52 || device.name === 'phone', `${device.name} ${scenario}: one line, 52px or more`, `${box.height}`);
    // Every button of the strip by Tab.
    await page.locator('body').focus();
    const wanted = await page.locator('[data-restroom-pass-strip] button').evaluateAll((list) => list.map((button) => button.getAttribute('data-restroom-pass-action')));
    const reached = [];
    for (let tab = 0; tab < wanted.length + 2; tab += 1) {
      await page.keyboard.press('Tab');
      reached.push(await page.evaluate(() => document.activeElement?.getAttribute('data-restroom-pass-action')));
    }
    check(wanted.every((id) => reached.includes(id)), `${device.name} ${scenario}: every button is reached by Tab`, reached.join(','));
    if (scenario === 'out') {
      const clock = (await page.locator('[data-restroom-pass-clock]').innerText()).trim();
      check(/^4:0\d$/.test(clock), `${device.name} the time out counts up from the approval`, clock);
    }
    if (scenario === 'line' || scenario === 'out') {
      const title = await page.title();
      check(/^\(\d out( · \d waiting)?\) /.test(title), `${device.name} ${scenario}: the tab says the numbers`, title);
    }
    await holds(page, device, `strip-${scenario}`);
    await context.close();
  }

  // On a phone in the new view the strip sits just above the bottom rail.
  if (device.name === 'phone') {
    const { page, context } = await open(device, 'scenario=line&view=new');
    const strip = await page.locator('[data-restroom-pass-strip]').boundingBox();
    const rail = await page.locator('nav.tn-rail').boundingBox();
    check(Math.abs(strip.y + strip.height - rail.y) <= 4, `${device.name} new view: the strip sits just above the bottom rail`, `${strip.y + strip.height} vs ${rail.y}`);
    await holds(page, device, 'strip-line-new-view');
    await context.close();
  }

  // Names off: no name anywhere, the tab still numbers only.
  {
    const { page, context } = await open(device, 'scenario=line');
    await press(page, 'names');
    const text = await page.locator('[data-restroom-pass-strip]').innerText();
    check(await page.locator('[data-restroom-pass-action="names"]').getAttribute('aria-pressed') === 'false', `${device.name} Names off: the switch says so`);
    check(!NAMES.some((name) => text.includes(name)), `${device.name} Names off: no name on the strip`, text.replace(/\s+/g, ' '));
    check(text.includes('1 out · 2 waiting'), `${device.name} Names off: the numbers`, text.replace(/\s+/g, ' '));
    await holds(page, device, 'strip-names-off');
    await press(page, 'seeLine');
    const line = await page.locator('[data-restroom-pass-dialog]').innerText();
    check(!NAMES.some((name) => line.includes(name)), `${device.name} Names off: no name in the line either`, line.replace(/\s+/g, ' ').slice(0, 120));
    await context.close();
  }

  // The line: Approve refused over the limit, then Approve anyway; Not now.
  {
    const { page, context } = await open(device, 'scenario=line');
    await press(page, 'seeLine');
    await page.locator('[data-restroom-pass-dialog]').waitFor();
    check(await page.locator('[data-restroom-pass-line-row]').count() === 2, `${device.name} the line: two rows, in order`);
    await holds(page, device, 'line', '[data-restroom-pass-dialog]');
    await page.locator('[data-restroom-pass-line-row]').first().locator('[data-restroom-pass-action="approve"]').click();
    await page.locator('[data-restroom-pass-action="approveAnyway"]').waitFor();
    check((await page.locator('[data-restroom-pass-problem]').innerText()).includes('1 already out. Approve anyway?'), `${device.name} the line: over the limit, the server's words`);
    await holds(page, device, 'line-over-limit', '[data-restroom-pass-dialog]');
    await press(page, 'approveAnyway');
    await page.waitForFunction(() => window.__calls.includes('decideRestroomPass:approve:overMax'));
    await page.locator('[data-restroom-pass-line-row] [data-restroom-pass-action="notNow"]').first().click();
    await page.waitForFunction(() => window.__calls.includes('decideRestroomPass:notNow'));
    check((await page.locator('[data-restroom-pass-line-row]').first().innerText()).includes('(not now)'), `${device.name} the line: Not now stays in line, marked`);
    await page.locator('[data-restroom-pass-close]').click();
    check(await page.locator('[data-restroom-pass-dialog]').count() === 0, `${device.name} the line: Close closes`);
    await context.close();
  }

  // Back from the strip; Clear and approve next from the line.
  {
    const { page, context } = await open(device, 'scenario=out');
    await press(page, 'back');
    await waitTone(page, 'quiet');
    check((await calls(page)).includes('decideRestroomPass:back'), `${device.name} Back closes the pass`);
    await context.close();
  }
  {
    const { page, context } = await open(device, 'scenario=backClaimed');
    await press(page, 'seeLine');
    await press(page, 'clearAndApproveNext');
    await page.waitForFunction(() => window.__calls.includes('decideRestroomPass:clearAndApproveNext'));
    await page.locator('[data-restroom-pass-close]').click();
    await waitTone(page, 'out');
    check((await page.locator('[data-restroom-pass-summary]').innerText()).includes('Ben O. is out.'), `${device.name} Clear and approve next: the next one is out`);
    await context.close();
  }

  // Give a pass, counted when chosen.
  {
    const { page, context } = await open(device, 'scenario=quiet');
    await press(page, 'give');
    await page.locator('[data-restroom-pass-give-student]').selectOption('S3');
    await page.getByLabel('Count it toward the weekly limit').check();
    await holds(page, device, 'give-a-pass', '[data-restroom-pass-dialog]');
    await press(page, 'givePass');
    await waitTone(page, 'out');
    check((await calls(page)).includes('decideRestroomPass:givePass:counted'), `${device.name} Give a pass, counted`);
    await context.close();
  }

  // More: who is out (Not back yet, Clear), the mark, the history.
  {
    const { page, context } = await open(device, 'scenario=backClaimed');
    await press(page, 'more');
    await page.locator('[data-restroom-pass-out-row]').waitFor();
    await holds(page, device, 'more-who-is-out', '[data-restroom-pass-dialog]');
    await press(page, 'notBackYet');
    await page.waitForFunction(() => window.__calls.includes('decideRestroomPass:notBackYet'));
    await page.locator('[data-restroom-pass-part="marks"]').click();
    await page.locator('[data-restroom-pass-mark-row]').first().waitFor();
    await page.locator('[data-restroom-pass-mark-row]').nth(1).locator('[data-restroom-pass-action="mark"]').click();
    await page.locator('[data-restroom-pass-mark-row="marked"]').waitFor();
    check((await calls(page)).includes('setRestroomPassStudentStatus:mark'), `${device.name} the mark: "No limits apply"`);
    await holds(page, device, 'more-no-limits-apply', '[data-restroom-pass-dialog]');
    await page.locator('[data-restroom-pass-mark-row="marked"] [data-restroom-pass-action="unmark"]').click();
    await page.waitForFunction(() => window.__calls.includes('setRestroomPassStudentStatus:unmark'));
    await page.locator('[data-restroom-pass-part="history"]').click();
    await page.locator('[data-restroom-pass-history]').waitFor();
    check(await page.locator('[data-restroom-pass-history] tbody tr').count() === 2, `${device.name} the history: the class's passes`);
    await holds(page, device, 'more-history', '[data-restroom-pass-dialog]');
    await context.close();
  }

  // R-CLOSE: the district's switch off, a student still out.
  {
    const { page, context } = await open(device, 'scenario=out&mode=closing');
    const summary = (await page.locator('[data-restroom-pass-summary]').innerText()).trim();
    check(summary.includes('The restroom pass is off. Still out: Ada L.'), `${device.name} R-CLOSE: the pass is off, and who is still out`, summary);
    check(await page.locator('[data-restroom-pass-action="give"]').count() === 0, `${device.name} R-CLOSE: no Give a pass`);
    await holds(page, device, 'r-close-still-out');
    await press(page, 'more');
    check(await page.locator('[data-restroom-pass-part]').count() === 1, `${device.name} R-CLOSE: More offers only who is out`);
    await page.locator('[data-restroom-pass-close]').click();
    await press(page, 'back');
    await page.waitForFunction(() => window.__calls.includes('decideRestroomPass:back'));
    await page.locator('[data-restroom-pass-summary]', { hasText: 'The restroom pass is off. Nobody is out.' }).waitFor();
    check(true, `${device.name} R-CLOSE: Back closes it`);
    await holds(page, device, 'r-close-nobody-out');
    await context.close();
  }

  // T4: a mark from last school year asks "Still applies?"; "Yes, still applies" confirms it for this one.
  {
    const { page, context } = await open(device, 'scenario=quiet&marks=lastYear');
    await press(page, 'more');
    await page.locator('[data-restroom-pass-part="marks"]').click();
    await page.locator('[data-restroom-pass-mark-row="stillApplies"]').waitFor();
    check((await page.locator('[data-restroom-pass-mark-row="stillApplies"]').innerText()).includes('Cy Y. · no limits apply · Still applies?'), `${device.name} T4: last year's mark asks "Still applies?"`);
    await holds(page, device, 'more-still-applies', '[data-restroom-pass-dialog]');
    await page.locator('[data-restroom-pass-action="confirmMark"]').click();
    await page.waitForFunction(() => window.__calls.includes('setRestroomPassStudentStatus:confirmMark'));
    await page.locator('[data-restroom-pass-mark-row="stillApplies"]').waitFor({ state: 'detached' });
    check(await page.locator('[data-restroom-pass-mark-row="marked"]').count() === 1, `${device.name} T4: confirmed for this year, the mark stays and the question goes`);
    await context.close();
  }

  // T1 and T2: no class on, Algebra I may be turned on: the quiet strip, with only Class settings.
  {
    const { page, context } = await open(device, 'settings=off');
    const summary = (await page.locator('[data-restroom-pass-summary]').innerText()).trim();
    check(summary === 'Restroom pass: off for your classes', `${device.name} T1: the quiet strip says the pass is off for the teacher's classes`, summary);
    const actions = await page.locator('[data-restroom-pass-strip] button').evaluateAll((list) => list.map((button) => button.getAttribute('data-restroom-pass-action')));
    check(JSON.stringify(actions) === '["settings"]', `${device.name} T1: only Class settings, nothing else`, actions.join(','));
    await holds(page, device, 'strip-settings-only');
    await press(page, 'settings');
    await page.locator('[data-restroom-pass-settings-form="open"]').waitFor();
    const options = async (key) => page.locator(`[data-restroom-pass-setting="${key}"] option`).evaluateAll((list) => list.map((option) => option.value).join(','));
    const span = (low, high) => Array.from({ length: high - low + 1 }, (_, index) => String(low + index)).join(',');
    check(await options('weeklyLimit') === `,${span(1, 10)}`, `${device.name} T2: a weekly limit of none, or 1 to 10, as the answer allows`, await options('weeklyLimit'));
    check(await options('maxOutAtOnce') === span(1, 5), `${device.name} T2: 1 to 5 out at once`, await options('maxOutAtOnce'));
    check(await options('reminderMinutes') === span(3, 10), `${device.name} T2: a reminder after 3 to 10 minutes`, await options('reminderMinutes'));
    check(await options('longAbsenceMinutes') === span(8, 20), `${device.name} T2: a long absence after 8 to 20 minutes`, await options('longAbsenceMinutes'));
    check(await page.locator('[data-restroom-pass-setting="passTiers"]').count() === 0, `${device.name} T2: no passes (tiers): the district does not allow them`);
    const rules = await page.locator('[data-restroom-pass-settings-rules]').innerText();
    check(rules.includes('first 5 minutes') && rules.includes('Period 5'), `${device.name} T2: the district's rule, in words`, rules);
    await page.locator('[data-restroom-pass-setting="enabled"]').focus();
    const reached = [];
    for (let tab = 0; tab < 12; tab += 1) {
      reached.push(await page.evaluate(() => document.activeElement?.getAttribute('data-restroom-pass-setting') || document.activeElement?.getAttribute('data-restroom-pass-action') || document.activeElement?.type));
      await page.keyboard.press('Tab');
    }
    const controls = ['enabled', 'weeklyLimit', 'maxOutAtOnce', 'reminderMinutes', 'longAbsenceMinutes', 'nudgeWaiting', 'radio', 'saveSettings'];
    check(controls.every((id) => reached.includes(id)), `${device.name} T2: every control of the form is reached by Tab`, reached.join(','));
    await holds(page, device, 'class-settings', '[data-restroom-pass-dialog]');
    // Geometry: its school does not have the pass, so nothing to press, and why.
    await page.locator('[data-restroom-pass-settings-class]').selectOption('C2');
    await page.locator('[data-restroom-pass-settings-form="closed"]').waitFor();
    check((await page.locator('[data-restroom-pass-settings-why]').innerText()).includes('The restroom pass is not on for this school.'), `${device.name} T1: a class that may not be turned on says why`);
    check(await page.locator('[data-restroom-pass-settings-form="closed"] input').isDisabled(), `${device.name} T1: its switch is disabled`);
    check(await page.locator('[data-restroom-pass-action="saveSettings"]').count() === 0, `${device.name} T1: no Save that would be pointless`);
    await holds(page, device, 'class-settings-not-this-school', '[data-restroom-pass-dialog]');
    // Algebra I on, a weekly limit of 3, two out at once, closed today: saved, and the strip comes on.
    await page.locator('[data-restroom-pass-settings-class]').selectOption('C1');
    await page.locator('[data-restroom-pass-setting="enabled"]').check();
    await page.locator('[data-restroom-pass-setting="weeklyLimit"]').selectOption('3');
    await page.locator('[data-restroom-pass-setting="maxOutAtOnce"]').selectOption('2');
    await page.getByLabel('Closed today').check();
    await press(page, 'saveSettings');
    await page.locator('[data-restroom-pass-settings-saved]', { hasText: 'on for this class' }).waitFor();
    const saved = (await page.evaluate(() => window.__policies())).C1;
    check(saved.enabled === true && saved.weeklyLimit === 3 && saved.maxOutAtOnce === 2 && saved.today?.mode === 'closed' && saved.today?.period === 'Period 2',
      `${device.name} T2: saved through saveRestroomPassClassPolicy, as chosen`, JSON.stringify(saved));
    check((await calls(page)).filter((call) => call === 'restroomPassState:teacher').length === 1, `${device.name} T1: the teacher's answer asked again after the save`);
    check(await page.locator('[data-restroom-pass-setting="weeklyLimit"]').inputValue() === '3', `${device.name} T2: the form shows the server's new answer`);
    await holds(page, device, 'class-settings-saved', '[data-restroom-pass-dialog]');
    await page.locator('[data-restroom-pass-close]').click();
    await page.locator('[data-restroom-pass-action="give"]').waitFor();
    check((await page.locator('[data-restroom-pass-summary]').innerText()).trim() === 'Nobody is out.', `${device.name} T1: the pass on, the strip is the strip`);
    // Off again, from More.
    await press(page, 'more');
    await page.locator('[data-restroom-pass-part="settings"]').click();
    await page.locator('[data-restroom-pass-setting="enabled"]').uncheck();
    await press(page, 'saveSettings');
    await page.locator('[data-restroom-pass-settings-saved]', { hasText: 'off for this class' }).waitFor();
    await page.locator('[data-restroom-pass-close]').click();
    await page.locator('[data-restroom-pass-summary]', { hasText: 'Restroom pass: off for your classes' }).waitFor();
    check(await page.locator('[data-restroom-pass-action="give"]').count() === 0, `${device.name} T1: turned off from More, the strip is quiet again`);
    await context.close();
  }

  // The district stopped allowing a weekly limit after the answer was given: the server refuses it, in its own words.
  {
    const { page, context } = await open(device, 'settings=off&rules=changed');
    await press(page, 'settings');
    await page.locator('[data-restroom-pass-setting="enabled"]').check();
    await page.locator('[data-restroom-pass-setting="weeklyLimit"]').selectOption('3');
    await press(page, 'saveSettings');
    await page.locator('[data-restroom-pass-settings-form] [data-restroom-pass-problem]').waitFor();
    check((await page.locator('[data-restroom-pass-settings-form] [data-restroom-pass-problem]').innerText()).includes('The district does not allow a weekly limit.'), `${device.name} T2: the server's refusal, in its own words`);
    check(!(await page.evaluate(() => window.__policies())).C1.enabled, `${device.name} T2: nothing saved`);
    await holds(page, device, 'class-settings-refused', '[data-restroom-pass-dialog]');
    await context.close();
  }

  // T3: the device's clock 5 minutes slow; the time out is the server's.
  {
    const { page, context } = await open(device, 'scenario=out&skew=5');
    const clock = (await page.locator('[data-restroom-pass-clock]').innerText()).trim();
    check(/^4:0\d$/.test(clock), `${device.name} T3: the time out on the server's clock, though the device's is slow`, clock);
    await context.close();
  }

  // On, More also offers the class settings.
  {
    const { page, context } = await open(device, 'scenario=quiet');
    await press(page, 'more');
    check(await page.locator('[data-restroom-pass-part="settings"]').count() === 1, `${device.name} T1: More offers Class settings`);
    await context.close();
  }

  // A journey with a teacher and a student on one server.
  {
    const { page, context } = await open(device, 'scenario=quiet&student=1');
    await page.locator('[data-restroom-pass="S6"]').waitFor();
    await page.locator('[data-restroom-pass] [data-restroom-pass-action="request"]').click();
    await waitTone(page, 'line');
    check((await page.locator('[data-restroom-pass-summary]').innerText()).includes('next: Ada L.'), `${device.name} journey: the teacher sees Ada in line`);
    await holds(page, device, 'journey-line', 'body');
    await press(page, 'seeLine');
    await press(page, 'approve');
    await page.locator('[data-restroom-pass-close]').click();
    await waitTone(page, 'out');
    await page.locator('[data-restroom-pass-timer]').waitFor();
    check(true, `${device.name} journey: Approve -> the student's timer`);
    await page.locator('[data-restroom-pass-timer] [data-restroom-pass-action="back"]').click();
    await page.waitForFunction(() => window.__open().some((entry) => entry.status === 'backClaimed'));
    await press(page, 'clear');
    await waitTone(page, 'quiet');
    await page.locator('[data-restroom-pass="S26"]').waitFor();
    check(true, `${device.name} journey: cleared -> the student's pass is closed, the strip is quiet`);
    const order = (await calls(page)).filter((call) => !call.startsWith('restroomPassState'));
    check(JSON.stringify(order) === JSON.stringify(['requestRestroomPass:regular', 'decideRestroomPass:approve', 'markRestroomPassBack', 'decideRestroomPass:clear']), `${device.name} journey: the calls`, JSON.stringify(order));
    await context.close();
  }
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED` : '\nall passed');
console.log(`Pictures: ${ARTIFACTS}`);
process.exit(failures.length ? 1 : 0);
