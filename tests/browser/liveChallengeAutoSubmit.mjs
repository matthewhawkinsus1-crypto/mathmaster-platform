// LIVE CHALLENGE AUTO-SUBMIT, ASKED OF A REAL BROWSER.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/liveChallengeAutoSubmit.mjs
//
// The real Step Algebra workspace under the real QuestionEngine, as the Live
// Challenge round mounts it (liveChallengeAutoSubmitMain.jsx), with the server
// stubbed to record each submission. Journeys, each a student's own clicks:
//
//   sends-once      isolating x shows "Solved — sending your answer…", then
//                   exactly one submission, after that note, about the delay
//                   AUTO_SUBMIT_DELAY_MS later; nothing more a second later
//   unsolved        a half-solved equation (x + 6 - 6 = 21 - 6) is never sent
//   off-by-default  the same solve on a screen that did not ask: nothing sent,
//                   and the Submit button is there
//   failed-send     the server refuses: Submit is still on screen and nothing
//                   is sent again by itself
//   inequality      a Solver Race catalogue question (3x <= 18): not sent at the start,
//                   nor with the division recorded but x not yet alone, sent once x is alone
//   undo-cancels    Undo in the moment the note is shown: nothing is sent, the note goes
//
// Screenshots (for the owner) land in tests/browser/artifacts/liveChallengeAutoSubmit/:
// note-shown.png, sent.png, undo-cancelled.png.
//
// Exit code 1 on any finding.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { balancedMove, simplifySide } from './stepAlgebraDriver.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = path.join(path.resolve(here, '../..'), 'tests/browser/artifacts/liveChallengeAutoSubmit');
const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const PAGE = `${ORIGIN}/tests/browser/liveChallengeAutoSubmit.html`;
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const report = [];
const expect = (journey, ok, detail) => { if (!ok) findings.push({ journey, detail }); };
const settle = (page, ms = 250) => page.waitForTimeout(ms);
const DELAY_MS = 500; // AUTO_SUBMIT_DELAY_MS (the platform test holds the two together)

const open = async (context, query = '') => {
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push({ journey: 'page', detail: String(error) }));
  await page.goto(`${PAGE}${query}`);
  await page.waitForFunction(() => Boolean(window.__mmAuto));
  await page.evaluate(() => window.__mmAuto.clearStorage());
  await page.reload();
  await page.waitForSelector('[data-math-state]', { timeout: 20000 });
  await settle(page, 900);
  return page;
};
const calls = (page) => page.evaluate(() => window.__mmAuto.calls());

// x + 6 = 21: subtract 6 from both sides (the equation is then balanced but not yet
// worked), then cancel the +6 and -6 and simplify 21 - 6: x = 15, the variable isolated.
const subtractSix = async (page, host) => {
  await balancedMove(page, host, 'Subtract', '6');
  await settle(page, 400);
};
const cancelSix = async (page, host) => {
  const labels = await host.locator('[aria-label$="select to cancel"]').evaluateAll((elements) => elements.map((element) => element.dataset.termText));
  const six = labels.find((label) => /^[-+]?\s*6$/.test(label));
  if (six) await host.locator(`[data-term-text="${six}"][aria-label$="select to cancel"]`).first().click();
  await settle(page, 1200);
  // The right side is left as 21 - 6: the student simplifies it, and x = 15 stands alone.
  if (await page.locator('.algebra-optional-simplification').count()) await simplifySide(page, host, 'right', '15');
};

async function sendsOnce(context) {
  const journey = 'sends-once';
  const page = await open(context);
  const host = page.locator('body');
  expect(journey, (await calls(page)).length === 0, 'nothing is sent before anything is done');
  await subtractSix(page, host);
  await settle(page, 1000);
  expect(journey, (await calls(page)).length === 0, 'nothing is sent while x + 6 - 6 = 21 - 6 is not yet worked');
  await cancelSix(page, host);
  await page.waitForSelector('[data-auto-send]', { timeout: 4000 }).catch(() => {});
  const sendingSeenAt = await page.evaluate(() => window.__mmAuto.sendingSeenAt());
  expect(journey, sendingSeenAt !== null, 'the "Solved — sending your answer…" note was shown');
  await page.waitForFunction(() => window.__mmAuto.calls().length >= 1, null, { timeout: 4000 }).catch(() => {});
  const sent = await calls(page);
  expect(journey, sent.length === 1, `exactly one submission (${sent.length})`);
  if (sendingSeenAt !== null && sent[0]) {
    const gap = sent[0].at - sendingSeenAt;
    expect(journey, gap >= DELAY_MS - 150 && gap <= DELAY_MS + 700, `sent ${gap} ms after the note (the moment is ${DELAY_MS} ms)`);
    report.push({ journey, noteShownAt: sendingSeenAt, sentAt: sent[0].at, gapMs: gap, final: sent[0].final });
  }
  await settle(page, 1500);
  expect(journey, (await calls(page)).length === 1, 'still one submission a second and a half later');
  await page.screenshot({ path: path.join(ARTIFACTS, 'sent.png') });
  await page.close();
}

