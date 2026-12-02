// ISSUE #341: 3×3 SUBSTITUTION + DRAG-ONLY STEP ALGEBRA PREVIEWS, IN A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/algebraicSystems3x3.mjs
//
// Nothing here is typed that a student would not type. The 3×3 question is
// authored in the plain shape #341 asks for (no mode, no per-step metadata),
// opened through QuestionEngine exactly as App.jsx opens it, and solved with
// the real controls: embedded Step Algebra for every isolation, standard form
// and solve; the real token dragged (and select-then-placed) onto the real
// variables; the REAL 2×2 workflow for the reduced subsystem; the real
// verification cards.
//
// Journeys:
//
//   student-3x3        the whole solve, x + y + z = 6 / 2x - y + 3z = 9 /
//                      3x + 2y - z = 4 -> (1, 2, 3), with a leave-and-return
//                      or a full reload at every checkpoint #341 lists
//   preview-negated    Teacher Preview: isolating y puts -(…) into E2; the
//                      group must stay whole with the -1 offered to distribute
//   strip-fit-*        Q-24: with a solver open, every equation in the strip
//                      above it shows whole (1366×768 at 100%, 110% and 125%
//                      text with Isolate x and with R₁ simplifying; 390×844 at
//                      100%, 125% and 200% text, both too: PH07/C2-139 found no
//                      cut equation on the phone, and this keeps it so)
//   diagonal-3x3-*     TL43: 2x = 2, 3y = 6, z = 3 (student's choice of method)
//                      opens with no method to choose, each equation solved on
//                      its own (z = 3 as written), checked in all three
//                      equations and graded correct, at 1366×768 and 390×844
//   unreadable-rewrite x = -y - z + 6 rewritten as "6)-(y+z" or "x=6-y-z", which
//                      cannot be read on their own: refused in words, the
//                      reduction unchanged, no token; then 6 - y - z is taken
//   no-preview/*       Step Algebra -9x + 21 = 1 in Student View and Teacher
//                      Preview: selecting/typing does not preview; an actual
//                      drag and one-sided drop DO show a layout-neutral ghost
//                      preview; committed state changes only after both sides.
//
// Exit code 1 on any finding. Screenshots and a report of every observed value
// land in tests/browser/artifacts/algebraicSystems3x3/.

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  balancedMove,
  cancelFactor,
  cancelTerm,
  chooseOperation,
  closeInlineModes,
  combineLikeTerms,
  distribute,
  mathState,
  rewriteTerm,
  setMathField,
  settle,
  simplifySide,
  typeOperand,
  visibleEquation,
} from './stepAlgebraDriver.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const ARTIFACTS = path.join(repo, 'tests/browser/artifacts/algebraicSystems3x3');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const PAGE = `${ORIGIN}/tests/browser/algebraicSystems3x3.html`;

rmSync(ARTIFACTS, { recursive: true, force: true });
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const report = [];
const note = (journey, detail) => findings.push({ journey, detail });
let shotIndex = 0;
const shoot = (page, name) => page.screenshot({ path: path.join(ARTIFACTS, `${String(shotIndex += 1).padStart(2, '0')}-${name}.png`), fullPage: true });

/* ------------------------------------------------------------------ helpers */

const open = async (page, { scope = 'student', q = 0, fresh = true } = {}) => {
  await page.goto(`${PAGE}?scope=${scope}&q=${q}`);
  await page.waitForFunction(() => Boolean(window.__mm341));
  if (fresh) {
    await page.evaluate(() => window.__mm341.clearStorage());
    await page.reload();
    await page.waitForFunction(() => Boolean(window.__mm341));
  }
  await settle(page, 600);
};

const reloadInPlace = async (page) => {
  await page.reload();
  await page.waitForFunction(() => Boolean(window.__mm341));
  await page.locator('.mathmaster-reduction-workflow').first().waitFor({ timeout: 20000 });
  await settle(page, 800);
};

/** Leave the question for another one and come back: a genuine remount. */
const leaveAndReturn = async (page) => {
  await page.evaluate(() => window.__mm341.go(1));
  await settle(page, 600);
  await page.evaluate(() => window.__mm341.go(0));
  await page.locator('.mathmaster-reduction-workflow').first().waitFor({ timeout: 20000 });
  await settle(page, 800);
};

const reduction = async (page) => (await page.evaluate(() => window.__mm341.drafts()))[':work:tool']?.reduction || null;
/** Step Algebra reports completion after its own animation; wait for the draft to hold it. */
const reductionWhen = async (page, predicate, timeout = 8000) => {
  const started = Date.now();
  let state = await reduction(page);
  while (!predicate(state) && Date.now() - started < timeout) {
    await settle(page, 200);
    state = await reduction(page);
  }
  return state;
};
const workflow = (page) => page.locator('.mathmaster-reduction-workflow');
/** The Step Algebra embed that is on screen (a hidden, solved subsystem keeps none mounted). */
const solver = (page) => page.locator('.mathmaster-systems-embedded-step-algebra:visible').first();
const errorText = (page) => page.locator('.mathmaster-systems-substitution-feedback.is-error:visible').allInnerTexts();

const expect = (journey, condition, detail) => { if (!condition) note(journey, detail); return Boolean(condition); };

/**
 * Q-24: while a solver is open the originals (and derived equations) are a
 * strip above it. Every equation in it must show whole — no box in a card
 * narrower than what it holds. Returns the clipped ones.
 */
const clippedStripEquations = (page) => page.evaluate(() => (
  [...document.querySelectorAll('.mathmaster-reduction-layout.has-active-solver .mathmaster-reduction-equation-card')]
    .flatMap((card) => [card, ...card.querySelectorAll('*')]
      // A 1px box is the visually hidden spoken text, not a clipped equation.
      .filter((element) => element.clientWidth > 1 && element.scrollWidth > element.clientWidth + 1)
      .map((element) => `${card.innerText.replace(/\s+/g, ' ').trim()} (${element.scrollWidth}px in ${element.clientWidth}px)`))
));
const expectStripFits = async (page, journey, where) => {
  const strip = await page.locator('.mathmaster-reduction-layout.has-active-solver').count();
  expect(journey, strip === 1, `${where}: the originals are not a strip above an active solver`);
  const clipped = await clippedStripEquations(page);
  expect(journey, !clipped.length, `${where}: equations cut short in the strip: ${JSON.stringify(clipped)}`);
  return clipped;
};

/** Run one step of a journey; a failure is recorded with a screenshot and ends the journey. */
const step = async (page, journey, name, action) => {
  try {
    await action();
    return true;
  } catch (error) {
    const where = (error.stack || '').split('\n').find((line) => /algebraicSystems3x3\.mjs|stepAlgebraDriver\.mjs/.test(line)) || '';
    note(journey, `${name}: ${error.message.split('\n')[0]} ${where.trim()}`);
    await shoot(page, `FAILED-${journey}-${name.replace(/[^a-z0-9]+/gi, '-')}`).catch(() => {});
    return false;
  }
};

