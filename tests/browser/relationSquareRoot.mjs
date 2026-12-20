// THE RELATION WORKSPACE TAKES A SQUARE ROOT OF A SQUARE WRITTEN IN LATEX — IN A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5231 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5231 node tests/browser/relationSquareRoot.mjs
//
//   (PLAYWRIGHT_MODULE=<path to playwright/index.mjs> when the default is not installed.)
//
// relationSquareRootMain.jsx mounts the real QuestionEngine and the real relation workspace
// (no Firebase) on a Chromebook-sized screen. Each journey opens one question, presses the
// workspace's own "Take square root" button as a student does, and reads what the board and the
// status line show.
//
// The fault (lane relation-square-root): a square that reaches the workspace as LaTeX, b^{2},
// becomes `b ^ (2)` (latexToExpression), and the square-root step refused it ("cannot prove this
// step preserves the real solution set") because squareBase did not look through the bracket
// around the exponent. The plain spelling b^2 was always accepted.
//
// Journeys:
//   plain        b^2 = 64           -> |b| = sqrt(64)   (control, green on main)
//   latexSource  b^{2} = 64         -> |b| = sqrt(64)   (red on main)
//   parenBase    (b)^{2} = 64       -> |(b)| = sqrt(64) (red on main)
//   shifted      (x+1)^{2} = 9      -> |(x+1)| = sqrt(9) (red on main)
//   typed        6^2 + b^2 = 10^2, the left side rewritten by TYPING 36 + b^2 on the keyboard:
//                MathLive gives b^2 without braces; recorded, not a fault
//   pasted       6^2 + b^2 = 10^2: subtract 36, rewrite the right side 64, then paste b^{2} as
//                the simpler left side (LaTeX with braces), take the square root (red on main)
//   (A cube, x^{3} = 27, never opens the relation workspace at all, so its refusal is held by the
//   unit tests, tests/platform/relationSquareRootLatexExponent.test.mjs.)
//
// Exit code 1 on any finding. Screenshots and report.json: tests/browser/artifacts/relationSquareRoot/ (git-ignored).

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5231';
const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(here, 'artifacts/relationSquareRoot');
const PLAYWRIGHT_MODULE = process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs';
const { chromium } = await import(PLAYWRIGHT_MODULE);

const REFUSED = /will not apply square roots here/;
const settle = (page, ms = 300) => page.waitForTimeout(ms);

