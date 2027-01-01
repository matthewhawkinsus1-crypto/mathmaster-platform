/*
 * THE WORKED EXAMPLE'S TITLE AND ITS CLOSE BUTTON, WITH THE TEXT TWICE AS LARGE ON A PHONE.
 *
 * "Skip to my question" could not give way, and the title could shrink to nothing: at 200% text its words ran on under the
 * button, and at 320px the button left the screen. In today's student view and in the new one:
 *   1. the title's words and the button do not touch each other;
 *   2. both are whole, inside the sheet and the screen, and the button is 44px or more;
 *   3. at the usual text size on a laptop the button stays beside the title.
 *
 *   OUT_DIR=<dir> npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
 *   node scripts/serve-static-spa.mjs <dir> 5188 &
 *   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5188 node tests/browser/exampleHeaderLargeText.mjs [--view=new] [--sizes=320x640@200%,…] [--shots=<dir>]
 *
 * --view=new: a server of tests/browser/teacherWorkflow/newStudentView.vite.config.mjs, or a copy built with its define.
 */
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const { chromium } = await import('./guardedBrowser.mjs');
const option = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const NEW_VIEW = option('view') === 'new';
const APP = '/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&questions=room';
export const SIZES = Object.freeze(['320x640@200%', '320x640@150%', '320x640', '360x640@200%', '360x640', '390x844@200%', '390x844', '740x360@200%', '1366x768@200%', '1366x768']);

const readHeader = () => {
  const button = document.querySelector('[data-example-dialog] [data-support-sheet-close]');
  const header = button.closest('header');
  const title = header.querySelector('h2');
  const plain = ({ left, right, top, bottom }) => ({ left, right, top, bottom });
  const range = document.createRange();
  range.selectNodeContents(title);
  // The words, not the title's box: they can run on past it.
  const words = [...range.getClientRects()].map(plain);
  range.selectNodeContents(button);
  return { words, label: [...range.getClientRects()].map(plain), button: plain(button.getBoundingClientRect()), header: plain(header.getBoundingClientRect()), screen: window.innerWidth, sideways: header.scrollWidth - header.clientWidth };
};

export const headerProblems = ({ words, label, button, header, screen, sideways }, { beside = false } = {}) => {
  const problems = [];
  const crosses = (one, two) => Math.min(one.right, two.right) - Math.max(one.left, two.left) > 0.5 && Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top) > 0.5;
  const under = words.filter((line) => crosses(line, button));
  if (under.length) problems.push(`the button lies over ${under.length} of the title's ${words.length} lines`);
  const right = Math.min(screen, header.right);
  if (button.right > right + 0.5 || button.left < header.left - 0.5) problems.push(`the button is at ${Math.round(button.left)} to ${Math.round(button.right)} of ${Math.round(right)}`);
  if (words.some((line) => line.right > right + 0.5) || sideways > 1) problems.push('the title runs out of the header');
  if (label.some((line) => line.right > button.right + 0.5 || line.left < button.left - 0.5)) problems.push('the button\'s words leave the button');
  if (button.right - button.left < 44 || button.bottom - button.top < 43.5) problems.push('the button is smaller than 44px');
  if (beside && button.top >= Math.max(...words.map((line) => line.bottom))) problems.push('the button is no longer beside the title');
  return problems;
};

const run = async (browser, id) => {
  const [screen, scale = '100%'] = id.split('@');
  const [width, height] = screen.split('x').map(Number);
  const phone = width < 1000;
  const context = await newSchoolContext(browser, { viewport: { width, height }, isMobile: phone, hasTouch: phone });
  const page = await context.newPage();
  let problems;
  let read = null;
  try {
    // The browser's own text size, as a student sets it.
    const cdp = await context.newCDPSession(page);
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * parseInt(scale, 10) / 100), fixed: Math.round(13 * parseInt(scale, 10) / 100) } });
    await page.addInitScript(() => { window.__mmKeepExample = true; });
    await page.goto(ORIGIN + APP + (NEW_VIEW ? '&studentView=new' : ''), { timeout: 120_000 });
    // To the first Classwork question: Continue, or the new view's row on a phone, then the lesson's own button.
    const dialog = page.locator('[data-example-dialog] [data-worked-example-player]').first();
    const wayIn = page.locator('button, a').filter({ hasText: /^\s*(Continue|Start Warm-Up)|Elimination[^]*In progress/ }).filter({ visible: true }).first();
    for (let press = 0; press < 3 && !(await dialog.count()); press += 1) {
      await wayIn.or(dialog).first().waitFor({ timeout: 60_000 });
      if (!(await dialog.count())) await wayIn.evaluate((button) => button.click());
      await page.waitForTimeout(2500);
    }
    await dialog.waitFor({ timeout: 20_000 });
    await page.waitForTimeout(600);
    if (await page.evaluate(() => Boolean(document.documentElement.dataset.questionLayout)) !== NEW_VIEW) throw new Error(`this is not the ${NEW_VIEW ? 'new' : 'usual'} student view`);
    read = await page.evaluate(readHeader);
    problems = headerProblems(read, { beside: id === '1366x768' });
    if (option('shots')) await page.screenshot({ path: `${option('shots')}/${id.replace('%', '')}.png` });
  } catch (error) {
    problems = [`did not finish: ${String(error.message).split('\n')[0]}`];
  }
  await context.close().catch(() => {});
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${id.padEnd(14)} ${read ? `title ${read.words.length} lines, button ${Math.round(read.button.left)}-${Math.round(read.button.right)}, header ${Math.round(read.header.bottom - read.header.top)}px` : ''}${problems.length ? `: ${problems.join('; ')}` : ''}`);
  return problems.length === 0;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sizes = option('sizes')?.split(',') || SIZES;
  const browser = await chromium.launch();
  let failed = 0;
  for (const id of sizes) if (!(await run(browser, id))) failed += 1;
  await browser.close();
  console.log(`${sizes.length - failed} ok, ${failed} failed`);
  process.exitCode = failed || !sizes.length ? 1 : 0;
}
