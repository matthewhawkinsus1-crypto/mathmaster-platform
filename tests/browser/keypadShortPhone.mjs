/*
 * THE BOX A STUDENT TYPES IN IS IN SIGHT ABOVE MATHMASTER'S KEYPAD, IN A MY MATH PATH SESSION.
 *
 * On a phone the question scrolls inside a frame a screen tall, and a session puts its header above that frame. On a
 * short phone (360x640) the frame then starts so low that no box in it can clear the keys: the reveal scrolled the frame
 * up, saw the box over the frame's top, scrolled it back, and the student typed under the keys. The page has to move
 * too. And a box brought up to the end of the work went back under the keys when typing made the work shorter.
 * The inequality builder's pinned graph covered the box on every phone; and with the phone on its side the keypad lies over
 * the last rows of the work, which had no more scroll to clear it. Before: 39 of 150 readings failed (25 questions, six sizes).
 *
 *   HARNESS=tests/browser/keypadShortPhone.html OUT_DIR=<dir> npx vite build --config tests/browser/harnessProduction.config.mjs
 *   node scripts/serve-static-spa.mjs <dir> 5303 &
 *   KEYPAD_ORIGIN=http://127.0.0.1:5303 node tests/browser/keypadShortPhone.mjs [--only=<scene>] [--sizes=<size>,...] [--slow=8]
 *
 * Run it on a build (above). Every number box of every scene is tapped in order, 2 and 3 typed, Done pressed. Fails when
 * the box ends under the keys or over the top of the screen, when a box that was already in sight with the keys up is
 * moved by typing, or when the box or the keypad is not there. Exit code 1 on any finding.
 */
import { pathToFileURL } from 'node:url';

const line = (a, k) => ({ type: 'linear', a, h: 0, k });
const CURVE = { type: 'quadratic', a: 2 / 3, h: 1.5, k: -0.5 };
const lab = (mode) => ({ mode, family: 'quadratic', function: CURVE, target: CURVE, sourcePoints: [[1, 1], [2, 4]] });
const TRIANGLE = [{ m: 0.5, b: 0, relation: '>=' }, { m: -1, b: 6, relation: '<=' }, { m: 2, b: 0, relation: '<=' }];
const region = (more) => ({ mode: 'inequalities', linearQuadratic: null, inequalities: TRIANGLE, graph: { xMin: -2, xMax: 8, yMin: -2, yMax: 8 }, ...more });
const point = (responseMode) => ({ target: { coordinates: [2 / 3, 1.5] }, x: { id: 'x', name: 'time' }, y: { id: 'y', name: 'cost' }, responseMode, requireUnits: false });

