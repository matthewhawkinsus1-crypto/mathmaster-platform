// THE STUDENT MENU HAS ONE LOOK, AND BLUE MARKS WHERE YOU ARE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/oneColourMenuJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Six menu buttons were six solid colours that meant nothing, and outshone the
// page's one main button. Here, on each student page, in light and dark: every
// place but the current one looks the same, none is a solid block of color, the
// current one stands apart, and each name can be read (4.5 to 1).
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);

const STUDENT = '910002';
const read = (page) => page.evaluate(() => {
  const rgb = (text) => (text.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const light = (color) => { const [r, g, b] = rgb(color).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const surface = getComputedStyle(document.documentElement).getPropertyValue('--mm-surface').trim();
  return [...document.querySelectorAll('.mm-student-nav > a')].filter((node) => node.offsetParent).map((node) => {
    const style = getComputedStyle(node);
    return { name: node.firstChild.textContent, current: node.getAttribute('aria-current') === 'page', look: `${style.backgroundColor} ${style.color} ${style.borderColor}`, ratio: ratio(style.backgroundColor, style.color), surface };
  });
});
for (const [label, width, height] of [['laptop', 1366, 768], ['tablet', 820, 1180], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1&as=student&studentId=${STUDENT}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText(/Welcome,/).first().waitFor({ timeout: 90000 });
  for (const place of ['Home', 'Assignments', 'Grades', 'My Rewards', 'My Math Path', 'Tests & Exams']) {
    const link = page.locator('.mm-student-nav > a').filter({ hasText: place }).first();
    if (place !== 'Home') {
      if (!(await link.isVisible())) await page.locator('.mm-student-nav__more').first().click();
      await link.click();
    }
    await page.locator('.mm-student-nav > a[aria-current="page"]').filter({ hasText: place }).first().waitFor({ timeout: 60000 });
    const more = page.locator('.mm-student-nav__more').first();
    if (await more.isVisible() && await more.getAttribute('aria-expanded') !== 'true') await more.click();
    for (const theme of ['light', 'dark']) {
      await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
      await page.waitForTimeout(400);
      const links = await read(page);
      const others = links.filter((entry) => !entry.current);
      const looks = new Set(others.map((entry) => entry.look));
      const here = links.filter((entry) => entry.current);
      check(links.length === 6 && looks.size === 1, `${label}, ${place}, ${theme}: the other five look the same`, `${links.length} links, ${looks.size} looks`);
      check(here.length === 1 && here[0].name === place && !looks.has(here[0].look), `${label}, ${place}, ${theme}: ${place} stands apart`, JSON.stringify(here));
      check(links.every((entry) => entry.ratio >= 4.5), `${label}, ${place}, ${theme}: each name can be read`, links.map((entry) => `${entry.name} ${entry.ratio.toFixed(1)}`).join(', '));
      if (place === 'Home' || place === 'Grades') await shot(page, `menu-${place}-${theme}-${label}`);
    }
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nOne look for the menu, and blue for where the student is.');
