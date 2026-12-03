// ON A PHONE THE REPRESENTATION BRIDGE IS ONE STAGE AT A TIME.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   node tests/browser/representationBridgePhoneStages.mjs
//
// AUDIT_ORIGIN points it at a dev server on another origin.
//
// At 390px the classic bridge was four screens tall (2,804px), with 29 buttons
// and every locked stage drawn greyed out under "Check the … stage first". A
// phone now draws the stage in hand under a row of numbered steps
// (src/tools/representationBridge/bridgeStageSteps.js). This drives the real
// QuestionEngine page the keyboard sweep uses (keyboardSweep.html), on a
// 390x844 touch phone, as a student who knows the answer:
//
//   first open  the table stage only: no field of a locked stage, no "stage
//               first", locked steps named and disabled, every button 44px or
//               more, nothing wider than the screen, and far shorter than it was
//   a check     wrong: the stage stays and says so; right: the next stage is
//               drawn and its heading has focus
//   looking back a done step opens its stage with its result; Next returns
//   to the end  all five stages, then Submit, graded correct — the same
//               response a wide screen sends
//   keyboard    Tab from the top reaches every step and Submit; the heading is
//               not a Tab stop
//   no locks    with no stage checks (feedbackTiming submitOnly) every step is
//               open, Next walks all five, and filling a stage in does not
//               move the student on
//   sideways    at 844 wide the bridge draws every stage again, work intact
//   200% text   nothing is wider than the phone
// Exits non-zero on any failure.

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://localhost:5199';

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' };

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
};

const run = Date.now();
const open = async (context, variant, spec = null) => {
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${variant}: page error ${error.message}`));
  const specParam = spec ? `&spec=${encodeURIComponent(JSON.stringify(spec))}` : '';
  await page.goto(`${ORIGIN}/tests/browser/keyboardSweep.html?tool=representationBridge&shell=assignment&variant=${variant}-${run}${specParam}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.locator('.representation-bridge-submit').waitFor({ timeout: 60000 });
  await page.waitForTimeout(300);
  return page;
};
const toolOf = (page) => page.locator('.mathmaster-tool-shell').first();
const stageName = (page) => toolOf(page).locator('[data-bridge-stage] h3').innerText();
const focusedText = (page) => page.evaluate(() => `${document.activeElement?.tagName}:${(document.activeElement?.innerText || '').slice(0, 40)}`);
const stepNames = (page) => toolOf(page).locator('[data-bridge-step]').evaluateAll((steps) => steps.map((step) => `${step.getAttribute('aria-label')}${step.disabled ? ' [disabled]' : ''}`));
const checkStage = async (page) => {
  await toolOf(page).getByRole('button', { name: 'Check this stage' }).tap();
  await page.waitForTimeout(250);
};
// What a student has in front of them: the tool's height, its visible buttons,
// any of them under 44px, and how far anything runs past the screen's edge.
const measure = (page) => page.evaluate(() => {
  const root = document.querySelector('.mathmaster-tool-shell');
  const visible = (element) => { const box = element.getBoundingClientRect(); return box.width > 1 && box.height > 1; };
  const buttons = [...root.querySelectorAll('button')].filter(visible);
  const workspace = document.querySelector('.math-tool-workspace');
  return {
    height: Math.round(root.getBoundingClientRect().height),
    buttons: buttons.length,
    small: buttons
      .filter((button) => { const box = button.getBoundingClientRect(); return box.height < 43.5 || box.width < 43.5; })
      .map((button) => `${(button.getAttribute('aria-label') || button.innerText).slice(0, 30)} ${Math.round(button.getBoundingClientRect().width)}x${Math.round(button.getBoundingClientRect().height)}`),
    sideways: Math.max(document.documentElement.scrollWidth - window.innerWidth, workspace ? workspace.scrollWidth - workspace.clientWidth : 0),
  };
});

