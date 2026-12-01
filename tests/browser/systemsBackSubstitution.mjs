// A BACK-SUBSTITUTION THAT ENDS ON A NEGATIVE FRACTION, IN A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/systemsBackSubstitution.mjs [journey ...]
//
// An exit ticket (systems.algebraic2x2, fraction form, by substitution) gave
//
//   x − 5y = 0 ; −3x − y = 20          (−25/4, −5/4)
//
// The student isolated x, substituted, solved y = −5/4, back-substituted, and
// simplified to x = −25/4 — typed as −\frac{25}{4}, the minus outside the
// bar. The step required simplified final form and compared it as text with
// mathjs's −25 / 4, so it never finished: Verify never opened, the line under
// the board said "Choose an operation", and the question could not be
// submitted. Every journey here is worked with the workspace's own controls
// (systemsWorkspaceDriver.mjs), on the question the family builds for that
// instance (systemsBackSubstitutionQuestions.mjs).
//
//   preview-chromebook   Teacher Preview at 1366×768: the whole solve
//                        reaches Verify and submits, graded right, and the
//                        server path re-grades the recorded work the same
//   student-phone        Student View on a 390×844 touch screen, the same
//   unsimplified-held    x = −50/8 on the board: the step stays open and says
//                        what is left (not "Choose an operation"); Simplify
//                        to −25/4 finishes it and Verify opens
//
// Exit code 1 on any finding. Screenshots and report.json land in
// tests/browser/artifacts/systemsBackSubstitution/.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { normalizeToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { settle } from './relationWorkspaceDriver.mjs';
import { rewriteTerm, simplifyWholeSide } from './stepAlgebraDriver.mjs';
import { balancedMove, cancelMatchingFactors, cancelOn, simplifyIfAsked } from './equationWorkspacePlanner.mjs';
import {
  backSubstitute,
  checkMyWork,
  rowOf,
  solveEmbedded,
  substitute,
  verifyOriginalEquations,
} from './systemsWorkspaceDriver.mjs';
import { SYSTEMS_BACK_SUBSTITUTION_QUESTIONS } from './systemsBackSubstitutionQuestions.mjs';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const ARTIFACTS = path.join(repo, 'tests/browser/artifacts/systemsBackSubstitution');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const PAGE = `${ORIGIN}/tests/browser/systemsBackSubstitution.html`;
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const DEVICES = Object.freeze({
  chromebook: { viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
});

const findings = [];
const report = [];
const note = (journey, detail) => findings.push({ journey, detail });

const open = async (context, scope, questionIndex = 0) => {
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(`${PAGE}?scope=${scope}&q=${questionIndex}`);
  await page.waitForSelector('.mathmaster-algebraic-system-workflow', { timeout: 60000 });
  await settle(page, 1000);
  return { page, pageErrors };
};

const captured = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__backSub)));
const embedded = (page) => page.locator('.mathmaster-systems-embedded-step-algebra').first();
const verificationOpen = (page) => page.locator('.mathmaster-systems-verification-stage').first().isVisible().catch(() => false);
const horizontalOverflow = (page) => page.evaluate(() => {
  const width = document.documentElement.scrollWidth;
  return width > window.innerWidth + 1 ? `${width}px of content in a ${window.innerWidth}px viewport` : null;
});

/** The server's verdict on the work the browser recorded, by the shared ingestion grader. */
const serverVerdict = (question, toolResponse) => {
  const graded = gradeServerResponse({ question, response: normalizeToolResponse(toolResponse) });
  return { graded: graded.graded === true, isCorrect: graded.isCorrect === true };
};

/** Pick up the solved value and place it on its variable in one equation (no solve). */
const placeBackSubstitution = async (page, solvedVariable, index) => {
  await page.locator('button[aria-label^="Pick up the solved value "]:visible').first().click();
  await settle(page, 300);
  await page.locator('.mathmaster-systems-backsub-equations > div').nth(index)
    .locator(`[aria-label="Variable ${solvedVariable}. Place the selected value or expression here"]`).first().click();
  await settle(page, 900);
};

