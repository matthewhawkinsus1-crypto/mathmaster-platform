// AFTER THE LAST MISS (student pass 3, Batch 4), DRIVEN THROUGH THE REAL
// QUESTION ENGINE.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/afterLastMiss.mjs
//
// At 1366×768 and 390×844, through rendered controls only:
//
//   classwork  three misses close a real lesson item; the closed card shows
//              "Practise one like this (no score)" under the worked solution;
//              a wrong practice answer gets ✗ and "Not quite", the right one ✓
//              and "That matches"; Enter in a practice box neither submits nor
//              records anything (no new grade); the worked solution and
//              "Another one like this" work; nothing scrolls sideways.
//   warmup / dol / host=0   no practice after the item closes.
//   choice     "This has one try — a hint is available." before the single
//              try; after a wrong pick, the author's reason for that option.
//   system3    (FB19) a closed 3×3 system, which no question family covers,
//              offers the same system with new numbers: one box per
//              variable, ✗ then ✓ typed with real keys, no grade, the worked
//              solution, another one; nothing on a DOL or an unvouched host.
//   polynomial, matrix   the same for our Polynomial Operations PR 5 (three
//              products, two in two letters) and the matrices lesson's PR 7
//              (a system solved with matrices, in fractions): one box per
//              answer, ✗ then ✓ typed with real keys, no grade, the worked
//              solution with every formula typeset once on screen, another
//              one.
//   unlimited  an assignment that declares gradingPolicy.attemptPolicy
//              "unlimited": a Classwork item takes a 4th and a 5th miss and
//              then the right answer; the strip says "Unlimited tries on this
//              question", Submit names no cost, nothing counts down, and the
//              item's worked solution stays hidden until it is right; a
//              choice-only item is unlimited too.
//   factoring  the same for Factoring Polynomials PR 6 (three trinomials):
//              each box is the item's own factored-form box, so each
//              polynomial typed back unfactored is ✗ and its factoring,
//              typed with real keys, ✓.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/afterLastMiss.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/afterLastMiss');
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
  // What the page said besides errors that stop it, kept for a finding that needs it (a formula left blank).
  page.consoleNotes = [];
  page.on('console', (message) => { if (['error', 'warning'].includes(message.type()) && page.consoleNotes.length < 12) page.consoleNotes.push(`${message.type()}: ${message.text().slice(0, 160)}`); });
  await page.goto(`${ORIGIN}/tests/browser/afterLastMiss.html?${query}&run=${Date.now()}-${run}`, { waitUntil: 'networkidle' });
  await page.locator('[data-after-last-miss]').waitFor();
  await page.waitForTimeout(700);
  return { page, context };
};

const setField = async (locator, value) => {
  await locator.waitFor();
  await locator.evaluate((element, next) => {
    element.setValue(next);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
};
const workFields = (page) => page.locator('.mathmaster-question-tool-workspace math-field');
const submit = async (page) => {
  await page.locator('button:visible', { hasText: /^Submit/ }).first().click();
  await page.waitForTimeout(500);
};
const missToClose = async (page, attempts) => {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const count = await workFields(page).count();
    for (let index = 0; index < count; index += 1) {
      // A different wrong answer each time, so no "same response" prompt.
      await setField(workFields(page).nth(index), String(7 + attempt * 11 + index));
    }
    await page.waitForTimeout(250);
    await submit(page);
  }
};
const reachable = async (page, locator) => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  const viewport = page.viewportSize();
  return Boolean(box) && box.y >= 0 && box.y < viewport.height && box.x >= -1 && box.x + Math.min(box.width, 40) <= viewport.width + 1;
};
const noSidewaysScroll = async (page, where) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 1, `${where}: nothing scrolls sideways`, `${overflow}px`);
};

