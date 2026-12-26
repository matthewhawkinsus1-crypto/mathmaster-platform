// THE STUDENT'S PANEL STAYS BESIDE THE NAME THE TEACHER PRESSED (polish row 665), with forty made-up students.
//
//   npx vite --host 127.0.0.1 --port 5198 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5198 node tests/browser/matrixStudentPanel.mjs
//
// The Student Matrix is one row a student; the pressed student's panel is beside the table. With a long class the
// panel sat beside the top of the table, so pressing a name low in the list turned the row blue and opened the
// panel screens above, out of sight: pressing a name seemed to do nothing.
//
// Checks, at 1366 by 768 and at 1024 by 768:
// - after a name low in the list is pressed, the panel's heading is that student's and is on the screen, and so is
//   the pressed row: the teacher sees both without scrolling;
// - the page did not move under the teacher when the name was pressed;
// - the same with the keyboard: Enter on the name's button;
// - a panel taller than the screen can be scrolled to its end inside itself;
// - back at the top of the list the panel is where it always was, level with the table;
// - nothing scrolls the page sideways.
// At 390 wide the panel is under the table, as before: this check only holds that nothing there got worse (the
// table is still on the page, the panel still follows it, no sideways scroll).
// Screenshots: tests/browser/artifacts/matrixStudentPanel (ARTIFACTS_DIR to change).
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5198';
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/matrixStudentPanel');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = process.env.PLAYWRIGHT_MODULE ? await import(process.env.PLAYWRIGHT_MODULE) : createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const failures = [];
let passed = 0;
const check = (ok, message) => { if (ok) passed += 1; else failures.push(message); };
const onScreen = (box, height) => Boolean(box) && box.y >= 0 && box.y + Math.min(box.height, 40) <= height;

const open = async (viewport) => {
  const page = await browser.newPage({ viewport });
  await page.goto(`${ORIGIN}/tests/browser/matrixStudentPanel.html`);
  await page.getByRole('region', { name: 'Student mastery matrix' }).waitFor();
  await page.waitForTimeout(300);
  return page;
};

try {
  for (const [label, viewport] of [['laptop', { width: 1366, height: 768 }], ['small laptop', { width: 1024, height: 768 }]]) {
    const page = await open(viewport);
    const rows = page.getByRole('region', { name: 'Student mastery matrix' }).locator('tbody tr');
    const panel = page.locator('aside');
    check(await rows.count() === 40, `${label}: forty rows (${await rows.count()})`);
    const tableBox = await page.getByRole('region', { name: 'Student mastery matrix' }).boundingBox();
    const panelAtTop = await panel.boundingBox();
    check(Math.abs(panelAtTop.y - tableBox.y) <= 2, `${label}: at the top of the list the panel is level with the table (${panelAtTop.y} and ${tableBox.y})`);
    check(panelAtTop.x >= tableBox.x + tableBox.width - 1, `${label}: the panel is beside the table, not under it`);

    // A name low in the list, pressed with the mouse.
    const low = rows.nth(37);
    const name = (await low.getByRole('button').first().innerText()).trim();
    await low.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    check(before > viewport.height, `${label}: the low name is more than a screen down (${before})`);
    await low.getByRole('button').first().click();
    await page.waitForTimeout(250);
    check(await page.evaluate(() => window.scrollY) === before, `${label}: the page moved when the name was pressed`);
    const heading = panel.getByRole('heading', { level: 3 }).first();
    check((await heading.innerText()).trim() === name, `${label}: the panel is ${name}'s (${await heading.innerText()})`);
    check(onScreen(await heading.boundingBox(), viewport.height), `${label}: after pressing ${name} the panel's heading is off the screen (${JSON.stringify(await heading.boundingBox())})`);
    check(onScreen(await low.boundingBox(), viewport.height), `${label}: the pressed row is off the screen`);
    await page.screenshot({ path: path.join(ARTIFACTS, `${label.replace(' ', '-')}-low-name.png`) });

    // The panel never hangs below the screen where nothing can reach it.
    const reach = await panel.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return { bottom: box.bottom, scrolls: element.scrollHeight > element.clientHeight + 1, overflowY: style.overflowY };
    });
    check(reach.bottom <= viewport.height + 1 || reach.overflowY === 'auto', `${label}: the panel ends below the screen and cannot scroll (${JSON.stringify(reach)})`);
    check(reach.bottom <= viewport.height + 1, `${label}: the panel ends below the screen (${reach.bottom})`);

    // The keyboard: Enter on another low name.
    const other = rows.nth(39);
    const otherName = (await other.getByRole('button').first().innerText()).trim();
    await other.getByRole('button').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    check((await heading.innerText()).trim() === otherName, `${label}: Enter on ${otherName} did not open their panel`);
    check(onScreen(await heading.boundingBox(), viewport.height), `${label}: by keyboard the panel's heading is off the screen`);
    check(await other.getByRole('button').first().evaluate((element) => element === document.activeElement), `${label}: focus left the name`);

    // Back at the top it is where it always was.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const panelBack = await panel.boundingBox();
    check(Math.abs(panelBack.y - panelAtTop.y) <= 1, `${label}: back at the top the panel moved (${panelBack.y}, was ${panelAtTop.y})`);
    check(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), `${label}: the page scrolls sideways`);
    await page.close();
  }

  // A phone: the panel is under the table, as it was.
  const phone = await open({ width: 390, height: 844 });
  const region = await phone.getByRole('region', { name: 'Student mastery matrix' }).boundingBox();
  const under = await phone.locator('aside').boundingBox();
  check(region.width > 200, `phone: the table is still on the page (${region.width} wide)`);
  check(under.y >= region.y + region.height - 1, `phone: the panel is no longer under the table (${under.y}, table ends ${region.y + region.height})`);
  check(!(await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), 'phone: the page scrolls sideways');
  await phone.screenshot({ path: path.join(ARTIFACTS, 'phone.png'), fullPage: true });
  await phone.close();
} finally {
  await browser.close();
}
if (failures.length) { console.error(`${passed} passed, ${failures.length} FAILED\n${failures.join('\n')}`); process.exit(1); }
console.log(`ok: ${passed} checks passed; screenshots in ${ARTIFACTS}`);
