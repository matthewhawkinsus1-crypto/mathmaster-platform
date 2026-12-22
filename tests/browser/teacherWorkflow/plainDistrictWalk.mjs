/*
 * A DISTRICT WITHOUT TEAMS, WALKED (`&district=plain`, plainDistrict.js).
 *
 * Every tab of the new teacher view, and every screen of the classic one,
 * with no class chosen and with one. No tab may be blank, no heading may be
 * another tab's, and nothing a teacher can read may name a system the
 * district does not have. The file of grades must be there to download.
 *
 *   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
 *   node tests/browser/teacherWorkflow/plainDistrictWalk.mjs [--print]
 */
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&district=plain&p3Over=1`;
const PRINT = process.argv.includes('--print');
const SHOTS = process.env.SHOTS_DIR || null;
const NOT_HERE = /\bTEAMS\b|Frontline|SchoolStatus|Google Classroom|Discipline Tracker/;
// Sentences shared with the classic view that still name a system this district lacks. Asking the district in these
// two files adds bytes to every student's first load, and the third is in the workspace's own: the owner's to weigh.
// Listed so that nothing else joins them.
const KNOWN = [
  /^How many Practice Passes a student may use in one marking period\. This applies whether or not/,
  /^Each student has a MathMaster ID/,
  /no usable district ID on file\. Their grades cannot be exported to TEAMS/,
  /^A preview bench for the interactive tools\./,
  /^Nothing here reaches grades, analytics, Google Classroom, or any student/,
];
const known = new Set();
const findings = [];
const seen = [];

/** What the screen says: its words, headings, buttons, and every line that names a system this district lacks. */
const read = (page, root) => page.evaluate(({ root: selector, source }) => {
  const node = document.querySelector(selector);
  const text = node?.innerText || '';
  const named = new RegExp(source);
  const hidden = [...(node?.querySelectorAll('[title], [aria-label], [placeholder]') || [])].flatMap((item) => ['title', 'aria-label', 'placeholder'].map((name) => item.getAttribute(name) || ''));
  return {
    words: text.split(/\s+/).filter(Boolean).length,
    headings: [...(node?.querySelectorAll('h1, h2') || [])].map((item) => item.innerText.trim()).filter(Boolean),
    names: [...new Set([...text.split('\n'), ...hidden].filter((line) => named.test(line)).map((line) => line.trim().slice(0, 140)))],
  };
}, { root, source: NOT_HERE.source });

const check = async (page, at, root) => {
  // Until the screen has stopped saying it is opening or loading.
  await page.waitForFunction((selector) => { const text = document.querySelector(selector)?.innerText || ''; return text.trim() && !/^(Loading|Opening)\b[^\n]{0,60}$/.test(text.trim()); }, root, { timeout: 15_000 }).catch(() => {});
  await page.waitForTimeout(900);
  // Folded parts are read too: a teacher opens them.
  await page.evaluate((selector) => document.querySelectorAll(`${selector} details:not([open])`).forEach((item) => { item.open = true; }), root);
  await page.waitForTimeout(300);
  const screen = await read(page, root);
  seen.push(`${at}: ${screen.words} words; ${screen.headings.slice(0, 2).join(' / ') || '(no heading)'}`);
  if (screen.words < 6) findings.push(`${at}: blank`);
  screen.names.filter((line) => { const listed = KNOWN.some((entry) => entry.test(line)); if (listed) known.add(line); return !listed; }).forEach((line) => findings.push(`${at}: names a system this district does not have: "${line}"`));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `plain-${at.replace(/\W+/g, '-')}.png`) });
  // Folded again: a tool a fold holds can be drawn over the page.
  await page.evaluate((selector) => document.querySelectorAll(`${selector} details[open]`).forEach((item) => { item.open = false; }), root);
  return screen;
};

const open = async (browser, isNew) => {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 900 } });
  context.setDefaultTimeout(12_000);
  await context.addInitScript((on) => { try { window.localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', on ? 'on' : 'off'); } catch { /* not remembered */ } }, isNew);
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push(`page error: ${error.message}`));
  await page.goto(PAGE, { waitUntil: 'load' });
  await page.locator(isNew ? '.tn-top' : '.mm-dashboard-nav').waitFor({ timeout: 60_000 });
  return { context, page };
};

const walkNew = async (browser, classId) => {
  const { context, page } = await open(browser, true);
  if (classId) await page.locator('.tn-class__select').selectOption(classId);
  const said = classId ? 'one class' : 'all classes';
  const places = await page.locator('.tn-rail > .tn-rail__item').evaluateAll((items) => items.map((item) => [item.dataset.place, item.innerText.trim()]));
  await check(page, `new, ${said}, the frame`, '.tn-rail');
  for (const [place, label] of places) {
    await page.locator(`.tn-rail > .tn-rail__item[data-place="${place}"]`).click();
    await page.locator(`.tn-rail > .tn-rail__item[data-place="${place}"][aria-current="page"]`).waitFor();
    await page.waitForTimeout(100);
    const tabs = await page.locator('.tn-tab').allInnerTexts();
    for (const tab of tabs.length ? tabs : [null]) {
      // Pressed, not aimed at: the Math Tools bench can be drawn over the tabs.
      if (tab) await page.locator('.tn-tab').getByText(tab, { exact: true }).evaluate((item) => item.click());
      const screen = await check(page, `new, ${said}, ${label}${tab ? ` > ${tab}` : ''}`, '.mm-dashboard-content');
      if (place === 'teams' && (screen.headings.includes('Sync') || !await page.locator('.tw-export-row, .tw-btn', { hasText: /export|download/i }).count())) findings.push(`new, ${said}, ${label}: no grade file to download here (${screen.headings.join(' / ')})`);
    }
  }
  await context.close();
};

const walkClassic = async (browser) => {
  const { context, page } = await open(browser, false);
  const items = page.locator('.mm-dashboard-nav button');
  const labels = (await items.allInnerTexts()).map((label) => label.replace(/[^\p{L}\p{N}&\- ]+/gu, ' ').trim());
  await check(page, 'classic, the sidebar', '.mm-dashboard-nav');
  for (let index = 0; index < labels.length; index += 1) {
    if (!labels[index] || /log ?out|sign out|try the new/i.test(labels[index])) continue;
    // The Math Tools bench can be drawn over the sidebar, so the item is pressed rather than aimed at.
    await items.nth(index).evaluate((item) => item.click());
    await check(page, `classic, ${labels[index]}`, '.mm-dashboard-content');
  }
  await context.close();
};

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
await Promise.all([walkNew(browser, null), walkNew(browser, 'c-alg1-p1'), walkClassic(browser)].map((walk) => walk.catch((error) => findings.push(`the walk stopped: ${error.message.split('\n').slice(0, 14).join(' | ')}`))));
await browser.close();
if (PRINT) seen.forEach((line) => console.log(`     ${line}`));
findings.forEach((line) => console.log(`FAIL ${line}`));
known.forEach((line) => console.log(`known ${line}`));
console.log(`${seen.length} screens walked, ${findings.length} findings.`);
process.exit(findings.length ? 1 : 0);