for (const device of DEVICES) {
  /* -------------------------------- classwork: the practice after the last miss */
  {
    const { page, context } = await open(device, 'q=inverse&role=classwork');
    const practice = await page.evaluate(() => window.__mmPractice);
    check(Boolean(practice?.prompt), `${device.name}: the lesson item has a family sibling`, practice?.answer);
    check(!(await page.locator('[data-practice-like-this]').count()), `${device.name}: nothing while the item is open`);
    await missToClose(page, 3);
    const card = page.locator('[data-closed-question-card]');
    check(await card.isVisible(), `${device.name}: three misses close the item`);
    const section = card.locator('[data-practice-like-this]');
    check(await section.count() === 1, `${device.name}: the closed card offers the practice`);
    const order = await card.evaluate((element) => {
      const solution = element.querySelector('[aria-label="Worked solution"]');
      const offer = element.querySelector('[data-practice-like-this]');
      return Boolean(solution && offer && (solution.compareDocumentPosition(offer) & Node.DOCUMENT_POSITION_FOLLOWING));
    });
    check(order, `${device.name}: under the worked solution`);
    const opener = section.getByRole('button', { name: 'Practise one like this (no score)' });
    check(await reachable(page, opener), `${device.name}: the offer can be reached`);
    await opener.click();
    check((await section.textContent()).includes(practice.prompt), `${device.name}: the sibling's prompt`, practice.prompt);
    check((await section.textContent()).includes('No score · not saved'), `${device.name}: says it is not scored or saved`);

    const graded = (await page.evaluate(() => window.__mmGrades.length));
    const box = section.locator('math-field').first();
    await setField(box, '\\frac{x+99}{3}');
    // Enter belongs to the practice: it checks the practice, never the question.
    await box.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    const wrong = await section.locator('[data-practice-message]').textContent();
    check(/^Not quite/.test(wrong), `${device.name}: a wrong practice answer is not quite`, wrong);
    check(await section.locator('[data-practice-verdict="incorrect"]').count() === 1, `${device.name}: and marked ✗`);

    const expected = practice.parts.find((part) => part.checkable);
    await setField(box, expected.expected.replace(/−/g, '-'));
    await section.getByRole('button', { name: 'Check my practice answer' }).click();
    await page.waitForTimeout(300);
    const right = await section.locator('[data-practice-message]').textContent();
    check(/That matches|Your checked answers match/.test(right), `${device.name}: the right practice answer matches`, right);
    check(await section.locator('[data-practice-verdict="correct"]').count() >= 1, `${device.name}: and marked ✓`);
    check((await page.evaluate(() => window.__mmGrades.length)) === graded, `${device.name}: no attempt, grade or submission from the practice`, `${graded} → ${await page.evaluate(() => window.__mmGrades.length)}`);
    check((await card.locator('[data-closed-question-card] [role="status"], [role="status"]').first().textContent()).includes('That was your last try'), `${device.name}: the item stays closed and as graded`);

    await section.getByRole('button', { name: 'Show the worked solution' }).click();
    check(await section.locator('[data-practice-solution] li').count() >= 1, `${device.name}: the practice's worked solution`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-practice.png`), fullPage: true });
    await noSidewaysScroll(page, `${device.name} practice`);
    await section.getByRole('button', { name: 'Another one like this' }).click();
    await page.waitForTimeout(300);
    const next = await section.textContent();
    check(!next.includes(practice.prompt), `${device.name}: another one is a different problem`);
    await context.close();
  }

  /* ------- CT13: answers with a fixed shape, typed with real keys into the real math box */
  // A mapping, several solutions, asymptotes, a shift and a graph's points used to
  // get "compare it with the worked solution" and no mark. The keys are pressed the
  // way a student presses them, so MathLive's own rewriting of the words is what is
  // read back: "or" becomes \lor, "the" becomes \operatorname{\mathrm{th}}e. The
  // phone checks the boxes and their longer labels fit, without typing.
  {
    const FLIP = { right: 'left', left: 'right', up: 'down', down: 'up' };
    const SHAPES = {
      shift: { right: (part) => part.expected, wrong: (part) => part.expected.replace(/left|right|up|down/, (word) => FLIP[word]) },
      solutions: { right: (part) => part.expected, wrong: () => 'x = 41 or x = 42' },
      mapping: { right: (part) => part.expected.replace(/→/g, '->'), wrong: () => '1->1' },
      asymptotes: { right: (part) => part.expected.replace(/^\w+:\s*asymptotes?\s+/, ''), wrong: () => 'x = 100' },
      graph: { right: (part) => part.expected.match(/\([^)]*\)/g).slice(0, 2).join(', '), wrong: () => '(0, 0), (1, 5)' },
    };
    for (const [kind, shape] of Object.entries(SHAPES)) {
      const { page, context } = await open(device, `q=${kind}&role=classwork&direct=1`);
      const practice = await page.evaluate(() => window.__mmPractice);
      check(Boolean(practice?.prompt), `${device.name} ${kind}: the lesson item has a family sibling`, practice?.prompt);
      const section = page.locator('[data-practice-like-this="open"]');
      const checkable = practice.parts.filter((part) => part.checkable);
      const boxes = section.locator('[data-practice-part] math-field');
      check(checkable.length > 0 && await boxes.count() === checkable.length, `${device.name} ${kind}: one box for each part that can be checked`, `${checkable.length} (${checkable.map((part) => part.label).join(' | ')})`);
      const shown = await section.textContent();
      check(checkable.every((part) => shown.includes(String(part.label).replace(/ =$/, ''))), `${device.name} ${kind}: each box is labelled`);
      check(await reachable(page, boxes.first()), `${device.name} ${kind}: the first box can be reached`);
      const typeAll = async (pick) => {
        for (let index = 0; index < checkable.length; index += 1) {
          await boxes.nth(index).evaluate((element) => { element.setValue(''); element.focus(); });
          // A box that has just been focused drops its first keys; a student's hand is slower than this.
          await page.waitForTimeout(300);
          await page.keyboard.type(pick(checkable[index]), { delay: 8 });
        }
        await section.getByRole('button', { name: 'Check my practice answer' }).click();
        await page.waitForTimeout(300);
        return {
          marks: await section.locator('[data-practice-part]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-practice-verdict'))),
          message: await section.locator('[data-practice-message]').textContent(),
        };
      };
      if (device.name === 'desktop') {
        const wrong = await typeAll(shape.wrong);
        check(wrong.marks.every((mark) => mark === 'incorrect') && wrong.message.startsWith('Not quite'),`${device.name} ${kind}: a wrong answer typed with real keys is marked ✗`, `${wrong.marks.join(',')} · ${wrong.message}`);
        const right = await typeAll(shape.right);
        check(right.marks.every((mark) => mark === 'correct') && /That matches|Your checked answers match/.test(right.message), `${device.name} ${kind}: the right answer typed with real keys is marked ✓`, `${right.marks.join(',')} · ${right.message}`);
      }
      if (practice.wordsOnly?.length || practice.parts.some((part) => !part.checkable)) {
        check((await section.textContent()).includes('Part of this answer is said in words'), `${device.name} ${kind}: the part left in words says so`);
      }
      await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-shape-${kind}.png`), fullPage: true });
      await noSidewaysScroll(page, `${device.name} ${kind} practice`);
      await context.close();
    }
  }

  /* ---- FB19: no family sibling — the closed 3×3 system offers itself with new numbers */
  // 3x3-d1-pr-5 is worked in the Systems Workspace, which a journey cannot
  // miss three times quickly: ?closed=1 mounts it with the record its three
  // misses leave (recordQuestionAttempt), so this is the card a student reaches.
  {
    const { page, context } = await open(device, 'q=system3&role=practice&closed=1');
    const practice = await page.evaluate(() => window.__mmPractice);
    check(practice?.source === 'numericVariant', `${device.name} 3×3: no family sibling, so the practice is the system with new numbers`, practice?.prompt);
    const card = page.locator('[data-closed-question-card]');
    check(await card.isVisible(), `${device.name} 3×3: the item is closed`);
    const section = card.locator('[data-practice-like-this]');
    check(await section.count() === 1, `${device.name} 3×3: the closed card offers the practice`);
    const opener = section.getByRole('button', { name: 'Practise one like this (no score)' });
    check(await reachable(page, opener), `${device.name} 3×3: the offer can be reached`);
    await opener.click();
    await page.waitForTimeout(300);
    check((await section.textContent()).includes('Solve the system by elimination'), `${device.name} 3×3: the new system is shown`);
    const boxes = section.locator('[data-practice-part] math-field');
    check(await boxes.count() === 3, `${device.name} 3×3: one box for each variable`, String(await boxes.count()));
    const labels = await section.locator('[data-practice-part]').evaluateAll((nodes) => nodes.map((node) => node.firstElementChild?.textContent?.trim()));
    check(labels.join('|') === 'x =|y =|z =', `${device.name} 3×3: the boxes are x, y and z`, labels.join(' | '));
    check(await reachable(page, boxes.first()), `${device.name} 3×3: the first box can be reached`);
    const graded = await page.evaluate(() => window.__mmGrades.length);
    // Real keys on the desktop (Enter in the last box checks the practice, never
    // the question); on the phone the values are set and Check is tapped.
    const typeAll = async (pick) => {
      for (let index = 0; index < 3; index += 1) {
        if (device.name !== 'desktop') {
          await setField(boxes.nth(index), pick(practice.parts[index]));
          continue;
        }
        await boxes.nth(index).evaluate((element) => { element.setValue(''); element.focus(); });
        // A box that has just been focused drops its first keys; a student's hand is slower than this.
        await page.waitForTimeout(300);
        await page.keyboard.type(pick(practice.parts[index]), { delay: 8 });
      }
      if (device.name === 'desktop') await page.keyboard.press('Enter');
      else await section.getByRole('button', { name: 'Check my practice answer' }).click();
      await page.waitForTimeout(400);
      return {
        marks: await section.locator('[data-practice-part]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-practice-verdict'))),
        message: await section.locator('[data-practice-message]').textContent(),
      };
    };
    // A slow Chromebook: MathLive reports a key a beat after it shows it, and
    // Enter in the last box must not check in that beat (MathInput.jsx). With
    // the CPU slowed the beat is there on every run, not only on a busy runner.
    const cdp = device.name === 'desktop' ? await context.newCDPSession(page) : null;
    await cdp?.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const wrong = await typeAll((part) => String(Number(part.expected) + 1));
    check(wrong.marks.every((mark) => mark === 'incorrect') && wrong.message.startsWith('Not quite'), `${device.name} 3×3: wrong values are marked ✗`, `${wrong.marks.join(',')} · ${wrong.message}`);
    const right = await typeAll((part) => part.expected);
    check(right.marks.every((mark) => mark === 'correct') && /That matches/.test(right.message), `${device.name} 3×3: the solution is marked ✓`, `${right.marks.join(',')} · ${right.message}`);
    await cdp?.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    check((await page.evaluate(() => window.__mmGrades.length)) === graded, `${device.name} 3×3: no attempt, grade or submission from the practice`);
    await section.getByRole('button', { name: 'Show the worked solution' }).click();
    const steps = await section.locator('[data-practice-solution] li').count();
    check(steps >= 5, `${device.name} 3×3: the worked solution, step by step`, `${steps} steps`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-system3.png`), fullPage: true });
    await noSidewaysScroll(page, `${device.name} 3×3 practice`);
    const before = await section.locator('p').first().textContent();
    await section.getByRole('button', { name: 'Another one like this' }).click();
    await page.waitForTimeout(300);
    check((await section.locator('p').first().textContent()) !== before, `${device.name} 3×3: another one is a different system`);
    await context.close();
  }
  for (const query of ['q=system3&role=dol&closed=1', 'q=system3&role=practice&closed=1&host=0']) {
    const { page, context } = await open(device, query);
    check(await page.locator('[data-practice-like-this]').count() === 0, `${device.name} ${query}: no practice`);
    await context.close();
  }

  /* ---- the item with new numbers: our Polynomial Operations PR 5, the matrices lesson's PR 7 */
  // Typed with real keys on the desktop: an exponent is closed with the right
  // arrow, as a student leaves a superscript, and "/" makes a fraction.
  const typeMath = async (page, value) => {
    for (const piece of String(value).replace(/\s+/g, '').split(/(\^\d+)/).filter(Boolean)) {
      if (piece.startsWith('^')) {
        await page.keyboard.type(piece, { delay: 8 });
        await page.keyboard.press('ArrowRight');
      } else {
        await page.keyboard.type(piece, { delay: 8 });
        if (piece.includes('/')) await page.keyboard.press('ArrowRight');
      }
    }
  };
  for (const { q, name, labels, shows, steps } of [
    { q: 'polynomial', name: 'products', labels: 'First product =|Second product =|Third product =', shows: 'Multiply. Write each product in simplest form.', steps: 6 },
    { q: 'matrix', name: 'matrices', labels: 'x =|y =|z =', shows: 'Solve the system with technology and matrices', steps: 4 },
    { q: 'factoring', name: 'factorings', labels: 'First =|Second =|Third =', shows: 'Factor each trinomial.', steps: 6 },
  ]) {
    const { page, context } = await open(device, `q=${q}&role=practice&closed=1`);
    const practice = await page.evaluate(() => window.__mmPractice);
    check(practice?.source === 'numericVariant', `${device.name} ${name}: no family sibling, so the practice is the item with new numbers`, practice?.prompt);
    const section = page.locator('[data-closed-question-card] [data-practice-like-this]');
    check(await section.count() === 1, `${device.name} ${name}: the closed card offers the practice`);
    const opener = section.getByRole('button', { name: 'Practise one like this (no score)' });
    check(await reachable(page, opener), `${device.name} ${name}: the offer can be reached`);
    await opener.click();
    await page.waitForTimeout(300);
    check((await section.textContent()).includes(shows), `${device.name} ${name}: the new problem is shown`);
    const boxes = section.locator('[data-practice-part] math-field');
    const found = await section.locator('[data-practice-part]').evaluateAll((nodes) => nodes.map((node) => node.firstElementChild?.textContent?.trim()));
    check(found.join('|') === labels, `${device.name} ${name}: one box per answer`, found.join(' | '));
    const graded = await page.evaluate(() => window.__mmGrades.length);
    const typeAll = async (pick) => {
      for (let index = 0; index < practice.parts.length; index += 1) {
        if (device.name !== 'desktop') {
          await setField(boxes.nth(index), pick(practice.parts[index]));
          continue;
        }
        await boxes.nth(index).evaluate((element) => { element.setValue(''); element.focus(); });
        await page.waitForTimeout(300);
        await typeMath(page, pick(practice.parts[index]));
      }
      await section.getByRole('button', { name: 'Check my practice answer' }).click();
      await page.waitForTimeout(400);
      return {
        marks: await section.locator('[data-practice-part]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-practice-verdict'))),
        message: await section.locator('[data-practice-message]').textContent(),
      };
    };
    // A wrong answer in every box (the polynomial one more, each value 1, each
    // trinomial typed back unfactored: its value, not a factoring), then each box's answer.
    const asked = (practice.prompt.match(/\$[^$]+\$/g) || []).map((piece) => piece.slice(1, -1));
    const wrong = await typeAll((part) => (q === 'matrix' ? '1' : q === 'factoring' ? asked[practice.parts.indexOf(part)] : `${part.expected}+1`));
    check(wrong.marks.every((mark) => mark === 'incorrect') && wrong.message.startsWith('Not quite'), `${device.name} ${name}: wrong answers are marked ✗`, `${wrong.marks.join(',')} · ${wrong.message}`);
    const right = await typeAll((part) => part.expected);
    check(right.marks.every((mark) => mark === 'correct') && /That matches/.test(right.message), `${device.name} ${name}: the answers are marked ✓`, `${right.marks.join(',')} · ${right.message}`);
    check((await page.evaluate(() => window.__mmGrades.length)) === graded, `${device.name} ${name}: no attempt, grade or submission from the practice`);
    await section.getByRole('button', { name: 'Show the worked solution' }).click();
    const shown = await section.locator('[data-practice-solution] li').count();
    check(shown >= steps, `${device.name} ${name}: the worked solution, step by step`, `${shown} steps`);
    // A formula is typeset when it comes into view (ensureMathElementRenders.js),
    // so each one is brought into view in turn, as a student reads down, and
    // stays there until it has width. One still without width did not typeset
    // while it was in view. A fixed 120 ms in view was too short on a loaded
    // runner: a formula scrolled past before its render stays lazy until it
    // comes back (1 blank on one CI run). 3 s of clock alone was short too: the
    // page typesets in its frames, and a starved runner can draw few or none
    // in 3 s. So a formula is given 3 s AND 90 drawn frames in view.
    //
    // IN VIEW, AS THE BROWSER DECIDES IT. On this page's phone the worked
    // solution scrolls inside the question's work area, a slot 16px tall
    // (this page has no assignment shell to give the question a screen), and
    // the phone's focus keeper (mobileFocusViewport.js) still nudges that area
    // ~26px to keep the focused button in view after the solution opens. A
    // nudge that lands after a formula is centred carries it out of the slot:
    // inside the screen, but clipped out of sight, so nothing renders it, as
    // nothing should (2 blanks on CI, "on screen" by the screen alone, no
    // render call in 3 s; replayed every time by one 26px nudge). So in view
    // is what an IntersectionObserver on the formula says, through every box
    // that clips it; only time and frames in view count; a formula carried
    // out of view is brought back, as a reader would scroll it back. On the
    // phone the first formula is always nudged out once, as the focus keeper
    // does, so this runs on every run and not only when the timing falls so.
    // Its state is read when its wait ends, before the next formula scrolls it
    // away: how long it waited and was in view, how many frames were drawn,
    // how often it was brought back and whether render() ran.
    const { found: blank, nudged } = await section.locator('[data-practice-solution] :is(math-span, math-div)').evaluateAll(async (nodes, nudgeFirst) => {
      const typeset = (node) => node.getBoundingClientRect().width > 0;
      const renderCalls = new Map(nodes.map((node) => [node, 0]));
      nodes.forEach((node) => {
        const render = node.render?.bind(node);
        if (render) node.render = (...args) => { renderCalls.set(node, renderCalls.get(node) + 1); return render(...args); };
      });
      const frame = () => new Promise((resolve) => { requestAnimationFrame(() => resolve()); });
      const scroller = (node) => {
        for (let element = node.parentElement; element; element = element.parentElement) {
          if (/(auto|scroll)/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight) return element;
        }
        return null;
      };
      const watchView = (node) => {
        const view = { seen: false, inView: false, left: false };
        const observer = new IntersectionObserver((entries) => {
          view.seen = true;
          view.inView = entries[entries.length - 1].isIntersecting;
          if (!view.inView) view.left = true;
        });
        observer.observe(node);
        view.stop = () => observer.disconnect();
        return view;
      };
      const found = [];
      let nudgedFirst = null;
      for (const node of nodes) {
        node.scrollIntoView({ block: 'center' });
        if (nudgeFirst && node === nodes[0]) {
          // eslint-disable-next-line no-await-in-loop
          await frame();
          scroller(node)?.scrollBy({ top: -26, left: 0, behavior: 'auto' });
        }
        const view = watchView(node);
        const started = Date.now();
        let frames = 0;
        let framesInView = 0;
        let msInView = 0;
        let brought = 0;
        let lastBrought = 0;
        let last = Date.now();
        while (!typeset(node) && (msInView < 3000 || framesInView < 90) && Date.now() - started < 30000) {
          // eslint-disable-next-line no-await-in-loop
          const drawn = await Promise.race([frame().then(() => true), new Promise((resolve) => { setTimeout(() => resolve(false), 50); })]);
          const now = Date.now();
          if (drawn) frames += 1;
          if (view.inView) {
            msInView += now - last;
            if (drawn) framesInView += 1;
          } else if (view.seen && now - lastBrought > 250) {
            node.scrollIntoView({ block: 'center' });
            brought += 1;
            lastBrought = now;
          }
          last = now;
        }
        view.stop();
        if (node === nodes[0] && nudgeFirst) nudgedFirst = { leftView: view.left, brought, typeset: typeset(node) };
        if (typeset(node)) continue;
        // Which formula stayed blank and what state it was in, so a finding says what to look at: its
        // text, its size, whether it is still on the page, whether MathLive had typeset it (the render
        // part of its shadow root has children), whether it was inside the screen and in view, and the
        // wait it had.
        const box = node.getBoundingClientRect();
        found.push({
          tag: node.tagName.toLowerCase(),
          text: (node.textContent || node.getAttribute('value') || '').trim().slice(0, 80),
          size: `${Math.round(box.width)}x${Math.round(box.height)}`,
          attached: node.isConnected,
          hasShadowRoot: Boolean(node.shadowRoot),
          renderPartChildren: node.shadowRoot?.querySelector('[part="render"]')?.childElementCount ?? null,
          onScreen: box.bottom >= 0 && box.top <= window.innerHeight,
          inView: view.inView,
          hidden: getComputedStyle(node).visibility === 'hidden' || getComputedStyle(node).display === 'none',
          waitedMs: Date.now() - started,
          msInView,
          frames,
          framesInView,
          broughtBack: brought,
          renderCalls: renderCalls.get(node),
        });
      }
      return { found, nudged: nudgedFirst };
    }, device.name === 'phone');
    check(blank.length === 0, `${device.name} ${name}: every formula in the worked solution is typeset on screen`, `${blank.length} blank: ${JSON.stringify(blank)}; the page said: ${JSON.stringify(page.consoleNotes)}${nudged ? `; the first, nudged out as the focus keeper does: ${JSON.stringify(nudged)}` : ''}`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-${q}.png`), fullPage: true });
    await noSidewaysScroll(page, `${device.name} ${name} practice`);
    const before = await section.locator('p').first().textContent();
    await section.getByRole('button', { name: 'Another one like this' }).click();
    await page.waitForTimeout(300);
    check((await section.locator('p').first().textContent()) !== before, `${device.name} ${name}: another one is a different problem`);
    await context.close();
  }

  /* --------------------------- no practice on Warm-Up, DOL, or an unvouched host */
  for (const query of ['q=inverse&role=warmup', 'q=inverse&role=dol', 'q=inverse&role=classwork&host=0']) {
    const { page, context } = await open(device, query);
    const attempts = /dol/.test(query) ? 1 : 3;
    await missToClose(page, attempts);
    await page.waitForTimeout(300);
    check(await page.locator('[data-practice-like-this]').count() === 0, `${device.name} ${query}: no practice after the item closes`);
    await context.close();
  }

  /* --------------------------------------------------- choice-only: one try */
  {
    const { page, context } = await open(device, 'q=choice&role=practice');
    const notice = page.locator('[data-one-try-notice]');
    check(await notice.isVisible(), `${device.name}: a one-try item says so before the try`);
    check((await notice.textContent()).startsWith('This has one try — a hint is available.'), `${device.name}: and that a hint is there`, await notice.textContent());
    check(await notice.getByRole('button', { name: 'Show a hint' }).count() === 1, `${device.name}: with the hint one tap away`);
    const fields = await page.evaluate(() => window.__mmAnswers);
    const [first, ...rest] = fields;
    const wrongOption = first.options.find((option) => option !== first.answer);
    const pick = (field, option) => page.getByRole('radiogroup', { name: field.label, exact: true }).getByRole('radio', { name: option, exact: true }).click();
    await pick(first, wrongOption);
    for (const field of rest) await pick(field, field.answer);
    await page.waitForTimeout(250);
    await submit(page);
    check(!(await notice.isVisible().catch(() => false)), `${device.name}: the notice goes once the try is spent`);
    const reasons = page.locator('[data-closed-question-card] [data-choice-reasons]');
    check(await reasons.isVisible(), `${device.name}: the closed card gives the reason for the choice`);
    const reasonText = await reasons.textContent();
    check(reasonText.includes(`Not ${wrongOption}: read the rule inside the bracket the other way round.`), `${device.name}: the author's reason for the option chosen`, reasonText);
    check(await reachable(page, reasons), `${device.name}: the reason can be reached`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-choice.png`), fullPage: true });
    await noSidewaysScroll(page, `${device.name} choice`);
    await context.close();
  }

  /* ---- an assignment that declares unlimited attempts: there is no last miss */
  // gradingPolicy.attemptPolicy "unlimited" (activityPolicies.mjs). A Classwork
  // item takes a 4th and a 5th miss and stays open; nothing counts tries down
  // or prints the number that stands for "unlimited"; the worked solution of
  // the student's own item is not shown until the answer is right; the similar
  // problem and the hint stay on offer.
  {
    const COUNTED = /Infinity|NaN|1000000|999\d{3}|\d+ (?:of \d+ )?tr(?:y|ies) left|Last try ·|— last try|only try|One try on this question|This question is closed/;
    const { page, context } = await open(device, 'q=inverse&role=classwork&attempts=unlimited');
    const strip = page.locator('.mathmaster-question-attempt-strip');
    const submitButton = page.locator('button:visible', { hasText: /^Submit/ }).first();
    // Nothing about tries stands above an untouched question (2026-12-02);
    // once a try is used the strip says they are unlimited (below, miss 1).
    check(await strip.count() === 0, `${device.name} unlimited: no tries strip above an untouched question`);
    check((await submitButton.getAttribute('aria-label') || (await submitButton.innerText()).trim()) === 'Submit', `${device.name} unlimited: Submit names no cost`, await submitButton.innerText());
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-unlimited-open.png`) });
    for (let miss = 1; miss <= 5; miss += 1) {
      const count = await workFields(page).count();
      for (let index = 0; index < count; index += 1) await setField(workFields(page).nth(index), String(40 + miss * 11 + index));
      await page.waitForTimeout(250);
      await submit(page);
      const body = await page.locator('body').innerText();
      check((await page.evaluate(() => window.__mmGrades.length)) === miss, `${device.name} unlimited: miss ${miss} is recorded as an attempt`);
      if (miss === 1) {
        const said = await strip.first().textContent({ timeout: 3000 }).catch(() => '');
        check(said.includes('Unlimited tries on this question'), `${device.name} unlimited: after a miss the strip says the tries are unlimited`, said);
      }
      check(!(await page.locator('[data-closed-question-card]').count()), `${device.name} unlimited: miss ${miss} does not close the item`);
      check(body.includes('Not quite. You can try again — tries are unlimited on this question.'), `${device.name} unlimited: miss ${miss} says to try again`);
      check(!COUNTED.test(body), `${device.name} unlimited: miss ${miss} counts nothing down`, (body.match(COUNTED) || [])[0]);
      check(!(await page.locator('[aria-label="Worked solution"]').count()), `${device.name} unlimited: miss ${miss} shows no worked solution of this item`);
      check(await workFields(page).first().isEnabled(), `${device.name} unlimited: the answer boxes stay open after miss ${miss}`);
      check((await submitButton.innerText()).trim().startsWith('Submit') && await submitButton.isEnabled(), `${device.name} unlimited: Submit is there for try ${miss + 1}`);
      if (miss === 1) check(await page.getByRole('button', { name: 'See a similar problem worked' }).count() === 1, `${device.name} unlimited: a similar problem is offered, as after any miss`);
    }
    check((await strip.textContent()).includes('Unlimited tries on this question'), `${device.name} unlimited: the strip is unchanged after five misses`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-unlimited-fifth-miss.png`), fullPage: true });
    await noSidewaysScroll(page, `${device.name} unlimited`);
    const answers = await page.evaluate(() => window.__mmAnswers);
    for (let index = 0; index < answers.length; index += 1) await setField(workFields(page).nth(index), answers[index].answer);
    await page.waitForTimeout(250);
    await submit(page);
    const grades = await page.evaluate(() => window.__mmGrades);
    check(grades.length === 6 && grades[5].isCorrect === true, `${device.name} unlimited: the sixth try, the right answer, is accepted`, JSON.stringify(grades.map((grade) => grade.isCorrect)));
    check((await strip.textContent()).includes('Question complete'), `${device.name} unlimited: and completes the item`, await strip.textContent());
    check(!COUNTED.test(await page.locator('body').innerText()), `${device.name} unlimited: nothing counted on the completed item`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-unlimited-correct.png`), fullPage: true });
    await context.close();
  }

  // The same assignment, a choice-only item: no "one try" notice, a wrong pick
  // leaves it open with no reason for the option given away, the right pick
  // completes it.
  {
    const { page, context } = await open(device, 'q=choice&role=classwork&attempts=unlimited');
    check(!(await page.locator('[data-one-try-notice]').count()), `${device.name} unlimited choice: no one-try notice`);
    const fields = await page.evaluate(() => window.__mmAnswers);
    const [first, ...rest] = fields;
    const pick = (field, option) => page.getByRole('radiogroup', { name: field.label, exact: true }).getByRole('radio', { name: option, exact: true }).click();
    const wrongOptions = first.options.filter((option) => option !== first.answer);
    for (const field of rest) await pick(field, field.answer);
    for (let miss = 1; miss <= Math.min(2, wrongOptions.length); miss += 1) {
      await pick(first, wrongOptions[miss - 1]);
      await page.waitForTimeout(250);
      await submit(page);
      check(!(await page.locator('[data-closed-question-card]').count()), `${device.name} unlimited choice: wrong pick ${miss} does not close the item`);
      check(!(await page.locator('[data-choice-reasons]').count()), `${device.name} unlimited choice: no reason for the option is given away after pick ${miss}`);
      check((await page.locator('body').innerText()).includes('tries are unlimited on this question'), `${device.name} unlimited choice: pick ${miss} says to try again`);
    }
    await pick(first, first.answer);
    await page.waitForTimeout(250);
    await submit(page);
    const grades = await page.evaluate(() => window.__mmGrades);
    check(grades.at(-1)?.isCorrect === true, `${device.name} unlimited choice: the right pick is accepted after the misses`, JSON.stringify(grades.map((grade) => grade.isCorrect)));
    check((await page.locator('.mathmaster-question-attempt-strip').textContent()).includes('Question complete'), `${device.name} unlimited choice: and completes the item`);
    await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${device.name}-unlimited-choice.png`), fullPage: true });
    await context.close();
  }
}

await browser.close();
if (failures.length) {
  console.log(`\n${failures.length} FAILED`);
  process.exit(1);
}
console.log('\nAll after-the-last-miss checks passed.');
