// THE STEP SOLVER SHAKES ONLY FOR A MISTAKE, ASKED OF A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/stepSolverNoShakeNonMistake.mjs
//
// The real Step Algebra workspace (the stepAlgebraStructureTools harness). For each
// refusal, does the board shake (`algebra-shake`) and what does the student read?
//
//   simplify-empty        Simplify a whole side, Check with nothing typed: no shake, the message
//   simplify-unreadable   the same with "2x+" typed: no shake, the message
//   simplify-wrong        the same with "5" typed (not equivalent): SHAKES
//   pending-unreadable    a balanced move's side typed as "15-": no shake, the message
//   pending-wrong         the same side typed as "14" (wrong): SHAKES
//   structure-gates       Split fraction offers no Commit before it is finished (its refusal is
//                         not reachable; the contract test holds that branch)
//   show-the-step-two-empty-checks  inside Show the Step, two empty checks: no shake, and
//                         "Answer without this step" still opens (every refusal is noted)
//   factor-wrong          Factor with a wrong remainder: refused with its message (observed and
//                         reported; this slice does not change the Factor tool's own check)
//
// Exit code 1 on any finding.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { balancedMove, openRewriteTool, openSimplify, setMathField, settle } from './stepAlgebraDriver.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = path.join(path.resolve(here, '../..'), 'tests/browser/artifacts/stepSolverNoShakeNonMistake');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const PAGE = `${ORIGIN}/tests/browser/stepAlgebraStructureTools.html`;
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
const findings = [];
const report = [];
const expect = (journey, ok, detail) => { if (!ok) findings.push({ journey, detail }); };

const open = async (context, questionIndex) => {
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push({ journey: 'page', detail: String(error) }));
  await page.goto(`${PAGE}?q=${questionIndex}`);
  await page.waitForFunction(() => Boolean(window.__mmStructure));
  await page.evaluate(() => window.__mmStructure.clearStorage());
  await page.reload();
  await page.waitForSelector('[data-math-state]', { timeout: 20000 });
  await settle(page, 900);
  return { page, host: page.locator('body') };
};
// Did the board shake at any moment while `act` ran and just after?
const shakeDuring = async (page, act) => {
  await page.evaluate(() => {
    window.__shook = Boolean(document.querySelector('.algebra-shake'));
    window.__shakeWatcher?.disconnect();
    window.__shakeWatcher = new MutationObserver(() => { if (document.querySelector('.algebra-shake')) window.__shook = true; });
    window.__shakeWatcher.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
  });
  await act();
  await settle(page, 700);
  return page.evaluate(() => { window.__shakeWatcher?.disconnect(); return window.__shook; });
};
const messages = async (page) => (await page.locator('[role="status"], [role="alert"]').allInnerTexts())
  .map((text) => text.trim()).filter((text) => text && !/tries left/.test(text)).join(' // ');

async function journey(name, wantShake, run) {
  try {
    const result = await run();
    report.push({ journey: name, shook: result.shook, said: result.said, ...result.extra });
    if (wantShake !== null) expect(name, result.shook === wantShake, wantShake ? 'a mistake did not shake' : 'a non-mistake shook the board');
    expect(name, Boolean(result.said), 'the student was told nothing');
  } catch (error) {
    findings.push({ journey: name, detail: `threw: ${error.message.split('\n').slice(0, 3).join(' | ')}` });
  }
}

// Simplify's whole-side route on 2x + 1(-4x + 12) = 2.
const simplifyLeftSide = (typed) => async () => {
  const { page, host } = await open(context, 5);
  await openSimplify(page, host);
  await host.locator('.mm-simplify-side-choice', { hasText: 'the left side' }).first().click();
  await settle(page, 200);
  const field = host.locator('math-field[aria-label^="A simpler version of the left side"]').first();
  if (typed) await setMathField(page, field, typed);
  const shook = await shakeDuring(page, () => host.locator('button.mm-simplify-side-check').first().click());
  const said = await messages(page);
  await page.screenshot({ path: path.join(ARTIFACTS, `simplify-${typed ? typed.replace(/\W/g, '_') : 'empty'}.png`) });
  await page.close();
  return { shook, said };
};

// A balanced move on 3x + 6 = 21 (subtract 6), then the right side's simplification.
const pendingRight = (typed) => async () => {
  const { page, host } = await open(context, 4);
  await balancedMove(page, host, 'Subtract', '6');
  // Cross out the cancelling pair if the level asks for it.
  for (const label of ['+ 6', '- 6']) {
    const term = host.locator(`[data-term-text="${label}"][aria-label$="select to cancel"]`).first();
    if (await term.count()) { await term.click(); await settle(page, 700); }
  }
  const field = host.locator('math-field[aria-label="Right side: enter your simplification"]');
  await field.waitFor({ timeout: 10000 });
  await setMathField(page, field, typed);
  const left = host.locator('math-field[aria-label="Left side: enter your simplification"]');
  if (await left.count()) await setMathField(page, left, '3x');
  const shook = await shakeDuring(page, () => host.locator('button.algebra-check-simplification').click());
  const said = await messages(page);
  await page.screenshot({ path: path.join(ARTIFACTS, `pending-${typed.replace(/\W/g, '_')}.png`) });
  await page.close();
  return { shook, said };
};

