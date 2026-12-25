// THE GRAPHING CALCULATOR ON A SCREEN WITH NO ROOM FOR ITS GRAPH, in a real browser with a touch phone's size.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   node tests/browser/graphingCalculatorNoRoom.mjs
//
//   (AUDIT_ORIGIN and PLAYWRIGHT_MODULE as in assignmentGraphingCalculator.mjs.)
//
// In a secure Test on a small phone held sideways, the exam's toolbar and the calculator's keypad leave the graph no
// height; in a lesson, a phone's own bars can. Drawing a curve there threw, and nothing between the calculator and the page caught it: the question, the
// timer and Submit were gone, and the student met the app's error page. Here a student types sideways, and types
// upright and turns the phone, in a Test and in a lesson. The page stays, nothing throws, the line typed is kept, and
// the graph is there again when the phone is turned back, with the same lines and the same part of the plane, drawn for
// the size it has (audit three: a line in the page could be drawn for another size, out of sight or 12 times too steep).
// Last, a Chromebook: the calculator's corner is dragged, and the graph is drawn for its new size.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGES = `${process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199'}/tests/browser/`;
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
const findings = [];
let passed = 0;
const expect = (label, condition, detail) => { if (condition) passed += 1; else findings.push(`${label}: ${detail}`); };

const open = async (where, width, height) => {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  if (where === 'Test') {
    await page.goto(`${PAGES}secureExamNavigation.html?scenario=toolGone`, { timeout: 180_000 });
    await page.waitForFunction(() => window.__secureHarness?.ready === true, null, { timeout: 60_000 });
    // A window in full screen cannot change size, and this walk turns it.
    await page.evaluate(() => { Element.prototype.requestFullscreen = () => Promise.resolve(); });
    await page.getByRole('button', { name: 'Start Test' }).tap();
    await page.locator('[data-secure-exam-header] [data-graphing-calculator-launcher]').tap();
  } else {
    await page.goto(`${PAGES}assignmentGraphingCalculator.html?calc=graphing`, { waitUntil: 'load', timeout: 180_000 });
    await page.locator('button.mathmaster-work-bar-tool[aria-label="Graphing calculator"]').tap();
  }
  await page.locator('[data-graphing-board="ready"]').waitFor({ state: 'attached', timeout: 30_000 });
  await page.waitForTimeout(400);
  return { context, page, errors };
};
// What is on the screen: the page itself, the graph's height, the lines drawn in it, and what line 1 holds.
const look = async (page) => {
  await page.waitForTimeout(1200);
  return page.evaluate(() => {
    const graph = document.querySelector('.gc-graph');
    // JSXGraph keeps the numbers it no longer needs, hidden or out of the frame.
    const inside = (label, frame) => {
      const [at, edge] = [label.getBoundingClientRect(), frame.getBoundingClientRect()];
      return at.right > edge.left && at.left < edge.right && at.bottom > edge.top && at.top < edge.bottom;
    };
    // y=x as a student sees it: the drawing's size against its box, how steep the line is (1 is right: the units are
    // square), and whether any of it is inside the graph.
    const drawing = (frame) => {
      const svg = frame?.querySelector('.gc-board svg');
      const path = frame?.querySelector('[data-mm-plane-part="line"]');
      if (!svg || !path?.getTotalLength) return { off: null, steep: null, inSight: false };
      const box = frame.querySelector('.gc-board');
      const edge = svg.getBoundingClientRect();
      const length = path.getTotalLength();
      const points = Array.from({ length: 201 }, (_, at) => path.getPointAtLength((length * at) / 200));
      const [first, last] = [points[0], points[200]];
      return {
        off: Math.max(Math.abs(edge.width - box.clientWidth), Math.abs(edge.height - box.clientHeight)),
        steep: Math.round((100 * (first.y - last.y)) / (last.x - first.x)) / 100,
        inSight: points.some(({ x, y }) => x > 0 && y > 0 && x < box.clientWidth && y < box.clientHeight),
      };
    };
    return {
      page: document.body.innerText.trim().length > 0,
      height: Math.round(graph?.getBoundingClientRect().height ?? -1),
      ...drawing(graph),
      drawn: graph ? graph.querySelectorAll('[data-mm-plane-part="line"], [data-mm-plane-part="shade"]').length : 0,
      line: document.querySelector('.gc-row input')?.value ?? null,
      // The numbers on the axes: the part of the plane the student is looking at.
      axes: [...(graph?.querySelectorAll('.JXGtext') || [])].filter((label) => label.checkVisibility({ visibilityProperty: true }) && inside(label, graph)).map((label) => label.textContent.trim()).filter(Boolean).sort().join(' '),
    };
  });
};

