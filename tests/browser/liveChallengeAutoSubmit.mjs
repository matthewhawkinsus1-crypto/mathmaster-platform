// LIVE CHALLENGE AUTO-SUBMIT, ASKED OF A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/liveChallengeAutoSubmit.mjs
//
// The real Step Algebra workspace under the real QuestionEngine, as the Live
// Challenge round mounts it (liveChallengeAutoSubmitMain.jsx), with the server
// stubbed to record each submission. Journeys, each a student's own clicks:
//
//   sends-once      isolating x shows "Solved — sending your answer…", then
//                   exactly one submission, after that note, about the delay
//                   AUTO_SUBMIT_DELAY_MS later; nothing more a second later
//   unsolved        a half-solved equation (x + 6 - 6 = 21 - 6) is never sent
//   off-by-default  the same solve on a screen that did not ask: nothing sent,
//                   and the Submit button is there
//   failed-send     the server refuses: Submit is still on screen and nothing
//                   is sent again by itself
//   inequality      a Solver Race round AS ISSUED (the server's public payload,
//                   rebuilt as the round screen rebuilds it; nothing set by
//                   hand): 3x > 21 is not sent at the start, nor with the division
//                   recorded but x not yet alone, and is sent once x is alone,
//                   with no graph or interval notation asked
//   undo-cancels    Undo in the moment the note is shown: nothing is sent, the note goes
//
// Done at isolation (slice SOLVER-RACE-DONE-AT-ISOLATION), every round as issued,
// every send graded by the real server contract (it must count):
//   two-step-inequality  3x + 8 > 29: subtract, cancel, divide, cancel: sent at x > …
//   absolute-values      |x| = 4: Reverse absolute value, OR, 4 and -4: sent at once,
//                        no candidate checks asked
//   no-solution          3|x + 5| + 3 = -5: subtract, cancel, divide, cancel, then
//                        Other operations > No solution: sent "No solution"
//   split-anyway         the same round, the student splits |x + 5| = -8/3 anyway:
//                        a refusal message that says what to reconsider, no shake,
//                        nothing sent; then No solution is sent
//   no-solution-inequality  |4x + 20| < -7: No solution, sent
//   all-reals            |x + 5| >= -7: All real numbers, sent
//   phone                no-solution and all-reals again on a phone (iPhone 13):
//                        the conclusion buttons are on screen, at least 32 px tall
//
// Screenshots (for the owner) land in tests/browser/artifacts/liveChallengeAutoSubmit/:
// note-shown.png, sent.png, undo-cancelled.png, inequality-sent.png,
// absolute-values-sent.png, no-solution-before.png, no-solution-sent.png,
// split-refused.png, all-reals-sent.png, phone-no-solution-before.png,
// phone-no-solution-sent.png, phone-all-reals-sent.png.
//
// Exit code 1 on any finding.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { balancedMove, simplifySide } from './stepAlgebraDriver.mjs';
import { balanced, cancelPair, declareOutcome, relationState, relationStatus } from './relationWorkspaceDriver.mjs';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { getPathToolContract } from '../../functions/shared/pathToolContracts.mjs';

const { chromium, answerNothing, playwrightDevices } = await import('./guardedBrowser.mjs');
const devices = await playwrightDevices();
const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = path.join(path.resolve(here, '../..'), 'tests/browser/artifacts/liveChallengeAutoSubmit');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const PAGE = `${ORIGIN}/tests/browser/liveChallengeAutoSubmit.html`;
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const report = [];
const expect = (journey, ok, detail) => { if (!ok) findings.push({ journey, detail }); };
const settle = (page, ms = 250) => page.waitForTimeout(ms);
const DELAY_MS = 500; // AUTO_SUBMIT_DELAY_MS (the platform test holds the two together)

const open = async (context, query = '') => {
  await answerNothing(context);
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push({ journey: 'page', detail: String(error) }));
  await page.goto(`${PAGE}${query}`);
  await page.waitForFunction(() => Boolean(window.__mmAuto));
  await page.evaluate(() => window.__mmAuto.clearStorage());
  await page.reload();
  await page.waitForSelector('[data-math-state]', { timeout: 20000 });
  await settle(page, 900);
  return page;
};
const calls = (page) => page.evaluate(() => window.__mmAuto.calls());