const run = async () => {
  mkdirSync(ARTIFACTS, { recursive: true });
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  const state = () => page.locator('[data-math-state]').first().getAttribute('data-math-state');
  const status = async () => (await page.locator('[role="status"]:visible').allInnerTexts()).join(' / ');
  const open = async (q) => {
    await page.goto(`${ORIGIN}/tests/browser/relationSquareRoot.html?q=${q}&run=${q}-${Date.now()}`);
    await page.waitForSelector('[data-math-state]', { timeout: 60000 });
    await settle(page, 400);
  };
  const squareRoot = async () => {
    const tool = page.locator('[data-algebra-tool="squareRoot"]:visible').first();
    if (!(await tool.count())) {
      await page.locator('button:visible').filter({ hasText: /^Other operations/ }).first().click();
      await settle(page, 300);
    }
    await tool.click();
    await settle(page, 600);
  };
  const openSimplifySide = async (side) => {
    await page.locator('button:visible', { hasText: /^Simplify$/ }).first().click();
    await settle(page, 300);
    await page.locator('.mm-simplify-side-choice:visible', { hasText: `the ${side} side` }).first().click();
    await settle(page, 300);
    return page.locator(`math-field[aria-label^="A simpler version of the ${side} side"]:visible`).first();
  };
  const closeSimplify = async () => {
    const toggle = page.locator('button:visible', { hasText: /^Simplify$/ }).first();
    if (await toggle.count() && (await toggle.getAttribute('aria-expanded')) === 'true') { await toggle.click(); await settle(page, 250); }
  };
  const subtractFromBoth = async (value) => {
    await closeSimplify();
    await page.locator('button:visible').filter({ hasText: /^.Subtract$/ }).first().click();
    await settle(page, 250);
    const field = page.locator('math-field[aria-label="subtract value"]:visible').first();
    await field.evaluate((element, next) => { element.setValue(next); element.dispatchEvent(new Event('input', { bubbles: true })); }, value);
    await settle(page, 200);
    for (const side of ['left', 'right']) {
      const terms = page.locator(`button[data-cancel-key="0:${side === 'left' ? 0 : 1}"]:visible`);
      await terms.nth((await terms.count()) - 1).click();
      await settle(page, 200);
      await page.locator('.multi-relation-placement-mini-menu button:visible', { hasText: 'After' }).first().click();
      await settle(page, 200);
    }
    await page.locator('button:visible').filter({ hasText: /^(Apply|Commit|Apply to both sides)/ }).first().click();
    await settle(page, 600);
  };

  const findings = [];
  const report = [];
  const expectRoot = async (name, { before, after }) => {
    const shown = await state();
    if (before && shown !== before) findings.push(`${name}: the board opened as "${shown}", expected "${before}"`);
    await squareRoot();
    const result = await state();
    const said = await status();
    await page.screenshot({ path: path.join(ARTIFACTS, `${name}.png`) });
    report.push({ name, before: shown, after: result, status: said });
    if (after === 'refused') {
      if (!REFUSED.test(said) || result !== shown) findings.push(`${name}: a square root of a non-square was applied ("${result}")`);
    } else if (REFUSED.test(said) || result !== after) {
      findings.push(`${name}: the square root was refused or wrong: "${shown}" -> "${result}" (${said.slice(0, 90)})`);
    }
  };

  await open('plain');
  await expectRoot('plain', { before: 'b ^ 2 = 64', after: 'abs(b) = sqrt(64)' });
  await open('latexSource');
  await expectRoot('latexSource', { before: 'b ^ (2) = 64', after: 'abs(b) = sqrt(64)' });
  await open('parenBase');
  await expectRoot('parenBase', { before: '(b) ^ (2) = 64', after: 'abs((b)) = sqrt(64)' });
  await open('shifted');
  await expectRoot('shifted', { before: '(x + 1) ^ (2) = 9', after: 'abs((x + 1)) = sqrt(9)' });

  // Typed on the keyboard, as a student types it: MathLive writes b^2 with no braces.
  await open('pythagorean');
  let field = await openSimplifySide('left');
  await field.click();
  await page.keyboard.type('36+b^2', { delay: 30 });
  const typedLatex = await field.evaluate((element) => element.getValue('latex'));
  await page.keyboard.press('Enter');
  await settle(page, 700);
  report.push({ name: 'typed', typedLatex, board: await state() });
  if (/\{2\}/.test(typedLatex)) findings.push(`typed: the keyboard wrote "${typedLatex}" (with braces)`);

  // Inserted as LaTeX with braces, as a paste from another math field does. A balanced step
  // reprints the board (b ^ 2 again), so the paste matters when it is the last rewrite before the
  // square root: subtract 36 from both sides, then paste b^{2} as the simpler left side.
  await open('pythagorean');
  await subtractFromBoth('36');
  report.push({ name: 'pasted: after subtract', board: await state(), status: await status() });
  const pasteSide = async (side, latex) => {
    const target = await openSimplifySide(side);
    await target.evaluate((element, next) => { element.setValue(next); element.dispatchEvent(new Event('input', { bubbles: true })); }, latex);
    await settle(page, 200);
    await page.keyboard.press('Enter');
    await settle(page, 700);
    await closeSimplify();
  };
  await pasteSide('right', '64');
  await pasteSide('left', 'b^{2}');
  const ready = await state();
  report.push({ name: 'pasted: ready', board: ready, status: await status() });
  if (ready === 'b ^ (2) = 64') await expectRoot('pasted', { after: 'abs(b) = sqrt(64)' });
  else findings.push(`pasted: the board did not reach "b ^ (2) = 64" ("${ready}"), the journey could not be driven`);

  if (pageErrors.length) findings.push(`page errors: ${pageErrors.slice(0, 3).join(' | ')}`);
  writeFileSync(path.join(ARTIFACTS, 'report.json'), JSON.stringify({ origin: ORIGIN, report, findings }, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (findings.length) {
    console.error(`\n${findings.length} finding(s):\n - ${findings.join('\n - ')}`);
    process.exit(1);
  }
  console.log('\nrelationSquareRoot: every journey passed.');
};

await run();
