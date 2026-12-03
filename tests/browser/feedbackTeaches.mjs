// FEEDBACK THAT TEACHES, DRIVEN THROUGH THE REAL QUESTION ENGINE.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/feedbackTeaches.mjs
//
// At 1366×768 and 390×844, through rendered controls only:
//
//   practice  Hint control → a hint; while attempts are left a miss a generic
//             check explains shows exactly what an ordinary miss shows; the
//             server's own classifier on a Question Family instance names the
//             error, and never the answer; the second miss offers a hint;
//             the third closes the question, says "the worked solution is
//             below" and shows it; a correct answer offers "See why it works";
//             "Ask my teacher" reaches the host; every hint reveal is recorded
//             with the attempt.
//   dol       no Hint control, no miss message, no review while the item is
//             open — the submission is still graded.
//   dataAndModels  a tool item the dataAndModels family claims (Exponential ↔
//             Log Bridge, 2^(2x − 1) = 16): the first hint is the family's and
//             names no answer, "Try a similar one" works a sibling with other
//             numbers, and after two misses an inclusion student's "Let's back
//             up" step is the family's question about this problem (CI02, A1-69).
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/feedbackTeaches.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/feedbackTeaches');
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
  { name: 'desktop', viewport: { width: 1366, height: 768 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

let run = 0;
const open = async (device, query) => {
  run += 1;
  const context = await browser.newContext({ viewport: device.viewport, isMobile: device.isMobile || false, hasTouch: device.hasTouch || false });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => check(false, `${device.name} ${query}: page error`, error.message));
  await page.goto(`${ORIGIN}/tests/browser/feedbackTeaches.html?${query}&run=${Date.now()}-${run}`, { waitUntil: 'networkidle' });
  await page.locator('[data-feedback-fixture]').waitFor();
  await page.waitForTimeout(700);
  return { page, context };
};

const answer = async (page, value, index = 0) => {
  const field = page.locator('.mathmaster-question-tool-workspace math-field').nth(index);
  await field.waitFor();
  await field.evaluate((element, next) => {
    element.setValue(next);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
  await page.waitForTimeout(250);
};
const submit = async (page) => {
  await page.locator('button:visible', { hasText: /^Submit/ }).first().click();
  await page.waitForTimeout(500);
};
const outcome = (page) => page.locator('[role="status"]').filter({ hasText: /Not quite|That was your (?:last|only) try|Correct!/ }).first();
// Scrolled to, it shows: its top is on screen, and at least 40px of it (or
// all of it, if shorter) shows through the viewport and every scrolling or
// clipping box around it. A box clipped to a strip still has a position on
// screen, so the position alone is not enough.
const reachable = async (page, locator) => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  const viewport = page.viewportSize();
  if (!box || box.y < 0 || box.y >= viewport.height || box.x < -1 || box.x + Math.min(box.width, 40) > viewport.width + 1) return false;
  const shown = await locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    let top = Math.max(0, rect.top);
    let bottom = Math.min(window.innerHeight, rect.bottom);
    for (let node = element.parentElement; node; node = node.parentElement) {
      if (getComputedStyle(node).overflowY !== 'visible') {
        const clip = node.getBoundingClientRect();
        top = Math.max(top, clip.top);
        bottom = Math.min(bottom, clip.bottom);
      }
    }
    return { visible: Math.max(0, bottom - top), height: rect.height };
  });
  return shown.visible >= Math.min(40, shown.height) - 1;
};

const noSidewaysScroll = async (page, where) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 1, `${where}: nothing scrolls sideways`, `${overflow}px`);
};

