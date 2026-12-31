// Paper does not follow the screen's theme: what prints from the dark theme is
// what prints from the light one, dark ink on white.
//
//   - Print / Answer Key: the pages in the downloaded PDF are the same picture
//     in both themes, and the title is dark ink
//   - a screen printed from the browser (a teacher's home and students; a
//     student's home, Math Path and rewards) has the same text and background
//     colors in both themes
//
// In the real App, on a laptop. HOW TO RUN: as liveTileMath.mjs, with
// TEACHER_HARNESS_ORIGIN on the teacherWorkflow server.
// SCREENSHOTS=<folder> writes pictures.
import { readFile, writeFile } from 'node:fs/promises';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const APP = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=`;
const findings = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) findings.push(label);
};
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : { args: ['--no-sandbox'] });
const open = async (as, colorScheme) => {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 900 }, colorScheme, reducedMotion: 'reduce', acceptDownloads: true });
  await context.route('**/*', (route) => (/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(route.request().url()) || !/^https?:/.test(route.request().url()) ? route.continue() : route.abort()));
  const page = await context.newPage();
  await page.goto(APP + as, { timeout: 180_000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180_000 });
  await page.waitForTimeout(1500);
  return page;
};
const press = async (page, name) => {
  await page.getByText(name, { exact: true }).first().evaluate((node) => node.click());
  await page.waitForTimeout(2500);
};

// The pages of a PDF this app writes: each is one JPEG.
const pdfPages = (bytes) => {
  const text = bytes.toString('latin1');
  return [...text.matchAll(/\/Filter \/DCTDecode \/Length (\d+) >>\nstream\n/g)].map((match) => {
    const start = match.index + match[0].length;
    return bytes.subarray(start, start + Number(match[1]));
  });
};
const answerKey = async (theme) => {
  const page = await open('teacher', theme);
  await press(page, 'Assignments');
  await page.getByRole('button', { name: /^More actions for/ }).first().click();
  await page.getByRole('menuitem', { name: 'Print / Answer Key' }).first().click();
  const dialog = page.getByRole('dialog').last();
  await dialog.getByText('Answer Key', { exact: true }).first().click();
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 120_000 }), dialog.getByRole('button', { name: 'Export Answer Key' }).click()]);
  const pages = pdfPages(await readFile(await download.path()));
  if (process.env.SCREENSHOTS) await writeFile(`${process.env.SCREENSHOTS}/worksheet-${theme}.jpg`, pages[0]);
  // The title's band (68 to 96 px down a page 816 px wide): its darkest ink.
  const ink = await page.evaluate(async (base64) => {
    const image = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${base64}`)).blob());
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const scale = image.width / 816;
    const { data } = context.getImageData(50 * scale, 68 * scale, 700 * scale, 28 * scale);
    let darkest = 255;
    for (let i = 0; i < data.length; i += 4) darkest = Math.min(darkest, Math.max(data[i], data[i + 1], data[i + 2]));
    return darkest;
  }, pages[0].toString('base64'));
  await page.context().close();
  return { pages, ink };
};
const dark = await answerKey('dark');
const light = await answerKey('light');
check(dark.pages.length > 0 && light.ink < 90, 'the answer key downloads, and its title is found', `${dark.pages.length} page(s), darkest ink ${light.ink}`);
check(dark.ink < 90, 'from the dark theme, the printed title is dark ink', `darkest ink ${dark.ink} of 255`);
check(dark.pages.length === light.pages.length && dark.pages.every((bytes, index) => bytes.equals(light.pages[index])), 'every page is the same picture in both themes');

const REWARDS = 'Open My Rewards';

// A screen, as its print would color it. Digits are left out: a clock moves.
const printed = async (as, steps, theme) => {
  const page = await open(as, theme);
  // A Practice Pass, so that this student's Home has My Rewards on it.
  if (steps.includes(REWARDS)) {
    await page.evaluate(() => window.__mmHarnessStore.set('rewardGrants/print-pass', {
      studentId: '910002', classId: 'c-alg2-p3', rewardCode: 'practicePass', status: 'available', awardedAt: Date.now(),
    }));
    await page.getByText(REWARDS, { exact: true }).first().waitFor({ timeout: 30_000 });
  }
  for (const step of steps) await press(page, step);
  await page.emulateMedia({ media: 'print', colorScheme: theme, reducedMotion: 'reduce' });
  await page.waitForTimeout(1500);
  const seen = await page.evaluate(() => [...document.querySelectorAll('*')].filter((node) => node.offsetWidth).map((node) => {
    const style = getComputedStyle(node);
    const own = [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.data).join(' ').replace(/\d+/g, '#').trim().slice(0, 40);
    return `${node.tagName} "${own}" ${style.color} on ${style.backgroundColor}`;
  }));
  if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/${as.slice(0, 7)}-${steps.join('') || 'home'}-${theme}.png` });
  const shown = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.context().close();
  return { seen, theme: shown };
};
const STUDENT = 'student&studentId=910002';
for (const [as, steps, name] of [['teacher', [], "a teacher's home"], ['teacher', ['Students'], "a teacher's students"], [STUDENT, [], "a student's home"], [STUDENT, ['My Math Path'], "a student's Math Path"], [STUDENT, [REWARDS], "a student's rewards"]]) {
  const inDark = await printed(as, steps, 'dark');
  const inLight = await printed(as, steps, 'light');
  const paper = new Set(inLight.seen);
  const own = [...new Set(inDark.seen.filter((line) => !paper.has(line)))];
  check(inDark.theme === 'dark' && inLight.theme === 'light' && inDark.seen.length > 30 && own.length === 0, `${name} prints in the same colors from both themes`, own.slice(0, 3).join('; '));
}
await browser.close();
if (findings.length) { console.log(`\n${findings.length} finding(s)`); process.exit(1); }
console.log('\nPaper is dark ink on white from either theme.');