async function unsolved(context) {
  const journey = 'unsolved';
  const page = await open(context);
  await subtractSix(page, page.locator('body'));
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 0, 'a half-solved equation is never sent');
  expect(journey, (await page.locator('[data-auto-send]').count()) === 0, 'and no sending note');
  await page.close();
}

async function offByDefault(context) {
  const journey = 'off-by-default';
  const page = await open(context, '?auto=0');
  const host = page.locator('body');
  await subtractSix(page, host);
  await cancelSix(page, host);
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 0, 'a screen that did not ask is never sent for');
  expect(journey, (await page.locator('[data-auto-send]').count()) === 0, 'no sending note');
  expect(journey, (await page.locator('button.mathmaster-bar-submit:not([disabled])').count()) === 1, 'the Submit button is there and enabled');
  await page.close();
}

async function failedSend(context) {
  const journey = 'failed-send';
  const page = await open(context, '?fail=1');
  const host = page.locator('body');
  await subtractSix(page, host);
  await cancelSix(page, host);
  await page.waitForFunction(() => window.__mmAuto.calls().length >= 1, null, { timeout: 4000 }).catch(() => {});
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 1, `one send, and not again by itself (${(await calls(page)).length})`);
  expect(journey, (await page.locator('button.mathmaster-bar-submit').count()) === 1, 'the Submit button is still on screen');
  await page.close();
}


async function inequality(context) {
  const journey = 'inequality';
  const page = await open(context, '?q=inequality');
  const host = page.locator('body');
  await settle(page, 1500);
  expect(journey, (await calls(page)).length === 0, '3x <= 18 is not sent');
  await page.locator('button:has-text("Divide by")').first().click();
  await settle(page, 300);
  await page.locator('math-field').first().evaluate((element) => { element.setValue('3'); element.dispatchEvent(new Event('input', { bubbles: true })); });
  await settle(page, 400);
  const place = page.locator('button[title="Place the divisor beneath this expression"]');
  await place.nth(0).click();
  await settle(page, 300);
  await place.nth((await place.count()) - 1).click();
  await settle(page, 300);
  await page.locator('button:has-text("Commit step")').click();
  await settle(page, 1800);
  expect(journey, (await calls(page)).length === 0, '(3x)/3 <= 18/3 is equivalent but x is not alone: not sent');
  const cancel = page.locator('button[data-cancel-key]');
  await cancel.nth(0).click();
  await settle(page, 300);
  await cancel.nth(2).click();
  await page.waitForFunction(() => window.__mmAuto.calls().length >= 1, null, { timeout: 4000 }).catch(() => {});
  const sent = await calls(page);
  expect(journey, sent.length === 1, `x <= 18/3 (x alone, arithmetic left) is sent once (${sent.length})`);
  await settle(page, 1500);
  expect(journey, (await calls(page)).length === 1, 'and not again');
  report.push({ journey, final: sent[0]?.final ?? null });
  await page.close();
}

async function undoCancels(context) {
  const journey = 'undo-cancels';
  const page = await open(context);
  const host = page.locator('body');
  await subtractSix(page, host);
  await cancelSix(page, host);
  await page.waitForSelector('[data-auto-send]', { timeout: 4000 });
  await page.screenshot({ path: path.join(ARTIFACTS, 'note-shown.png') });
  await page.locator('.mathmaster-universal-undo:not([data-work-view-action])').first().click();
  await settle(page, 1600);
  expect(journey, (await calls(page)).length === 0, 'Undo in the moment cancels the send');
  expect(journey, (await page.locator('[data-auto-send]').count()) === 0, 'and the note goes');
  await page.screenshot({ path: path.join(ARTIFACTS, 'undo-cancelled.png') });
  await page.close();
}

const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
for (const run of [sendsOnce, unsolved, offByDefault, failedSend, inequality, undoCancels]) {
  try {
    await run(context);
  } catch (error) {
    findings.push({ journey: run.name, detail: `threw: ${error.message.split('\n').slice(0, 3).join(' | ')}` });
  }
}
await browser.close();
writeFileSync(path.join(ARTIFACTS, 'report.json'), JSON.stringify({ findings, report }, null, 2));
console.log(JSON.stringify({ findings, report }, null, 2));
process.exitCode = findings.length ? 1 : 0;