for (const device of DEVICES) {
  /* ------------------------------------------------ practice, a plain key */
  {
    const { page, context } = await open(device, 'q=multi&role=practice');
    const hint = page.locator('[data-hint-control]');
    check(await hint.isVisible(), `${device.name}: the work bar carries a Hint control`);
    await hint.click();
    const panel = page.locator('.mathmaster-hint-panel');
    await panel.locator('button', { hasText: 'Show a hint' }).click();
    const firstHint = panel.locator('li[data-hint-source]').first();
    check((await firstHint.textContent()).includes('change in y divided by the change in x'), `${device.name}: the authored hint comes first`);
    check(await reachable(page, firstHint), `${device.name}: the hint is on screen`);
    const waiting = panel.getByText(/next one opens after your next try/);
    check(await waiting.count() === 1, `${device.name}: the next hint waits for another try`, `${await waiting.count()} shown`);

    await answer(page, '-\\frac{3}{4}');
    await submit(page);
    const box = outcome(page);
    const text = await box.textContent();
    check(/Not quite\. You have 2 tries left\./.test(text), `${device.name}: the attempt outcome is unchanged`, text);
    // Attempts left: a miss a generic check explains (here a sign flip)
    // shows nothing an ordinary miss does not (PR #462 review M6b; QA M1).
    check(await box.locator('[data-miss-feedback]').count() === 0, `${device.name}: no check-specific message while attempts are left`, await box.textContent());
    const graded = await page.evaluate(() => window.__mmGrades);
    check(graded[0]?.supportUsage?.hintUsed === true && graded[0]?.supportUsage?.isMathematicallyIndependent === false, `${device.name}: the hint is recorded with the attempt`);

    await page.screenshot({ path: path.join(ARTIFACTS, `${device.name}-miss.png`), fullPage: false });
    await answer(page, '5');
    await submit(page);
    check(await outcome(page).getByText('A hint is ready if you want one.').isVisible(), `${device.name}: the second miss offers a hint`);

    await page.locator('[data-hint-control]').click().catch(() => {});
    await page.waitForTimeout(150);
    await answer(page, '2');
    await submit(page);
    const closed = await outcome(page).textContent();
    check(/That was your last try \(3 in all\)\. The worked solution is below\./.test(closed), `${device.name}: closed, pointing at a review that exists`, closed);
    const review = page.locator('[aria-label="Worked solution"][data-worked-solution="present"]');
    check(await review.isVisible(), `${device.name}: the worked solution is shown`);
    check((await review.textContent()).includes('Change in y: 5 − 2 = 3.'), `${device.name}: from the authored solutionReview`);
    check(await reachable(page, review), `${device.name}: the worked solution can be reached`);
    check(!(await page.locator('[data-hint-control]').isVisible().catch(() => false)), `${device.name}: no Hint control on a closed question`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-closed.png`), fullPage: true });
    await context.close();
  }

  /* ------------------- practice, a checked miss looks like an ordinary one */
  {
    // The whole outcome box — text, aria and live region — after a first
    // miss each generic check explains, and after one none does.
    const shown = {};
    for (const [kind, value] of [['none', '5'], ['sign-flipped', '-\\frac{3}{4}'], ['reciprocal', '\\frac{4}{3}']]) {
      const { page, context } = await open(device, 'q=multi&role=practice');
      await answer(page, value);
      await submit(page);
      const graded = await page.evaluate(() => window.__mmGrades);
      check(graded.length === 1 && graded[0].isCorrect === false, `${device.name}: ${kind} miss is graded wrong`, JSON.stringify(graded[0]?.isCorrect));
      shown[kind] = await page.locator('[role="status"], [aria-live]').evaluateAll((nodes) => nodes.map((node) => node.outerHTML).join('\n'));
      await context.close();
    }
    check(/Not quite\. You have 2 tries left\./.test(shown.none), `${device.name}: the ordinary miss is the plain outcome`, shown.none);
    for (const kind of ['sign-flipped', 'reciprocal']) {
      check(shown[kind] === shown.none, `${device.name}: a ${kind} miss shows exactly what an ordinary miss shows`, shown[kind]);
    }
  }

  /* -------------------------------------------- practice, correct, ask teacher */
  {
    const { page, context } = await open(device, 'q=multi&role=practice');
    await page.locator('[data-hint-control]').click();
    await page.locator('.mathmaster-hint-panel button', { hasText: 'Ask my teacher' }).click();
    check((await page.evaluate(() => window.__mmHelp)).at(-1) === true, `${device.name}: "Ask my teacher" reaches the host`);
    check(await page.locator('.mathmaster-hint-panel').getByText(/Your hand is raised on your teacher’s live class screen/).isVisible(), `${device.name}: and says so`);
    // With the panel closed, the work bar still shows the raised hand (FB18).
    await page.locator('[data-hint-control]').click();
    await page.locator('.mathmaster-hint-panel').waitFor({ state: 'detached' }).catch(() => {});
    check(await page.locator('[data-hint-control][data-hand-raised]').isVisible(), `${device.name}: the closed panel's button shows the raised hand`);
    check(await page.locator('[data-hint-control]').getAttribute('aria-label') === 'Hint, your hand is raised', `${device.name}: and its name says so`, await page.locator('[data-hint-control]').getAttribute('aria-label'));
    check(await page.locator('[data-hint-control]').getByText('Hand up').isVisible(), `${device.name}: in words, even on a phone`);
    await page.locator('[data-hint-control]').click();
    await page.locator('.mathmaster-hint-panel button', { hasText: 'Cancel my help request' }).click();
    check(await page.locator('[data-hint-control][data-hand-raised]').count() === 0, `${device.name}: and the mark goes when the hand comes down`);
    check((await page.evaluate(() => window.__mmHelp)).at(-1) === false, `${device.name}: and can be cancelled`);
    await answer(page, '\\frac{3}{4}');
    await submit(page);
    check(/Correct!/.test(await outcome(page).textContent()), `${device.name}: correct`);
    const why = page.locator('details[data-correct-review]');
    check(await why.isVisible(), `${device.name}: a correct answer offers "See why it works"`);
    await why.locator('summary').click();
    check(await why.getByText('Why that works').isVisible(), `${device.name}: which explains it`);
    const graded = await page.evaluate(() => window.__mmGrades);
    check(graded[0]?.supportUsage?.isMathematicallyIndependent === true, `${device.name}: asking the teacher is not counted as math help`);
    await context.close();
  }

  /* ------------------------------------- practice, a Question Family instance */
  {
    const { page, context } = await open(device, 'q=family&role=practice');
    // The instance's plain prompt (the page text also holds each formula's
    // spoken form, "5x plus 15 equals 40", run into the visual one).
    await page.waitForFunction(() => Boolean(window.__mmFamilyPrompt));
    const prompt = await page.evaluate(() => window.__mmFamilyPrompt);
    // Read the instance's own equation off the screen: ax + b = c.
    const match = prompt.match(/(−|-)?\s*(\d+)x\s*([+−-])\s*(\d+)\s*=\s*(−|-)?\s*(\d+)/);
    check(Boolean(match), `${device.name}: the family instance renders`, prompt.slice(0, 160));
    if (match) {
      const a = Number(match[2]) * (match[1] ? -1 : 1);
      const b = Number(match[4]) * (match[3] === '+' ? 1 : -1);
      const c = Number(match[6]) * (match[5] ? -1 : 1);
      await answer(page, String((c + b) / a));
      await submit(page);
      const miss = outcome(page).locator('[data-miss-feedback]');
      check((await miss.getAttribute('data-miss-feedback')) === 'classifier' && /moved a term/.test(await miss.textContent()), `${device.name}: the server's classifier names the error (kept the sign of a moved term)`, await miss.textContent().catch(() => ''));
    }
    await context.close();
  }

  /* ------------- the families job A left as stubs (student push J) */
  for (const which of ['vertex', 'absval', 'transform']) {
    const { page, context } = await open(device, `q=${which}&role=practice`);
    await page.waitForFunction(() => Array.isArray(window.__mmAnswers) && window.__mmAnswers.length > 0);
    const answers = (await page.evaluate(() => window.__mmAnswers)).map((value) => value.replace(/\s+/g, '')).filter((value) => value.length > 1 || /\d/.test(value));
    const hint = page.locator('[data-hint-control]');
    check(await hint.isVisible(), `${device.name} ${which}: a Hint control`);
    await hint.click();
    const panel = page.locator('.mathmaster-hint-panel');
    await panel.locator('button', { hasText: 'Show a hint' }).click();
    const family = panel.locator('li[data-hint-source="family"]').first();
    check(await family.count() === 1, `${device.name} ${which}: the first hint comes from the question's family`);
    const hintText = (await family.textContent().catch(() => '')).replace(/\s+/g, '');
    check(hintText.length > 10 && answers.every((value) => !hintText.includes(value)), `${device.name} ${which}: the hint names no answer`, hintText.slice(0, 160));
    check(await reachable(page, family), `${device.name} ${which}: the hint is on screen`);
    await noSidewaysScroll(page, `${device.name} ${which}`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `family-${which}-${device.name}.png`), fullPage: true });
    await context.close();
    const dol = await open(device, `q=${which}&role=dol`);
    const dolHint = dol.page.locator('[data-hint-control]');
    check(!(await dolHint.isVisible().catch(() => false)) || (await dolHint.getAttribute('aria-label')) === 'Ask my teacher', `${device.name} ${which} dol: no Hint control`);
    check((await dol.page.locator('.mathmaster-hint-panel li').count()) === 0, `${device.name} ${which} dol: no hint in the document`);
    await dol.context.close();
  }

  /* ----- a dataAndModels tool item: its hints, its worked sibling, its back-up step (CI02) */
  {
    const { page, context } = await open(device, 'q=explog&role=practice');
    const answers = await page.evaluate(() => window.__mmAnswers);
    const hint = page.locator('[data-hint-control]');
    check(await hint.isVisible(), `${device.name} explog: a Hint control`);
    await hint.click();
    const panel = page.locator('.mathmaster-hint-panel');
    await panel.locator('button', { hasText: 'Show a hint' }).click();
    const family = panel.locator('li[data-hint-source="family"]').first();
    check(await family.count() === 1, `${device.name} explog: the first hint comes from the dataAndModels family`);
    const hintText = (await family.textContent().catch(() => '')).replace(/\s+/g, '');
    check(hintText.length > 10 && answers.every((value) => !hintText.includes(value)), `${device.name} explog: the hint names no answer`, hintText.slice(0, 160));
    check(await reachable(page, family), `${device.name} explog: the hint is on screen`);
    // The family's worked sibling: other numbers, worked in full, and not this answer.
    await panel.getByRole('button', { name: 'Try a similar one' }).click();
    // It plays in a pop-up of its own, over the page (ExampleDialog.jsx, 2026-12-02), not inside the panel.
    const example = page.locator('[data-example-dialog]');
    await example.waitFor();
    check(await example.count() === 1 && await panel.locator('[data-worked-example-player]').count() === 0, `${device.name} explog: "Try a similar one" opens a worked sibling, in its pop-up`);
    // The example is a step-through (WE-A): one slide at a time, to its answer.
    const player = example.locator('[data-worked-example-player]');
    await player.waitFor();
    const slideCount = Number(await player.getAttribute('data-example-slide-count'));
    const slides = [];
    for (let slide = 1; slide <= slideCount; slide += 1) {
      slides.push((await player.locator('[data-example-slide]').innerText().catch(() => '')).replace(/\s+/g, ' '));
      if (slide < slideCount) await player.locator('[data-example-next]').click();
    }
    const exampleText = slides.join(' ');
    check(/Answer:/.test(slides.at(-1) || '') && slides.filter((slide) => /^Step \d+ of \d+/.test(slide)).length >= 3, `${device.name} explog: the sibling is worked step by step to its answer`, exampleText.slice(0, 160));
    const exampleAnswer = (exampleText.split('Answer:')[1] || '').split('Your question')[0];
    check(!/x\s*=\s*(?:5\/2|2\.5)\b/.test(exampleAnswer.replace(/\s+/g, ' ')), `${device.name} explog: the sibling's answer is not this question's`, exampleAnswer.slice(0, 80));
    check(await reachable(page, example), `${device.name} explog: the sibling is on screen`);
    await noSidewaysScroll(page, `${device.name} explog`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `data-models-explog-${device.name}.png`), fullPage: true });
    await context.close();
  }
  {
    const { page, context } = await open(device, 'q=explog&role=practice&support=inclusion');
    // Two misses, two different answers (the same one again asks to confirm first).
    for (const [exponent, x] of [['5', '3'], ['3', '2']]) {
      await page.getByRole('textbox', { name: /^Exponent value/ }).fill(exponent);
      await page.getByRole('textbox', { name: 'x', exact: true }).fill(x);
      await page.waitForTimeout(200);
      await submit(page);
      await page.waitForTimeout(400);
    }
    const graded = await page.evaluate(() => window.__mmGrades);
    check(graded.length === 2 && graded.every((entry) => entry.isCorrect === false), `${device.name} explog: two misses were graded`);
    const overlay = page.locator('[data-scaffold][aria-label="Let\'s back up"]');
    check(await overlay.count() === 1, `${device.name} explog: an inclusion student gets the family's "Let's back up" step`);
    const heading = ((await overlay.locator('h2').textContent().catch(() => '')) || '').trim();
    check(/first move for an equation like/.test(heading) && !heading.includes('$'), `${device.name} explog: the step asks this problem's first move`, heading);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `data-models-explog-back-up-${device.name}.png`), fullPage: true });
    await overlay.getByRole('button', { name: 'Divide both sides by the base' }).click();
    check(await overlay.getByText('Try the other choice.').count() === 1, `${device.name} explog: a wrong pick leaves only the other choice`);
    await overlay.getByRole('button', { name: 'Write the right side as a power of the same base' }).click();
    await page.waitForTimeout(300);
    check(await page.locator('[data-scaffold]').count() === 0, `${device.name} explog: the right pick gives the work back`);
    await context.close();
  }

  /* -------------------------------------------------------------- DOL */
  {
    const { page, context } = await open(device, 'q=multi&role=dol');
    check(!(await page.locator('[data-hint-control]').isVisible().catch(() => false)) || (await page.locator('[data-hint-control]').getAttribute('aria-label')) === 'Ask my teacher', `${device.name} dol: no Hint control`);
    if (await page.locator('[data-hint-control]').isVisible().catch(() => false)) {
      await page.locator('[data-hint-control]').click();
      const panelText = await page.locator('.mathmaster-hint-panel').textContent();
      check(/Ask your teacher/.test(panelText) && !/hint/i.test(panelText), `${device.name} dol: the ask-only panel says nothing about hints`, panelText.slice(0, 160));
      await page.locator('[data-hint-control]').click();
    }
    await answer(page, '-\\frac{3}{4}');
    await submit(page);
    check((await page.locator('[data-miss-feedback]').count()) === 0, `${device.name} dol: no miss message`);
    check((await page.locator('[aria-label="Worked solution"]').count()) === 0, `${device.name} dol: no worked solution`);
    check((await page.locator('.mathmaster-hint-panel li').count()) === 0, `${device.name} dol: no hint`);
    const graded = await page.evaluate(() => window.__mmGrades);
    check(graded.length === 1 && graded[0].isCorrect === false, `${device.name} dol: the submission is still graded`);
    await context.close();
  }

  /* ------------------------------- a secure Test item: no Hint, no Ask */
  {
    const { page, context } = await open(device, 'q=multi&role=test&secure=1');
    check((await page.locator('[data-hint-control]').count()) === 0, `${device.name} secure: no Hint and no "Ask my teacher", even with a host callback`);
    check((await page.locator('.mathmaster-hint-panel, [data-hint-panel]').count()) === 0, `${device.name} secure: no hint panel in the document`);
    await context.close();
  }

  /* ------------------------------------------------ Read aloud + Translate */
  {
    const { page, context } = await open(device, 'q=system&role=practice&support=translate');
    await page.locator('[data-hint-control]').click();
    await page.locator('.mathmaster-hint-panel button', { hasText: 'Show a hint' }).click();
    const actions = page.locator('.mathmaster-hint-panel [data-supported-text-actions]').first();
    check(await actions.getByRole('button', { name: /Translate/ }).isVisible(), `${device.name}: an entitled student can translate a hint`);
    await actions.getByRole('button', { name: /Translate/ }).click();
    await page.waitForTimeout(600);
    // Student pass 3, HELP-3: Translate is offered only when it will show the
    // student's language, so pressing it shows Spanish — never "not available".
    const translated = await actions.textContent();
    const spanish = actions.locator('[data-translated-text][lang="es"]');
    check(/Show English/.test(translated) && await spanish.count() === 1 && /\b(Tanto|te dicen|igual)\b/.test(await spanish.textContent()), `${device.name}: Translate shows the hint in Spanish`, translated.slice(0, 160));
    await context.close();
  }
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED` : '\nall checks passed');
process.exit(failures.length ? 1 : 0);
