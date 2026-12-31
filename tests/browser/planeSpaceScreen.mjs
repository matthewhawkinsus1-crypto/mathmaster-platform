#!/usr/bin/env node
/*
 * Plane Space: WHAT THE SCREEN OWES A STUDENT, beyond the three routes. Chromium at 1366x768.
 *
 *   npx vite --config tests/browser/planeSpaceOn.vite.config.mjs --host 127.0.0.1 --port 5198 --strictPort &
 *   node tests/browser/planeSpaceScreen.mjs
 *
 * A button that turns itself off on the press that uses it up must not drop
 * focus to the page: a keyboard or screen-reader user would lose their place
 * and have to Tab back from the top. Found by the screen auditor on patch 2.
 * Each case is driven by keyboard alone and asks where focus is afterwards:
 *
 *   - a number stepped to its limit (x: 1 more, until 3): focus stays on it;
 *   - Start over, which has nothing left to do once pressed: focus stays on it;
 *   - Turn the planes: "Do this move", which sets the multiple back to 0, and
 *     the multiple stepped to its limit: focus stays;
 *   - Submit on a right answer, which closes the question: the app locks the tool and puts
 *     focus on its own Next button, and the tool does not get in the way.
 *
 * And three things the screen auditor planted faults in and found no check red:
 *
 *   - the words follow the picture during a drag, not only after it;
 *   - the dot where the planes meet is not drawn where verdicts are withheld
 *     (an exit ticket), and is drawn in practice;
 *   - what is sent is the twelve numbers and nothing else (a list of moves and
 *     nothing else, for Turn the planes): not which plane was chosen, not the rows.
 *
 * And the picture in words (the owner, Q226): where each plane sits in the box (the axes it crosses and where)
 * is in the picture's label in every role; where verdicts are withheld a screen reader is told where the chosen
 * plane sits, and after a move that turns a plane, where it now sits. None of it says how the planes meet.
 *
 * And, from the audit of Turn the planes: a plane is never its own partner; choosing
 * another plane or partner puts the multiple back to 0; the forty-first move is
 * refused on screen and forty are sent.
 */