// x + 6 = 21: subtract 6 from both sides (the equation is then balanced but not yet
// worked), then cancel the +6 and -6 and simplify 21 - 6: x = 15, the variable isolated.
const subtractSix = async (page, host) => {
  await balancedMove(page, host, 'Subtract', '6');
  await settle(page, 400);
};
const cancelSix = async (page, host) => {
  const labels = await host.locator('[aria-label$="select to cancel"]').evaluateAll((elements) => elements.map((element) => element.dataset.termText));
  const six = labels.find((label) => /^[-+]?\s*6$/.test(label));
  if (six) await host.locator(`[data-term-text="${six}"][aria-label$="select to cancel"]`).first().click();
  await settle(page, 1200);
  // The right side is left as 21 - 6: the student simplifies it, and x = 15 stands alone.
  if (await page.locator('.algebra-optional-simplification').count()) await simplifySide(page, host, 'right', '15');
};

async function sendsOnce(context) {
  const journey = 'sends-once';
  const page = await open(context);
  const host = page.locator('body');
  expect(journey, (await calls(page)).length === 0, 'nothing is sent before anything is done');
  await subtractSix(page, host);
  await settle(page, 1000);
  expect(journey, (await calls(page)).length === 0, 'nothing is sent while x + 6 - 6 = 21 - 6 is not yet worked');
  await cancelSix(page, host);
  await page.waitForSelector('[data-auto-send]', { timeout: 4000 }).catch(() => {});
  const sendingSeenAt = await page.evaluate(() => window.__mmAuto.sendingSeenAt());
  expect(journey, sendingSeenAt !== null, 'the "Solved — sending your answer…" note was shown');
  await page.waitForFunction(() => window.__mmAuto.calls().length >= 1, null, { timeout: 4000 }).catch(() => {});
  const sent = await calls(page);
  expect(journey, sent.length === 1, `exactly one submission (${sent.length})`);
  if (sendingSeenAt !== null && sent[0]) {
    const gap = sent[0].at - sendingSeenAt;
    expect(journey, gap >= DELAY_MS - 150 && gap <= DELAY_MS + 700, `sent ${gap} ms after the note (the moment is ${DELAY_MS} ms)`);
    report.push({ journey, noteShownAt: sendingSeenAt, sentAt: sent[0].at, gapMs: gap, final: sent[0].final });
  }
  await settle(page, 1500);
  expect(journey, (await calls(page)).length === 1, 'still one submission a second and a half later');
  await page.screenshot({ path: path.join(ARTIFACTS, 'sent.png') });
  await page.close();
}

async function unsolved(context) {
  const journey = 'unsolved';
  const page = await open(context);
  await subtractSix(page, page.locator('body'));
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 0, 'a half-solved equation is never sent');
  expect(journey, (await page.locator('[data-auto-send]').count()) === 0, 'and no sending note');
  await page.close();
}

async function offByDefault(context) {
  const journey = 'off-by-default';
  const page = await open(context, '?auto=0');
  const host = page.locator('body');
  await subtractSix(page, host);
  await cancelSix(page, host);
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 0, 'a screen that did not ask is never sent for');
  expect(journey, (await page.locator('[data-auto-send]').count()) === 0, 'no sending note');
  expect(journey, (await page.locator('button.mathmaster-bar-submit:not([disabled])').count()) === 1, 'the Submit button is there and enabled');
  await page.close();
}

async function failedSend(context) {
  const journey = 'failed-send';
  const page = await open(context, '?fail=1');
  const host = page.locator('body');
  await subtractSix(page, host);
  await cancelSix(page, host);
  await page.waitForFunction(() => window.__mmAuto.calls().length >= 1, null, { timeout: 4000 }).catch(() => {});
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 1, `one send, and not again by itself (${(await calls(page)).length})`);
  expect(journey, (await page.locator('button.mathmaster-bar-submit').count()) === 1, 'the Submit button is still on screen');
  await page.close();
}