// boxes: how many number boxes a student reaches. pick: the choice that brings them up.
export const SCENES = [
  { id: 'graphing lines', tool: 'graphing', spec: { m: 2 / 3, b: -1.5 }, boxes: 2 },
  { id: 'point meaning, guided', tool: 'contextInterpretation', spec: point('guided'), boxes: 2 },
  { id: 'point meaning, builder', tool: 'contextInterpretation', spec: point('builder'), boxes: 2 },
  { id: 'relationship model', tool: 'relationshipModel', spec: { requireQuantityRoles: false, axisSetup: { required: true, requireScale: true }, quantities: [{ id: 'x', name: 'time' }, { id: 'y', name: 'cost' }] }, boxes: 2 },
  { id: 'function investigation', tool: 'functionInvestigation2', spec: { mode: 'features', function: { type: 'rational', a: 1, h: 0.5, k: 1.25 } }, boxes: 4 },
  { id: 'transformations, match', tool: 'transformationsLab', spec: lab('match'), boxes: 3 },
  { id: 'transformations, identify', tool: 'transformationsLab', spec: lab('identify'), boxes: 3 },
  { id: 'transformations, point map', tool: 'transformationsLab', spec: lab('pointMap'), boxes: 2 },
  { id: 'transformations, describe', tool: 'transformationsLab', spec: lab('describe'), boxes: 4 },
  { id: 'transformations, anchor', tool: 'transformationsLab', spec: lab('anchor'), boxes: 2 },
  { id: 'composition', tool: 'inverseCompositionLab', spec: { mode: 'composition', f: line(1, 1 / 3), g: line(2, 0), x: 0.5 }, boxes: 2 },
  { id: 'inverse', tool: 'inverseCompositionLab', spec: { mode: 'inverse', f: line(2, 1), g: line(2, 0), x: 0.5 }, boxes: 1 },
  { id: 'inverse, derived', tool: 'inverseCompositionLab', spec: { mode: 'deriveInverse', f: line(2, 1) }, boxes: 1, before: (page) => page.getByRole('button', { name: 'Swap x and y' }).click() },
  { id: 'step algebra', tool: 'stepAlgebra2', spec: {}, boxes: 1 },
  { id: 'system, graphed', tool: 'systemsWorkspace', spec: { mode: 'linear', linearQuadratic: null, system: { m1: 1, b1: 0, m2: -1, b2: 3 } }, pick: 'one', boxes: 2 },
  { id: 'system, linear and quadratic', tool: 'systemsWorkspace', spec: {}, pick: '2', boxes: 4 },
  { id: 'system, matrix', tool: 'systemsWorkspace', spec: { mode: 'matrix' }, pick: 'one', boxes: 2 },
  { id: 'system, three by three', tool: 'systemsWorkspace', spec: { mode: 'matrix3' }, pick: 'one', boxes: 3 },
  { id: 'inequalities, intercept', tool: 'systemsWorkspace', spec: region({ studentBuild: { boundary: true, lineStyle: true, shading: true } }), pick: 'slopeIntercept', boxes: 1 },
  { id: 'inequalities, vertical line', tool: 'systemsWorkspace', spec: region({ studentBuild: { boundary: true, lineStyle: true, shading: true } }), pick: 'vertical', boxes: 1 },
  { id: 'inequalities, own point', tool: 'systemsWorkspace', spec: region({}), boxes: 2 },
  { id: 'inequalities, constructed', tool: 'systemsWorkspace', spec: region({ interaction: 'construct', ask: ['construction'], inequalities: TRIANGLE.slice(0, 2) }), boxes: 8 },
  { id: 'inequalities, modeled', tool: 'systemsWorkspace', spec: region({ inequalities: undefined, studentBuild: { boundary: true }, modeling: { variables: [{ symbol: 'x', label: 'adult' }, { symbol: 'y', label: 'student' }], expectedConstraints: [{ A: 1, B: 1, C: -10, relation: '<=' }] } }), boxes: 3 },
  { id: 'function builder', tool: 'constraintFunctionBuilder', spec: { constraints: [{ id: 'p', kind: 'pointOn', x: 0, y: 1, label: 'Passes through (0, 1)' }] }, boxes: 3 },
  { id: 'function graph', tool: 'functionGraph', spec: { functionSpec: { type: 'linear', m: 2, b: 1 }, graph: { xMin: -4, xMax: 4, yMin: -6, yMax: 8 }, pointTasks: [{ id: 'p1', label: 'Choose a point', studentChoosesX: true }, { id: 'p2', label: 'Plot x = 2', x: 2, expected: [2, 5] }] }, boxes: 3 },
];

export const SIZES = [
  { id: '360x640', width: 360, height: 640 },
  { id: '375x667', width: 375, height: 667 },
  { id: '390x664', width: 390, height: 664 },
  { id: '390x844', width: 390, height: 844 },
  { id: '768x1024', width: 768, height: 1024 },
  { id: '844x390', width: 844, height: 390 },
];
const BOXES = 'input[data-mm-number-entry]:visible:enabled, input[type="number"]:visible:enabled';