const dragTokenOnto = async (page, token, target, journey = 'drag') => {
  // A drop target near the bottom edge can sit under the floating work bar
  // (Undo, Start question over, Scratchpad, Calculator). In CI the reduced 2×2's
  // R₁/R₂ targets did: the drop landed on the bar and the journey timed out
  // waiting for a solver that never opened. When something covers the target,
  // scroll the page just enough to lift it clear, as a student would.
  const coverOf = () => target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x, y);
    if (!hit || element.contains(hit)) return null;
    const over = hit.getBoundingClientRect();
    const fromBottom = (over.top + over.bottom) / 2 > window.innerHeight / 2;
    return {
      by: (hit.closest('[class]')?.className || hit.tagName).toString().slice(0, 80),
      // Down lifts the target above a bar at the bottom; up drops it below one at the top.
      dy: fromBottom ? Math.ceil(y - over.top) + 24 : -Math.ceil(over.bottom - y) - 24,
    };
  });
  // A target below the fold loses the drop too. Nothing covers it there
  // (elementFromPoint finds nothing off screen), so Playwright scrolled it into
  // view with the button already down, and the drop landed nowhere. In CI the
  // 3×3 verification's z on Equation 3 did, whenever the click before it had
  // not scrolled the page: no card had all three values, "0 of 3 substituted". So
  // the token and the target come on screen together first, and the drag
  // itself never scrolls.
  const offScreenBy = async () => {
    const source = await token.elementHandle();
    const dy = await target.evaluate((element, tokenElement) => {
      const boxes = [element, tokenElement].map((node) => node.getBoundingClientRect());
      const top = Math.min(...boxes.map((box) => box.top));
      const bottom = Math.max(...boxes.map((box) => box.bottom));
      const margin = 16;
      if (top >= margin && bottom <= window.innerHeight - margin) return 0;
      // Centre the pair; a pair taller than the screen centres the target.
      const [low, high] = bottom - top <= window.innerHeight - 2 * margin ? [top, bottom] : [boxes[0].top, boxes[0].bottom];
      return Math.round((low + high) / 2 - window.innerHeight / 2);
    }, source);
    await source.dispose();
    return dy;
  };
  const offScreen = await offScreenBy();
  if (offScreen) {
    await page.evaluate((dy) => window.scrollBy(0, dy), offScreen);
    await settle(page, 200);
  }
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const cover = await coverOf();
    if (!cover) break;
    await page.evaluate((dy) => window.scrollBy(0, dy), cover.dy);
    await settle(page, 200);
  }
  const still = await coverOf();
  expect(journey, still === null, `the drop target is still covered by "${still?.by}" — the drop would land there instead`);
  expect(journey, (await offScreenBy()) === 0, 'the token and its drop target are not on screen together — the drag would scroll with the button down');
  await token.dragTo(target);
  await settle(page, 500);
};


/**
 * While a token is over a variable, that variable — and only that one — is
 * strongly highlighted. Checked by dispatching the same dragenter a real drag
 * produces, then leaving.
 */
const assertOnlyHoveredVariableHighlighted = async (page, journey, groupLabelPrefix, variable) => {
  const target = page.locator(`[aria-label^="${groupLabelPrefix}"] [data-variable="${variable}"]`).first();
  const handle = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.setData('text/plain', 'mathmaster-substitution:probe');
    return transfer;
  });
  await target.dispatchEvent('dragenter', { dataTransfer: handle });
  await settle(page, 120);
  const highlighted = await page.locator('.mathmaster-systems-variable-drop.is-drag-over').evaluateAll((elements) => elements.map((element) => `${element.closest('[role="group"]')?.getAttribute('aria-label')}|${element.dataset.variable}`));
  expect(journey, highlighted.length === 1 && highlighted[0].startsWith(groupLabelPrefix) && highlighted[0].endsWith(`|${variable}`), `drag-over highlight should be exactly the hovered ${variable}; saw ${JSON.stringify(highlighted)}`);
  await target.dispatchEvent('dragleave', { dataTransfer: handle });
  await settle(page, 80);
  return highlighted;
};

/* ------------------------------------------------------- 3×3 algebra steps */

/** x + y + z = 6  ->  x = -y - z + 6, with Step Algebra's own controls. */
const isolateXInEquationOne = async (page, journey) => {
  await page.locator('button[aria-label="Isolate x in Equation 1"]').click();
  const host = solver(page);
  await host.waitFor({ timeout: 15000 });
  // The embedded instance obeys the same no-preview rule as standalone Step Algebra.
  const before = await visibleEquation(host);
  await chooseOperation(page, host, 'Subtract');
  await typeOperand(page, host, 'y');
  await host.locator('button.algebra-pickup-button').click();
  await host.locator('[aria-label$="on the left side"]').first().click();
  await settle(page, 300);
  const oneSided = await visibleEquation(host);
  expect(journey, JSON.stringify(before) === JSON.stringify(oneSided), `embedded Step Algebra changed the equation after a one-sided placement: ${JSON.stringify(before)} -> ${JSON.stringify(oneSided)}`);
  await host.locator('[aria-label$="on the right side"]').first().click();
  await settle(page, 500);
  await cancelTerm(page, host, '- y');
  await balancedMove(page, host, 'Subtract', 'z');
  await cancelTerm(page, host, '- z');
  await page.locator('text=Isolated expression ready').waitFor({ timeout: 10000 });
};

const useFormAsToken = async (page) => {
  await page.locator('button', { hasText: 'Use this expression' }).click();
  await page.locator('.mathmaster-systems-substitution-token').waitFor({ timeout: 5000 });
};

/** R1: 2(-y - z + 6) - y + 3z = 9  ->  -3y + z = -3. */
// A term is matched by its source text, which is written either way once
// Simplify rebuilds a side: 2 (-z) as typed by distribution, 2 * -z after.
const standardizeR1 = async (page, { pauseAfterDistribution = null } = {}) => {
  await page.locator('button', { hasText: 'Simplify R₁' }).click();
  await settle(page, 700);
  await distribute(page, solver(page));
  if (pauseAfterDistribution) await pauseAfterDistribution();
  const host = solver(page);
  await rewriteTerm(page, host, 'left', /^2 \(-y\)$/, '-2y');
  await rewriteTerm(page, host, 'left', /2 (\(-z\)|\* -z)$/, '-2z');
  await rewriteTerm(page, host, 'left', /2 (\(6\)|\* 6)$/, '12');
  await combineLikeTerms(page, host, 'left', /y$/, '-3y');
  await combineLikeTerms(page, host, 'left', /z$/, 'z');
  await closeInlineModes(page, host);
  await balancedMove(page, host, 'Subtract', '12');
  await cancelTerm(page, host, '- 12');
  await simplifySide(page, host, 'right', '-3');
};