// The round as the room issues it, the server's verdict on what was sent.
const SEED = 'auto-submit-0';
const issued = (structureName) => generateSolverRaceQuestion(SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_${structureName}`), SEED);
const stepAlgebra = getPathToolContract('stepAlgebra');
const serverCounts = (structureName, final) => {
  const result = stepAlgebra.gradeStudentResponse(stepAlgebra.buildPrivateGradingDefinition(issued(structureName)), { finalRelation: final, finalEquation: final });
  return result.isCorrect === true && result.score === 1;
};
const roundQuery = (structureName) => `?q=${structureName}&seed=${SEED}`;
// The stages a round no longer asks for: the number line (graph, notation) and the candidate checks.
const noStage = async (page) => (await page.locator('.absolute-candidate-verification').count()) === 0
  && (await page.locator('text=/Number Line and Intervals|Build the graph|Write it in notation|Check each candidate in the original equation/').count()) === 0;
const sentOnceAndCounted = async (page, journey, structureName) => {
  await page.waitForFunction(() => window.__mmAuto.calls().length >= 1, null, { timeout: 5000 }).catch(() => {});
  await settle(page, 1500);
  const sent = await calls(page);
  expect(journey, sent.length === 1, `sent exactly once (${sent.length})`);
  expect(journey, sent[0] && serverCounts(structureName, sent[0].final), `the server credits what was sent (${JSON.stringify(sent[0]?.final)})`);
  report.push({ journey, round: issued(structureName).equation, final: sent[0]?.final ?? null, serverCounts: Boolean(sent[0] && serverCounts(structureName, sent[0].final)) });
  return sent;
};

async function inequality(context) {
  const journey = 'inequality';
  const page = await open(context, roundQuery('linearInequality_positive_coefficient'));
  const host = page.locator('body');
  await settle(page, 1500);
  const question = await page.evaluate(() => window.__mmAuto.question());
  expect(journey, question.equation === issued('linearInequality_positive_coefficient').equation, `the issued round is on screen (${question.equation})`);
  expect(journey, !('courseId' in question), 'the public payload, not the catalogue entry');
  const coefficient = String(question.equation).match(/^(\d+)\*x/)?.[1] || '3';
  expect(journey, (await calls(page)).length === 0, `${question.equation} is not sent`);
  await page.locator('button:has-text("Divide by")').first().click();
  await settle(page, 300);
  await page.locator('math-field').first().evaluate((element, value) => { element.setValue(value); element.dispatchEvent(new Event('input', { bubbles: true })); }, coefficient);
  await settle(page, 400);
  const place = page.locator('button[title="Place the divisor beneath this expression"]');
  await place.nth(0).click();
  await settle(page, 300);
  await place.nth((await place.count()) - 1).click();
  await settle(page, 300);
  await page.locator('button:has-text("Commit step")').click();
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 0, '(3x)/3 <= 18/3 is equivalent but x is not alone: not sent');
  const cancel = page.locator('button[data-cancel-key]');
  await cancel.nth(0).click();
  await settle(page, 300);
  await cancel.nth(2).click();
  await page.waitForFunction(() => window.__mmAuto.calls().length >= 1, null, { timeout: 4000 }).catch(() => {});
  expect(journey, await noStage(page), 'no graph or interval notation stage on screen');
  const sent = await calls(page);
  expect(journey, sent.length === 1, `x alone, arithmetic left, is sent once (${sent.length}), with no graph or interval stage first`);
  await settle(page, 1500);
  expect(journey, (await calls(page)).length === 1, 'and not again');
  expect(journey, sent[0] && serverCounts('linearInequality_positive_coefficient', sent[0].final), `the server credits ${JSON.stringify(sent[0]?.final)}`);
  report.push({ journey, round: question.equation, final: sent[0]?.final ?? null });
  await page.screenshot({ path: path.join(ARTIFACTS, 'inequality-sent.png') });
  await page.close();
}

async function twoStepInequality(context) {
  const journey = 'two-step-inequality';
  const name = 'linearInequality_two_step';
  const page = await open(context, roundQuery(name));
  const [, a, b] = issued(name).equation.match(/^(\d+)\*x([+-]\d+)/).map(Number);
  await balanced(page, b > 0 ? 'subtract' : 'add', String(Math.abs(b)));
  await cancelPair(page, 'left', 1, 2);
  expect(journey, (await calls(page)).length === 0, `${await relationState(page)}: not alone, not sent`);
  await balanced(page, 'divide', String(a));
  await cancelPair(page, 'left', 0, 2);
  expect(journey, await noStage(page), 'no graph, interval or candidate stage on screen');
  await sentOnceAndCounted(page, journey, name);
  await page.close();
}

async function absoluteValues(context) {
  const journey = 'absolute-values';
  const name = 'absoluteValueEquation_basic';
  const page = await open(context, roundQuery(name));
  const radius = issued(name).equation.match(/= (\d+)$/)[1];
  await reverseAbsolute(page, 'Two branches (OR)', [radius, `-${radius}`]);
  expect(journey, await noStage(page), 'no candidate checks asked');
  await sentOnceAndCounted(page, journey, name);
  await page.screenshot({ path: path.join(ARTIFACTS, 'absolute-values-sent.png') });
  await page.close();
}

const reverseAbsolute = async (page, structure, values) => {
  if (!(await page.locator('button:visible', { hasText: /^Reverse absolute value$/ }).count())) {
    await page.locator('button:visible', { hasText: /^Other operations/ }).first().click();
    await settle(page, 400);
  }
  await page.locator('button:visible', { hasText: /^Reverse absolute value$/ }).first().click();
  await settle(page, 500);
  await page.locator('button:visible', { hasText: structure }).first().click();
  await settle(page, 500);
  const fields = page.locator('math-field:visible');
  for (const [index, value] of values.entries()) {
    await fields.nth(index).evaluate((element, typed) => { element.setValue(typed); element.dispatchEvent(new Event('input', { bubbles: true })); }, value);
    await settle(page, 200);
  }
  await page.locator('button:visible', { hasText: 'Check split' }).first().click();
  await settle(page, 1200);
};

// 3|x + 5| + 3 = -5 down to |x + 5| = (-(5) - (3))/(3), as a student does it.
const isolateAbsolute = async (page) => {
  const [, outside, shift] = issued('absoluteValueEquation_no_solution').equation.match(/^(\d+)\*\|[^|]+\|\+(\d+)/);
  await balanced(page, 'subtract', shift);
  await cancelPair(page, 'left', 1, 2);
  await balanced(page, 'divide', outside);
  await cancelPair(page, 'left', 0, 2);
};

const conclusionButtonOnScreen = async (page, label) => {
  if (!(await page.locator('button:visible').filter({ hasText: new RegExp(`^${label}$`) }).count())) {
    await page.locator('button:visible').filter({ hasText: /^Other operations/ }).first().click();
    await settle(page, 300);
  }
  const button = page.locator('button:visible').filter({ hasText: new RegExp(`^${label}$`) }).first();
  await button.scrollIntoViewIfNeeded();
  const box = await button.boundingBox();
  const viewport = page.viewportSize();
  return Boolean(box && box.height >= 32 && box.y >= 0 && box.y + box.height <= viewport.height && box.x >= 0 && box.x + box.width <= viewport.width);
};

async function noSolution(context, { prefix = '', journey = 'no-solution' } = {}) {
  const name = 'absoluteValueEquation_no_solution';
  const page = await open(context, roundQuery(name));
  await isolateAbsolute(page);
  expect(journey, (await calls(page)).length === 0, `${await relationState(page)} is not sent`);
  expect(journey, await conclusionButtonOnScreen(page, 'No solution'), '"No solution" is on screen and at least 32 px tall');
  await page.screenshot({ path: path.join(ARTIFACTS, `${prefix}no-solution-before.png`) });
  await declareOutcome(page, 'noSolution');
  await sentOnceAndCounted(page, journey, name);
  await page.screenshot({ path: path.join(ARTIFACTS, `${prefix}no-solution-sent.png`) });
  await page.close();
}

async function splitAnyway(context) {
  const journey = 'split-anyway';
  const name = 'absoluteValueEquation_no_solution';
  const page = await open(context, roundQuery(name));
  await isolateAbsolute(page);
  const shakes = [];
  await page.exposeFunction('__mmShake', (name) => shakes.push(name));
  await page.evaluate(() => {
    new MutationObserver((mutations) => mutations.forEach((mutation) => {
      const name = String(mutation.target.className?.baseVal ?? mutation.target.className ?? '');
      if (/shake/i.test(name)) window.__mmShake(name);
    })).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });
    document.addEventListener('animationstart', (event) => { if (/shake/i.test(event.animationName)) window.__mmShake(event.animationName); }, true);
  });
  const before = await relationState(page);
  await reverseAbsolute(page, 'Two branches (OR)', ['-8/3', '8/3']);
  const status = await relationStatus(page);
  expect(journey, /not equivalent to the original absolute-value relation/.test(status), `a refusal message (${status})`);
  expect(journey, (await relationState(page)) === before, 'the board is unchanged');
  expect(journey, shakes.length === 0, `no shake (${shakes.join(', ')})`);
  await settle(page, 1200);
  expect(journey, (await calls(page)).length === 0, 'nothing is sent');
  report.push({ journey, refusal: status });
  await page.screenshot({ path: path.join(ARTIFACTS, 'split-refused.png') });
  const close = page.locator('button:visible', { hasText: /^×$/ });
  if (await close.count()) await close.first().click();
  await settle(page, 300);
  await declareOutcome(page, 'noSolution');
  await sentOnceAndCounted(page, journey, name);
  await page.close();
}

async function noSolutionInequality(context) {
  const journey = 'no-solution-inequality';
  const name = 'absoluteValueInequality_none';
  const page = await open(context, roundQuery(name));
  expect(journey, await conclusionButtonOnScreen(page, 'No solution'), '"No solution" is on screen');
  await declareOutcome(page, 'noSolution');
  await sentOnceAndCounted(page, journey, name);
  await page.close();
}

async function allReals(context, { prefix = '', journey = 'all-reals' } = {}) {
  const name = 'absoluteValueInequality_all_real';
  const page = await open(context, roundQuery(name));
  expect(journey, await conclusionButtonOnScreen(page, 'All real numbers'), '"All real numbers" is on screen and at least 32 px tall');
  await declareOutcome(page, 'allReals');
  await sentOnceAndCounted(page, journey, name);
  await page.screenshot({ path: path.join(ARTIFACTS, `${prefix}all-reals-sent.png`) });
  await page.close();
}

async function undoCancels(context) {
  const journey = 'undo-cancels';
  const page = await open(context);
  const host = page.locator('body');
  await subtractSix(page, host);
  await cancelSix(page, host);
  await page.waitForSelector('[data-auto-send]', { timeout: 4000 });
  await page.screenshot({ path: path.join(ARTIFACTS, 'note-shown.png') });
  await page.locator('.mathmaster-universal-undo:not([data-work-view-action])').first().click();
  await settle(page, 1600);
  expect(journey, (await calls(page)).length === 0, 'Undo in the moment cancels the send');
  expect(journey, (await page.locator('[data-auto-send]').count()) === 0, 'and the note goes');
  await page.screenshot({ path: path.join(ARTIFACTS, 'undo-cancelled.png') });
  await page.close();
}

const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
for (const run of [sendsOnce, unsolved, offByDefault, failedSend, inequality, undoCancels, twoStepInequality, absoluteValues, noSolution, splitAnyway, noSolutionInequality, allReals]) {
  try {
    await run(context);
  } catch (error) {
    findings.push({ journey: run.name, detail: `threw: ${error.message.split('\n').slice(0, 3).join(' | ')}` });
  }
}
const phone = await browser.newContext({ ...devices['iPhone 13'] });
for (const [name, run] of [['phone: no-solution', () => noSolution(phone, { prefix: 'phone-', journey: 'phone: no-solution' })], ['phone: all-reals', () => allReals(phone, { prefix: 'phone-', journey: 'phone: all-reals' })]]) {
  try {
    await run();
  } catch (error) {
    findings.push({ journey: name, detail: `threw: ${error.message.split('\n').slice(0, 3).join(' | ')}` });
  }
}
await browser.close();
writeFileSync(path.join(ARTIFACTS, 'report.json'), JSON.stringify({ findings, report }, null, 2));
console.log(JSON.stringify({ findings, report }, null, 2));
process.exitCode = findings.length ? 1 : 0;