// ------------------------------------------------------------ the journey
{
  const context = await browser.newContext(PHONE);
  const page = await open(context, 'journey');
  const tool = toolOf(page);

  check(await stageName(page) === 'Table & rate of change', 'first open: the table stage', await stageName(page));
  check(await tool.locator('[data-bridge-stage]').count() === 1, 'first open: one stage is drawn');
  check(await tool.locator('input[aria-label="Slope m in general form"], input[aria-label="Coefficient a in factored form"], svg[role="application"]').count() === 0, 'first open: no field or plane of a locked stage');
  check(!/stage first/.test(await tool.innerText()), 'first open: no "Check the … stage first"');
  check(await tool.getByRole('group', { name: 'Highlight a connection across every panel' }).count() === 0, 'first open: no highlight buttons, with one panel to highlight');
  const names = await stepNames(page);
  check(names.join(' | ') === 'Step 1: Table, current step | Step 2: General form, locked [disabled] | Step 3: Factored form, locked [disabled] | Step 4: Graph, locked [disabled] | Step 5: Meaning, locked [disabled]', 'first open: five named steps, the locked ones disabled', names.join(' | '));
  check(/Step 1 of 5/.test(await tool.locator('[data-bridge-step-count]').innerText()), 'first open: "Step 1 of 5"');
  const first = await measure(page);
  // 2,804px and 29 buttons before; 900px and 15 when this was written.
  check(first.height < 1400, 'first open: under two screens tall', `${first.height}px`);
  check(first.buttons <= 18, 'first open: 18 buttons or fewer', `${first.buttons}`);
  check(first.small.length === 0, 'first open: every button is 44px or more', first.small.join('; '));
  check(first.sideways <= 0, 'first open: nothing wider than the phone', `${first.sideways}px`);

  // The table: three intervals of y = 5x − 20, the conclusion, the slope.
  const row = (number) => tool.getByRole('button', { name: new RegExp(`^Row ${number}:`) });
  for (const [from, to] of [[1, 2], [2, 3], [3, 4]]) {
    await row(from).tap();
    await row(to).tap();
    await tool.getByLabel('Change in x for this interval').fill('2');
    await tool.getByLabel('Change in y for this interval').fill('10');
    await tool.getByLabel('Rate of change for this interval').fill('5');
    await tool.getByRole('button', { name: 'Record this interval' }).tap();
  }
  await tool.getByRole('button', { name: 'The rate is constant' }).tap();
  await tool.getByLabel('Your slope m').fill('4');
  await checkStage(page);
  check(await stageName(page) === 'Table & rate of change', 'a wrong check: the stage stays', await stageName(page));
  check(/Needs another look/.test(await tool.innerText()), 'a wrong check: it says so');
  await tool.getByLabel('Your slope m').fill('5');
  const filled = await measure(page);
  check(filled.small.length === 0, 'the table filled in: every button is 44px or more', filled.small.join('; '));
  await checkStage(page);
  check(await stageName(page) === 'General form: y = mx + b', 'a right check: the next stage is drawn', await stageName(page));
  check((await focusedText(page)).startsWith('H3:General form'), 'a right check: focus is on the new stage\'s heading', await focusedText(page));
  check(await page.evaluate(() => { const box = document.activeElement.getBoundingClientRect(); return box.top >= 0 && box.bottom <= window.innerHeight; }), 'a right check: that heading is on the screen');
  check((await stepNames(page))[0] === 'Step 1: Table, correct', 'a right check: its step says correct', (await stepNames(page))[0]);
  check(await tool.locator('input[aria-label="Your slope m"]').count() === 0, 'a right check: the stage left is no longer drawn');

  // Looking back at a done stage, and returning.
  await tool.locator('[data-bridge-step="rateEvidence"]').tap();
  await page.waitForTimeout(200);
  check(await stageName(page) === 'Table & rate of change' && /Rate evidence correct/.test(await tool.innerText()), 'looking back: the done stage, with its result');
  await tool.locator('[data-bridge-next]').tap();
  await page.waitForTimeout(200);
  check(await stageName(page) === 'General form: y = mx + b' && (await focusedText(page)).startsWith('H3:General form'), 'looking back: Next returns, focus on the heading', await focusedText(page));

  await tool.getByLabel('Slope m in general form').fill('5');
  await tool.getByLabel('y-intercept b in general form').fill('-20');
  await tool.getByLabel('Equation in general/slope-intercept form').fill('y = 5x - 20');
  await checkStage(page);
  check(await stageName(page) === 'Factored linear form: y = a(x − c)', 'then the factored form', await stageName(page));
  await tool.getByLabel('Coefficient a in factored form').fill('5');
  await tool.getByLabel('Zero c in factored form').fill('4');
  await tool.getByLabel('Equation in factored linear form').fill('y = 5(x - 4)');
  await checkStage(page);
  check(await stageName(page) === 'Graph', 'then the graph', await stageName(page));
  // (4, 0) and (5, 5), by the plane's keys: the crosshair starts at the origin.
  await tool.locator('svg[role="application"]').first().focus();
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const graphed = await measure(page);
  check(graphed.small.length === 0 && graphed.sideways <= 0, 'the graph stage: every button 44px or more, nothing wider than the phone', `${graphed.small.join('; ')} ${graphed.sideways}px`);
  await checkStage(page);
  check(await stageName(page) === 'What the parts mean', 'then what the parts mean', await stageName(page));
  const MEANINGS = {
    'm =': ['dollars per item', 'profit earned for each item sold', 'rate of change / slope'],
    'b =': ['dollars', 'starting profit after paying the booth fee', 'y-intercept / constant term'],
    'c =': ['items', 'number of items that must be sold to break even', 'zero / x-intercept'],
  };
  for (const [part, choices] of Object.entries(MEANINGS)) {
    await tool.getByRole('button', { name: new RegExp(`^Edit the meaning of ${part}`) }).tap();
    for (const choice of choices) await tool.getByRole('button', { name: choice, exact: true }).tap();
  }
  check(await tool.locator('.representation-bridge-submit').isDisabled(), 'the last stage: Submit waits for its check');
  await checkStage(page);
  check(await stageName(page) === 'What the parts mean' && /Meaning connections correct/.test(await tool.innerText()), 'the last stage: it stays, with its result');
  check((await stepNames(page)).every((name) => /, correct/.test(name) && !/disabled/.test(name)), 'the last stage: every step says correct', (await stepNames(page)).join(' | '));
  check(await tool.locator('.representation-bridge-submit').isEnabled(), 'the last stage: Submit opens');

  // Keyboard only, from the top of the page.
  const stops = [];
  await page.evaluate(() => document.querySelector('button')?.focus());
  for (let i = 0; i < 80; i += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => { const element = document.activeElement; return element ? `${element.tagName}:${(element.getAttribute('aria-label') || element.innerText || '').slice(0, 40)}` : 'none'; });
    stops.push(stop);
    if (/Submit/.test(stop)) break;
  }
  check([1, 2, 3, 4, 5].every((number) => stops.some((stop) => stop.startsWith(`BUTTON:Step ${number}:`))) && /Submit/.test(stops[stops.length - 1]), 'keyboard: Tab reaches every step and then Submit', stops.join(' > '));
  check(!stops.some((stop) => stop.startsWith('H3')), 'keyboard: the stage heading is not a Tab stop');

  await tool.locator('.representation-bridge-submit').tap();
  await page.waitForFunction(() => window.__KB_GRADES__.some((entry) => entry.kind === 'grade'), null, { timeout: 5000 }).catch(() => {});
  const grades = await page.evaluate(() => window.__KB_GRADES__);
  check(grades.some((entry) => entry.kind === 'grade' && entry.isCorrect === true), 'Submit: the bridge is graded correct', JSON.stringify(grades));
  await context.close();
}