/** R2: 3(-y - z + 6) + 2y - z = 4  ->  -y - 4z = -14. */
const standardizeR2 = async (page, { pauseAfterDistribution = null } = {}) => {
  const open = page.locator('button', { hasText: 'Simplify R₂' });
  if (await open.count()) await open.click();
  await settle(page, 700);
  await distribute(page, solver(page));
  if (pauseAfterDistribution) await pauseAfterDistribution();
  const host = solver(page);
  await rewriteTerm(page, host, 'left', /^3 \(-y\)$/, '-3y');
  await rewriteTerm(page, host, 'left', /3 (\(-z\)|\* -z)$/, '-3z');
  await rewriteTerm(page, host, 'left', /3 (\(6\)|\* 6)$/, '18');
  await combineLikeTerms(page, host, 'left', /y$/, '-y');
  await combineLikeTerms(page, host, 'left', /z$/, '-4z');
  await closeInlineModes(page, host);
  await balancedMove(page, host, 'Subtract', '18');
  await cancelTerm(page, host, '- 18');
  await simplifySide(page, host, 'right', '-14');
};

const subsystem = (page) => page.locator('.mathmaster-algebraic-subsystem');

/** Inside the REAL 2×2 workflow: isolate z in R1, substitute into R2, solve y, back-substitute, solve z. */
const solveReducedSubsystem = async (page, journey, { pauseMidSolve = null } = {}) => {
  const sub = subsystem(page);
  await sub.locator('button[aria-label="Isolate z in R₁"]').click();
  let host = solver(page);
  await host.waitFor({ timeout: 15000 });
  await balancedMove(page, host, 'Add', '3y');
  await cancelTerm(page, host, '+ 3 y');
  await sub.locator('text=Isolated expression ready').waitFor({ timeout: 10000 });
  await sub.locator('button', { hasText: 'Use this expression' }).click();
  const token = sub.locator('.mathmaster-systems-substitution-token');
  await token.waitFor();
  const tokenBox = await token.boundingBox();
  expect(journey, tokenBox && tokenBox.height <= 64 && tokenBox.width <= 320, `subsystem token is not compact: ${JSON.stringify(tokenBox)}`);
  await dragTokenOnto(page, token, sub.locator('[aria-label^="R₂: choose where"] [data-variable="z"]'), journey);
  host = solver(page);
  await host.waitFor({ timeout: 15000 });
  if (pauseMidSolve) await pauseMidSolve();
  host = solver(page);
  // -y - 4(-3 + 3y) = -14
  await distribute(page, host);
  await rewriteTerm(page, host, 'left', /-4 \(-3\)|4 \(-3\)/, '12');
  await rewriteTerm(page, host, 'left', /4 (\(3|\* 3)/, '-12y');
  await combineLikeTerms(page, host, 'left', /y$/, '-13y');
  await closeInlineModes(page, host);
  await balancedMove(page, host, 'Subtract', '12');
  await cancelTerm(page, host, '- 12');
  await simplifySide(page, host, 'right', '-26');
  await balancedMove(page, host, 'Divide by', '-13');
  await cancelFactor(page, host);
  await simplifySide(page, host, 'right', '2');
  // Back-substitute y = 2 into R1 and solve for z.
  const valueToken = sub.locator('.mathmaster-systems-substitution-token');
  await valueToken.waitFor({ timeout: 10000 });
  await valueToken.click();
  await sub.locator('[aria-label^="R₁: choose where the solved value"] [data-variable="y"]').click();
  await settle(page, 600);
  host = solver(page);
  await host.waitFor({ timeout: 15000 });
  await rewriteTerm(page, host, 'left', /3 \(2\)|3 \* 2/, '-6');
  await closeInlineModes(page, host);
  await balancedMove(page, host, 'Add', '6');
  await cancelTerm(page, host, '+ 6');
  await simplifySide(page, host, 'right', '3');
};

const placeValue = async (page, how, tokenLocator, targetLocator) => {
  if (how === 'drag') await dragTokenOnto(page, tokenLocator, targetLocator);
  else {
    await tokenLocator.click();
    await targetLocator.click();
    await settle(page, 300);
  }
};

/* ----------------------------------------------------------------- journey */

const runFull3x3 = async (context, scope) => {
  const journey = `${scope}-3x3`;
  const observed = { journey };
  const page = await context.newPage();
  page.on('pageerror', (error) => note(journey, `uncaught page error: ${error.message}`));
  await open(page, { scope });
  await page.locator('.mathmaster-reduction-workflow').first().waitFor({ timeout: 20000 });

  const ok = await step(page, journey, 'initial view', async () => {
    // #359 added elimination as a real 3×3 path, so the badge now names both
    // methods the workspace can offer (matching the 2×2 badge's own wording),
    // even though THIS fixture is authored method:"substitution" and never
    // shows an Elimination control — asserted separately below.
    // The tool header's own badge. Work View's Help drawer (TOOL-3) repeats
    // the badge in its closed "About this tool" section.
    observed.badge = await page.locator('.mathmaster-tool-shell-badge', { hasText: 'Algebraic Systems (3×3 Substitution / Elimination)' }).count();
    expect(journey, observed.badge === 1, 'the 3×3 question did not route to the 3×3 substitution workspace');
    observed.originals = await page.locator('.mathmaster-reduction-reference [data-equation-id]').count();
    expect(journey, observed.originals === 3, `expected three original equations in the reference column, saw ${observed.originals}`);
    expect(journey, !(await page.locator('button', { hasText: 'Elimination' }).count()), 'elimination was offered on a 3×3 system');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(journey, overflow <= 1, `page scrolls horizontally by ${overflow}px`);
    await shoot(page, `${scope}-01-initial`);
  });
  if (!ok) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'isolate x in E1', async () => {
    await isolateXInEquationOne(page, journey);
    await shoot(page, `${scope}-02-isolated`);
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'leave after isolating, return', async () => {
    await leaveAndReturn(page);
    expect(journey, await page.locator('text=Isolated expression ready').count(), 'isolation was lost on leave-and-return');
    await useFormAsToken(page);
    // The token carries the expression; its name says it in words (pass 3,
    // A11Y-3: "Pick up the expression negative y minus z plus 6 …").
    observed.token = await page.locator('.mathmaster-systems-substitution-token').getAttribute('data-token-value');
    expect(journey, /-y - z \+ 6/.test(observed.token || ''), `token is not the student's isolated expression in plain notation: ${observed.token}`);
    const box = await page.locator('.mathmaster-systems-substitution-token').boundingBox();
    expect(journey, box && box.height <= 64 && box.width <= 320, `token is not compact: ${JSON.stringify(box)}`);
    // Nothing is pre-highlighted before the token is picked up.
    observed.preHighlighted = await page.locator('.mathmaster-systems-variable-drop.is-armed, .mathmaster-systems-variable-drop.is-drag-over').count();
    expect(journey, observed.preHighlighted === 0, `${observed.preHighlighted} variables were highlighted before the token was picked up`);
    await assertOnlyHoveredVariableHighlighted(page, journey, 'Equation 3: choose where', 'z');
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'neutral rejections', async () => {
    const token = page.locator('.mathmaster-systems-substitution-token');
    await token.click();
    await page.locator('[aria-label^="Equation 2: choose where"] [data-variable="y"]').click();
    await settle(page, 300);
    expect(journey, (await errorText(page)).some((text) => /does not match the isolated equation/.test(text)), 'dropping the x-expression on y was not rejected');
    await page.locator('button', { hasText: 'Carry this equation over unchanged' }).first().click();
    await settle(page, 300);
    expect(journey, (await errorText(page)).some((text) => /still contains x/.test(text)), 'carrying over an equation that contains x was not rejected');
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'universal Undo takes back one substitution target', async () => {
    await dragTokenOnto(page, page.locator('.mathmaster-systems-substitution-token'), page.locator('[aria-label^="Equation 2: choose where"] [data-variable="x"]'));
    expect(journey, (await reduction(page))?.targets?.E2, 'the first substitution was not recorded');
    await page.locator('button:visible', { hasText: 'Undo' }).first().click();
    await settle(page, 500);
    const undone = await reduction(page);
    expect(journey, !undone?.targets?.E2 && undone?.isolation?.tokenExpression, `Undo should take back only the E2 substitution: ${JSON.stringify(undone?.targets)}`);
    expect(journey, await page.locator('[aria-label^="Equation 2: choose where"]').count() === 1, 'Equation 2 did not return as a drop target after Undo');
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'substitute into E2 by drag, then reload', async () => {
    await dragTokenOnto(page, page.locator('.mathmaster-systems-substitution-token'), page.locator('[aria-label^="Equation 2: choose where"] [data-variable="x"]'));
    const state = await reduction(page);
    observed.afterFirstTarget = state?.targets;
    expect(journey, state?.targets?.E2?.mode === 'substituted' && /2 \* \(-y - z \+ 6\)/.test(state.targets.E2.rawText), `E2 substitution not recorded: ${JSON.stringify(state?.targets)}`);
    expect(journey, await page.locator('.mathmaster-systems-substitution-token').count() === 1, 'the token must stay available for the second target');
    expect(journey, /Reduced equations 0 of 2/.test(await workflow(page).innerText()), 'progress should read Reduced equations 0 of 2');
    await shoot(page, `${scope}-03-one-target-substituted`);
    await reloadInPlace(page);
    const reloaded = await reduction(page);
    expect(journey, reloaded?.targets?.E2?.rawText === state?.targets?.E2?.rawText, 'the one completed target did not survive a reload');
    expect(journey, await page.locator('.mathmaster-systems-substitution-token').count() === 1, 'the token was lost across the reload');
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'substitute into E3 by select-then-place', async () => {
    await placeValue(page, 'click', page.locator('.mathmaster-systems-substitution-token'), page.locator('[aria-label^="Equation 3: choose where"] [data-variable="x"]'));
    const state = await reduction(page);
    expect(journey, state?.targets?.E3?.mode === 'substituted', 'E3 substitution not recorded');
    expect(journey, !(await page.locator('.mathmaster-systems-substitution-token').count()), 'the token should retire once both targets have it');
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'standardize R1 (leave mid-solve)', async () => {
    await standardizeR1(page, {
      pauseAfterDistribution: async () => {
        // A substituted equation is the widest card the strip holds.
        await expectStripFits(page, journey, 'standardizing R1');
        const mid = await mathState(solver(page));
        await leaveAndReturn(page);
        const back = await mathState(solver(page));
        expect(journey, mid === back, `Step Algebra work on R1 did not survive leave-and-return: ${mid} -> ${back}`);
      },
    });
    const state = await reductionWhen(page, (value) => value?.targets?.E2?.standardText);
    observed.r1 = state?.targets?.E2?.standardText;
    expect(journey, /-3\s*y\s*\+\s*z\s*=\s*-3/.test(observed.r1 || ''), `R1 standard form not recorded: ${observed.r1}`);
    await shoot(page, `${scope}-04-r1-standard-form`);
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'standardize R2', async () => {
    await standardizeR2(page);
    const state = await reductionWhen(page, (value) => value?.targets?.E3?.standardText);
    observed.r2 = state?.targets?.E3?.standardText;
    expect(journey, /-\s*y\s*-\s*4\s*z\s*=\s*-14/.test(observed.r2 || ''), `R2 standard form not recorded: ${observed.r2}`);
    await subsystem(page).waitFor({ timeout: 10000 });
    observed.subsystemEquations = await subsystem(page).locator('.mathmaster-algebraic-subsystem-equation').allInnerTexts();
    expect(journey, observed.subsystemEquations.length === 2, `reduced subsystem should show two equations, saw ${observed.subsystemEquations.length}`);
    expect(journey, await page.locator('.mathmaster-reduction-reference [data-equation-id]').count() === 3, 'the originals must stay visible as reference once the subsystem appears');
    await shoot(page, `${scope}-05-reduced-subsystem`);
    await reloadInPlace(page);
    expect(journey, await subsystem(page).count() === 1 && await subsystem(page).isVisible(), 'the reduced subsystem did not come back after a reload');
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'solve the reduced 2×2 with the real 2×2 workflow', async () => {
    await solveReducedSubsystem(page, journey, {
      pauseMidSolve: async () => {
        await leaveAndReturn(page);
        expect(journey, await solver(page).count(), 'the subsystem one-variable solve did not reopen after leave-and-return');
      },
    });
    await page.locator('.mathmaster-reduction-back-stage').waitFor({ timeout: 10000 });
    observed.valueChips = await page.locator('.mathmaster-reduction-value-chip').allInnerTexts();
    expect(journey, observed.valueChips.includes('y = 2') && observed.valueChips.includes('z = 3'), `solved values not shown: ${JSON.stringify(observed.valueChips)}`);
    expect(journey, !(await subsystem(page).isVisible()), 'the solved subsystem should collapse out of the way');
    await shoot(page, `${scope}-06-subsystem-solved`);
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'back-substitute into the isolated relationship and solve x', async () => {
    const back = page.locator('.mathmaster-reduction-back-stage');
    const tokenFor = (name) => back.locator(`.mathmaster-systems-substitution-token[aria-label$="for ${name}"]`);
    const relation = back.locator('[aria-label^="Isolated relationship: place"]');
    await placeValue(page, 'click', tokenFor('y'), relation.locator('[data-variable="z"]'));
    expect(journey, (await errorText(page)).some((text) => /different variable/.test(text)), 'placing y on z was not rejected');
    await placeValue(page, 'drag', tokenFor('y'), relation.locator('[data-variable="y"]'));
    await reloadInPlace(page);
    await placeValue(page, 'click', page.locator('.mathmaster-reduction-back-stage .mathmaster-systems-substitution-token[aria-label$="for z"]'), page.locator('[aria-label^="Isolated relationship: place"] [data-variable="z"]'));
    const host = solver(page);
    await host.waitFor({ timeout: 15000 });
    observed.backSolveStart = await mathState(host);
    expect(journey, /x/.test(observed.backSolveStart || '') && /6/.test(observed.backSolveStart || ''), `back-substitution solve did not open on the relationship: ${observed.backSolveStart}`);
    // Not calculated for the student: x = -2 - 3 + 6 is still to simplify.
    expect(journey, !/^\s*x\s*=\s*1\s*$/.test(observed.backSolveStart || ''), 'the back-substitution result was calculated for the student');
    await combineLikeTerms(page, host, 'right', /\d$/, '1');
    await page.locator('.mathmaster-systems-verification-stage').waitFor({ timeout: 10000 });
    const state = await reductionWhen(page, (value) => value?.back?.solved);
    observed.back = state?.back;
    expect(journey, state?.back?.solved?.value === 1, `x not recorded as 1: ${JSON.stringify(state?.back)}`);
    await shoot(page, `${scope}-07-back-substituted`);
  }))) { report.push(observed); await page.close(); return; }

  if (!(await step(page, journey, 'verify in all three original equations', async () => {
    const verify = page.locator('.mathmaster-systems-verification-stage');
    const tokenFor = (name) => verify.locator(`.mathmaster-systems-substitution-token[aria-label$="for ${name}"]`);
    const card = (id) => verify.locator(`[data-verify-id="${id}"]`);
    // One wrong placement first: the guard still works here.
    await placeValue(page, 'click', tokenFor('x'), card('E1').locator('[data-variable="y"]'));
    expect(journey, (await errorText(page)).some((text) => /different variable/.test(text)), 'placing x on y during verification was not rejected');
    // #369: each value is placed ONCE — into any card, by drag or by click —
    // and goes into every original equation with that variable. A right side
    // that is already a number is shown as given; the left side of each
    // equation is still the student's to simplify and check.
    const sides = { E1: '6', E2: '9', E3: '4' };
    const placements = [['x', 'E1', 'drag'], ['y', 'E2', 'click'], ['z', 'E3', 'drag']];
    for (const [name, id, mode] of placements) {
      await placeValue(page, mode, tokenFor(name), card(id).locator(`[data-variable="${name}"]`));
    }
    const substituted = await verify.locator('[data-verify-id]').filter({ hasText: 'Values substituted' }).count();
    expect(journey, substituted === 3, `three placements substituted into ${substituted} of 3 original equations`);
    await leaveAndReturn(page);
    for (const [id, left] of Object.entries(sides)) {
      const n = id.slice(1);
      expect(journey, (await page.locator(`math-field[aria-label="Equation ${n} right side value"]`).count()) === 0 && (await card(id).locator('[data-given-side="right"]').count()) === 1, `${id}: the numeric right side still has to be retyped`);
      await setMathField(page, page.locator(`math-field[aria-label="Equation ${n} left side value"]`), left);
      await card(id).locator('button', { hasText: `Check equation ${n}` }).click();
      await settle(page, 300);
      expect(journey, /Both sides check out/.test(await card(id).innerText()), `${id} did not verify`);
    }
    await shoot(page, `${scope}-08-verified`);
  }))) { report.push(observed); await page.close(); return; }

  await step(page, journey, 'check my work', async () => {
    await workflow(page).locator('button', { hasText: /^Submit — / }).first().click();
    await settle(page, 800);
    observed.result = await page.locator('text=Correct').count();
    expect(journey, observed.result > 0, 'the completed 3×3 was not graded correct');
    observed.triple = await page.locator('.mathmaster-reduction-ordered-triple').innerText();
    expect(journey, /\(1, 2, 3\)/.test(observed.triple), `ordered triple not shown as (1, 2, 3): ${observed.triple}`);
    await shoot(page, `${scope}-09-complete`);
  });
  report.push(observed);
  await page.close();
};

/**
 * TL43 (C2-138): equations that each hold one different variable used to strand
 * both methods; the student now solves each equation on its own and checks the
 * three values, with nothing chosen for a method.
 */
const runDiagonal3x3 = async (browserInstance, name, viewport) => {
  const journey = `diagonal-3x3-${name}`;
  const observed = { journey };
  const scoped = await browserInstance.newContext({ viewport });
  const page = await scoped.newPage();
  page.on('pageerror', (error) => note(journey, `uncaught page error: ${error.message}`));
  await open(page, { scope: 'student', q: 5 });
  const board = page.locator('[data-by-equation]');
  if (!(await step(page, journey, 'the board opens with no method to choose', async () => {
    await board.waitFor({ timeout: 20000 });
    expect(journey, !(await page.locator('button', { hasText: /^(Substitution|Elimination)$/ }).count()), 'a method was offered for equations that share no variable');
    expect(journey, /Each equation has only one variable: x in Equation 1, y in Equation 2 and z in Equation 3/.test(await workflow(page).innerText()), 'the board does not say why there is no method');
    expect(journey, !(await page.locator('[data-no-shared-variable]').count()), 'the old "cannot be finished" box is still shown');
    const rowText = await page.locator('[data-by-equation-row]').allInnerTexts();
    expect(journey, rowText.length === 3 && /as written/.test(rowText[2]) && !/as written/.test(rowText[0] + rowText[1]), `only z = 3 is read as written: ${JSON.stringify(rowText)}`);
    expect(journey, /solve for x/.test(rowText[0]) && /solve for y/.test(rowText[1]), `Equations 1 and 2 are the student's to solve: ${JSON.stringify(rowText)}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(journey, overflow <= 1, `page scrolls horizontally by ${overflow}px`);
    await shoot(page, `${journey}-01-open`);
  }))) { report.push(observed); await scoped.close(); return; }

  if (!(await step(page, journey, 'solve each equation for its variable', async () => {
    // 2x = 2: divide by 2, and both sides' factors cancel. 3y = 6: divide by
    // 3, cancel on the left, simplify 6/3 on the right.
    let host = solver(page);
    await host.waitFor({ timeout: 15000 });
    await balancedMove(page, host, 'Divide by', '2');
    await cancelFactor(page, host);
    // 2/2 on the right is a cancelling pair of its own.
    await host.locator('.algebra-equation-box').nth(1).locator('[aria-label$="mark this factor for cancellation"]').first().click();
    await settle(page, 800);
    await page.waitForFunction(() => !/solve for x/.test(document.querySelector('[data-by-equation-row="0"]')?.innerText || 'solve for x'), null, { timeout: 10000 });
    host = solver(page);
    await host.waitFor({ timeout: 15000 });
    await balancedMove(page, host, 'Divide by', '3');
    await cancelFactor(page, host);
    await simplifySide(page, host, 'right', '2');
    await page.waitForFunction(() => !/solve for y/.test(document.querySelector('[data-by-equation-row="1"]')?.innerText || 'solve for y'), null, { timeout: 10000 });
    await page.locator('.mathmaster-systems-verification-stage').waitFor({ timeout: 10000 });
    observed.triple = await page.locator('.mathmaster-reduction-ordered-triple').innerText();
    expect(journey, /\(1, 2, 3\)/.test(observed.triple), `ordered triple not shown as (1, 2, 3): ${observed.triple}`);
    await shoot(page, `${journey}-02-solved`);
  }))) { report.push(observed); await scoped.close(); return; }

  if (!(await step(page, journey, 'check the three values in all three equations', async () => {
    const verify = page.locator('.mathmaster-systems-verification-stage');
    const tokenFor = (variable) => verify.locator(`.mathmaster-systems-substitution-token[aria-label$="for ${variable}"]`);
    const card = (id) => verify.locator(`[data-verify-id="${id}"]`);
    for (const [variable, id] of [['x', 'E1'], ['y', 'E2'], ['z', 'E3']]) {
      await placeValue(page, 'click', tokenFor(variable), card(id).locator(`[data-variable="${variable}"]`));
    }
    for (const [id, left] of Object.entries({ E1: '2', E2: '6', E3: '3' })) {
      const n = id.slice(1);
      await setMathField(page, page.locator(`math-field[aria-label="Equation ${n} left side value"]`), left);
      await card(id).locator('button', { hasText: `Check equation ${n}` }).click();
      await settle(page, 300);
      expect(journey, /Both sides check out/.test(await card(id).innerText()), `${id} did not verify`);
    }
    await shoot(page, `${journey}-03-verified`);
  }))) { report.push(observed); await scoped.close(); return; }

  await step(page, journey, 'submit: graded correct', async () => {
    await workflow(page).locator('button', { hasText: /^Submit — / }).first().click();
    await settle(page, 800);
    // The harness records onGrade's first argument: the verdict.
    const grades = await page.evaluate(() => window.__mm341.grades());
    observed.grade = grades.at(-1) ?? null;
    expect(journey, observed.grade === true, `the finished system was not graded correct: ${JSON.stringify(grades)}`);
    expect(journey, (await page.locator('text=Correct').count()) > 0, 'no Correct shown after the submission');
    await shoot(page, `${journey}-04-graded`);
  });
  report.push(observed);
  await scoped.close();
};

/** Start question over clears the whole 3×3 workflow, nested drafts included. */
// The optional rewrite of x = -y - z + 6, read on its own before it is judged
// (isolationSimplification.js): "6)-(y+z" is the same expression only inside
// "(typed) - (isolated)", and "x=6-y-z" is an equation. The old check took both
// as the token. Each is refused in words and the reduction is left exactly as
// it was; then -y - z + 6 written as 6 - y - z is taken.
const runUnreadableRewrite = async (browserInstance) => {
  const journey = 'unreadable-rewrite';
  // Its own context, closed at the end: a renderer's shared-memory files in
  // /tmp go only when it does.
  const scoped = await browserInstance.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await scoped.newPage();
  page.on('pageerror', (error) => note(journey, `uncaught page error: ${error.message}`));
  await open(page, { scope: 'student' });
  await page.locator('.mathmaster-reduction-workflow').first().waitFor({ timeout: 20000 });
  const observed = { journey, refused: [] };
  await step(page, journey, 'isolate x, then rewrite it', async () => {
    await isolateXInEquationOne(page, journey);
    await page.locator('button', { hasText: 'Simplify first (optional)' }).click();
    const field = page.locator('math-field[aria-label="Optional simplified expression to substitute"]');
    const WORDS = 'MathMaster could not read that yet. Enter one expression, without an equals sign.';
    for (const typed of ['6)-(y+z', 'x=6-y-z']) {
      await setMathField(page, field, typed);
      const before = await reduction(page);
      await page.locator('button', { hasText: 'Check and use my simplification' }).click();
      await settle(page, 400);
      const said = (await errorText(page)).map((text) => text.trim());
      if (expect(journey, said.includes(WORDS), `"${typed}" was not refused in words (${JSON.stringify(said)})`)) observed.refused.push(typed);
      expect(journey, !said.some((text) => /not equivalent/.test(text)), `"${typed}" was judged not equivalent instead of unreadable`);
      expect(journey, (await page.locator('.mathmaster-systems-substitution-token').count()) === 0, `"${typed}" became the token`);
      expect(journey, JSON.stringify(await reduction(page)) === JSON.stringify(before), `checking "${typed}" changed the reduction`);
    }
    await setMathField(page, field, '6-y-z');
    expect(journey, !(await errorText(page)).some((text) => /could not read/.test(text)), 'the refusal stayed after the box changed');
    await page.locator('button', { hasText: 'Check and use my simplification' }).click();
    await page.locator('.mathmaster-systems-substitution-token').waitFor({ timeout: 5000 });
    observed.token = (await reduction(page))?.isolation?.tokenExpression;
    expect(journey, String(observed.token || '').replace(/\s+/g, '') === '6-y-z', `the token is "${observed.token}", not 6 - y - z`);
    await shoot(page, journey);
  });
  report.push(observed);
  await scoped.close();
};

const runReset = async (context) => {
  const journey = 'student-reset';
  const page = await context.newPage();
  page.on('pageerror', (error) => note(journey, `uncaught page error: ${error.message}`));
  await open(page, { scope: 'student' });
  await page.locator('.mathmaster-reduction-workflow').first().waitFor({ timeout: 20000 });
  const observed = { journey };
  await step(page, journey, 'reset after isolating and substituting', async () => {
    await isolateXInEquationOne(page, journey);
    await useFormAsToken(page);
    await placeValue(page, 'click', page.locator('.mathmaster-systems-substitution-token'), page.locator('[aria-label^="Equation 2: choose where"] [data-variable="x"]'));
    observed.before = Object.keys(await page.evaluate(() => window.__mm341.drafts()));
    // The harness mounts no ToastProvider, so the platform confirm falls back
    // to the native dialog; accept it the way a student confirms the reset.
    page.once('dialog', (dialog) => dialog.accept());
    // Behind the work bar's "More" since 2026-12-02.
    await page.locator('[data-work-bar-more-toggle]:visible').first().click();
    await page.locator('button:visible', { hasText: 'Start question over' }).first().click();
    await settle(page, 900);
    observed.after = await reduction(page);
    expect(journey, !observed.after?.source, `Start question over left 3×3 work behind: ${JSON.stringify(observed.after)}`);
    expect(journey, await page.locator('button[aria-label="Isolate x in Equation 1"]').count() === 1, 'Start question over did not return to the first decision');
    const nested = Object.entries(await page.evaluate(() => window.__mm341.drafts())).filter(([key, value]) => /reduction:isolate/.test(key) && value);
    expect(journey, nested.length === 0, `nested Step Algebra drafts survived Start question over: ${JSON.stringify(nested.map(([key]) => key))}`);
    await shoot(page, 'student-reset');
  });
  report.push(observed);
  await page.close();
};

/**
 * Teacher Preview: a subtracted substitution keeps its group, drawn -(…) with
 * no factor of 1, and removing the parentheses asks the student for every
 * changed sign (student push Q) — never a -1 to multiply.
 */
const runNegatedGroup = async (context) => {
  const journey = 'preview-negated-group';
  const page = await context.newPage();
  page.on('pageerror', (error) => note(journey, `uncaught page error: ${error.message}`));
  await open(page, { scope: 'teacherPreview' });
  await page.locator('.mathmaster-reduction-workflow').first().waitFor({ timeout: 20000 });
  const observed = { journey };
  await step(page, journey, 'isolate y in E1 and substitute into E2', async () => {
    await page.locator('button[aria-label="Isolate y in Equation 1"]').click();
    const host = solver(page);
    await host.waitFor({ timeout: 15000 });
    await balancedMove(page, host, 'Subtract', 'x');
    await cancelTerm(page, host, '- x');
    await balancedMove(page, host, 'Subtract', 'z');
    await cancelTerm(page, host, '- z');
    await useFormAsToken(page);
    await placeValue(page, 'click', page.locator('.mathmaster-systems-substitution-token'), page.locator('[aria-label^="Equation 2: choose where"] [data-variable="y"]'));
    await page.locator('button', { hasText: 'Simplify R₁' }).click();
    await settle(page, 800);
    const standardizer = solver(page);
    observed.state = await mathState(standardizer);
    expect(journey, /-\\left\(- x- z\+6\\right\)/.test(observed.state || ''), `the subtracted group was not kept whole: ${observed.state}`);
    expect(journey, !/1\\left\(/.test(observed.state || ''), `a factor of 1 is shown: ${observed.state}`);
    expect(journey, (await standardizer.locator('.algebra-inline-factor-token, button.algebra-distribute-toggle').count()) === 0, 'a factor of -1 was offered to distribute');
    await standardizer.locator('button.algebra-simplify-toggle').click();
    await settle(page, 300);
    await standardizer.locator('.mm-simplify-part[data-simplify-part="parentheses"]').click();
    await settle(page, 300);
    observed.signChoices = await standardizer.locator('.mm-simplify-signs button').count();
    observed.signsChosen = await standardizer.locator('.mm-simplify-signs button[aria-pressed="true"]').count();
    expect(journey, observed.signChoices === 6 && observed.signsChosen === 0, `the student was not asked for every sign: ${observed.signChoices} choices, ${observed.signsChosen} pre-chosen`);
    await shoot(page, 'preview-negated-group-kept-whole');
  });
  report.push(observed);
  await page.close();
};

/**
 * The global rule, on standalone Step Algebra: -9x + 21 = 1, subtract 21.
 * Hover (a real pointer drag) and one-sided placement leave the equation text
 * alone; placing the second side changes it once, to -9x + 21 - 21 = 1 - 21.
 */
const runNoPreview = async (context, scope) => {
  const journey = `no-preview-${scope}`;
  const page = await context.newPage();
  page.on('pageerror', (error) => note(journey, `uncaught page error: ${error.message}`));
  await open(page, { scope, q: 2 });
  const host = page.locator('[aria-label="Interactive algebra balance scale"]').locator('xpath=ancestor::section[1]');
  await host.waitFor({ timeout: 20000 });
  const observed = { journey };
  await step(page, journey, 'stage subtract 21 without changing the equation', async () => {
    const committed = await visibleEquation(host);
    const committedState = await mathState(host);
    observed.committed = committed;
    await chooseOperation(page, host, 'Subtract');
    expect(journey, JSON.stringify(await visibleEquation(host)) === JSON.stringify(committed), 'choosing Subtract changed the equation');
    await typeOperand(page, host, '21');
    expect(journey, JSON.stringify(await visibleEquation(host)) === JSON.stringify(committed), 'typing the operand changed the equation');
    expect(journey, await host.locator('.algebra-live-math-preview').count() === 0, 'typing alone showed a drag/drop preview');

    // A real pointer drag from the pick-up button. First enter the right-side
    // slot of +21, then move DOWN under that same term. This recreates the
    // regression where hysteresis made the right/left slot sticky and the
    // under-term target could never take ownership.
    const pickup = host.locator('button.algebra-pickup-button');
    const start = await pickup.boundingBox();
    const leftBox = host.locator('.algebra-equation-box').nth(0);
    const left = await leftBox.boundingBox();
    const targetTerm = leftBox.locator('[data-term-index="1"]');
    const termRect = await targetTerm.boundingBox();
    const right = await host.locator('.algebra-equation-box').nth(1).boundingBox();

    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();

    // Enter the ordinary after/right slot first.
    await page.mouse.move(termRect.x + termRect.width - 2, termRect.y + termRect.height / 2, { steps: 10 });
    await settle(page, 180);
    expect(
      journey,
      await targetTerm.locator('xpath=self::*[contains(@class,"algebra-term-placement-cue") and contains(@class,"is-after")]').count() === 1,
      'the expected after/right placement cue did not activate before the under-term transition',
    );

    // Then move beneath the SAME term. Under must win decisively even though
    // the previous after slot remains inside its larger anti-jitter radius.
    const underY = Math.min(left.y + left.height - 24, termRect.y + termRect.height + 42);
    await page.mouse.move(termRect.x + termRect.width / 2, underY, { steps: 8 });
    await settle(page, 250);
    observed.underCue = await targetTerm.locator('xpath=self::*[contains(@class,"algebra-term-placement-cue") and contains(@class,"is-under")]').count();
    observed.hoverPreview = await host.locator('.algebra-live-math-preview.is-hover[data-preview-side="left"]').count();
    observed.hovering = await visibleEquation(host);
    expect(journey, JSON.stringify(observed.hovering) === JSON.stringify(committed), `hovering under +21 changed committed equation text: ${JSON.stringify(observed.hovering)}`);
    expect(journey, observed.underCue === 1, 'moving below +21 stayed trapped in a left/right placement instead of activating under-term placement');
    expect(journey, observed.hoverPreview === 1, 'the mathematical drag preview did not appear for the under-term target');
    await shoot(page, `${journey}-1-hover-under-term`);

    // Leave and return to the under target once more; it must remain reachable
    // after traversing another side too.
    await page.mouse.move(right.x + right.width * 0.45, right.y + right.height * 0.52, { steps: 12 });
    await settle(page, 180);
    expect(journey, JSON.stringify(await visibleEquation(host)) === JSON.stringify(committed), 'hovering the right side changed the equation');
    await page.mouse.move(termRect.x + termRect.width / 2, underY, { steps: 12 });
    await settle(page, 160);
    expect(journey, await targetTerm.locator('xpath=self::*[contains(@class,"algebra-term-placement-cue") and contains(@class,"is-under")]').count() === 1, 'under-term target was not reacquired after moving across the equation');
    await page.mouse.up();
    await settle(page, 400);

    observed.oneSided = await visibleEquation(host);
    // Read the marker's semantic state, not its innerText: the operand is
    // typeset by MathLive, whose rendered text is presentation markup.
    observed.marker = await host.locator('.algebra-placement-marker').evaluateAll((markers) => markers.map((marker) => ({
      label: marker.getAttribute('aria-label'),
      operation: marker.dataset.placedOperation,
      operand: marker.dataset.placedOperand,
      side: marker.dataset.placedSide,
    })));
    observed.stagedPreview = await host.locator('.algebra-live-math-preview.is-staged[data-preview-side="left"]').count();
    expect(journey, JSON.stringify(observed.oneSided) === JSON.stringify(committed), `placing on ONE side changed committed equation text: ${JSON.stringify(observed.oneSided)}`);
    expect(journey, (await mathState(host)) === committedState, 'the committed equation state changed after a one-sided placement');
    expect(journey, observed.stagedPreview === 1, 'the dropped operation did not remain visibly previewed on the staged side');
    expect(journey, observed.marker.some((marker) => marker.label === 'Subtract 21 placed on the left side'
      && marker.operation === 'subtract' && marker.operand === '21' && marker.side === 'left'), `the placed side was not marked: ${JSON.stringify(observed.marker)}`);
    await shoot(page, `${journey}-2-one-side-placed`);

    await host.locator('[aria-label$="on the right side"]').first().click().catch(async () => {
      await host.locator('button.algebra-pickup-button').click();
      await host.locator('[aria-label$="on the right side"]').first().click();
    });
    await settle(page, 600);
    observed.committedMove = await visibleEquation(host);
    const text = observed.committedMove.join(' | ');
    expect(journey, (text.match(/21/g) || []).length >= 3, `after both sides were placed the unsimplified operation did not appear: ${text}`);
    await shoot(page, `${journey}-3-both-sides-placed`);
  });
  report.push(observed);
  await page.close();
};

/* -------------------------------------------------------------------- main */

// JOURNEYS=student-3x3,no-preview runs a subset while iterating locally.
const only = (process.env.JOURNEYS || '').split(',').map((value) => value.trim()).filter(Boolean);
const wanted = (name) => !only.length || only.some((prefix) => name.startsWith(prefix));
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
if (wanted('no-preview')) {
  await runNoPreview(context, 'student');
  await runNoPreview(context, 'teacherPreview');
}
if (wanted('preview-negated')) await runNegatedGroup(context);
if (wanted('student-3x3')) await runFull3x3(context, 'student');
if (wanted('teacherPreview-3x3')) await runFull3x3(context, 'teacherPreview');
if (wanted('student-reset')) await runReset(context);
if (wanted('unreadable-rewrite')) await runUnreadableRewrite(browser);
await context.close();

if (wanted('diagonal-3x3')) {
  await runDiagonal3x3(browser, 'laptop', { width: 1366, height: 768 });
  await runDiagonal3x3(browser, 'phone', { width: 390, height: 844 });
}

// Q-24: the strip of originals above an open solver shows every equation
// whole — at 1366×768 with 100% and 125% browser text, and on a phone.
if (wanted('strip-fit')) {
  const rootFonts = {};
  const settings = [
    ['laptop', { width: 1366, height: 768 }, 1],
    ['laptop-110', { width: 1366, height: 768 }, 1.1],
    ['laptop-125', { width: 1366, height: 768 }, 1.25],
    ['phone', { width: 390, height: 844 }, 1],
    // PH07 (C2-139): the handoff said a phone's strip cut equations at 200%
    // (Day 2 PR-1 Equations 1 and 3) and R₁ at 125%. Measured now, it does not:
    // these keep it so.
    ['phone-125', { width: 390, height: 844 }, 1.25],
    ['phone-200', { width: 390, height: 844 }, 2],
  ];
  for (const [name, viewport, textScale] of settings) {
    const scaled = await browser.newContext({ viewport });
    // Q4 and Q5 with Isolate x open, and Q1 while R₁ is simplified —
    // R₁ = 2(−y − z + 6) − y + 3z = 9 is the widest card.
    for (const q of [3, 4, 0]) {
      // A page per question: the browser text size did not survive a second
      // navigation of the same page.
      const page = await scaled.newPage();
      if (textScale !== 1) {
        const cdp = await scaled.newCDPSession(page);
        await cdp.send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * textScale), fixed: Math.round(13 * textScale) } });
      }
      const journey = `strip-fit-${name}-q${q}`;
      await step(page, journey, q === 0 ? 'simplify R₁' : 'isolate x in Equation 1', async () => {
        await open(page, { scope: 'student', q });
        if (q === 0) {
          await isolateXInEquationOne(page, journey);
          await useFormAsToken(page);
          await placeValue(page, 'click', page.locator('.mathmaster-systems-substitution-token'), page.locator('[aria-label^="Equation 2: choose where"] [data-variable="x"]'));
          await placeValue(page, 'click', page.locator('.mathmaster-systems-substitution-token'), page.locator('[aria-label^="Equation 3: choose where"] [data-variable="x"]'));
          await page.locator('button', { hasText: 'Simplify R₁' }).click();
        } else {
          await page.locator('button[aria-label="Isolate x in Equation 1"]').click();
        }
        await solver(page).waitFor({ timeout: 15000 });
        await settle(page, 400);
        // The app's own root size differs by width; 125% text must scale the laptop's.
        const rootFont = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
        rootFonts[name] = rootFont;
        // Against the same screen's own 100%: the app's root size differs by width (18px on a laptop, 16px on a phone).
        const baseline = rootFonts[name.startsWith('phone') ? 'phone' : 'laptop'];
        if (textScale !== 1) expect(journey, rootFont >= baseline * (textScale - 0.02), `browser text did not grow: ${rootFont}px against ${baseline}px at 100%`);
        const clipped = await expectStripFits(page, journey, `${viewport.width}×${viewport.height} at ${textScale * 100}% text`);
        const solverWidth = await solver(page).evaluate((element) => Math.round(element.getBoundingClientRect().width));
        await shoot(page, journey);
        report.push({ journey, rootFont, solverWidth, clipped: clipped.length });
      });
      await page.close();
    }
    await scaled.close();
  }
}

// A Chromebook-width and a phone-width look at the finished workspace.
for (const [name, viewport] of wanted('layout') ? [['chromebook', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]] : []) {
  const responsive = await browser.newContext({ viewport });
  const page = await responsive.newPage();
  await open(page, { scope: 'student' });
  await page.locator('.mathmaster-reduction-workflow').first().waitFor({ timeout: 20000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) note(`layout-${name}`, `page scrolls horizontally by ${overflow}px at ${viewport.width}px`);
  await shoot(page, `layout-${name}`);
  report.push({ journey: `layout-${name}`, overflow });
  await responsive.close();
}

await browser.close();

writeFileSync(path.join(ARTIFACTS, 'report.json'), `${JSON.stringify({ findings, journeys: report }, null, 2)}\n`);
for (const row of report) console.log(`${row.journey}: ${JSON.stringify(row).slice(0, 220)}`);
if (findings.length) {
  console.error(`\n${findings.length} finding(s):`);
  findings.forEach((finding) => console.error(`  [${finding.journey}] ${finding.detail}`));
  process.exit(1);
}
console.log(`\n#341 certification: ${report.length} journeys passed.`);
