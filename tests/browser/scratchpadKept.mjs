// MY MATH PATH, CORRECTIONS AND RECOVERY KEEP A SCRATCHPAD DRAWING (polish walk row 494).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/scratchpadKept.mjs
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5188.)
//
// A student draws, presses Save & Close and opens the scratchpad again: the
// drawing is there. The next question's scratchpad is empty, even when it is the
// same question dealt again (the harness deals one). In Recovery, in
// the whole app, the drawing is also there after another question and back.
// Nothing drawn is in the device's storage. Exit code 1 on any miss.

import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';
import { RECOVERY_ASSIGNMENT_TITLE, SUBMITTING_STUDENT_ID } from './teacherWorkflow/recoveryFixture.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const PAD = '[aria-label="Full-screen scratchpad"]';
let misses = 0;
const check = (ok, label) => { if (!ok) misses += 1; console.log(`${ok ? 'PASS' : 'MISS'} ${label}`); };

const padOn = (page) => {
  const canvas = page.locator(`${PAD} canvas`).first();
  const ink = () => canvas.evaluate((node) => {
    const { data } = node.getContext('2d').getImageData(0, 0, node.width, node.height);
    let dark = 0;
    for (let at = 0; at < data.length; at += 4) if (data[at + 3] > 40 && data[at] + data[at + 1] + data[at + 2] < 380) dark += 1;
    return dark;
  });
  const open = async () => {
    await page.getByRole('button', { name: /scratchpad/i }).filter({ visible: true }).first().click();
    await canvas.waitFor({ timeout: 20_000 });
    await page.waitForTimeout(700);
    return ink();
  };
  const close = async () => {
    await page.locator(PAD).getByRole('button', { name: /Save & Close/ }).click();
    await page.locator(PAD).waitFor({ state: 'detached' });
    await page.waitForTimeout(300);
  };
  const draw = async () => {
    const box = await canvas.boundingBox();
    const at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
    await page.mouse.move(...at(0.2, 0.3));
    await page.mouse.down();
    await page.mouse.move(...at(0.7, 0.5), { steps: 12 });
    await page.mouse.move(...at(0.3, 0.7), { steps: 12 });
    await page.mouse.up();
    return ink();
  };
  return { open, close, draw };
};

const walk = async (name, page, next, back = null) => {
  const pad = padOn(page);
  const empty = await pad.open();
  const drawn = await pad.draw();
  check(drawn > empty + 100, `${name}: a line is drawn (${drawn - empty} dots of ink)`);
  await pad.close();
  const again = await pad.open();
  check(again > empty + (drawn - empty) / 2, `${name}: Save & Close, then open again (${again - empty})`);
  await pad.close();
  await next();
  const other = await pad.open();
  check(other <= empty + 20, `${name}: the next question's scratchpad is empty (${other - empty})`);
  await pad.close();
  if (back) {
    await back();
    const returned = await pad.open();
    check(returned > empty + (drawn - empty) / 2, `${name}: another question and back (${returned - empty})`);
    await pad.close();
  }
  const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
  check(!stored.includes('data:image'), `${name}: no drawing is in the device's storage`);
};

for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  for (const surface of ['path', 'corrections', 'recovery']) {
    const name = `${viewport.width} ${surface}`;
    const context = await newSchoolContext(browser, { viewport });
    const page = await context.newPage();
    page.setDefaultTimeout(30_000);
    page.on('pageerror', (error) => check(false, `${name}: ${error.message}`));
    try {
      if (surface === 'recovery') {
        await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&recovery=p0&as=student&studentId=${SUBMITTING_STUDENT_ID}`, { timeout: 180_000 });
        await page.getByText('Log Out').first().waitFor({ timeout: 90_000 });
        await page.goto(`${ORIGIN}/grades?recovery=p0&as=student&studentId=${SUBMITTING_STUDENT_ID}`, { timeout: 180_000 });
        const row = page.locator('tr, li, article, section').filter({ hasText: RECOVERY_ASSIGNMENT_TITLE }).filter({ has: page.getByRole('button', { name: 'See results' }) }).last();
        await row.getByRole('button', { name: 'See results' }).first().click();
        await page.getByRole('button', { name: 'Continue Exit ticket Recovery' }).first().click();
        const items = page.locator('[data-recovery-item]');
        await items.first().waitFor();
        await page.waitForTimeout(1500);
        const to = (at) => async () => { await items.nth(at).click(); await page.waitForTimeout(1500); };
        await walk(name, page, to(1), to(0));
      } else {
        await page.goto(`${ORIGIN}/tests/browser/scratchpadKept.html?surface=${surface}`, { timeout: 180_000 });
        await page.getByRole('button', { name: /scratchpad/i }).filter({ visible: true }).first().waitFor({ timeout: 90_000 });
        await walk(name, page, async () => { await page.evaluate(() => window.__mmNext()); await page.waitForTimeout(1000); });
      }
    } catch (error) {
      check(false, `${name}: the walk ran to the end: ${error.message.split('\n')[0]}`);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name.replace(' ', '-')}.png` });
    }
    await context.close();
  }
}
await browser.close();
if (misses) process.exitCode = 1;
