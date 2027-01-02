// THE CALCULATOR'S NUMBER KEYS SIT AS A KEYPAD, IN EVERY MODE AND ON EVERY SCREEN.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/calculatorKeypadJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> for pictures.)
//
// The seven keys above the numbers of the scientific calculator are not a full
// row of four, so every key after them slipped one place: "( ) ÷ 7", "8 9 × 4",
// "5 6 − 1", "2 3 + 0". This reads where the keys ARE on the screen, never the
// list they come from:
//
//   - 7 8 9 over 4 5 6 over 1 2 3: three rows, three columns, each key straight
//     under the one above; 0 under the 1; ÷ × − + in one column at their right;
//   - no key covers another, and none is outside the calculator;
//   - the mode still offers exactly the keys it offered, each once.
//
// The calculator by itself in its four modes, at 1366×768, 390×844 and 320×640
// and at 200% text; the real My Math Path player; the real app's assignment and
// STAAR screens, as a student whose support plan has a calculator (the
// scientific one). Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { openFromHome, openPhoneTools } from './studentView.mjs';

const { chromium } = await import('../guardedBrowser.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const PANEL = '.mathmaster-calculator-panel';
const NUMBERS_AND_SIGNS = ['C', '(', ')', '÷', '×', '−', '+', '.', '=', 'a⁄b', ...'0123456789'];
const SCIENTIFIC = [...NUMBERS_AND_SIGNS, 'xʸ', 'sin', 'cos', 'tan', '√', 'log', 'ln', 'π'];
const KEYS = {
  basic: [...NUMBERS_AND_SIGNS, 'xʸ'],
  squareRoot: [...NUMBERS_AND_SIGNS, '√'],
  scientific: SCIENTIFIC,
  graphing: SCIENTIFIC,
};

const keysOnScreen = (page) => page.locator(`${PANEL} button`).evaluateAll((nodes, panel) => {
  const outer = document.querySelector(panel).getBoundingClientRect();
  return nodes.filter((node) => !['Close calculator', 'Move calculator'].includes(node.getAttribute('aria-label'))).map((node) => {
    const box = node.getBoundingClientRect();
    return { face: node.textContent.trim(), left: box.left, right: box.right, top: box.top, bottom: box.bottom, inside: box.left >= outer.left - 1 && box.right <= outer.right + 1 };
  });
}, PANEL);

const NEAR = 2; // px
const rowsRead = (keys) => {
  const rows = [];
  [...keys].sort((a, b) => a.top - b.top || a.left - b.left).forEach((key) => {
    const row = rows.find((entry) => Math.abs(entry[0].top - key.top) <= NEAR);
    if (row) row.push(key); else rows.push([key]);
  });
  return rows.map((row) => row.map((key) => key.face).join(' '));
};

const checkKeypad = async (page, where, mode) => {
  await page.locator(PANEL).waitFor({ timeout: 30_000 });
  await page.locator(`${PANEL} button`, { hasText: '=' }).waitFor();
  const keys = await keysOnScreen(page);
  const read = rowsRead(keys).join(' / ');
  const at = (face) => keys.find((key) => key.face === face) || { left: NaN, top: NaN, right: NaN };
  const sameRow = (faces) => faces.every((face) => Math.abs(at(face).top - at(faces[0]).top) <= NEAR);
  const inOrder = (faces) => faces.slice(1).every((face, index) => at(face).left >= at(faces[index]).right - NEAR);
  const sameColumn = (faces) => faces.every((face) => Math.abs(at(face).left - at(faces[0]).left) <= NEAR);
  const goingDown = (faces) => faces.slice(1).every((face, index) => at(face).top > at(faces[index]).top + NEAR);
  const rows = [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3']];
  const columns = [['7', '4', '1', '0'], ['8', '5', '2'], ['9', '6', '3']];
  check(rows.every((row) => sameRow(row) && inOrder(row)), `${where}: 7 8 9, 4 5 6 and 1 2 3 are each one row`, read);
  check(columns.every((column) => sameColumn(column) && goingDown(column)), `${where}: each straight under the one above, 0 last`, read);
  check(sameColumn(['÷', '×', '−', '+']) && goingDown(['÷', '×', '−', '+']) && at('÷').left >= at('9').right - NEAR, `${where}: ÷ × − + are one column, right of the numbers`, read);
  const overlaps = keys.some((a, i) => keys.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
  check(!overlaps && keys.every((key) => key.inside), `${where}: no key covers another or leaves the calculator`, read);
  const faces = keys.map((key) => key.face).sort().join(' ');
  check(faces === [...KEYS[mode]].sort().join(' '), `${where}: the ${mode} calculator's own keys, each once`, faces);
  console.log(`     ${read}`);
};
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);

const SIZES = [[1366, 768], [390, 844], [320, 640]];
const context = await browser.newContext({ deviceScaleFactor: SHOTS ? 2 : 1 });
const errors = [];
const openKeypad = async (query, [width, height], { text = null } = {}) => {
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width, height });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/calculatorKeypad.html?${query}`);
  if (text) await page.addStyleTag({ content: `:root { font-size: ${text} !important; }` });
  await page.locator('.mathmaster-calculator-toggle').click();
  return page;
};
for (const size of SIZES) {
  await Promise.all(Object.keys(KEYS).map(async (mode) => {
    const page = await openKeypad(`mode=${mode}`, size);
    await checkKeypad(page, `${mode} at ${size.join('x')}`, mode);
    await shot(page, `keypad-${mode}-${size[0]}`);
    await page.close();
  }));
}
{
  const page = await openKeypad('mode=scientific', [390, 844], { text: '200%' });
  await checkKeypad(page, 'scientific at 390x844, 200% text', 'scientific');
  await page.close();
}
for (const size of SIZES.slice(0, 2)) {
  const page = await openKeypad('mode=scientific&scene=path', size);
  await checkKeypad(page, `My Math Path at ${size.join('x')}`, 'scientific');
  await shot(page, `path-${size[0]}`);
  await page.close();
}
await context.close();

// THE REAL APP. 910002's support plan has a calculator, which is the scientific one.
const STUDENT = 'as=student&studentId=910002';
for (const [width, height] of SIZES.slice(0, 2)) {
  const phone = width < 700;
  const school = await newSchoolContext(browser, { viewport: { width, height }, isMobile: phone, hasTouch: phone, deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await school.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&${STUDENT}&questions=real`, { waitUntil: 'networkidle' });
  await openFromHome(page);
  await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60_000 });
  await openPhoneTools(page);
  await page.locator('button.mathmaster-work-bar-tool[aria-label="Calculator"]').first().click({ timeout: 60_000 });
  await checkKeypad(page, `an assignment at ${width}x${height}`, 'scientific');
  await shot(page, `assignment-${width}`);

  // As staarModeJourneys.mjs opens it: a fresh school, then the Practice's own address.
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${STUDENT}&questions=staar&server=1&reset=1`, { waitUntil: 'networkidle' });
  await page.goto(`${ORIGIN}/assignments/a-today/practice/1?${STUDENT}&questions=staar&server=1`);
  await page.locator('[data-staar-shell]').waitFor({ timeout: 60_000 });
  if (phone) await page.locator('[data-staar-shell] [data-staar-tool="toolsMenu"]').click();
  await page.locator(`[data-staar-shell] ${phone ? '.staar-tools-menu ' : ''}[data-staar-tool="calculator"]`).click();
  await checkKeypad(page, `the STAAR screen at ${width}x${height}`, 'scientific');
  await shot(page, `staar-${width}`);
  await school.close();
}
check(!errors.length, 'no page errors', errors.join(' | '));

await browser.close();
console.log(failures.length ? `\n${failures.length} finding(s)` : '\nThe number keys are a keypad in every mode and on every screen.');
process.exitCode = failures.length ? 1 : 0;
