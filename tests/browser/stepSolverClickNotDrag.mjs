// THE STEP SOLVER: A CLICK IS NOT A WRONG DROP, ASKED OF A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/stepSolverClickNotDrag.mjs
//
// The real Step Algebra workspace (stepAlgebraStructureTools harness, 3x + 6 = 21).
// A student picks "Divide by 3" and presses on Pick up:
//
//   click        a press and release with no movement: the screen does not shake
//                (no `algebra-shake`), and the tile is armed for tap-to-place:
//                the message tells the student to place it, keys included
//   jitter       a press that moves 3 px (a trackpad tap, a finger's wobble): the same
//   keyboard     Enter on Pick up: the same
//   drag-nothing a real drag (60 px) released on nothing: the screen still shakes
//                (the coaching a wrong drop always got)
//
// Exit code 1 on any finding.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chooseOperation, typeOperand } from './stepAlgebraDriver.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = path.join(path.resolve(here, '../..'), 'tests/browser/artifacts/stepSolverClickNotDrag');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const PAGE = `${ORIGIN}/tests/browser/stepAlgebraStructureTools.html?q=4`;
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
const findings = [];
const report = [];
const expect = (journey, ok, detail) => { if (!ok) findings.push({ journey, detail }); };
const settle = (page, ms = 250) => page.waitForTimeout(ms);

const open = async (context) => {
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push({ journey: 'page', detail: String(error) }));
  await page.goto(PAGE);
  await page.waitForFunction(() => Boolean(window.__mmStructure));
  await page.evaluate(() => window.__mmStructure.clearStorage());
  await page.reload();
  await page.waitForSelector('[data-math-state]', { timeout: 20000 });
  await settle(page, 900);
  const host = page.locator('body');
  await chooseOperation(page, host, 'Divide by');
  await typeOperand(page, host, '3');
  return { page, host };
};
// Did the board shake at any moment in the next `ms`?
const shook = (page, ms) => page.evaluate((window_ms) => new Promise((resolve) => {
  const section = document.querySelector('section[class*="algebra"], section');
  let seen = Boolean(document.querySelector('.algebra-shake'));
  const watcher = new MutationObserver(() => { if (document.querySelector('.algebra-shake')) seen = true; });
  watcher.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
  setTimeout(() => { watcher.disconnect(); resolve(seen && Boolean(section)); }, window_ms);
}), ms);
const messageText = async (page) => (await page.locator('[role="status"]').allInnerTexts()).join(' // ');

async function press(context, journey, move) {
  const { page, host } = await open(context);
  const pickUp = host.locator('button.algebra-pickup-button');
  const box = await pickUp.boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const watching = shook(page, 1400);
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await move(page, cx, cy);
  await page.mouse.up();
  const shaken = await watching;
  const said = await messageText(page);
  await page.screenshot({ path: path.join(ARTIFACTS, `${journey}.png`) });
  await page.close();
  return { shaken, said };
}

const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
try {
  const click = await press(context, 'click', async () => {});
  expect('click', click.shaken === false, 'a click shakes the screen');
  expect('click', /ready|place/i.test(click.said), `the student is told what to do: "${click.said}"`);
  const jitter = await press(context, 'jitter', async (page, cx, cy) => { await page.mouse.move(cx + 2, cy + 1); await page.mouse.move(cx + 3, cy); });
  expect('jitter', jitter.shaken === false, 'a 3 px wobble shakes the screen');
  const drag = await press(context, 'drag-nothing', async (page) => { await page.mouse.move(40, 40, { steps: 6 }); });
  expect('drag-nothing', drag.shaken === true, 'a real drag released on nothing no longer shakes');
  report.push({ click: click.said, dragShook: drag.shaken });

  const { page, host } = await open(context);
  await host.locator('button.algebra-pickup-button').focus();
  const watching = shook(page, 1400);
  await page.keyboard.press('Enter');
  const keyboardShook = await watching;
  expect('keyboard', keyboardShook === false, 'Enter on Pick up shakes the screen');
  expect('keyboard', /ready|place/i.test(await messageText(page)), 'Enter arms the tile and says so');
  await page.close();
} catch (error) {
  findings.push({ journey: 'run', detail: `threw: ${error.message.split('\n').slice(0, 3).join(' | ')}` });
}
await browser.close();
writeFileSync(path.join(ARTIFACTS, 'report.json'), JSON.stringify({ findings, report }, null, 2));
console.log(JSON.stringify({ findings, report }, null, 2));
process.exitCode = findings.length ? 1 : 0;