const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
await journey('simplify-empty', false, simplifyLeftSide(''));
await journey('simplify-unreadable', false, simplifyLeftSide('2x+'));
await journey('simplify-wrong', true, simplifyLeftSide('5'));
await journey('pending-unreadable', false, pendingRight('15-'));
await journey('pending-wrong', true, pendingRight('14'));

// The structure tools' "not finished" refusals (incomplete, noPairs, unchanged) are
// not reachable by a student: Commit split appears only once the split is complete,
// Apply cancellation is disabled with no pair, Keep this order until the order
// changed (StepAlgebraStructureTools.jsx). Their branch is held by the contract test
// (tests/platform/solverNoShakeForNonMistake.test.mjs); this run records the gates.
await journey('structure-gates', null, async () => {
  const { page, host } = await open(context, 9);
  await openRewriteTool(page, host, 'split');
  const commitShown = await host.locator('button.algebra-inline-commit', { hasText: 'Commit split' }).count();
  const said = await page.locator('.algebra-inline-mode-status').first().innerText();
  await page.close();
  expect('structure-gates', commitShown === 0, 'Commit split is offered before the split is complete');
  return { shook: false, said, extra: { commitSplitShownBeforeComplete: commitShown } };
});

await journey('factor-wrong', null, async () => {
  const { page, host } = await open(context, 1);
  await openRewriteTool(page, host, 'factor');
  for (const label of ['15 x', '- 45']) {
    await page.locator(`[data-term-text="${label}"][aria-label$="select as a term to factor"]`).first().click();
    await settle(page, 120);
  }
  await page.getByRole('button', { name: 'Factor to primes' }).first().click();
  await settle(page);
  for (const label of ['Factor 3 of 15 x', 'Factor 5 of 15 x', 'Factor 3 of negative 45', 'Factor 5 of negative 45']) {
    await page.locator(`button.algebra-structure-token[aria-label^="${label}"][aria-pressed="false"]`).first().click();
    await settle(page, 120);
  }
  await page.locator('.algebra-structure-controls button.algebra-inline-commit').last().click();
  await settle(page, 450);
  const remainders = page.locator('.algebra-structure-quotient math-field');
  await setMathField(page, remainders.nth(0), 'x');
  await setMathField(page, remainders.nth(1), '3');
  const shook = await shakeDuring(page, () => page.getByRole('button', { name: 'Check factoring' }).click());
  const said = await messages(page);
  await page.screenshot({ path: path.join(ARTIFACTS, 'factor-wrong.png') });
  await page.close();
  return { shook, said, extra: { note: 'refused by the Factor tool\'s own check (StepAlgebraStructureTools.jsx check); not changed by this slice' } };
});

// Show the Step counts every refusal, a mistake or not: two open "Answer without
// this step" (ShowTheStep.jsx). Two empty checks inside its Step Algebra step:
// no shake, and the way round still opens (the refusal note is kept).
await journey('show-the-step-two-empty-checks', false, async () => {
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push({ journey: 'page', detail: String(error) }));
  await page.goto(`${ORIGIN}/tests/browser/feedbackTeaches.html?q=stepMoves&role=practice&parts=1&run=${Date.now()}`, { waitUntil: 'networkidle' });
  await page.locator('[data-show-the-step]').first().waitFor();
  await settle(page, 900);
  const stepHost = page.locator('[data-show-the-step]').first();
  await openSimplify(page, stepHost);
  await stepHost.locator('.mm-simplify-side-choice', { hasText: 'the left side' }).first().click();
  await settle(page, 200);
  const before = await stepHost.locator('[data-step-skip]').count();
  let shook = false;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    shook = (await shakeDuring(page, () => stepHost.locator('button.mm-simplify-side-check').first().click())) || shook;
  }
  const skip = stepHost.locator('[data-step-skip]');
  await skip.first().waitFor({ timeout: 3000 }).catch(() => {});
  const offered = await skip.count();
  const skipText = offered ? await skip.first().innerText() : '';
  const said = await messages(page);
  await page.screenshot({ path: path.join(ARTIFACTS, 'show-the-step-two-empty-checks.png') });
  await page.close();
  expect('show-the-step-two-empty-checks', before === 0, 'the way round was offered before any refusal');
  expect('show-the-step-two-empty-checks', offered === 1 && skipText === 'Answer without this step', `two empty checks did not offer the way round (${offered}, "${skipText}")`);
  return { shook, said, extra: { skipOffered: offered, skipText } };
});

await browser.close();
writeFileSync(path.join(ARTIFACTS, 'report.json'), JSON.stringify({ findings, report }, null, 2));
console.log(JSON.stringify({ findings, report }, null, 2));
process.exitCode = findings.length ? 1 : 0;
