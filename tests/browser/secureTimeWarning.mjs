// THE WARNING BEFORE A SECURE TEST'S TIME ENDS, in a real browser (1366x768).
//
//   node tests/browser/secureTimeWarning.mjs
//
// The real Test screen on the real service's MOCK_LOCAL sandbox, on the page
// secureExamNavigation.mjs drives (?scenario=backtrack: a Test of 30 minutes).
// The page's clock is moved on. Exits 1 on any finding.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5248;
const ORIGIN = `http://localhost:${PORT}`;
const LINE = 'When time ends, your test is turned in with the answers it has saved.';
const server = spawn('npx', ['vite', '--config', 'tests/browser/secureExamNavigation.vite.config.mjs', '--port', String(PORT), '--strictPort'], {
  cwd: repo, env: { ...process.env, VITE_MATHMASTER_EXECUTION_MODE: 'mockLocal' }, stdio: 'ignore', detached: true,
});
process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
for (let attempt = 0; attempt < 120; attempt += 1) {
  try { if ((await fetch(ORIGIN)).status < 500) break; } catch { /* not up yet */ }
  await new Promise((resolve) => { setTimeout(resolve, 500); });
}

let failures = 0;
const check = (ok, name, detail = '') => { if (!ok) failures += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? `: ${detail}` : ''}`); };
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' });
await context.route('**/*', (route) => (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(route.request().url()) || !/^https?:/.test(route.request().url()) ? route.continue() : route.abort()));
const page = await context.newPage();
await page.clock.install();
await page.goto(`${ORIGIN}/tests/browser/secureExamNavigation.html?scenario=backtrack`, { timeout: 180000 });
await page.waitForFunction(() => window.__secureHarness?.ready === true, null, { timeout: 60000 });
await page.getByRole('button', { name: 'Start Test' }).click();
await page.locator('main fieldset, main math-field').first().waitFor({ timeout: 20000 });
const endsAt = await page.evaluate(async () => Number((await window.__secureHarness.session()).expiresAt));
const leave = async (seconds) => {
  const now = await page.evaluate(() => Date.now());
  await page.clock.fastForward(Math.max(0, endsAt - seconds * 1000 - now));
  await page.clock.runFor(1000);
};
// The words on the screen, and the ones a screen reader is given.
const shown = () => page.locator('header[data-secure-exam-header]').locator('xpath=..').evaluate((element) => element.innerText.replace(/\s+/g, ' '));
await leave(125);
check(!(await shown()).includes('When time ends'), 'with more than 2 minutes left, nothing is said');
await leave(119);
let text = await shown();
check(text.includes(`2 minutes left on this test. ${LINE}`), 'at 2 minutes: the time left, and what happens to the answers', text.slice(0, 400));
await leave(29);
text = await shown();
check(text.includes(`30 seconds left on this test. ${LINE}`), 'at 30 seconds: the same words again', text.slice(0, 400));
await browser.close();
console.log(failures ? `${failures} finding(s)` : 'No findings');
process.exit(failures ? 1 : 0);
