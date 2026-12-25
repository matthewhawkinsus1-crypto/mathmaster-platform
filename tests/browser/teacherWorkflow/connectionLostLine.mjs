// THE LINE UNDER A QUESTION WHEN MATHMASTER CANNOT BE REACHED (polish walk row 233).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs --host 127.0.0.1 --port 5391 --strictPort &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5391 node tests/browser/teacherWorkflow/connectionLostLine.mjs
//
// A student in classwork; every call to the server fails, as with the Wi-Fi down. The line says so in plain words, with
// no code word, and goes once the server answers. `firebase/*` is an in-memory fake. Exit 1 on any finding.
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SCREENSHOT_DIR || '';
const SCENARIO = 'd7=1&p3StartMin=20&p3EndMin=30&questions=real';
const WORDS = 'MathMaster can’t be reached right now. Check your connection.';
const findings = [];
const browser = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.PLAYWRIGHT_MODULE ? {} : { executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' }) });
for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  const context = await newSchoolContext(browser, { viewport, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const at = `${viewport.width}:`;
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&${SCENARIO}`, { timeout: 180_000 });
  await page.getByText(/IN SESSION NOW/i).first().waitFor({ state: 'attached', timeout: 90_000 });
  await page.goto(`${ORIGIN}/assignments/a-today/classwork/1?${SCENARIO}&as=student&studentId=910007`, { timeout: 180_000 });
  await page.locator('.mathmaster-assignment-unified-nav').first().waitFor({ timeout: 90_000 });
  const line = page.locator('.mathmaster-question-stage-status p[role="status"]');
  const fail = (times) => page.evaluate((count) => {
    window.__mmHarness.failCallables = { reportStudentDeviceQueue: count, ingestStudentSubmissions: count };
    window.dispatchEvent(new Event('online')); // the app reports its queue again
  }, times);
  await page.waitForTimeout(1500);
  if (await line.count()) findings.push(`${at} the line shows while the server answers: ${await line.innerText()}`);
  await fail(1000);
  // A wrong answer, sent with the connection down.
  await page.locator('math-field').first().click();
  await page.keyboard.type('5', { delay: 40 });
  await page.getByRole('button', { name: /^Submit/ }).first().click();
  await line.waitFor({ timeout: 30_000 }).catch(() => {});
  const said = await line.count() ? (await line.innerText()).trim() : '(nothing)';
  if (said !== WORDS) findings.push(`${at} ${said}`);
  if (/callable|internal|unavailable/i.test(await page.locator('.mathmaster-question-stage-status').innerText())) findings.push(`${at} a code word is shown`);
  await line.scrollIntoViewIfNeeded().catch(() => {});
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/classwork-${viewport.width}.png` });
  await fail(0);
  await line.waitFor({ state: 'detached', timeout: 40_000 }).catch(() => findings.push(`${at} the line stays after the server answers`));
  await context.close();
}
await browser.close();
console.log(findings.length ? `${findings.length} finding(s):\n  ${findings.join('\n  ')}` : 'The line is in plain words, and goes when the server answers.');
process.exit(findings.length ? 1 : 0);
