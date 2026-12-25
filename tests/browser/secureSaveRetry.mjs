// A SAVE THAT FAILED IS TRIED AGAIN BY ITSELF, in a real browser (1366x768).
//
//   node tests/browser/secureSaveRetry.mjs
//
// The Wi-Fi stays connected and the internet behind it drops: the browser says
// neither "offline" nor "online". The real Test screen on the real service's
// MOCK_LOCAL sandbox, on the page secureExamNavigation.mjs drives. Exits 1 on
// any finding.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5249;
const ORIGIN = `http://localhost:${PORT}`;
const vite = spawn('npx', ['vite', '--config', 'tests/browser/secureExamNavigation.vite.config.mjs', '--port', String(PORT), '--strictPort'], {
  cwd: repo, env: { ...process.env, VITE_MATHMASTER_EXECUTION_MODE: 'mockLocal' }, stdio: 'ignore', detached: true,
});
process.on('exit', () => { try { process.kill(-vite.pid, 'SIGKILL'); } catch { /* gone */ } });
for (let attempt = 0; attempt < 120; attempt += 1) {
  try { if ((await fetch(ORIGIN)).status < 500) break; } catch { /* not up yet */ }
  await new Promise((resolve) => { setTimeout(resolve, 500); });
}

let failures = 0;
const check = (ok, name, detail = '') => { if (!ok) failures += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? `: ${detail}` : ''}`); };
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' });
await context.route('**/*', (route) => (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(route.request().url()) || !/^https?:/.test(route.request().url()) ? route.continue() : route.abort()));
/** A Test opened on its first typed question. `scenario=timeout` is a Test of six seconds. */
const open = async (scenario, { minutes = 0 } = {}) => {
  const page = await context.newPage();
  await page.goto(`${ORIGIN}/tests/browser/secureExamNavigation.html?scenario=${scenario}`, { timeout: 180000 });
  await page.waitForFunction(() => window.__secureHarness?.ready === true, null, { timeout: 60000 });
  await page.evaluate(() => {
    globalThis.__line = 'up'; globalThis.__tries = [];
    // What the line to the server does with a save: up, down (fails after a moment), hanging, slow (answers after 14 s), signin (sent without the sign-in), refused.
    globalThis.__secureSandboxBeforeSave = async (mockError, seen) => {
      globalThis.__carried = seen.lastSeenDraft;
      const line = globalThis.__line; globalThis.__tries.push(Date.now());
      if (line === 'hanging') await new Promise(() => {});
      if (line === 'slow') await new Promise((resolve) => { setTimeout(resolve, 14000); });
      if (line === 'down') { await new Promise((resolve) => { setTimeout(resolve, 300); }); throw mockError('unavailable', 'The sandbox is out of reach.'); }
      if (line === 'signin') throw mockError('unauthenticated', 'Sign in again.');
      if (line === 'refused') throw mockError('permission-denied', 'Not this student.');
    };
  });
  if (minutes) await page.evaluate((extra) => window.__secureHarness.proctor('extendTime', { minutes: extra }), minutes);
  await page.getByRole('button', { name: 'Start Test' }).click();
  return page;
};
const line = (page, state) => page.evaluate((value) => { globalThis.__line = value; }, state);
const tries = (page) => page.evaluate(() => globalThis.__tries.length);
const state = (page) => page.locator('[data-secure-save-state]').getAttribute('data-secure-save-state').catch(() => null);
const reaches = (page, wanted, timeout) => page.waitForSelector(`[data-secure-save-state="${wanted}"]`, { timeout }).then(() => true).catch(() => false);
const type = async (page, text) => { await page.locator('main math-field').first().click(); await page.keyboard.press('End'); await page.keyboard.type(text); };
const server = (page) => page.evaluate(async () => (await window.__secureHarness.draft(0))?.answer ?? null);

{
  const page = await open('brokenItem');
  await page.locator('main fieldset input[type="radio"]').first().waitFor({ timeout: 20000 });
  await line(page, 'down');
  await page.locator('main fieldset input[type="radio"]').nth(1).check({ force: true });
  check(await reaches(page, 'error', 5000) && /^Not saved yet\. Trying again\. Your answer is kept on this device, so keep this page open\.$/.test((await page.locator('[data-secure-save-state]').innerText()).trim()), 'a save that failed: the page says it is trying again');
  await page.evaluate(() => { window.__said = []; const status = document.querySelector('[data-secure-save-state]'); new MutationObserver(() => window.__said.push(status.textContent)).observe(status, { childList: true, characterData: true, subtree: true }); });
  await page.waitForTimeout(8000);
  check(await tries(page) >= 2 && (await page.evaluate(() => window.__said.length)) === 0, 'it does try, and does not announce each try', JSON.stringify([await tries(page), await page.evaluate(() => window.__said)]));
  await line(page, 'up');
  check(await reaches(page, 'saved', 13000), 'the internet is back, nothing is touched and the browser says nothing: the answer is saved', await state(page));
  await page.close();
}
{
  const page = await open('timeout', { minutes: 5 });
  await page.locator('main math-field').first().waitFor({ timeout: 20000 });
  await line(page, 'hanging');
  await type(page, '4');
  await page.waitForTimeout(1500);
  await line(page, 'up');
  await type(page, '7');
  check(await reaches(page, 'saved', 20000) && await server(page) === '47', 'a request that hangs is given up, and the newer answer behind it is saved', String(await server(page)));
  // A slow line: the reply comes after the wait. It counts, and it cannot replace what was typed since.
  await line(page, 'slow');
  await type(page, '8');
  check(await reaches(page, 'error', 14000), 'a slow save is not waited for without end');
  check(await reaches(page, 'saved', 6000), 'its late reply is heard: not "not saved" for an answer the server has');
  // The same, with a newer answer typed since that did not get through: the late reply says nothing about that one.
  await line(page, 'slow');
  await type(page, '6');
  await reaches(page, 'saving', 5000);
  check(await reaches(page, 'error', 14000), 'a second slow save is given up too');
  await line(page, 'down');
  await type(page, '3');
  await page.waitForTimeout(3500);
  check(await server(page) === '4786' && await state(page) === 'error', 'an older answer arrives late: the page still says the newer one is not saved', JSON.stringify([await server(page), await state(page)]));
  await line(page, 'up');
  check(await reaches(page, 'saved', 30000) && await server(page) === '47863', 'and the newer one is still sent', String(await server(page)));
  await line(page, 'signin');
  await type(page, '2');
  check(await reaches(page, 'error', 5000), 'a save sent without the sign-in is not refused for good');
  await line(page, 'up');
  check(await reaches(page, 'saved', 13000) && await server(page) === '478632', 'it is sent again and saved', String(await server(page)));
  await line(page, 'refused');
  await type(page, '9');
  check(await reaches(page, 'refused', 5000) && /Tell your teacher/.test(await page.locator('[data-secure-save-state]').innerText()), 'refused for good: the page says so');
  const before = await tries(page); await page.waitForTimeout(7000);
  check(await tries(page) === before, 'and does not try again');
  await page.close();
}
{
  const page = await open('timeout');
  await page.locator('main math-field').first().waitFor({ timeout: 5000 });
  await line(page, 'down');
  await type(page, '5');
  await page.waitForSelector('[data-secure-finished="time_expired"]', { timeout: 30000 });
  check(/turned in when time ran out\. Your last answer may not have reached MathMaster in time\. Tell your teacher\. You answered 0/.test(await page.locator('[data-secure-finished] p').first().innerText()), 'time ran out with the line still down: the student is told', await page.locator('[data-secure-finished] p').first().innerText());
  await page.close();
}
// TWO DEVICES. A save fails on this one, the student goes on at another, and this one's line comes back.
for (const [name, comesBack] of [
  ['by itself', async () => {}],
  ['when the browser says online', async (page) => { await page.evaluate(() => window.dispatchEvent(new Event('online'))); }],
  ['when this page is loaded again', async (page) => { await page.evaluate(() => window.__secureHarness.remount()); await page.getByRole('button', { name: 'Start Test' }).click(); await page.locator('main math-field').first().waitFor({ timeout: 20000 }); }],
  ['when the student only presses Next here', async (page) => { await page.locator('[data-secure-nav="next"]').click(); }],
]) {
  const page = await open('timeout', { minutes: 5 });
  await page.locator('main math-field').first().waitFor({ timeout: 20000 });
  await type(page, '4');
  await reaches(page, 'saved', 8000);
  await line(page, 'down');
  await type(page, '7');
  await reaches(page, 'error', 5000);
  await page.evaluate(async () => { const line = globalThis.__line; globalThis.__line = 'up'; await window.__secureHarness.saveDraft(0, { answer: '55' }); globalThis.__line = line; });
  await line(page, 'up');
  await comesBack(page);
  await page.waitForTimeout(13000);
  check(await server(page) === '55', `two devices: the newer answer from the other one stays, ${name}`, String(await server(page)));
  check(await state(page) === 'elsewhere', `and this page says so, ${name}`, await state(page));
  if (name === 'by itself') {
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await page.waitForTimeout(3000);
    check(await server(page) === '55', 'the answer left here is not sent later either', String(await server(page)));
    await line(page, 'down');
    await type(page, '1');
    await reaches(page, 'error', 5000);
    await line(page, 'up');
    check(await reaches(page, 'saved', 15000) && await server(page) === '471', 'an answer changed here after that is saved, though its first try failed', String(await server(page)));
  }
  await page.close();
}
// THE MIRROR: the other device's answer came first, and the NEWER one is typed here. This page cannot know that, so the
// student is told and decides: nothing typed here goes without a word.
{
  const ELSEWHERE = /Not saved from this device: your other device has saved an answer to this question\. To use the one here, change it\./;
  const box = (page) => page.locator('main math-field').first().evaluate((field) => field.value);
  const newerHere = async () => {
    const page = await open('timeout', { minutes: 5 });
    await page.locator('main math-field').first().waitFor({ timeout: 20000 });
    await type(page, '4');
    await reaches(page, 'saved', 8000);
    await page.evaluate(() => window.__secureHarness.saveDraft(0, { answer: '55' }));
    await line(page, 'down');
    await type(page, '7');
    await reaches(page, 'error', 5000);
    await line(page, 'up');
    return page;
  };
  const next = (page) => page.locator('[data-secure-nav="next"]').click();
  let page = await newerHere();
  await next(page);
  await page.getByRole('alert').filter({ hasText: ELSEWHERE }).waitFor({ timeout: 8000 }).catch(() => {});
  check(await page.getByRole('alert').filter({ hasText: ELSEWHERE }).count() === 1 && await box(page) === '47', 'typed here last, then Next: the page stays and says it is not saved', await box(page).catch(() => 'moved on'));
  await next(page);
  await page.locator('[data-secure-nav="previous"]:enabled').waitFor({ timeout: 8000 });
  await page.waitForTimeout(1000);
  check(await server(page) === '55', 'Next again goes on, and leaves the other answer', String(await server(page)));
  await page.locator('[data-secure-nav="previous"]').click();
  await page.waitForFunction(() => document.querySelector('main math-field')?.value === '47', null, { timeout: 8000 }).catch(() => {});
  check(await box(page) === '47' && await state(page) === 'elsewhere', 'back at the question: what was typed here is still there, still said not to be saved', JSON.stringify([await box(page), await state(page)]));
  await type(page, '1');
  check(await reaches(page, 'saved', 8000) && await server(page) === '471', 'and changing it saves it', String(await server(page)));
  await next(page);
  await page.locator('[data-secure-nav="previous"]:enabled').waitFor({ timeout: 8000 }).catch(() => {});
  check(await page.getByRole('alert').filter({ hasText: ELSEWHERE }).count() === 0 && await page.locator('[data-secure-nav="previous"]').isEnabled(), 'after which Next goes on at once');
  await page.locator('[data-secure-nav="previous"]').click();
  await page.waitForFunction(() => document.querySelector('main math-field')?.value === '471', null, { timeout: 8000 }).catch(() => {});
  // Twice more, and each time the page finds it out by itself. First the student changes the answer before leaving.
  const again = async (theirs, key) => {
    await page.evaluate((answer) => window.__secureHarness.saveDraft(0, { answer }), theirs);
    await line(page, 'down');
    await type(page, key);
    await reaches(page, 'error', 5000);
    await line(page, 'up');
    return reaches(page, 'elsewhere', 12000);
  };
  check(await again('66', '2'), 'it happens again: the page says so');
  await type(page, '3');
  await reaches(page, 'saved', 8000);
  await next(page);
  await page.locator('[data-secure-nav="previous"]:enabled').waitFor({ timeout: 8000 }).catch(() => {});
  check(await server(page) === '47123' && await page.locator('[data-secure-nav="previous"]').isEnabled() && await page.getByRole('alert').filter({ hasText: ELSEWHERE }).count() === 0, 'changed and saved: Next goes on at once', String(await server(page)));
  await page.locator('[data-secure-nav="previous"]').click();
  await page.waitForFunction(() => document.querySelector('main math-field')?.value === '47123', null, { timeout: 8000 }).catch(() => {});
  await again('77', '4');
  await next(page);
  check(await page.getByRole('alert').filter({ hasText: ELSEWHERE }).waitFor({ timeout: 8000 }).then(() => true).catch(() => false) && await server(page) === '77', 'and once more: the student is told again on leaving', String(await server(page)));
  await page.close();
  page = await newerHere();
  await page.evaluate(() => window.__secureHarness.proctor('lock'));
  await page.waitForTimeout(1000);
  await next(page);
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.__secureHarness.proctor('unlock'));
  await page.waitForFunction(() => document.querySelector('main math-field')?.value !== undefined && document.querySelector('[data-secure-save-state]'), null, { timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(6000);
  check(await box(page) === '47' && await state(page) === 'elsewhere' && await server(page) === '55', 'paused and resumed in between: the same', JSON.stringify([await box(page), await state(page), await server(page)]));
  await page.close();
  // EVERY WAY OFF THE QUESTION WHILE THE PAGE IS STILL ASKING, by itself, whose answer the server holds. The reply takes 2.5 s.
  const told = (page) => page.getByRole('alert').filter({ hasText: ELSEWHERE }).waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  const asking = async (how) => {
    const asked = await newerHere();
    await asked.evaluate(() => { globalThis.__asked = 0; globalThis.__secureSandboxBeforeIssue = async () => { globalThis.__asked += 1; await new Promise((resolve) => { setTimeout(resolve, 2500); }); }; });
    if (how === 'online') await asked.evaluate(() => window.dispatchEvent(new Event('online')));
    await asked.waitForFunction(() => globalThis.__asked > 0, null, { timeout: 9000 });
    await asked.waitForTimeout(300);
    return asked;
  };
  for (const [name, off] of [
    ['Next', next],
    ['Review and submit', (at) => at.locator('[data-secure-nav="review"]').click()],
    ['the question list', async (at) => { await at.getByRole('button', { name: /Question 1 of/ }).click(); await at.locator('#secure-question-list button').nth(1).click(); }],
  ]) {
    page = await asking(name === 'Next' ? 'online' : 'by itself');
    await off(page);
    check(await told(page) && await box(page).catch(() => 'moved on') === '47', `still asking, then ${name}: the page stays and says it is not saved`, await box(page).catch(() => 'moved on'));
    await page.close();
  }
  page = await newerHere();
  await page.waitForSelector('[data-secure-save-state="elsewhere"]', { timeout: 12000 });
  await page.waitForTimeout(1000);
  await next(page);
  check(await told(page) && await box(page).catch(() => 'moved on') === '47', 'found by itself some time before: the first Next still stops', await box(page).catch(() => 'moved on'));
  await page.close();
  page = await newerHere();
  await page.evaluate(() => window.__secureHarness.remount());
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-save-state="elsewhere"]', { timeout: 12000 });
  await next(page);
  check(await told(page) && await box(page).catch(() => 'moved on') === '47', 'loaded again: the first Next stops', await box(page).catch(() => 'moved on'));
  await next(page);
  await page.locator('[data-secure-nav="previous"]:enabled').waitFor({ timeout: 8000 });
  check(await server(page) === '55', 'and the second goes on');
  await page.close();
  // Time runs out on it: the finished screen says so.
  page = await open('timeout');
  await page.locator('main math-field').first().waitFor({ timeout: 5000 });
  await line(page, 'down');
  await type(page, '4');
  await reaches(page, 'error', 3000);
  await page.evaluate(async () => { globalThis.__line = 'up'; await window.__secureHarness.saveDraft(0, { answer: '55' }); window.dispatchEvent(new Event('online')); });
  await page.waitForSelector('[data-secure-finished="time_expired"]', { timeout: 20000 });
  check(/Your last answer may not have reached MathMaster in time\. Tell your teacher\./.test(await page.locator('[data-secure-finished] p').first().innerText()), 'time runs out on it: the finished screen says so', await page.locator('[data-secure-finished] p').first().innerText());
  await page.close();
}
// THE PAGE IS LOADED AGAIN on an answer that was not saved. The server holds an older draft of the page before: not another device's.
{
  const page = await open('timeout', { minutes: 5 });
  await page.locator('main math-field').first().waitFor({ timeout: 20000 });
  await type(page, '4');
  await reaches(page, 'saved', 8000);
  const older = await page.evaluate(() => window.__secureHarness.draftHeld(0));
  await line(page, 'down');
  await type(page, '7');
  await reaches(page, 'error', 5000);
  await page.evaluate(() => window.__secureHarness.remount());
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.locator('main math-field').first().waitFor({ timeout: 20000 });
  check(await reaches(page, 'error', 8000), 'loaded again with the line down: still not saved');
  const copy = await page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((key) => key.startsWith(`mm-secure-draft:${window.__secureHarness.sessionId}:`)))).seen);
  check(copy.openedWith === `${older.draftWriter}:${older.draftRevision}` && copy.writer !== older.draftWriter, 'the copy on the device now carries this page and what it saw', JSON.stringify([older, copy]));
  await line(page, 'up');
  check(await reaches(page, 'saved', 15000) && await server(page) === '47', 'loaded again: the unsaved answer still gets through', String(await server(page)));
  const carried = await page.evaluate(() => globalThis.__carried);
  check(Boolean(older?.draftWriter) && carried?.draftWriter === older.draftWriter && carried.draftRevision === older.draftRevision, 'and it carries which draft the server held', JSON.stringify([older, carried]));
  await page.close();
}
// NOTHING IS SENT ONCE THE TEST IS TURNED IN, OR ITS SCREEN IS GONE.
const quiet = async (page, seconds) => {
  const before = await tries(page);
  await line(page, 'up');
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.waitForTimeout(seconds * 1000);
  return (await tries(page)) - before;
};
{
  const page = await open('timeout', { minutes: 5 });
  await page.locator('main math-field').first().waitFor({ timeout: 20000 });
  await line(page, 'down');
  await type(page, '4');
  check(await reaches(page, 'error', 5000), 'before a teacher turns it in: a save has failed');
  await page.evaluate(() => window.__secureHarness.proctor('forceSubmit'));
  await page.waitForSelector('[data-secure-finished="force_submitted"]', { timeout: 45000 });
  check(await quiet(page, 8) === 0, 'turned in: an answer still waiting is not sent again');
  await page.evaluate(() => window.__secureHarness.unmount());
  check(await quiet(page, 8) === 0, 'and nothing after its screen is gone');
  await page.close();
}
{
  const page = await open('timeout', { minutes: 5 });
  await page.locator('main math-field').first().waitFor({ timeout: 20000 });
  await line(page, 'down');
  await type(page, '4');
  await reaches(page, 'error', 5000);
  await page.evaluate(() => window.__secureHarness.unmount());
  check(await quiet(page, 8) === 0, 'the screen goes while a retry is waiting: it is not sent');
  await page.close();
}
{
  const page = await open('timeout', { minutes: 5 });
  await page.locator('main math-field').first().waitFor({ timeout: 20000 });
  await line(page, 'hanging');
  await type(page, '4');
  await page.waitForTimeout(1500);
  await type(page, '7');
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__secureHarness.unmount());
  check(await quiet(page, 14) === 0, 'the screen goes with a newer answer waiting behind a request that hangs: it is not sent');
  await page.close();
}
{
  const page = await open('timeout');
  await page.locator('main math-field').first().waitFor({ timeout: 5000 });
  const overBy = () => page.evaluate(async () => Date.now() - (await window.__secureHarness.list()).sessions.find((s) => s.examSessionId === window.__secureHarness.sessionId).expiresAt);
  // Typed in the last seconds of a Test of six: turning it in then waits for this save, which hangs.
  while (await overBy() < -3300) await page.waitForTimeout(100);
  await line(page, 'hanging');
  await type(page, '4');
  while (await overBy() < 1500) await page.waitForTimeout(200);
  check(await tries(page) > 0, 'time runs out while a save hangs');
  await page.evaluate(() => window.__secureHarness.unmount());
  await page.waitForTimeout(16000);
  check(await page.evaluate(async () => (await window.__secureHarness.list()).sessions.find((s) => s.examSessionId === window.__secureHarness.sessionId)?.status) === 'in_progress', 'the screen goes as time runs out behind a request that hangs: the page does not turn the Test in afterwards');
  await page.close();
}
{
  const page = await open('timeout');
  await page.locator('main math-field').first().waitFor({ timeout: 5000 });
  // Turning it in fails after 3 seconds, and the page then asks for the Test again.
  await page.evaluate(() => {
    globalThis.__starts = 0; globalThis.__finals = 0; globalThis.__secureSandboxStarted = () => { globalThis.__starts += 1; };
    globalThis.__secureSandboxBeforeFinalize = async (mockError) => { globalThis.__finals += 1; await new Promise((resolve) => { setTimeout(resolve, 3000); }); throw mockError('unavailable', 'The sandbox is out of reach.'); };
  });
  await page.waitForFunction(() => globalThis.__finals > 0, null, { timeout: 20000 });
  await page.evaluate(() => { window.__secureHarness.unmount(); globalThis.__starts = 0; globalThis.__finals = 0; });
  await page.waitForTimeout(12000);
  check(await page.evaluate(() => globalThis.__starts) === 0, 'the screen goes while turning in fails: the page does not ask for the Test again');
  check(await page.evaluate(() => globalThis.__finals) === 0, 'nor try to turn it in again');
  await page.close();
}
await browser.close();
console.log(failures ? `${failures} finding(s)` : 'No findings');
process.exit(failures ? 1 : 0);
