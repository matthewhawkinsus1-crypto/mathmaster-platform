/*
 * FIGURES SAY WHAT THEY SHOW (student pass 3, Q-8; VPAT 1.1.1), read from
 * Chromium's accessibility tree at 1366×768 and 390×844.
 *
 *   npx vite --host 127.0.0.1 --port 5199 --strictPort &
 *   node tests/browser/figureDescriptions.mjs
 *
 * Every figure outside the shared coordinate plane is mounted through the real
 * QuestionEngine (tests/browser/figureDescriptionsMain.jsx). For each, the
 * driver reads the node's computed name and description (CDP
 * Accessibility.getPartialAXTree), changes the figure once the way a student
 * would, and reads it again:
 *
 *   interval    the name is short and the description reads the dots and the
 *               shading the student placed, then the keys; never notation, on
 *               an item that asks for the notation.
 *   numberLine  the pick-a-point line names the marks and the chosen one, and
 *               the chosen mark is pressed; the static question graph above it
 *               says what kinds of marks it has while the question is open
 *               and where they are once it is closed.
 *   threePlane  each plane by its equation and colour, hidden or shown; on
 *               practice the revealed point is read, on a DOL there is no
 *               reveal and the text never names a point or a pair of planes.
 *   construct   the legacy graph workspace reads back a point the student
 *               placed (with its coordinates).
 *   analysis    its given graph is "a graph is drawn", no positions.
 *   story       the Graph Story sketch says how many strokes were drawn.
 *   pathBoundary a Path stimulus with authored vertical boundaries (Batch 1/2,
 *               never seen in a browser before wave 7): x = 5 of x ≤ 5 is
 *               drawn solid and x = 1 of x > 1 dashed, at x = 5 and x = 1;
 *               the description says one solid and one dashed vertical line.
 *               Screenshots: tests/browser/artifacts/figureDescriptions/
 *               (FIGURE_SHOTS to put them elsewhere).
 *
 * At 390x844 it also checks A11Y-10: beside Submit, Undo and Start over keep
 * a word under their icons, and (PH02) that the Path stimulus scene has nothing
 * under the "Open Work View" button, its example whole in the answer box and
 * no two numbers on its plane drawn through each other.
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readOpenerCover } from './support/openerCover.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

// Name, role and description as the accessibility tree computes them.
const axNode = async (page, selector) => {
  const cdp = await page.context().newCDPSession(page);
  try {
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
    assert.ok(nodeId, `no element for ${selector}`);
    const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
    const node = nodes[0];
    return { role: node.role?.value || '', name: node.name?.value || '', description: node.description?.value || '' };
  } finally {
    await cdp.detach();
  }
};

const open = async (page, q, { role = 'practice', closed = false, locked = false, released = false, readOut = false } = {}) => {
  await page.goto(`${origin}/tests/browser/figureDescriptions.html?q=${q}&role=${role}${closed ? '&closed=1' : ''}${locked ? '&locked=1' : ''}${released ? '&released=1' : ''}${readOut ? '&readOut=1' : ''}`, { waitUntil: 'networkidle' });
  await page.locator(`[data-figure-fixture="${q}"]`).waitFor();
  await page.waitForTimeout(400);
};

// Notation a picture-to-symbols item asks the student to write.
const NOTATION = /[[\]()]\s*−?\d|[≤≥<>]|\bx\s*=|interval notation:/;

const SHOTS = process.env.FIGURE_SHOTS || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/figureDescriptions');
mkdirSync(SHOTS, { recursive: true });

const failures = [];
const step = async (at, what, run) => {
  try {
    await run();
    console.log(`ok ${at}: ${what}`);
  } catch (error) {
    failures.push(`${at}: ${what}: ${error.message}`);
    console.error(`FAIL ${at}: ${what}\n  ${error.message}`);
  }
};

for (const [width, height] of [[1366, 768], [390, 844]]) {
  const at = `${width}x${height}`;
  const phone = width < 768;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: phone });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${at}: page error: ${error.message}`));

  await step(at, 'interval number line: what the student drew, never notation', async () => {
    await open(page, 'interval');
    const LINE = 'svg[role="application"][aria-label^="Number line"]';
    const before = await axNode(page, LINE);
    assert.equal(before.role, 'application');
    assert.match(before.name, /^Number line from −?[\d.]+ to −?[\d.]+$/, 'the name is the line, not its instructions');
    assert.match(before.description, /^Number line from .+, labelled every [\d.]+\. Nothing is drawn on it yet\. Click anywhere on the line/, before.description);
    // Place an endpoint with the keyboard: focus the line, Enter at the marker.
    await page.locator(LINE).focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const pending = await axNode(page, LINE);
    assert.match(pending.description, /A (closed|open) dot at −?[\d/]+ is placed and waits for a second endpoint or a ray\./, pending.description);
    for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const drawn = await axNode(page, LINE);
    assert.match(drawn.description, /Your graph: Shaded from an? (closed|open) dot at −?[\d/]+ to an? (closed|open) dot at −?[\d/]+\./, drawn.description);
    assert.notEqual(drawn.description, pending.description, 'the description follows the drawing');
    const graphPart = drawn.description.split('Click anywhere')[0];
    assert.doesNotMatch(graphPart, NOTATION, `no interval notation or inequality on an item that asks for it: "${graphPart}"`);
  });

  await step(at, 'Path stimulus: an authored vertical boundary keeps its style', async () => {
    await open(page, 'pathBoundary');
    const PLANE = 'svg[role="img"][aria-label="Question graph"]';
    await page.locator(PLANE).waitFor();
    // The boundaries, in graph units: the plane's own x scale, read from two
    // of its labelled ticks.
    const drawn = await page.evaluate((selector) => {
      const svg = document.querySelector(selector);
      const ticks = [...svg.querySelectorAll('text')]
        .map((text) => ({ value: Number(text.textContent.replace('−', '-')), x: Number(text.getAttribute('x')), y: Number(text.getAttribute('y')) }))
        .filter((tick) => Number.isFinite(tick.value) && Number.isFinite(tick.x));
      const bottom = Math.max(...ticks.map((tick) => tick.y));
      const axis = ticks.filter((tick) => Math.abs(tick.y - bottom) > 1 && tick.value !== 0).sort((a, b) => a.x - b.x);
      const [a, b] = [axis[0], axis[axis.length - 1]];
      const toX = (px) => a.value + ((px - a.x) * (b.value - a.value)) / (b.x - a.x);
      return [...svg.querySelectorAll('line')]
        .filter((line) => line.getAttribute('x1') === line.getAttribute('x2') && line.getAttribute('stroke') && line.getAttribute('stroke-width') === '3')
        .map((line) => ({ x: Math.round(toX(Number(line.getAttribute('x1'))) * 10) / 10, dashed: Boolean(line.getAttribute('stroke-dasharray')) }))
        .sort((left, right) => left.x - right.x);
    }, PLANE);
    assert.deepEqual(drawn, [{ x: 1, dashed: true }, { x: 5, dashed: false }], `the boundaries as drawn: ${JSON.stringify(drawn)}`);
    const plane = await axNode(page, PLANE);
    assert.match(plane.description, /1 dashed vertical line\./, plane.description);
    assert.match(plane.description, /1 solid vertical line\./, plane.description);
    await page.locator(PLANE).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(SHOTS, `path-vertical-boundary-${at}.png`) });
  });

  // PH02: the three faults seen in the phone screenshot of this scene. The
  // "Open Work View" button covered the stimulus title ("Graph of the
  // boundaries"), the example, then in the answer box, was cut off ("for example 0 ≤
  // x ≤ 4" ended at the second ≤), and the "0" at the origin was drawn through
  // the "-1" under it.
  if (phone) {
    await step(at, 'Path stimulus on a phone: no Work View button over the title, the example fits, no two numbers touch', async () => {
      await open(page, 'pathBoundary');
      const PLANE = 'svg[role="img"][aria-label="Question graph"]';
      await page.locator(PLANE).waitFor();
      await page.locator('math-field').first().waitFor();
      await page.waitForTimeout(400);
      // A phone draws no "Open Work View" on a question (2026-12-02): the button that covered the title is not
      // there, and no row is kept empty for it.
      const cover = await readOpenerCover(page);
      assert.equal(cover.opener, null, 'no Work View button on a phone');
      assert.deepEqual(cover.covered, []);
      const title = await page.evaluate(() => {
        const span = [...document.querySelectorAll('span, div, h3, p')].find((element) => /^graph of the boundaries$/i.test((element.textContent || '').trim()) && element.children.length === 0);
        const box = span?.getBoundingClientRect();
        return box ? { top: box.top, bottom: box.bottom } : null;
      });
      assert.ok(title, 'the stimulus title is on the page');
      // The example, whole, on its line above the box; the box itself is empty
      // (patch EMPTY-BOX-IS-EMPTY: inside, it read as an answer already typed).
      const example = await page.locator('math-field').first().evaluate((field) => {
        const line = [...document.querySelectorAll('p')].filter((p) => /^For example /.test(p.textContent.trim())
          && (p.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING)).at(-1);
        const range = document.createRange();
        if (line) range.selectNodeContents(line);
        const words = range.getBoundingClientRect();
        const frame = line?.getBoundingClientRect();
        return {
          inTheBox: field.shadowRoot.querySelector('.ML__content-placeholder')?.textContent.trim() || '',
          text: line?.textContent.trim() || '', left: words.left, right: words.right, from: frame?.left, to: Math.min(frame?.right ?? 0, window.innerWidth), bottom: words.bottom, box: field.getBoundingClientRect().top,
        };
      });
      assert.equal(example.inTheBox, '', 'nothing is drawn in the empty box');
      assert.match(example.text, /^For example \S.* ≤ .*\.$/, 'the example is above the box');
      assert.ok(example.right - example.left > 1, 'the example is drawn');
      assert.ok(example.left >= example.from - 0.5 && example.right <= example.to + 0.5 && example.bottom <= example.box + 0.5, `"${example.text}" is cut: ${JSON.stringify(example)}`);
      // Every number on the plane is whole: no two labels' boxes cross.
      const crossing = await page.evaluate((selector) => {
        const boxes = [...document.querySelector(selector).querySelectorAll('text')].map((text) => ({ text: text.textContent, box: text.getBoundingClientRect() }));
        const crossed = [];
        for (let i = 0; i < boxes.length; i += 1) {
          for (let j = i + 1; j < boxes.length; j += 1) {
            const a = boxes[i].box;
            const b = boxes[j].box;
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) crossed.push(`${boxes[i].text} / ${boxes[j].text}`);
          }
        }
        return crossed;
      }, PLANE);
      assert.deepEqual(crossing, [], `numbers drawn through each other: ${crossing.join(', ')}`);
    });
  }

  await step(at, 'legacy number line: the marks and the student\'s choice', async () => {
    await open(page, 'numberLine');
    // No source comment leaks onto the page as text (W5-2 review B2: a "//"
    // comment in JSX children rendered above every question).
    const leaked = await page.evaluate(() => document.body.innerText.split('\n').filter((line) => /^\s*\/\/|\/\/ [A-Za-z]/.test(line)));
    assert.deepEqual(leaked, [], 'no comment text on the page');
    const GROUP = '[data-number-line-choices]';
    const before = await axNode(page, GROUP);
    assert.equal(before.role, 'group');
    assert.equal(before.name, 'Number line');
    assert.match(before.description, /^Number line with points at .+\. No point is selected yet\.$/, before.description);
    const first = page.locator(`${GROUP} button`).first();
    const label = await first.getAttribute('aria-label');
    await first.click();
    const after = await axNode(page, GROUP);
    assert.match(after.description, new RegExp(`Selected: ${label.replace(/^Select /, '').replace('-', '−')}\\.$`), after.description);
    assert.equal(await first.getAttribute('aria-pressed'), 'true', 'the chosen mark is pressed');
  });

  // A11Y-10: on a phone the work bar drops its words beside Submit, and Undo
  // (↶) and Start over (↺) were two near-identical arrows, so each kept its
  // word. Since 2026-12-02 Start question over is behind the bar's "More",
  // under its whole name: Undo is the one arrow on the bar, and keeps its word.
  if (phone) await step(at, 'work bar: Undo keeps a caption beside Submit, and Start question over is behind More', async () => {
    await open(page, 'numberLine');
    const captions = await page.evaluate(() => [...document.querySelectorAll('.portrait-action-bar[data-has-primary="true"] .mathmaster-action-label')].map((label) => {
      const box = label.getBoundingClientRect();
      return { text: label.textContent.trim(), shown: box.width > 8 && box.height > 6 };
    }));
    const shown = captions.filter((caption) => caption.shown).map((caption) => caption.text);
    assert.deepEqual(shown, ['Undo'], `only Undo shows its word: ${JSON.stringify(captions)}`);
    assert.equal(await page.locator('.portrait-action-bar').getByRole('button', { name: 'Undo', exact: true }).count(), 1, '"Undo" keeps its accessible name');
    assert.equal(await page.getByRole('button', { name: 'Start question over', exact: true }).count(), 0, 'Start question over is not on the bar');
    await page.locator('.portrait-action-bar').getByRole('button', { name: 'More', exact: true }).click();
    const startOver = page.getByRole('button', { name: 'Start question over', exact: true });
    assert.equal(await startOver.count(), 1, 'More holds it, under its whole name');
    const fits = await startOver.evaluate((element) => { const box = element.getBoundingClientRect(); return box.left >= 0 && box.right <= document.documentElement.clientWidth && box.top >= 0 && box.bottom <= window.innerHeight; });
    assert.ok(fits, 'and it is on the screen');
    await page.keyboard.press('Escape');
    assert.equal(await startOver.count(), 0, 'Escape closes the menu');
  });

  await step(at, 'static question graph: kinds while open, positions once closed', async () => {
    await open(page, 'numberLine');
    const GRAPH = 'svg[aria-label="Question graph"]';
    const live = await axNode(page, GRAPH);
    assert.equal(live.role, 'image');
    assert.match(live.description, /^x from −5 to 5, y from .+\. 1 line\. 1 point labelled A.*Positions are not read out while this question can be answered\.$/, live.description);
    assert.doesNotMatch(live.description, /\(2, 3\)|crosses|passes through/, 'no position while it can be answered');
    // A closed question's work is read-only, no longer `inert` (AX01, Q-97):
    // the graph stays in the accessibility tree, with its closed reading.
    await open(page, 'numberLine', { closed: true });
    const review = (await axNode(page, GRAPH)).description;
    assert.match(review, /A at \(2, 3\)/, `the closed question reads the point at the drawn grid: ${review}`);
    assert.doesNotMatch(review, /Positions are not read out/);
    // An ended DOL is locked but shows no solution, and a teacher can reopen
    // it: still kinds only (W5-2 review S1).
    await open(page, 'numberLine', { role: 'dol', locked: true });
    const ended = await page.evaluate((selector) => {
      const svg = document.querySelector(selector);
      return document.getElementById(svg.getAttribute('aria-describedby'))?.textContent || '';
    }, GRAPH);
    assert.match(ended, /Positions are not read out on this question\./, `an ended DOL reads no positions: ${ended}`);
    assert.doesNotMatch(ended, /\(2, 3\)/);
    // A closed DOL item before the assignment's review is released: its outcome
    // is counted but no worked solution shows, and a teacher's extra try can
    // reopen it. No positions; after release, positions (W5-2 review S1').
    const readGraph = () => page.evaluate((selector) => {
      const svg = document.querySelector(selector);
      return document.getElementById(svg.getAttribute('aria-describedby'))?.textContent || '';
    }, GRAPH);
    await open(page, 'numberLine', { role: 'dol', closed: true });
    const unreleased = await readGraph();
    assert.match(unreleased, /Positions are not read out on this question\./, `a closed DOL item before release reads no positions: ${unreleased}`);
    assert.doesNotMatch(unreleased, /\(2, 3\)/);
    await open(page, 'numberLine', { role: 'dol', closed: true, released: true });
    const releasedText = await readGraph();
    assert.match(releasedText, /A at \(2, 3\)/, `after release the positions are read: ${releasedText}`);
  });

  // AX01 (Q-97): a closed question's work is read-only, not inert. It stays in
  // the accessibility tree, named as work that can be read and not changed, and
  // nothing in it changes: not a key, not a screen reader's click.
  await step(at, 'closed work: a screen reader reads it, nothing changes it', async () => {
    await open(page, 'construct', { closed: true });
    const AREA = '[data-work-view-area="true"]';
    const group = await axNode(page, AREA);
    assert.equal(group.role, 'group');
    assert.equal(group.name, 'Your work. You can read it but not change it.');
    const PLANE = `${AREA} svg[role="application"]`;
    const before = await axNode(page, PLANE);
    assert.match(before.description, /^x from /, `the plane is read: ${before.description}`);
    await page.locator(PLANE).focus();
    for (const key of ['ArrowRight', 'ArrowUp', 'Enter', ' ']) await page.keyboard.press(key);
    await page.locator(PLANE).dispatchEvent('click');
    await page.waitForTimeout(250);
    assert.equal((await axNode(page, PLANE)).description, before.description, 'keys and a click place nothing');
    // A closed math box says its answer, and Tab leaves it: MathLive's own Tab
    // cannot see the disabled fieldset, and trapped focus in the box.
    await open(page, 'interval', { closed: true });
    // The notation box: the exact-endpoint box above it is a math box too.
    const box = page.locator(`${AREA} math-field[aria-label^="Interval notation"]`).first();
    assert.match(await box.getAttribute('aria-label'), /^Interval notation: /, 'a closed box says its answer');
    await box.focus();
    await page.keyboard.press('Tab');
    await page.waitForTimeout(150);
    assert.ok(await page.evaluate(() => !document.activeElement?.closest?.('math-field')), 'Tab moves on from a closed math box');
  });

  // AX03: the Graph read-out. A student whose plan gives it hears the full
  // reading while the question is open — the static question graph and a Path
  // stimulus graph alike — with no data table, and it is recorded as provided.
  await step(at, 'graph read-out: the full reading while open, for a plan that gives it', async () => {
    const GRAPH = 'svg[aria-label="Question graph"]';
    await open(page, 'numberLine', { readOut: true });
    const read = await axNode(page, GRAPH);
    assert.match(read.description, /A at \(2, 3\)/, read.description);
    assert.doesNotMatch(read.description, /Positions are not read out/);
    const evidence = await page.evaluate(() => window.__mmSupportEvidence);
    assert.ok(evidence.some((entry) => entry.supportId === 'graph-read-out' && entry.eventType === 'provided'), JSON.stringify(evidence));
    await open(page, 'pathBoundary', { readOut: true });
    const plane = await axNode(page, 'svg[role="img"][aria-label="Question graph"]');
    // Read at the grid it draws (every 2 here): x = 5 is between 4 and 6.
    assert.match(plane.description, /Solid vertical line between 4 and 6 on the x-axis\./, plane.description);
    // Words, not a table: a graph with a table (a finished question shows it)
    // gets none from the read-out while the question is open.
    await open(page, 'pathTable', { closed: true });
    assert.equal(await page.getByRole('button', { name: 'Show data table' }).count(), 1, 'a finished question offers its data table');
    await open(page, 'pathTable', { readOut: true });
    const line = await axNode(page, 'svg[role="img"][aria-label="Question graph"]');
    assert.match(line.description, /crosses the y-axis at −1/, line.description);
    assert.equal(await page.getByRole('button', { name: 'Show data table' }).count(), 0, 'the data table stays the closed question\'s');
    // Without the support: kinds only, and nothing recorded.
    await open(page, 'numberLine');
    assert.match((await axNode(page, GRAPH)).description, /Positions are not read out while this question can be answered\./);
    assert.deepEqual((await page.evaluate(() => window.__mmSupportEvidence)).filter((entry) => entry.supportId === 'graph-read-out'), []);
  });

  for (const role of ['practice', 'dol']) {
    await step(at, `three-plane model (${role}): planes by equation; the reveal only where allowed`, async () => {
      await open(page, 'threePlane', { role });
      const MODEL = 'svg[role="application"][aria-label="Three planes in 3D"]';
      // The Systems Workspace arrives as its own chunk after the fixture: on a
      // busy machine the model was not there yet 400 ms in.
      await page.locator(MODEL).waitFor();
      const before = await axNode(page, MODEL);
      assert.match(before.description, /^3D model with the x, y and z axes\. Plane 1, blue: x plus y plus z equals 6\. Plane 2, red: x minus y plus z equals 2\. Plane 3, green: 2x plus y minus z equals 1\. Dashed lines mark where shown planes cross\. Arrow keys rotate the model/, before.description);
      const drawing = await axNode(page, 'g[role="img"][aria-label="3D view of the three planes"]');
      assert.match(drawing.description, /^3D model with the x, y and z axes\./, 'the drawing has the same description');
      await page.getByRole('checkbox', { name: 'Show plane 2' }).click();
      const hidden = await axNode(page, MODEL);
      assert.match(hidden.description, /Plane 2, red: x minus y plus z equals 2, hidden\./, hidden.description);
      const reveal = page.getByRole('button', { name: 'Reveal the solution point' });
      if (role === 'practice') {
        await reveal.click();
        await page.waitForTimeout(200);
        const revealed = await axNode(page, MODEL);
        assert.match(revealed.description, /Marked on the model: the point 1, 2, 3\./, revealed.description);
      } else {
        assert.equal(await reveal.count(), 0, 'no reveal on a DOL');
        const text = (await axNode(page, MODEL)).description;
        assert.doesNotMatch(text, /Marked|planes \d and \d|parallel|share|one point|no point|infinitely/i, `nothing classifies the system on a DOL: ${text}`);
      }
    });
  }

  await step(at, 'legacy graph workspace: the student\'s own point is read back', async () => {
    await open(page, 'construct');
    const PLANE = '.mathmaster-function-workspace-graph svg[role="application"]';
    const before = await axNode(page, PLANE);
    assert.equal(before.name, 'Coordinate plane');
    assert.match(before.description, /^x from −4 to 4, y from −6 to 8\. Nothing is placed yet\. Use the arrow keys/, before.description);
    await page.getByRole('button', { name: /^Plot the point where x = 0/ }).click();
    await page.getByRole('spinbutton', { name: 'x', exact: true }).fill('0');
    await page.getByRole('spinbutton', { name: 'y', exact: true }).fill('1');
    await page.getByRole('button', { name: 'Place at this coordinate' }).click();
    await page.waitForTimeout(250);
    const after = await axNode(page, PLANE);
    assert.match(after.description, /You placed 1 point: Plot the point where x = 0 at \(0, 1\)\./, after.description);
  });

  await step(at, 'legacy graph workspace: a given graph is drawn, positions not read', async () => {
    await open(page, 'analysis');
    const text = (await axNode(page, '.mathmaster-function-workspace-graph svg[role="application"]')).description;
    assert.match(text, /A graph is drawn\. Positions on it are not read out while this question can be answered\./, text);
    assert.doesNotMatch(text, /\(\s*−?\d+,\s*−?\d+\s*\)/, 'no coordinates of the given graph');
  });

  await step(at, 'graph story sketch: the strokes the student drew', async () => {
    await open(page, 'story');
    const SKETCH = 'svg[aria-label="Graph story sketch"]';
    const before = await axNode(page, SKETCH);
    // What is drawn, then the keyboard route (AX14).
    assert.equal(before.role, 'application');
    assert.match(before.description, /^x-axis: x\. y-axis: y\. Nothing is drawn yet\. Arrow keys move the crosshair one square/, before.description);
    const box = await page.locator(SKETCH).boundingBox();
    await page.locator(SKETCH).scrollIntoViewIfNeeded();
    const fresh = await page.locator(SKETCH).boundingBox();
    const rect = fresh || box;
    await page.mouse.move(rect.x + rect.width * 0.3, rect.y + rect.height * 0.7);
    await page.mouse.down();
    await page.mouse.move(rect.x + rect.width * 0.5, rect.y + rect.height * 0.4, { steps: 6 });
    await page.mouse.move(rect.x + rect.width * 0.7, rect.y + rect.height * 0.5, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    const after = await axNode(page, SKETCH);
    assert.match(after.description, /^x-axis: x\. y-axis: y\. You drew 1 stroke\. /, after.description);
  });

  // AX14: the sketch has a keyboard route. Reached with Tab, arrow keys move a
  // crosshair over the grid, Enter places points that join in order into one
  // line, Escape finishes it.
  await step(at, 'graph story sketch by keyboard: points joined in order', async () => {
    await open(page, 'story');
    const SKETCH = 'svg[aria-label="Graph story sketch"]';
    await page.getByRole('button', { name: 'Clear graph' }).focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate((selector) => document.activeElement === document.querySelector(selector), SKETCH), 'Tab reaches the sketch');
    assert.equal(await page.locator('[data-graph-story-keys]').count(), 1, 'the keyboard route is on screen once the sketch has keyboard focus');
    const said = () => page.evaluate(() => document.querySelector('[data-graph-story-description] ~ p[aria-live="polite"]')?.textContent || '');
    await page.keyboard.press('Enter');
    assert.equal(await said(), 'Point 1 placed at 0 right, 0 up. The line has 1 point.');
    for (const arrow of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowUp']) await page.keyboard.press(arrow);
    assert.equal(await said(), '3 right, 2 up');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press(' ');
    assert.equal(await said(), 'Point 3 placed at 8 right, 2 up. The line has 3 points.');
    const lines = await page.locator(`${SKETCH} polyline`).evaluateAll((nodes) => nodes.map((node) => node.getAttribute('points')));
    assert.deepEqual(lines, ['44,376 170,292 380,292'], 'one line through the three points, in order');
    assert.match((await axNode(page, SKETCH)).description, /You drew 1 stroke\./);
    await page.keyboard.press('Escape');
    assert.equal(await said(), 'Line finished with 3 points. The next point starts a new line.');
    await page.keyboard.press('Enter');
    assert.match((await axNode(page, SKETCH)).description, /You drew 2 strokes\./, 'Escape finished the line: a new one starts');
    // Finished, the sketch is the student's work to read (AX01): an image,
    // out of the Tab order, with no keyboard route offered.
    await open(page, 'story', { closed: true });
    const closedSketch = await axNode(page, SKETCH);
    assert.equal(closedSketch.role, 'image');
    assert.doesNotMatch(closedSketch.description, /Arrow keys/);
    assert.equal(await page.locator(SKETCH).getAttribute('tabindex'), null);
  });

  await context.close();
}
await browser.close();
if (failures.length) {
  console.error(`\nfigureDescriptions: ${failures.length} failure(s)`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log('figureDescriptions: all checks passed');
