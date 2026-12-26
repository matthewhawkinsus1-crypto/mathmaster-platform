// THE TIME WARNING OF A SECURE TEST, AFTER THE TEACHER ADDS TIME, in a real browser (1366x768).
//
//   node tests/browser/secureTimeWarningAddedTime.mjs
//   SECURE_WARNING_SHOTS=/some/dir …   # where pictures go; none are taken without it
//
// The real Test screen on the real service's MOCK_LOCAL sandbox, on the page secureExamNavigation.mjs drives
// (?scenario=backtrack: a Test of 30 minutes). The page's clock is moved on, and "+5 min" is the teacher's own action.
// The student's screen hears of it at its next look, every half minute. Then a practice test whose module 1 runs out. It opens nothing but this machine, and stops if
// the page is not the sandbox. Exits 1 on any finding.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SHOTS = process.env.SECURE_WARNING_SHOTS || '';
const PORT = 5249;
const ORIGIN = `http://localhost:${PORT}`;
const server = spawn('npx', ['vite', '--config', 'tests/browser/secureExamNavigation.vite.config.mjs', '--port', String(PORT), '--strictPort'], {
  cwd: repo, env: { ...process.env, VITE_MATHMASTER_EXECUTION_MODE: 'mockLocal' }, stdio: 'ignore', detached: true,
});
process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
for (let attempt = 0; attempt < 120; attempt += 1) {
  try { if ((await fetch(ORIGIN)).status < 500) break; } catch { /* not up yet */ }
  await new Promise((resolve) => { setTimeout(resolve, 500); });
}

let failures = 0;
const check = (ok, name, detail = '') => { if (!ok) failures += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `: ${detail}`}`); };
const browser = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] });
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: SHOTS ? 2 : 1, serviceWorkers: 'block' });
await context.route((url) => /^(https?|wss?):$/.test(url.protocol) && url.origin !== ORIGIN, (route) => route.abort());
let page;
const open = async (scenario) => {
  await page?.close();
  page = await context.newPage();
  await page.clock.install();
  await page.goto(`${ORIGIN}/tests/browser/secureExamNavigation.html?scenario=${scenario}`, { timeout: 180000 });
  await page.waitForFunction(() => window.__secureHarness?.ready === true, null, { timeout: 60000 });
  if (await page.evaluate(() => window.__secureHarness.mode) !== 'mockLocal') throw new Error('Refused: this page is not the sandbox.');
};
await open('backtrack');
await page.getByRole('button', { name: 'Start Test' }).click();
await page.locator('main fieldset, main math-field').first().waitFor({ timeout: 20000 });

const deadline = () => page.evaluate(async () => Number((await window.__secureHarness.session()).expiresAt));
const leave = async (seconds) => {
  const now = await page.evaluate(() => Date.now());
  await page.clock.fastForward(Math.max(0, await deadline() - seconds * 1000 - now));
  await page.clock.runFor(1000);
};
// The clock, the words on the screen, and the words a screen reader is given. The last two must agree.
const header = () => page.locator('header[data-secure-exam-header]').evaluate((element) => ({
  clock: element.querySelector('[data-secure-timer]').textContent,
  seen: element.querySelector('[data-secure-time-warning]')?.textContent.replace('⏰', '').trim() || '',
  heard: element.querySelector('[role="alert"]').textContent.trim(),
}));
const secondsOn = (clock) => clock.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
const says = async (words, name) => {
  const now = await header();
  const ok = words ? now.seen.startsWith(`${words} on this test.`) && now.heard === now.seen : !now.seen && !now.heard;
  check(ok, name, JSON.stringify(now));
};
const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); };
/** The teacher presses "+5 min". The student's screen shows it within half a minute. */
const addFiveMinutes = async () => {
  await page.evaluate(() => window.__secureHarness.proctor('extendTime', { minutes: 5 }));
  for (let second = 0; second < 32 && secondsOn((await header()).clock) <= 120; second += 1) await page.clock.runFor(1000);
  await page.clock.runFor(2000);
  check(secondsOn((await header()).clock) > 240, 'the clock shows the added time', (await header()).clock);
};

await leave(119);
await says('2 minutes left', 'at 2 minutes the warning is said');
await addFiveMinutes();
await shot('after-added-time');
await says('', 'time is added: the 2-minute warning goes');
await leave(125);
await says('', 'nothing is said until the new end is near');
await leave(119);
await says('2 minutes left', 'the new end has its own 2-minute warning');
await leave(29);
await says('30 seconds left', 'and its own 30-second warning');
await addFiveMinutes();
await says('', 'time is added again: the 30-second warning goes');
await leave(119);
await says('2 minutes left', 'the third end has a 2-minute warning');
await leave(29);
await says('30 seconds left', 'and a 30-second warning');

// A practice test with two modules: module 1's own time runs out first, and the test goes on.
await open('practice');
await page.getByRole('button', { name: /^Start/ }).first().click();
await page.getByRole('button', { name: /^Start/ }).first().click();
await page.locator('header[data-secure-exam-header]').waitFor({ timeout: 20000 });
const left = secondsOn((await header()).clock.replace(/^\D*1 · /, ''));
await page.clock.fastForward((left - 29) * 1000);
await page.clock.runFor(1000);
const nearModuleEnd = await header();
check(/30 seconds left of module 1's time\.$/.test(nearModuleEnd.seen), "module 1's own end has its warning", JSON.stringify(nearModuleEnd));
await page.clock.runFor(32000);
check(secondsOn((await header()).clock) > 120, "then the clock shows the test's own time", (await header()).clock);
await shot('after-module-1');
await says('', "and module 1's warning goes");

await browser.close();
console.log(failures ? `${failures} finding(s)` : 'No findings');
process.exit(failures ? 1 : 0);