const wholeSolve = (scope, device) => async (name) => {
  const context = await browser.newContext(DEVICES[device]);
  const { page, pageErrors } = await open(context, scope);
  const steps = [];
  const log = (line) => steps.push(line);
  try {
    const { question } = await captured(page);
    const rows = question.equations.map((equation) => rowOf(equation));
    log(`start ${question.equations.join('  ;  ')} (key ${question.solutionKey.display})`);
    const reduction = await substitute(page, rows, log);
    const first = await solveEmbedded(page, reduction.surviving, log);
    const second = await backSubstitute(page, rows, { variable: reduction.surviving, value: first.value }, log);
    await settle(page, 600);
    if (!(await verificationOpen(page))) {
      const stuck = (await embedded(page).innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
      throw new Error(`back-substitution finished on ${second.variable} = ${second.value} but Verify did not open: ${stuck}`);
    }
    log('Verify opened');
    const solution = { [reduction.surviving]: first.value, [second.variable]: second.value };
    if (solution.x !== question.solutionKey.x || solution.y !== question.solutionKey.y) note(name, `solved (${solution.x}, ${solution.y}), the key says ${question.solutionKey.display}`);
    await verifyOriginalEquations(page, question.equations, solution, log);
    const overflow = await horizontalOverflow(page);
    if (overflow) note(name, `the page scrolls sideways: ${overflow}`);
    await checkMyWork(page, log);
    const after = await captured(page);
    const grade = after.grades.at(-1);
    if (!grade) note(name, 'Submit recorded no grade');
    else {
      if (grade.isCorrect !== true) note(name, `the browser graded the right solve ${grade.isCorrect}`);
      const server = serverVerdict(question, grade.toolResponse);
      if (!server.graded || server.isCorrect !== grade.isCorrect) note(name, `browser said ${grade.isCorrect}, server said ${JSON.stringify(server)}`);
      log(`graded: browser ${grade.isCorrect}, server ${server.isCorrect}`);
    }
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${name}.png`), fullPage: true });
    if (pageErrors.length) note(name, `page errors: ${pageErrors.join(' | ')}`);
    report.push({ journey: name, scope, device, steps });
  } catch (error) {
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `FAILED-${name}.png`), fullPage: true }).catch(() => {});
    note(name, `${error.message.split('\n').slice(0, 16).join(' // ')} — after: ${steps.at(-1) || 'nothing'}`);
    report.push({ journey: name, scope, device, steps, error: error.message.split('\n')[0] });
  } finally {
    await context.close();
  }
};

const journeys = {
  'preview-chromebook': wholeSolve('teacherPreview', 'chromebook'),
  'student-phone': wholeSolve('student', 'phone'),

  /**
   * −3x − (−5/4) = 20, worked to x = −50/8: isolated, right, not in lowest
   * terms. The step must hold, and say so; Simplify to −25/4 must finish it.
   */
  'unsimplified-held': async (name) => {
    const context = await browser.newContext(DEVICES.chromebook);
    const { page, pageErrors } = await open(context, 'teacherPreview');
    const steps = [];
    const log = (line) => steps.push(line);
    try {
      const { question } = await captured(page);
      const rows = question.equations.map((equation) => rowOf(equation));
      const reduction = await substitute(page, rows, log);
      await solveEmbedded(page, reduction.surviving, log);
      await placeBackSubstitution(page, reduction.surviving, 1);
      const host = embedded(page);
      const board = () => host.locator('[data-math-state]').first().getAttribute('data-math-state', { timeout: 3000 }).catch(() => null);
      await host.locator('[data-math-state]').first().waitFor({ timeout: 15000 });
      log(`back-substitution opened: ${await board()}`);
      await rewriteTerm(page, host, 'left', 1, '5/4');
      log(`rewrite -(-5/4) -> 5/4: ${await board()}`);
      await balancedMove(page, host, 'Subtract', '\\frac{5}{4}');
      await cancelOn(page, host, 'left', 'x', { variableTerms: false }, log);
      await simplifyIfAsked(page, host, 'right', '\\frac{75}{4}', log);
      await balancedMove(page, host, 'Divide by', '-3');
      await cancelMatchingFactors(page, host, log);
      await settle(page, 500);
      // Equivalent, so the box takes it; not in lowest terms.
      await simplifyIfAsked(page, host, 'right', '-\\frac{50}{8}', log);
      await settle(page, 1000);
      const state = await board();
      log(`board: ${state ?? '(closed)'}`);
      if (state === null || (await verificationOpen(page))) {
        note(name, `x = −50/8 finished a step that requires simplified final form (board ${state ?? 'closed'})`);
        return;
      }
      if (!/-\\frac\{50\}\{8\}/.test(state.replace(/\s+/g, ''))) note(name, `the route did not reach x = −50/8: ${state}`);
      const words = (await host.innerText()).replace(/\s+/g, ' ');
      if (/Choose an operation\. The value field/.test(words)) note(name, 'with x isolated but not simplified, the board still says "Choose an operation"');
      if (!/not in simplified final form yet/.test(words)) note(name, `the student is not told what is left: ${words.slice(-300)}`);
      log(`told: ${(words.match(/x is isolated, but [^.]*\.[^.]*\./) || ['(nothing)'])[0]}`);
      // Simplify it, as the line says, and the step finishes.
      await simplifyWholeSide(page, host, 'right', '-\\frac{25}{4}');
      await settle(page, 1200);
      if (!(await verificationOpen(page))) note(name, 'x = −25/4 after Simplify did not finish the step: Verify did not open');
      else log('Simplify -> x = -25/4: Verify opened');
      await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${name}.png`), fullPage: true });
      if (pageErrors.length) note(name, `page errors: ${pageErrors.join(' | ')}`);
      report.push({ journey: name, steps });
    } catch (error) {
      await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `FAILED-${name}.png`), fullPage: true }).catch(() => {});
      note(name, `${error.message.split('\n').slice(0, 16).join(' // ')} — after: ${steps.at(-1) || 'nothing'}`);
      report.push({ journey: name, steps, error: error.message.split('\n')[0] });
    } finally {
      await context.close();
    }
  },
};

if (SYSTEMS_BACK_SUBSTITUTION_QUESTIONS[0].equations.join(' ; ') !== 'x - 5y = 0 ; -3x - y = 20') {
  note('setup', `the harness mounts ${SYSTEMS_BACK_SUBSTITUTION_QUESTIONS[0].equations.join(' ; ')}, not the reported exit ticket`);
}

const requested = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const selected = requested.length ? requested : Object.keys(journeys);
for (const name of selected) {
  if (!journeys[name]) {
    note(name, 'no such journey');
    continue;
  }
  console.log(`journey ${name}`);
  await journeys[name](name);
}

await browser.close();
writeFileSync(path.join(ARTIFACTS, 'report.json'), `${JSON.stringify({ findings, report }, null, 2)}\n`);
for (const entry of report) console.log(JSON.stringify(entry));
if (findings.length) {
  console.error(`\n${findings.length} finding(s):`);
  findings.forEach((finding) => console.error(`  [${finding.journey}] ${finding.detail}`));
  process.exitCode = 1;
} else {
  console.log(`\nAll ${selected.length} journeys passed.`);
}