const SEE = () => {
  const box = document.activeElement.getBoundingClientRect();
  const keys = document.querySelector('.mathmaster-mobile-numeric-keypad')?.getBoundingClientRect() || null;
  const beside = !keys || keys.left >= box.right || keys.right <= box.left;
  const at = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return {
    value: document.activeElement.value, top: Math.round(box.top), bottom: Math.round(box.bottom),
    keysTop: keys ? Math.round(keys.top) : null,
    seen: box.top >= -1 && box.bottom <= (beside ? window.innerHeight : keys.top) + 1 && Boolean(at && document.activeElement.contains(at)),
  };
};

const run = async () => {
  const arg = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;
  const origin = process.env.KEYPAD_ORIGIN || 'http://127.0.0.1:5303';
  const sizes = arg('sizes')?.split(',');
  const slow = Number(arg('slow')) || 1;
  const { chromium, answerNothing } = await import('./guardedBrowser.mjs');
  const browser = await chromium.launch();
  let bad = 0;
  let good = 0;
  let turn = 0;
  for (const size of SIZES.filter((entry) => !sizes || sizes.includes(entry.id))) {
    for (const scene of SCENES.filter((entry) => !arg('only') || entry.id === arg('only'))) {
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, isMobile: true, hasTouch: true });
      await answerNothing(context);
      const page = await context.newPage();
      page.setDefaultTimeout(9000 * Math.min(slow, 4));
      const wrong = [];
      page.on('pageerror', (error) => wrong.push(error.message.split('\n')[0]));
      try {
        turn += 1;
        await page.goto(`${origin}/tests/browser/keypadShortPhone.html?tool=${scene.tool}&spec=${encodeURIComponent(JSON.stringify(scene.spec))}&run=${turn}`);
        await page.waitForTimeout(1800);
        if (scene.before) await scene.before(page);
        if (scene.pick) await page.locator(`select:visible:has(option[value="${scene.pick}"])`).first().selectOption(scene.pick);
        await page.waitForTimeout(300);
        if (slow > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
        const boxes = page.locator(BOXES);
        const count = await boxes.count();
        if (count !== scene.boxes) wrong.push(`${count} boxes, not ${scene.boxes}`);
        for (let index = 0; index < count; index += 1) {
          const box = boxes.nth(index);
          const name = `box ${index + 1}`;
          await box.scrollIntoViewIfNeeded();
          await box.tap();
          const keypad = page.locator('.mathmaster-mobile-numeric-keypad');
          await keypad.waitFor();
          await page.waitForTimeout(400 * Math.min(slow, 4));
          const opened = await page.evaluate(SEE);
          if (!opened.seen) wrong.push(`${name}: not in sight as the keypad opens (${opened.top} to ${opened.bottom}, keys from ${opened.keysTop})`);
          await keypad.getByRole('button', { name: 'Clear', exact: true }).tap();
          for (const key of ['2', '3']) await keypad.getByRole('button', { name: key, exact: true }).tap();
          await page.waitForTimeout(300 * Math.min(slow, 4));
          const typed = await page.evaluate(SEE);
          // "023" on a box that Clear leaves at 0: its own fault, not this check's.
          if (!/^0?23$/.test(typed.value)) wrong.push(`${name}: shows "${typed.value}"`);
          if (!typed.seen) wrong.push(`${name}: not in sight as it is typed in (${typed.top} to ${typed.bottom}, keys from ${typed.keysTop})`);
          await page.locator('.mathmaster-keypad-done:visible').tap();
          await page.waitForTimeout(200);
        }
      } catch (error) { wrong.push(error.message.split('\n')[0]); } finally { await context.close(); }
      if (wrong.length) bad += 1; else good += 1;
      console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${size.id.padEnd(9)} ${scene.id}${wrong.length ? `: ${wrong.join('; ')}` : ''}`);
    }
  }
  await browser.close();
  console.log(`${good} ok, ${bad} failed`);
  if (bad || !good) process.exitCode = 1;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run().catch((error) => { console.error(error); process.exit(1); });