const rightly = (label, now) => expect(label, now.off < 1 && Math.abs(now.steep - 1) < 0.05 && now.inSight, `the graph is drawn for another size, or y=x is not as it should be (${JSON.stringify(now)})`);

for (const where of ['Test', 'lesson']) {
  for (const [width, height] of [[667, 375], [640, 360], [568, 320], [667, 280], [568, 232]]) {
    const label = `${where}, typed sideways at ${width} x ${height}`;
    const { context, page, errors } = await open(where, width, height);
    await page.keyboard.type('y=x');
    let now = await look(page);
    expect(label, now.page, 'the page is gone');
    expect(label, now.line === 'y=x', `line 1 holds ${JSON.stringify(now.line)}`);
    if (now.page) {
      await page.setViewportSize({ width: height, height: Math.max(width, 740) });
      now = await look(page);
      expect(`${label}, then upright`, now.page && now.height > 0 && now.drawn > 0, `no graph is drawn (${JSON.stringify(now)})`);
      rightly(`${label}, then upright`, now);
      // And over once more: sideways again, and back.
      for (const size of [{ width, height }, { width: height, height: Math.max(width, 740) }]) {
        await page.setViewportSize(size);
        now = await look(page);
        if (now.height > 0) rightly(`${label}, turned again to ${size.width} x ${size.height}`, now);
      }
    }
    expect(label, errors.length === 0, `it threw: ${errors[0]}`);
    await context.close();
  }
  for (const [width, height] of [[375, 667], [360, 640], [360, 740], [390, 844]]) {
    const label = `${where}, typed upright at ${width} x ${height}, then turned`;
    const { context, page, errors } = await open(where, width, height);
    // A line, a shaded side and an upright line: each is drawn its own way.
    await page.keyboard.type('y=x');
    await page.keyboard.press('Enter');
    await page.keyboard.type('y>2x');
    await page.keyboard.press('Enter');
    await page.keyboard.type('x=3');
    // Not the view it opened with: that one is found again by itself.
    await page.locator('.gc-graph').getByRole('button', { name: 'Zoom in' }).tap();
    const upright = await look(page);
    expect(label, upright.drawn >= 3, `not all is drawn upright (${JSON.stringify(upright)})`);
    await page.setViewportSize({ width: height, height: width });
    let now = await look(page);
    expect(label, now.page, 'the page is gone');
    if (now.page) {
      // Turned and turned back, twice: nothing is lost and nothing is drawn double.
      for (const [w, h] of [[width, height], [height, width], [width, height]]) {
        await page.setViewportSize({ width: w, height: h });
        now = await look(page);
        if (now.height > 0) rightly(`${label}, at ${w} x ${h}`, now);
      }
      expect(`${label} back`, now.page && now.drawn === upright.drawn && now.line === 'y=x' && now.axes === upright.axes, `${JSON.stringify(now)}, and it was ${JSON.stringify(upright)}`);
    }
    expect(label, errors.length === 0, `it threw: ${errors[0]}`);
    await context.close();
  }
}

// A Chromebook: the calculator beside the question, made larger and smaller by its corner.
{
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${PAGES}assignmentGraphingCalculator.html?calc=graphing`, { waitUntil: 'load', timeout: 180_000 });
  await page.locator('button.mathmaster-work-bar-tool[aria-label="Graphing calculator"]').click();
  await page.locator('[data-graphing-board="ready"]').waitFor({ state: 'attached', timeout: 30_000 });
  await page.keyboard.type('y=x');
  await look(page);
  for (const [across, down, steps] of [[-60, -80, 4], [-50, -40, 2], [70, 60, 3], [-40, 30, 5], [50, 40, 2], [-30, -50, 3]]) {
    const before = await page.locator('.gc-graph').boundingBox();
    const corner = await page.locator('[data-graphing-resize]').boundingBox();
    const from = [corner.x + corner.width / 2, corner.y + corner.height / 2];
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(from[0] + across, from[1] + down, { steps });
    await page.mouse.up();
    const now = await look(page);
    const after = await page.locator('.gc-graph').boundingBox();
    expect(`lesson at 1366 x 768, the corner dragged by ${across}, ${down}`, Math.abs(after.width - before.width) + Math.abs(after.height - before.height) > 5, 'the graph did not change its size');
    rightly(`lesson at 1366 x 768, the corner dragged by ${across}, ${down}`, now);
  }
  await context.close();
}
await browser.close();
console.log(`${passed} checks passed, ${findings.length} findings.`);
findings.forEach((finding) => console.log(`  ✗ ${finding}`));
process.exit(findings.length ? 1 : 0);