import assert from 'node:assert/strict';
import { pictureWords } from './planeSpacePictureWords.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5198';
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const ROOT = '.mm-plane-space';
const open = async (query) => {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(`${origin}/tests/browser/planeSpace.html?${query}`, { waitUntil: 'networkidle' });
  await page.locator(`${ROOT} canvas`).waitFor();
  await page.waitForTimeout(300);
  return { page, errors };
};
const settle = (page) => page.waitForTimeout(350);
const tabTo = async (page, selector) => {
  for (let press = 0; press < 90; press += 1) {
    if (await page.evaluate((wanted) => document.activeElement?.matches(wanted) === true, selector)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab never reached ${selector}`);
};
/** Where focus is: on an element matching `selector`, and not on the page. */
const focusIsOn = async (page, selector, words) => {
  const found = await page.evaluate((wanted) => {
    const active = document.activeElement;
    return { onPage: !active || active === document.body, matches: active?.matches?.(wanted) === true, off: active?.disabled === true, tag: active?.outerHTML?.slice(0, 120) };
  }, selector);
  assert.equal(found.onPage, false, `${words}: focus fell to the page`);
  assert.equal(found.matches, true, `${words}: focus is on ${found.tag}`);
  // A natively disabled button cannot hold focus: the browser may still name it, but the next key goes nowhere.
  assert.equal(found.off, false, `${words}: the button that has focus is disabled, so focus is lost`);
};
const planes = async (page) => JSON.parse(await page.locator(ROOT).getAttribute('data-plane-space-planes'));

/* ---------------------------------------------------------------- Build it */
{
  const { page, errors } = await open('item=onePoint');
  const up = '[data-plane-space-stepper="x"] [data-step="up"]';
  await tabTo(page, up);
  // The chosen plane's x number goes 0, 1, 2, 3; at 3 the button has nothing more to do.
  for (let press = 0; press < 3; press += 1) { await page.keyboard.press('Enter'); await settle(page); }
  assert.equal((await planes(page))[0][0], 3);
  await focusIsOn(page, up, 'x stepped to its limit');
  assert.equal(await page.locator(up).getAttribute('aria-disabled'), 'true', 'it says it is unavailable');
  // A press while unavailable does nothing.
  await page.keyboard.press('Enter'); await settle(page);
  assert.equal((await planes(page))[0][0], 3);
  // Moving on, it is disabled as any other; coming back by Shift+Tab is not needed to keep working.
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator(up).isDisabled(), true);

  const reset = '[data-plane-space-reset]';
  await tabTo(page, reset);
  await page.keyboard.press('Enter'); await settle(page);
  assert.equal((await planes(page))[0][0], 0, 'Start over put the planes back');
  await focusIsOn(page, reset, 'Start over, with nothing left to do');
  await page.close();
  assert.deepEqual(errors, []);
}

/* -------------------------------------------- Build it, right, then closed */
// When a right Submit closes the question the app locks the whole tool (a disabled group round every
// tool, QuestionEngine.jsx), so nothing inside it can hold focus. The app then puts focus on its own
// "Next question" button. The tool must not get in the way of that: this drives it with a next question.
{
  const { page, errors } = await open('item=onePoint&next=1');
  const step = async (letter, stepper, direction, times) => {
    await tabTo(page, `[data-plane-space-choose="${letter}"]`);
    await page.keyboard.press('Enter');
    await tabTo(page, `[data-plane-space-stepper="${stepper}"] [data-step="${direction}"]`);
    for (let press = 0; press < times; press += 1) { await page.keyboard.press('Enter'); await settle(page); }
  };
  // Three floors become x + z = -3, y + z = 0 and z = 3: one point.
  await step('A', 'x', 'up', 1);
  await step('B', 'y', 'up', 1);
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-meeting'), 'point');
  await tabTo(page, '[data-plane-space-submit]');
  await page.keyboard.press('Enter');
  await page.locator('[data-plane-space-result]').waitFor();
  await page.waitForTimeout(600);
  assert.equal((await page.evaluate(() => window.__mmGraded)).at(-1).isCorrect, true);
  const where = await page.evaluate(() => ({ onPage: !document.activeElement || document.activeElement === document.body, inTool: Boolean(document.activeElement?.closest?.('.mm-plane-space')), words: document.activeElement?.innerText || '' }));
  assert.equal(where.onPage, false, 'after a right Submit closes the question, focus fell to the page');
  assert.equal(where.inTool, false, 'focus is outside the locked tool');
  assert.match(where.words, /Next/, `focus is on the app's Next button (it is on "${where.words}")`);
  // Every control of the tool is off: a press reaches nothing.
  assert.equal(await page.locator('[data-plane-space-stepper="x"] [data-step="up"]').isDisabled(), true);
  assert.equal(await page.locator('[data-plane-space-submit]').isDisabled(), true);
  await page.close();
  assert.deepEqual(errors, []);
}

/* --------------------------------------------------------- Turn the planes */
{
  const { page, errors } = await open('item=turn');
  const up = '[data-plane-space-dial="up"]';
  const lock = '[data-plane-space-lock]';
  await tabTo(page, up);
  await page.keyboard.press('Enter'); await settle(page);
  await tabTo(page, lock);
  await page.keyboard.press('Enter'); await settle(page);
  assert.equal(await page.locator('[data-plane-space-dial-value]').innerText(), '0', 'the multiple is back at 0');
  await focusIsOn(page, lock, 'Do this move, with the multiple back at 0');
  // The multiple stepped to its limit, 12.
  await page.keyboard.press('Shift+Tab');
  await focusIsOn(page, up, 'one Shift+Tab back from Do this move');
  for (let press = 0; press < 12; press += 1) await page.keyboard.press('Enter');
  await settle(page);
  assert.equal(await page.locator('[data-plane-space-dial-value]').innerText(), '12');
  await focusIsOn(page, up, 'the multiple stepped to its limit');
  await page.close();
  assert.deepEqual(errors, []);
}

/* ------------------------------------------ the words follow a drag as it goes */
{
  const { page, errors } = await open('item=noSolutionNoParallel');
  const canvas = page.locator(`${ROOT} canvas`);
  const words = () => page.locator('[data-plane-space-description]').innerText();
  const pressedPlane = () => page.locator('[data-plane-space-choose][aria-pressed="true"]').getAttribute('data-plane-space-choose');
  let box = await canvas.boundingBox();
  let at = null;
  for (let y = 0.2; y < 0.85 && !at; y += 0.05) {
    for (let x = 0.2; x < 0.85 && !at; x += 0.05) {
      await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
      if (await pressedPlane() === 'B') at = [x, y];
    }
  }
  assert.ok(at, 'a press on the picture chose plane B');
  await settle(page);
  box = await canvas.boundingBox();
  const from = [box.x + box.width * at[0], box.y + box.height * at[1]];
  const before = { planes: await planes(page), words: await words() };
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  // Slide B, a little at a time, until it lies on plane A (z = -3): how the planes meet has changed.
  let y = from[1];
  for (let moved = 0; moved < 60 && (await planes(page))[1][3] !== before.planes[0][3]; moved += 1) {
    y += (await planes(page))[1][3] > before.planes[0][3] ? 6 : -6;
    await page.mouse.move(from[0], y, { steps: 2 });
    await page.waitForTimeout(40);
  }
  await settle(page);
  // Still held: the picture shows the plane where the drag has it, and the words say the same.
  const during = { planes: await planes(page), words: await words(), label: await pictureWords(canvas) };
  assert.equal(during.planes[1][3], before.planes[0][3], 'the picture follows the drag: B is on A');
  assert.notEqual(during.words, before.words, 'the words follow the drag');
  assert.match(during.words, /A and B are the same plane/, during.words);
  assert.match(during.label, /A and B are the same plane/, 'the picture\'s own label says the same');
  assert.ok(during.label.includes(`Plane B: z = \u2212${Math.abs(before.planes[0][3])}.`), `the label names plane B where the drag has it: ${during.label}`);
  await page.mouse.up();
  await settle(page);
  assert.deepEqual(await planes(page), during.planes, 'letting go keeps what was shown');
  assert.equal(await words(), during.words);
  await page.close();
  assert.deepEqual(errors, []);
}

/* ------------------------ the dot, and what is sent, in practice and an exit ticket */
// Every word in the tool, but for the note about the chosen plane and an axis ("runs parallel to the x-axis"),
// which is about one plane and says nothing of how the three meet.
const toolWords = (page) => page.locator(ROOT).evaluate((root) => {
  const copy = root.cloneNode(true);
  copy.querySelectorAll('[data-plane-space-axis-note]').forEach((note) => note.remove());
  return copy.textContent;
});
const TELLS = /meet|parallel|same plane|in a line|one point|no point|never/i;
for (const role of ['practice', 'dol']) {
  const { page, errors } = await open(`item=onePoint&role=${role}&next=1`);
  const step = async (letter, stepper) => {
    await tabTo(page, `[data-plane-space-choose="${letter}"]`);
    await page.keyboard.press('Enter');
    await tabTo(page, `[data-plane-space-stepper="${stepper}"] [data-step="up"]`);
    await page.keyboard.press('Enter');
    await settle(page);
  };
  await step('A', 'x');
  await step('B', 'y');
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-meeting'), role === 'practice' ? 'point' : 'withheld');
  // Where verdicts are withheld, nothing before Submit tells how the planes meet: not the words on screen
  // (which are also what a screen reader is told, the live region), not the picture's label. They say
  // what was built and which plane is chosen. Practice keeps the words.
  {
    const region = page.locator('[data-plane-space-description]');
    assert.equal(await region.getAttribute('aria-live'), 'polite');
    const said = { words: await region.innerText(), label: await pictureWords(page.locator(`${ROOT} canvas`)) };
    // The picture's own name is one short sentence; the rest is a list beside it, not drawn, one piece for each plane,
    // so a screen reader is stepped through it and does not say nine sentences in one go (after the screen audit of patch 10).
    const heard = await page.locator(`${ROOT} canvas`).evaluate((node) => {
      const list = document.getElementById(node.getAttribute('aria-details') || '');
      const box = list?.getBoundingClientRect();
      return { name: node.getAttribute('aria-label'), list: list?.tagName, listName: list?.getAttribute('aria-label'), pieces: list ? [...list.querySelectorAll(':scope > li')].map((item) => item.textContent) : [], drawn: box ? box.width * box.height : -1, after: list ? Boolean(node.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING) : false };
    });
    assert.equal(heard.name, 'Three planes in a box; plane B is chosen.', `${role}: the picture's name is one sentence`);
    assert.equal(heard.list, 'UL', `${role}: the picture's aria-details is a list`);
    assert.equal(heard.listName, 'The picture in words, one plane at a time');
    assert.ok(heard.after && heard.drawn <= 1, `${role}: the list comes after the picture and is not drawn: ${JSON.stringify(heard)}`);
    assert.equal(heard.pieces.length, role === 'practice' ? 4 : 3, `${role}: one piece for each plane${role === 'practice' ? ', and one on how they meet' : ', and none on how they meet'}: ${JSON.stringify(heard.pieces)}`);
    heard.pieces.slice(0, 3).forEach((piece, index) => assert.match(piece, new RegExp(`^Plane ${'ABC'[index]}: [^.]+\\. It (crosses|passes) `), `${role}: piece ${index + 1}: ${piece}`));
    if (role === 'practice') assert.match(heard.pieces[3], /^How the planes meet: /);
    for (const [place, text] of Object.entries(said)) {
      if (role === 'practice') { assert.match(text, /All three meet in one point\./, `${role}, ${place}: practice keeps the words`); continue; }
      assert.ok(text.includes('Plane A: x + z = \u22123.') && text.includes('Plane B: y + z = 0.') && text.includes('Plane C: z = 3.'), `${role}, ${place}: the three equations are named: ${text}`);
      assert.match(text, /[Pp]lane B is chosen\./, `${role}, ${place}: the chosen plane is named`);
      assert.doesNotMatch(text, TELLS, `${role}, ${place}: nothing tells how the planes meet`);
    }
    // The picture of each plane alone, in words (the owner, Q226): where it sits in the box. All three are in the
    // picture's label in every role; where verdicts are withheld the chosen plane's is also what a screen reader is told.
    const SITS = {
      A: ['x + z = \u22123', 'It crosses the x-axis at \u22123 and the z-axis at \u22123. It does not cross the y-axis.'],
      B: ['y + z = 0', 'It passes through the centre of the box and the point (0, 1, \u22121), and holds the whole of the x-axis.'],
      C: ['z = 3', 'It crosses the z-axis at 3. It does not cross the x-axis or the y-axis.'],
    };
    for (const [letter, [equation, sits]] of Object.entries(SITS)) {
      assert.ok(said.label.includes(`Plane ${letter}: ${equation}. ${sits}`), `${role}: the label says where plane ${letter} sits: ${said.label}`);
      assert.doesNotMatch(sits, TELLS, 'where a plane sits tells nothing of how the planes lie against each other');
    }
    // The chosen plane comes first where verdicts are withheld: after a change it is the news, and a screen reader says the box from its start.
    if (role !== 'practice') assert.match(said.words.replace(/\s+/g, ' '), new RegExp(`^What you have built\\. Plane B is chosen\\. Plane B: ${SITS.B[0].replace(/[+]/g, '\\+')}\\. ${SITS.B[1].replace(/[().+]/g, '\\$&')} Plane A: [^.]+\\. Plane C: [^.]+\\.$`), `${role}: the chosen plane first, then the other two: ${said.words}`);
    // HEARD, NOT ONLY DRAWN (a screen reader was listened to, Orca, 30 December; and the screen audit of patch 12 hid
    // the list with \`hidden\` and this check stayed green). Read from the browser's accessibility tree:
    //   - the status box is one paragraph, heading and sentences together, and the heading ends in a full stop, so
    //     the two are not run together and the sentences are not skipped when read down the page;
    //   - the picture's list is there, named, with one item for each plane.
    const box = await region.evaluate((node) => ({ children: [...node.children].map((child) => child.tagName), heading: node.querySelector('p > strong')?.textContent, next: node.querySelector('p > strong')?.nextSibling?.nodeType === Node.TEXT_NODE ? node.querySelector('p > strong').nextSibling.textContent : null }));
    assert.deepEqual(box.children, ['P'], `${role}: the status box holds one paragraph`);
    // The full stop ends the heading; the space after it is a piece of text of its own, outside the <strong>. Inside,
    // at its end, a screen reader dropped the space when it announced the box ("meet.A and B"; heard with Orca).
    assert.match(box.heading, /\.$/, `${role}: the heading ends in a full stop: "${box.heading}"`);
    assert.equal(box.next, ' ', `${role}: a space follows the heading, outside it: ${JSON.stringify(box.next)}`);
    const boxTree = await region.ariaSnapshot();
    assert.match(boxTree, role === 'practice' ? /- status:\s+- paragraph:\s+- strong: How the planes meet\.\s+- text: A and B / : /- status:\s+- paragraph:\s+- strong: What you have built\.\s+- text: "?Plane B is chosen\./, `${role}: the status box in the accessibility tree: ${boxTree}`);
    const pictureTree = await page.locator(`${ROOT} .ps-picture`).ariaSnapshot();
    assert.match(pictureTree, /- img "Three planes in a box; plane B is chosen\."/, `${role}: the picture in the accessibility tree: ${pictureTree}`);
    assert.match(pictureTree, /- list "The picture in words, one plane at a time":/, `${role}: the list reaches a screen reader: ${pictureTree}`);
    assert.equal((pictureTree.match(/- listitem: /g) || []).length, role === 'practice' ? 4 : 3, `${role}: its items reach a screen reader: ${pictureTree}`);
    if (role !== 'practice') assert.doesNotMatch(await toolWords(page), TELLS, `${role}: nowhere in the tool before Submit`);
  }
  // Drawn in practice; never where verdicts are withheld.
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-dot'), role === 'practice' ? 'true' : 'false', `the meeting dot in ${role}`);
  const built = await planes(page);
  await tabTo(page, '[data-plane-space-submit]');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__mmGraded.length > 0);
  await settle(page);
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-dot'), role === 'practice' ? 'true' : 'false', `the meeting dot in ${role}, after Submit`);
  if (role !== 'practice') assert.doesNotMatch(await toolWords(page), TELLS, `${role}: nowhere in the tool after Submit, while results are closed`);
  const sent = (await page.evaluate(() => window.__mmGraded)).at(-1);
  const work = sent.toolResponse?.response ?? JSON.parse(sent.toolResponse?.value ?? sent.responseKey);
  assert.deepEqual(work, { planes: built }, 'what is sent is the twelve numbers and nothing else');
  await page.close();
  assert.deepEqual(errors, []);
}
{
  const { page, errors } = await open('item=turn');
  await tabTo(page, '[data-plane-space-dial="up"]');
  await page.keyboard.press('Enter');
  await tabTo(page, '[data-plane-space-lock]');
  await page.keyboard.press('Enter');
  await settle(page);
  await tabTo(page, '[data-plane-space-submit]');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__mmGraded.length > 0);
  const sent = (await page.evaluate(() => window.__mmGraded)).at(-1);
  const work = sent.toolResponse?.response ?? JSON.parse(sent.toolResponse?.value ?? sent.responseKey);
  assert.deepEqual(Object.keys(work), ['moves'], 'what is sent is the list of moves and nothing else');
  assert.equal(work.moves.length, 1);
  assert.deepEqual(Object.keys(work.moves[0]).sort(), ['k', 'source', 'target', 'type'], 'a move is its kind, its two planes and its multiple');
  await page.close();
  assert.deepEqual(errors, []);
}

/* -------- Turn the planes where verdicts are withheld: nothing says how far along the student is */
for (const role of ['practice', 'dol', 'test']) {
  const { page, errors } = await open(`item=turn&role=${role}&next=1`);
  const withheld = role !== 'practice';
  const region = page.locator('[data-plane-space-description]');
  const COUNT = /of 3 equations/;
  // The task's premise is said in every role: it is true of every system given here and is no verdict
  // on the student's work (the integrator's ruling). What is held back is whatever changes with the work.
  const PREMISE = 'All three planes meet in one point. Each move keeps that point where it is.';
  assert.ok((await region.innerText()).includes(PREMISE), `${role}: the premise is said before the first move`);
  const changing = async () => (await toolWords(page)).replace(PREMISE, '');
  // Before any move.
  if (withheld) {
    assert.doesNotMatch(await changing(), TELLS, `${role}, before a move: nothing else tells how the planes meet`);
    assert.doesNotMatch(await toolWords(page), COUNT, `${role}, before a move: no count of letters alone`);
    assert.equal(await page.locator('[data-plane-space-alone]').count(), 0, 'the count is not in the page at all');
    assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-meeting'), 'withheld');
  } else {
    assert.match(await region.innerText(), COUNT);
  }
  // After a move, by keyboard.
  await tabTo(page, '[data-plane-space-dial="up"]');
  await page.keyboard.press('Enter');
  await tabTo(page, '[data-plane-space-lock]');
  await page.keyboard.press('Enter');
  await settle(page);
  const after = await region.innerText();
  assert.match(after, /Move 1: .* is now /, `${role}: the move is said`);
  // The move turned the plane, so where it now sits is said as well, in every role (the owner, Q226).
  assert.match(after, /Move 1: .* is now [^.]+\. It (crosses|passes) /, `${role}: where the turned plane now sits is said: ${after}`);
  if (withheld) {
    assert.doesNotMatch(after, COUNT, `${role}, after a move: no count of letters alone`);
    assert.doesNotMatch(await toolWords(page), TELLS, `${role}, after a move`);
    assert.doesNotMatch(await pictureWords(page.locator(`${ROOT} canvas`)), TELLS, `${role}: the label`);
    assert.match(await pictureWords(page.locator(`${ROOT} canvas`)), /Plane A: [^.]+\. It (crosses|passes) .*Plane B: [^.]+\. It (crosses|passes) .*Plane C: [^.]+\. It (crosses|passes) /, `${role}: the label says where each plane sits`);
    assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-dot'), 'false');
  } else assert.match(after, COUNT, 'practice says how many letters stand alone');
  await page.close();
  assert.deepEqual(errors, []);
}

/* ------------- Turn the planes: the partner, the multiple, and the most moves one answer holds */
{
  const { page, errors } = await open('item=turn');
  const dialValue = () => page.locator('[data-plane-space-dial-value]').innerText();
  const partners = () => page.locator('[data-plane-space-partner]').evaluateAll((buttons) => buttons.map((button) => `${button.getAttribute('data-plane-space-partner')}${button.getAttribute('aria-pressed') === 'true' ? '*' : ''}`));
  // A plane is never its own partner, whichever plane is chosen.
  for (const letter of ['A', 'B', 'C']) {
    await page.locator(`[data-plane-space-choose="${letter}"]`).click();
    const offered = await partners();
    assert.equal(offered.length, 2);
    assert.ok(offered.every((name) => !name.startsWith(letter)), `plane ${letter} is not offered as its own partner (${offered})`);
    assert.equal(offered.filter((name) => name.endsWith('*')).length, 1, 'one partner is chosen');
  }
  // Choosing another plane puts the multiple back to 0: a multiple set for one plane is not carried to the next.
  await page.locator('[data-plane-space-choose="A"]').click();
  await page.locator('[data-plane-space-dial="up"]').click();
  await page.locator('[data-plane-space-dial="up"]').click();
  assert.equal(await dialValue(), '2');
  await page.locator('[data-plane-space-choose="C"]').click();
  assert.equal(await dialValue(), '0', 'choosing another plane puts the multiple back to 0');
  // So does choosing another partner.
  await page.locator('[data-plane-space-dial="up"]').click();
  await page.locator('[data-plane-space-partner]:not([aria-pressed="true"])').click();
  assert.equal(await dialValue(), '0', 'choosing another partner puts the multiple back to 0');

  // Forty moves is the most one answer holds. The forty-first is refused on screen, and is not sent.
  const flip = page.locator('[data-plane-space-scale="-1"]');
  for (let move = 0; move < 40; move += 1) await flip.click();
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-moves'), '40');
  assert.equal((await page.locator('[data-plane-space-note]').innerText()).trim(), '');
  const rowsAtForty = await planes(page);
  await flip.click();
  await settle(page);
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-moves'), '40', 'the forty-first move is not made');
  assert.deepEqual(await planes(page), rowsAtForty, 'and the planes stay as they were');
  assert.match(await page.locator('[data-plane-space-note]').innerText(), /40 moves, the most one answer can hold/);
  await page.locator('[data-plane-space-dial="up"]').click();
  await page.locator('[data-plane-space-lock]').click();
  await settle(page);
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-moves'), '40', 'nor is an add move');
  await page.locator('[data-plane-space-submit]').click();
  await page.waitForFunction(() => window.__mmGraded.length > 0);
  const sent = (await page.evaluate(() => window.__mmGraded)).at(-1);
  const work = sent.toolResponse?.response ?? JSON.parse(sent.toolResponse?.value ?? sent.responseKey);
  assert.deepEqual(Object.keys(work), ['moves']);
  assert.equal(work.moves.length, 40, 'forty moves are sent');
  await page.close();
  assert.deepEqual(errors, []);
}

await browser.close();
console.log('Plane Space screen checks passed at 1366x768: focus stays with a keyboard user (a number at its limit, Start over, Do this move, the Next button after a right Submit); the words follow a drag; the dot and the words are withheld in an exit ticket; only the work is sent; the forty-first move is refused.');
