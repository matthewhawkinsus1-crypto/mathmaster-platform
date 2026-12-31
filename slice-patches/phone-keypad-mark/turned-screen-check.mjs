// THE NUMBER KEYPAD AFTER A SMALL TABLET IS TURNED (scratch driver, a BUILT site of the teacher harness).
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const BOX = 'input[data-mm-number-entry]:visible, input[type="number"]:visible, input[data-mathmaster-mobile-keypad="true"]:visible';
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
let failed = 0;
const check = (ok, label, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`); if (!ok) failed += 1; };
for (const [name, upright, wide] of [['tablet 768x1024', { width: 768, height: 1024 }, { width: 1024, height: 768 }], ['phone 390x844', { width: 390, height: 844 }, { width: 844, height: 390 }]]) {
  const context = await newSchoolContext(browser, { viewport: upright, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: '910004', questions: 'systems', p3StartMin: '40' });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 60000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click();
  await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  const navigator = page.locator('.mathmaster-focus-view-button');
  if (await navigator.count() && /show progress/i.test(await navigator.innerText())) await navigator.click();
  await page.waitForTimeout(400);
  await page.locator('.mathmaster-section-tab', { hasText: 'Practice' }).first().click();
  await page.waitForTimeout(500);
  await page.locator('.mathmaster-question-number', { hasText: /^1$/ }).first().click();
  await page.waitForTimeout(1500);
  const opens = async () => {
    const box = page.locator(`.mathmaster-question-stage input:is(${BOX.split(', ').map((one) => one.replace(/^input/, '').replace(':visible', '')).join(', ')}):visible`).first();
    await page.evaluate(() => document.activeElement?.blur());
    await page.waitForTimeout(300);
    await box.tap();
    await page.waitForTimeout(500);
    const open = await page.evaluate(() => document.documentElement.dataset.mobileKeypadOpen === 'true');
    const type = await box.getAttribute('type');
    const mode = await box.getAttribute('inputmode');
    return { open, detail: `type ${type}, inputmode ${mode}` };
  };
  const first = await opens();
  check(first.open, `${name}: the keypad opens on a number box`, first.detail);
  await page.screenshot({ path: `${process.env.SHOTS || 'tests/browser/artifacts/turned'}/${name.split(' ')[0]}-1.png` });
  await page.locator('.mathmaster-mobile-numeric-keypad button', { hasText: /^(Done|Enter)/ }).first().tap();
  await page.waitForTimeout(400);
  check(!(await page.evaluate(() => document.documentElement.dataset.mobileKeypadOpen === 'true')), `${name}: Done closes it`);
  await page.setViewportSize(wide);
  await page.waitForTimeout(1200);
  await page.setViewportSize(upright);
  await page.waitForTimeout(1200);
  const again = await opens();
  check(again.open, `${name}: and again after the screen is turned and turned back`, again.detail);
  await page.screenshot({ path: `${process.env.SHOTS || 'tests/browser/artifacts/turned'}/${name.split(' ')[0]}-2.png` });
  await context.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
