// The browser checks of this lane's patches, at 1366x768 on made-up people. Red on main, green with the patches.
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &      (TEACHER_HARNESS_PORT for another port)
//   ORIGIN=http://127.0.0.1:5188 node slice-patches/polish-top-twenty/checks/check.mjs [ROW,ROW]
// Fonts: set FONTCONFIG_FILE to the full path of tests/browser/support/ciFonts.conf, and have a real node_modules in the
// checkout, not a link: through a link the dev server refuses the math fonts.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { guard } from './block.mjs';
import { newSchoolContext } from '../../../tests/browser/teacherWorkflow/schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
const only = process.argv[2]?.split(',');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost'] });

// Nothing here may call a real host: the browser gets no proxy and finds no other host, and each page's requests are
// aborted and logged (block.mjs, the Safari and Firefox lane's). Both are seen to refuse real Firebase hosts first.
const LOG = process.env.BLOCK_LOG || '/tmp/polish-top-twenty-blocked.jsonl';
const REAL = ['https://identitytoolkit.googleapis.com/v1/projects', 'https://firestore.googleapis.com/v1/projects/none', 'https://us-central1-none.cloudfunctions.net/none', 'https://securetoken.googleapis.com/v1/token', 'https://firebasestorage.googleapis.com/v0/b'];
for (const layer of ['no proxy, no other host', 'abort and log']) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  if (layer === 'abort and log') await guard(context, LOG);
  const blank = await context.newPage();
  await blank.goto(`${ORIGIN}/mathmaster-icon.svg`);
  for (const url of REAL) {
    const got = await blank.evaluate((address) => fetch(address, { mode: 'no-cors' }).then(() => 'REACHED', () => 'refused'), url);
    if (got !== 'refused') { console.log(`${layer}: ${url} was REACHED. No page is opened.`); await browser.close(); process.exit(9); }
  }
  console.log(`block seen working (${layer}): ${REAL.length} of ${REAL.length} real hosts refused`);
  await context.close();
}

