/*
 * THE NEW TEACHER VIEW'S BOXES ARE 16px ON AN IPHONE, SO A TAP DOES NOT ZOOM THE PAGE, AND AS THEY WERE ON AN IPAD.
 *
 * Chromium under each device's name, one window size: the name alone decides. That Safari then does not zoom is not
 * tested here: no Safari is.
 *
 *   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
 *   node tests/browser/teacherWorkflow/newTeacherViewPhoneBoxes.mjs
 */
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SAFARI = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const DEVICES = { iPhone: `Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) ${SAFARI}`, iPad: `Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) ${SAFARI}` };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
const findings = [];
await Promise.all(Object.entries(DEVICES).map(async ([device, userAgent]) => {
  const context = await newSchoolContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, userAgent });
  await context.addInitScript(() => { try { window.localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'); } catch { /* not remembered */ } });
  const page = await context.newPage();
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&p3Over=1`, { waitUntil: 'load' });
  await page.locator('.tn-rail__item[data-place="class"]:visible').first().click({ timeout: 60_000 });
  await page.locator('.tn-tab', { hasText: 'Conduct' }).click();
  await page.locator('input[type="search"]').first().waitFor({ timeout: 20_000 });
  const boxes = await page.evaluate(() => [...document.querySelectorAll('select, textarea, input:not([type="checkbox"], [type="radio"])')].filter((box) => box.checkVisibility()).map((box) => [box.className, parseFloat(getComputedStyle(box).fontSize)]));
  console.log(device, JSON.stringify(boxes));
  if (boxes.length < 3) findings.push(`${device}: ${boxes.length} boxes, fewer than Conduct has`);
  for (const [name, size] of boxes) if (device === 'iPhone' ? size < 16 : size >= 16) findings.push(`${device}: ${name} is ${size}px`);
  await context.close();
}));
await browser.close();
findings.forEach((line) => console.log(`FAIL ${line}`));
console.log(`${findings.length} findings`);
process.exit(findings.length ? 1 : 0);