// ------------------------------------------------- no locks, and sideways
{
  const context = await browser.newContext(PHONE);
  const page = await open(context, 'open', { feedbackTiming: 'submitOnly' });
  const tool = toolOf(page);
  const names = await stepNames(page);
  check(names.length === 5 && names.every((name) => !/locked|disabled|correct/.test(name)), 'no locks: every step is open, and none names a verdict', names.join(' | '));
  check(await tool.getByRole('button', { name: 'Check this stage' }).count() === 0, 'no locks: no stage checks to press');
  const seen = [await stageName(page)];
  for (let i = 0; i < 4; i += 1) {
    await tool.locator('[data-bridge-next]').tap();
    await page.waitForTimeout(150);
    seen.push(await stageName(page));
  }
  check(new Set(seen).size === 5, 'no locks: Next walks all five stages', seen.join(' > '));
  check(await tool.locator('[data-bridge-next]').count() === 0, 'no locks: no Next after the last stage');
  await tool.locator('[data-bridge-step="generalForm"]').tap();
  await tool.getByLabel('Slope m in general form').fill('5');
  await tool.getByLabel('y-intercept b in general form').fill('-20');
  await tool.getByLabel('Equation in general/slope-intercept form').fill('y = 5x - 20');
  await page.waitForTimeout(200);
  check(await stageName(page) === 'General form: y = mx + b', 'no locks: filling a stage in does not move the student on', await stageName(page));
  check(await tool.locator('[data-bridge-step="generalForm"]').getAttribute('aria-label') === 'Step 2: General form, filled in, current step', 'no locks: a finished step says "filled in"', await tool.locator('[data-bridge-step="generalForm"]').getAttribute('aria-label'));

  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(300);
  check(await tool.locator('[data-bridge-layout="wide"]').count() === 1 && await tool.locator('[data-bridge-steps]').count() === 0, 'sideways: every stage is drawn again, without the steps');
  check(await tool.getByLabel('Slope m in general form').inputValue() === '5', 'sideways: the work is still in its boxes');
  await context.close();
}

// -------------------------------------------------------------- 200% text
{
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`large text: page error ${error.message}`));
  // What the browser's text-size setting changes (studentShellLargeText.mjs).
  const cdp = await context.newCDPSession(page);
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
  await page.goto(`${ORIGIN}/tests/browser/keyboardSweep.html?tool=representationBridge&shell=assignment&variant=text-${run}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.locator('.representation-bridge-submit').waitFor({ timeout: 60000 });
  await page.waitForTimeout(300);
  const large = await measure(page);
  check(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize)) === 32, '200% text: the page is at 200%');
  check(large.sideways <= 0, '200% text: nothing is wider than the phone', `${large.sideways}px`);
  check(await toolOf(page).locator('[data-bridge-step]').count() === 5 && large.small.length === 0, '200% text: five steps, every button 44px or more', large.small.join('; '));
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n${failures.map((failure) => `  - ${failure}`).join('\n')}`);
  process.exit(1);
}
console.log('\nThe Representation Bridge is one stage at a time on a phone.');