const screen = async (page, name) => {
  await page.goto(`${ORIGIN}/slice-patches/polish-top-twenty/checks/screens.html?screen=${name}`);
  await page.locator('#root > *').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
};
const app = async (page, query = '') => {
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1${query}`);
  await page.getByRole('navigation').first().waitFor({ timeout: 45_000 });
  await page.waitForTimeout(1200);
};
const menu = (page, name) => page.locator('nav.mm-dashboard-nav').getByRole('button', { name: new RegExp(`${name}$`) }).first().click();
// Lowest ink of the text against where its box is cut, in pixels cut off.
const cutBelow = (locator) => locator.evaluate((element) => {
  const style = getComputedStyle(element);
  const context = document.createElement('canvas').getContext('2d');
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = context.measureText(element.textContent);
  const range = document.createRange(); range.selectNodeContents(element);
  const line = range.getBoundingClientRect();
  const baseline = line.top + (line.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  const ink = baseline + m.actualBoundingBoxDescent;
  return style.overflowY === 'visible' ? 0 : Math.max(0, Math.round(ink - element.getBoundingClientRect().bottom));
});

const CHECKS = {
  34: async (page) => {
    await screen(page, 'podium');
    const name = page.locator('[data-mm-podium="1"]').getByText('Logic Ranger 75', { exact: true });
    const cut = await cutBelow(name);
    const title = await cutBelow(page.locator('h1').first());
    const places = await page.getByText('Sigma Solver 31').count();
    return [cut === 0 && title === 0 && places === 1, `champion's name cut by ${cut}px, room title by ${title}px, fifth place shown: ${places === 1}`];
  },
  '34-long': async (page) => {
    await screen(page, 'podium&long=1');
    const name = page.locator('[data-mm-podium="1"]').getByText(/Very Long Playing Name/);
    const [wide, box, dots] = await name.evaluate((e) => [e.scrollWidth, e.clientWidth, getComputedStyle(e).textOverflow]);
    const spill = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    return [wide > box && dots === 'ellipsis' && !spill, `a long name still ends in dots inside its box (${wide} > ${box})`];
  },
  35: async (page) => {
    await screen(page, 'round');
    const [lines, height, size] = await page.getByText('Round results · championship points').evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return [r.getClientRects().length, parseFloat(getComputedStyle(e).lineHeight), parseFloat(getComputedStyle(e).fontSize)]; });
    return [height >= size, `${lines} lines of ${size}px letters, ${height}px apart`];
  },
  36: async (page) => {
    const said = [];
    for (const [query, words] of [['tie&tied=2', 'T-1st'], ['tie&tied=2&place=2', 'T-2nd'], ['tie&tied=2&place=3', 'T-3rd'], ['tie', '1st']]) {
      await screen(page, query);
      const medal = page.locator('.mm-gp-medal').first();
      const [text, lines, out] = await medal.evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(); const b = e.getBoundingClientRect(); return [e.textContent, new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, Math.round(Math.max(b.left - t.left, t.right - b.right))]; });
      if (text !== words || lines !== 1 || out > 0) said.push(`${text}: ${lines} lines, ${out}px outside`);
    }
    return [!said.length, said.join('; ') || 'every medal holds its words on one line'];
  },
  153: async (page) => {
    await app(page);
    const link = page.locator('.mm-skip-link');
    // On paper: the page as the browser prints it.
    const pdf = `${process.env.TMPDIR || '/tmp'}/polish-153-${process.pid}.pdf`;
    await page.pdf({ path: pdf, printBackground: true });
    const paper = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' });
    const sheets = paper.split('\f').length - 1; const printed = paper.split('Skip to main content').length - 1;
    // On screen, as it was: not past either side (the large-text check), above the page, and top left for a keyboard, also far down a long page.
    const rest = await link.evaluate((e) => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.bottom < 0; });
    await page.setViewportSize({ width: 1366, height: 300 });
    await page.evaluate(() => window.scrollTo(0, 400));
    const from = await page.evaluate(() => scrollY);
    await page.keyboard.press('Tab');
    await link.focus();
    const at = await link.evaluate((e) => { const b = e.getBoundingClientRect(); return [document.activeElement === e, Math.round(b.left), Math.round(b.top), scrollY].join(' '); });
    return [printed === 0 && sheets > 1 && /MathMaster|Home/.test(paper) && rest && from > 0 && at === `true 8 8 ${from}`, `printed ${printed} time(s) on ${sheets} sheets; out of sight above the page: ${rest}; with a keyboard (focused, left, top, page scrolled from ${from}): ${at}`];
  },
  17: async (page) => {
    await app(page, '&as=student');
    await page.getByRole('navigation').getByText('Grades', { exact: true }).first().click();
    const chip = page.locator('li', { hasText: /^\d+ graded$/ }).first();
    await chip.waitFor();
    const said = await chip.innerText();
    const progress = await page.locator('[data-in-progress-count]').allInnerTexts();
    const number = await page.getByText(/^\d+%$/).first().innerText();
    return [said === '2 graded' && progress[0] === '1 in progress' && number === '61%', `${said}; ${progress[0] || 'nothing about work in progress'}; the grade reads ${number}`];
  },
  143: async (page) => {
    await app(page);
    await menu(page, 'Demo Experience');
    await page.getByText('Demo students').first().waitFor();
    const words = (await page.locator('body').innerText()).match(/synthetic|production|JSON|Seeded|rigor contract|\b1 students\b/gi) || [];
    return [!words.length, words.length ? `builders' words: ${words.join(', ')}` : 'plain words only'];
  },
  159: async (page) => {
    await app(page, '&rootAdmin=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
    const make = page.getByText(/^(Create a class|Edit class)$/).first();
    await make.waitFor();
    const top = Math.round(await make.evaluate((e) => e.getBoundingClientRect().top + window.scrollY));
    const repairs = [];
    for (const words of ['Roster migration check', 'Evidence & mastery access', 'Student privacy on assignments', 'Crash reporting: Off']) repairs.push(Math.round(await page.getByText(words, { exact: true }).first().evaluate((e) => e.getBoundingClientRect().top + window.scrollY)));
    return [top < 768 && repairs.every((at) => at > top), `"Create a class" is ${top}px down; the repairs are at ${repairs.join(', ')}`];
  },
  '159-crash': async (page) => {
    // One made-up failure, new today: the alert must be the first thing on the page, and classes next.
    await app(page, '&rootAdmin=1');
    await page.evaluate(() => { const day = new Date(Date.now()).toISOString().slice(0, 10); window.__mmHarnessStore.set(`platformHealthDaily/${day}`, { day, buckets: { b1: { kind: 'render', family: 'made-up-family', questionType: 'algebra', signature: 'TypeError _ #', build: 'abc1234', screen: '/assignments/:id', role: 'student', count: 3, reporters: 2 } } }); });
    await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
    const alert = page.getByRole('alert').filter({ hasText: 'needs a look today' });
    await alert.waitFor();
    const at = (locator) => locator.evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
    const [first, classes] = [await at(alert), await at(page.getByText(/^(Create a class|Edit class)$/).first())];
    const align = await alert.evaluate((e) => getComputedStyle(e).textAlign);
    return [first < classes && classes < 768 && ['left', 'start'].includes(align), `the alert is ${first}px down (text ${align}); "Create a class" ${classes}px`];
  },
  '159-fold': async (page) => {
    // Closed, nothing of the inner fold is measured below the card's end; opened, everything in it is there to read.
    await app(page, '&rootAdmin=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
    const outer = page.getByText('Change what devices send', { exact: true });
    await outer.waitFor();
    await page.getByText(/^(Create a class|Edit class)$/).first().waitFor();
    await page.waitForTimeout(800);
    const inner = page.locator('summary').filter({ hasText: 'Exactly what is sent' });
    const past = await inner.evaluateAll((all) => all.map((e) => { let n = e.parentElement; while (n && !/hidden|clip/.test(getComputedStyle(n).overflowY)) n = n.parentElement; return n ? Math.round(e.getBoundingClientRect().bottom - n.getBoundingClientRect().bottom) : 0; }));
    await outer.click();
    await inner.click();
    const list = page.getByText('Stored as one document of counts per day', { exact: false });
    const read = await list.isVisible();
    if (SHOTS) await page.locator('section[aria-labelledby="platform-health-reporting"]').screenshot({ path: path.join(SHOTS, 'fold-open.png') });
    await outer.click();
    const shut = !(await list.isVisible().catch(() => false));
    return [past.every((px) => px <= 2) && read && shut, `closed: the inner title is ${past.length ? `${past[0]}px past the card's end` : 'not drawn'}; opened: its list can be read ${read}; closed again: gone ${shut}`];
  },
  '159-unread': async (page) => {
    // The read of the crash counts is made to fail, on this machine only: the page must say so in view, once, and must
    // not say that nothing failed.
    await page.route('**/src/platform/admin/platformHealthStore.js*', async (route) => {
      const answer = await route.fetch();
      const body = await answer.text();
      const broken = body.replace(/readCrashReportingStatus = \(\) => [^;]+;/, "readCrashReportingStatus = () => Promise.reject(new Error('made-up failure'));");
      if (broken === body) throw new Error('the read was not found: nothing was made to fail');
      return route.fulfill({ response: answer, body: broken });
    });
    await app(page, '&rootAdmin=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
    const said = page.getByRole('alert').filter({ hasText: 'made-up failure' });
    await said.first().waitFor();
    await page.getByText('Create a class', { exact: true }).first().waitFor();
    await page.waitForTimeout(800);
    const top = await said.first().evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
    const nothing = await page.getByText('No failures have been reported.').count();
    const [words, times] = [await said.first().innerText(), await said.count()];
    return [top < 768 && !nothing && times === 1, `"${words}" is ${top}px down, said ${times} time; "No failures have been reported.": ${nothing ? 'also said' : 'not said'}`];
  },
  AD1: async (page) => {
    // The server's own reply when it holds no AI key, answered on this machine: no command may be in the open box.
    await page.route('**/src/services/assignmentAiService.js*', async (route) => {
      const answer = await route.fetch();
      const body = await answer.text();
      const reply = { ok: false, stage: 'secret', requestedModel: 'made-up', code: 'failed-precondition', message: 'OPENAI_API_KEY is not readable by this deployment. Set it with: firebase functions:secrets:set OPENAI_API_KEY' };
      const changed = body.replace(/export const runAssignmentAiSelfTest\b/, `export const runAssignmentAiSelfTest = async () => (${JSON.stringify(reply)}); const unusedSelfTest`).replace(/export async function runAssignmentAiSelfTest\b/, `export const runAssignmentAiSelfTest = async () => (${JSON.stringify(reply)}); async function unusedSelfTest`);
      if (changed === body) throw new Error('the check was not found: nothing was answered');
      return route.fulfill({ response: answer, body: changed });
    });
    await app(page, '&rootAdmin=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
    await page.getByRole('tab', { name: /AI health/i }).click();
    await page.getByRole('button', { name: /Run AI connection check|Check the AI now/ }).click();
    await page.getByText(/is not usable right now|is not working right now/).waitFor();
    const text = await page.getByRole('tabpanel').innerText();
    const seen = text.match(/firebase|OPENAI_API_KEY|secrets:set/g) || [];
    return [!seen.length, seen.length ? `in view: ${[...new Set(seen)].join(', ')}` : 'an answer in words, no command in view'];
  },
  AD8: async (page) => {
    await app(page, '&rootAdmin=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
    await page.getByRole('tab', { name: /Accounts/ }).click();
    await page.getByRole('button', { name: 'Reset PIN' }).first().waitFor();
    const wrong = await page.getByRole('button', { name: 'Reset PIN' }).evaluateAll((all) => [all.length, all.filter((b) => b.disabled !== (Number(getComputedStyle(b).opacity) < 1)).length, all.filter((b) => b.disabled).length]);
    await page.getByRole('button', { name: 'Reset PIN' }).first().scrollIntoViewIfNeeded();
    return [wrong[1] === 0 && wrong[2] > 0, `${wrong[0]} buttons, ${wrong[2]} off, ${wrong[1]} look other than they are`];
  },
  160: async (page) => {
    await app(page, '&rootAdmin=1');
    await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
    await page.getByRole('tab', { name: /coverage/i }).click();
    const table = page.getByRole('region', { name: /Supports each kind of question offers|Accommodation delivery by tool/ });
    await table.waitFor();
    const names = await table.locator('tbody tr td:first-child').allInnerTexts();
    const code = names.filter((name) => /^[a-z]+[A-Z0-9]|^[a-z]+$/.test(name));
    const text = await table.innerText();
    const gaps = (text.match(/Needs work|Not available yet/g) || []).length;
    return [!code.length && !/Needs work|Unsafe/.test(text) && gaps > 0, `${code.length} code names of ${names.length}; ${gaps} missing supports still said`];
  },
  162: async (page) => {
    await app(page);
    await menu(page, 'Math Tools Lab');
    await page.locator('aside.mm-tools-lab-list').waitFor({ state: 'attached' });
    await page.waitForTimeout(2500);
    const covered = await page.locator('[role="dialog"][aria-modal="true"]').count();
    const code = await page.getByText('"supportsAttempts"').first().isVisible().catch(() => false);
    if (covered) return [false, 'a tool opened itself over the menu'];
    await page.locator('aside.mm-tools-lab-list').getByRole('button', { name: 'Matrix Lab', exact: true }).click();
    await page.locator('.mm-tools-lab-tool').getByRole('button').first().waitFor();
    const after = await page.getByText('"supportsAttempts"').first().isVisible().catch(() => false);
    return [!code && !after, `opens on the list; a chosen tool is drawn; program code in view: ${code || after}`];
  },
  321: async (page) => {
    await screen(page, 'week');
    const text = await page.locator('body').innerText();
    const wrong = text.slice(text.search(/this week/i)).match(/\byou\b|stable band|raises demand/gi) || [];
    return [!wrong.length, wrong.length ? `on the teacher's panel: ${wrong.join(', ')}` : 'said to the teacher'];
  },
  320: async (page) => {
    await app(page);
    await menu(page, 'Grades');
    await page.getByRole('button', { name: /Algebra II — Period 3/ }).last().click();
    await page.locator('select[aria-label="Gradebook assignment"]').selectOption({ index: 1 });
    await page.locator('table tbody tr').first().getByRole('button', { name: /Details/ }).first().click();
    const heading = page.getByText('Academic integrity consequence').first();
    await heading.scrollIntoViewIfNeeded();
    const [labels, lists] = await heading.evaluate((e) => {
      const left = (node) => { const r = document.createRange(); r.selectNodeContents(node); return Math.round(r.getClientRects()[0].left); };
      const rows = [...e.parentElement.querySelectorAll('label')].filter((l) => l.querySelector('select'));
      return [[left(e), ...rows.map((l) => left(l.firstChild.nodeType === 3 ? l : l.firstChild))], rows.map((l) => Math.round(l.querySelector('select').getBoundingClientRect().left))];
    });
    const one = (list) => Math.max(...list) - Math.min(...list) <= 1;
    return [one(labels) && one(lists), `labels start at ${labels.join(', ')}; lists at ${lists.join(', ')}`];
  },
  333: async (page) => {
    await app(page, '&inspector=1');
    await page.locator('[data-live-tile="910003"]').getByRole('button').first().click();
    const drawer = page.locator('aside[aria-label^="Learning profile for"]');
    await drawer.locator('li', { hasText: 'Lesson 3: Elimination' }).getByRole('button', { name: 'Work' }).click();
    const openers = page.getByRole('button', { name: 'Inspect Response / Override Grade' });
    await openers.first().waitFor({ timeout: 45_000 });
    const dialog = page.getByRole('dialog', { name: 'Student Response Inspector' });
    const seen = {};
    for (let i = 0; i < await openers.count(); i += 1) {
      await openers.nth(i).click();
      await dialog.locator('[data-inspector-field-view]').waitFor();
      const summary = await dialog.locator('section[aria-labelledby="inspector-summary"]').innerText();
      const heading = await dialog.locator('#inspector-why').innerText();
      seen[/Automatic result:\s*Correct/.test(summary) ? 'right' : 'wrong'] ||= { heading, id: /a-today/.test(summary) };
      if (seen.right && seen.wrong) break;
      await dialog.getByRole('button', { name: 'Close' }).first().click();
    }
    const good = seen.right?.heading === 'How this was marked' && seen.wrong?.heading === 'Why was this marked wrong?' && !seen.right.id && !seen.wrong.id;
    return [good, JSON.stringify(seen)];
  },
  339: async (page) => {
    await screen(page, 'shares');
    const shares = await page.locator('[data-section-share]').allInnerTexts();
    const sum = shares.reduce((total, words) => total + parseInt(words, 10), 0);
    return [shares.length === 4 && sum === 100, `${shares.map((words) => parseInt(words, 10)).join(' + ')} = ${sum}`];
  },
};
const jobs = Object.entries(CHECKS).filter(([row]) => !only || only.includes(row) || only.includes(row.split('-')[0]));
if (!jobs.length) { console.log('no such row: nothing was checked'); await browser.close(); process.exit(2); }
let red = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  while (jobs.length) {
    const [row, check] = jobs.shift();
    const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: SHOTS ? 2 : 1, serviceWorkers: 'block' });
    await guard(context, LOG);
    const page = await context.newPage();
    page.setDefaultTimeout(20_000);
    const [ok, words] = await check(page).catch((error) => [false, `could not run: ${error.message.split('\n')[0]}`]);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `row-${row}.png`) });
    if (!ok) red += 1;
    console.log(`${ok ? 'GREEN' : 'RED  '} row ${row}: ${words}`);
    await context.close();
  }
}));
await browser.close();
process.exit(red ? 1 : 0);
