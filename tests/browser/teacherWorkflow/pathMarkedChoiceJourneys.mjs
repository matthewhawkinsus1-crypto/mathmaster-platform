// A CHOICE MARKED WRONG DOES NOT CARRY A TICK (polish walk, row 498), on the
// real My Math Path player with a made-up question (pathMarkedChoiceMain.jsx).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/pathMarkedChoiceJourneys.mjs
//
// The ✓ on a choice means "this is the one you chose". It stayed when the
// answer was marked wrong, beside "Not yet. Try again.", and read as "right".
// At three widths, light and dark:
//
//   chosen      ✓ on the card chosen, before anything is checked
//   wrong       ✗ on it, a red edge, and the group says it is not valid
//   changed     another card chosen has a ✓: it has not been checked
//   right       ✓ on the right one
//   closed      a last miss: ✗ stays on the choice, over the worked solution
//   two boxes   a right choice beside a wrong number keeps its ✓
//   lost send   a second answer that never reached the server is not marked
//   refreshed   a choice brought back after a refresh, checked untouched: ✗ too
//
// Exits non-zero on any failure. Pictures: SHOTS, or tests/browser/artifacts/pathMarkedChoice.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || path.join(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/pathMarkedChoice');
mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const SCREENS = [
  { name: 'desktop', theme: 'light', viewport: { width: 1366, height: 900 } },
  { name: 'desktop-dark', theme: 'dark', viewport: { width: 1366, height: 900 } },
  { name: 'tablet', theme: 'light', viewport: { width: 800, height: 900 } },
  { name: 'phone', theme: 'light', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

for (const { name, theme, ...device } of SCREENS) {
  const context = await browser.newContext(device);
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  const open = async (query = '') => {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/pathMarkedChoice.html?theme=${theme}${query}`, { waitUntil: 'networkidle' });
    await page.getByRole('radio').first().waitFor({ timeout: 60000 });
  };
  // What each card shows, A to C: ✓, ✗ or nothing.
  const marks = async () => (await page.getByRole('radio').evaluateAll((cards) => cards.map((card) => card.innerText.match(/[✓✗]/)?.[0] || '-'))).join('');
  const pick = async (index) => { await page.getByRole('radio').nth(index).click(); await page.waitForTimeout(150); };
  const send = async () => { await page.getByRole('button', { name: 'Check my answer' }).click(); await page.waitForTimeout(400); };
  const says = async (want, label) => { const now = await marks(); check(now === want, `${name}: ${label}`, `${now}, not ${want}`); };

  await open();
  await pick(0);
  await says('✓--', 'the card chosen has a ✓');
  await send();
  await says('✗--', 'marked wrong, it has a ✗');
  check(await page.getByRole('radiogroup').getAttribute('aria-invalid') === 'true', `${name}: and the group says so to a screen reader`);
  await pick(2);
  await says('--✓', 'another card chosen has not been checked: ✓');
  check(await page.getByRole('radiogroup').getAttribute('aria-invalid') === null, `${name}: and the group no longer says it is wrong`);
  await pick(0);
  await send();
  await says('✗--', 'closed on a miss, the ✗ stays');
  check(/The answer is/.test(await page.locator('body').innerText()), `${name}: over the worked solution`);
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `path-marked-choice-${name}.png`), fullPage: true });

  await open();
  await pick(1);
  await send();
  await says('-✓-', 'the right one keeps its ✓');

  await open('&parts=2');
  await pick(1);
  const box = page.locator('math-field').first();
  await box.click();
  await page.keyboard.type('4');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(200);
  await send();
  check(/Try again/.test(await page.locator('body').innerText()), `${name}: a wrong number beside a right choice is a miss`);
  await says('-✓-', 'and the right choice keeps its ✓');

  await open('&send=fails');
  await pick(0);
  await send();
  await pick(2);
  await send();
  await says('--✓', 'an answer that never reached the server is not marked');

  await open('&keep=1');
  await pick(0);
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('radio').first().waitFor({ timeout: 60000 });
  await says('✓--', 'after a refresh the choice is there again, not checked');
  await send();
  await says('✗--', 'checked untouched and wrong, it has a ✗');
  await pick(1);
  await send();
  await says('-✓-', 'and the right one then chosen has a ✓');
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nA marked choice: all checks pass.');
