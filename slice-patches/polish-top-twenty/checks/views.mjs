// Each teacher screen these patches change, in BOTH teacher views (classic, and the new one on main since #926), at
// 1366x768 on made-up people: the same reading in each. Run as check.mjs is run (server, fonts, block):
//   ORIGIN=http://127.0.0.1:5188 node slice-patches/polish-top-twenty/checks/views.mjs [ROW,ROW]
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
const LOG = process.env.BLOCK_LOG || '/tmp/polish-top-twenty-blocked.jsonl';
{ // Seen to refuse real hosts before any page of the app is opened, with and without the abort-and-log layer.
  const REAL = ['https://identitytoolkit.googleapis.com/v1/projects', 'https://firestore.googleapis.com/v1/projects/none', 'https://us-central1-none.cloudfunctions.net/none', 'https://securetoken.googleapis.com/v1/token'];
  for (const layer of ['no proxy, no other host', 'abort and log']) {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    if (layer === 'abort and log') await guard(context, LOG);
    const blank = await context.newPage();
    await blank.goto(`${ORIGIN}/mathmaster-icon.svg`);
    for (const url of REAL) if (await blank.evaluate((a) => fetch(a, { mode: 'no-cors' }).then(() => true, () => false), url)) { console.log(`${layer}: ${url} was REACHED. No page is opened.`); await browser.close(); process.exit(9); }
    console.log(`block seen working (${layer}): ${REAL.length} of ${REAL.length} real hosts refused`);
    await context.close();
  }
}
const APP = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const open = async (page, view, query = '') => {
  await page.goto(`${APP}?reset=1${query}`);
  await page.getByRole('navigation').first().waitFor({ timeout: 60_000 });
  if (view === 'new') {
    await page.evaluate(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
    await page.goto(`${APP}?${query.replace(/^&/, '')}`);
    await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ timeout: 60_000 });
  }
  await page.waitForTimeout(1200);
  const mark = await page.evaluate(() => document.documentElement.dataset.teacherView || 'classic');
  if (mark !== view) throw new Error(`the page is in the ${mark} view, not ${view}`);
};
// The classic menu's name; the new view's place and the tab's name in it.
const go = async (page, view, classic, place, tab) => {
  if (view === 'classic') await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: new RegExp(`${classic}$`) }).first().click();
  else {
    await page.locator(`nav[aria-label="Teacher places"] [data-place="${place}"]`).first().click();
    await page.waitForTimeout(700);
    if (tab) await page.locator('nav[aria-label$=" screens"] button').filter({ hasText: new RegExp(`^${tab}$`) }).first().click();
  }
  await page.waitForTimeout(1500);
};
const administration = async (page, view, tab, query = '') => {
  await open(page, view, `&rootAdmin=1${query}`);
  if (view === 'new') await page.locator('.tn-menu__button').first().click();
  await page.getByRole('button', { name: 'Administration', exact: true }).first().click();
  await page.getByRole('tablist', { name: 'Administration sections' }).waitFor();
  if (tab) await page.getByRole('tab', { name: tab }).click();
  await page.waitForTimeout(1500);
};
const single = async (page, view, name) => {
  await page.goto(`${ORIGIN}/slice-patches/polish-top-twenty/checks/screens.html?screen=${name}&view=${view}`);
  await page.locator('#root > *').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
};
const topOf = (locator) => locator.evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
const look = (locator) => locator.evaluate((e) => { const s = getComputedStyle(e); return `${s.fontSize} ${s.fontWeight} ${s.textAlign} ${s.color} on ${s.backgroundColor}, border ${s.borderTopWidth}, opacity ${s.opacity}`; });
// The planned sessions only: elsewhere the panel says "you" to the teacher.
const sessions = (page) => page.getByText(/Planned from today/i).first().evaluate((e) => e.parentElement.querySelector('ul').innerText.replace(/\s+/g, ' '));
const toStudent = (text) => (text.match(/\byou(r|'re)?\b|stable band|raises demand/gi) || []).length;
const sideways = (page) => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));

const ROWS = {
  159: async (page, view) => {
    await administration(page, view);
    const make = page.getByText(/^(Create a class|Edit class)$/).first(); await make.waitFor();
    const at = [];
    for (const words of ['Roster migration check', 'Evidence & mastery access', 'Student privacy on assignments', 'Crash reporting: Off']) at.push(await topOf(page.getByText(words, { exact: true }).first()));
    return { 'Create a class': await topOf(make), repairs: at.join(' '), heading: await look(make) };
  },
  160: async (page, view) => {
    await administration(page, view, /coverage/i);
    const table = page.getByRole('region', { name: /Supports each kind of question offers/ }); await table.waitFor();
    const text = await table.innerText();
    return { 'old words': (text.match(/Needs work|Unsafe|[a-z]+Workspace|relationMapping/g) || []).length, 'Not available yet': (text.match(/Not available yet/g) || []).length, cell: await look(table.locator('tbody td').nth(1)), sideways: await sideways(page) };
  },
  203: async (page, view) => {
    await administration(page, view, /AI/);
    const panel = page.getByRole('tabpanel'); const button = page.getByRole('button', { name: 'Check the AI now' });
    return { words: (await panel.innerText()).replace(/\s+/g, ' ').slice(0, 170), button: await look(button) };
  },
  '471-administration': async (page, view) => {
    await administration(page, view, /Accounts/);
    const all = page.getByRole('button', { name: 'Reset PIN' }); await all.first().waitFor();
    return all.evaluateAll((b) => ({ buttons: b.length, off: b.filter((x) => x.disabled).length, 'look other than they are': b.filter((x) => x.disabled !== (Number(getComputedStyle(x).opacity) < 1)).length }));
  },
  '471-teacher': async (page, view) => {
    await open(page, view); await go(page, view, 'Student Access', 'setup', 'Accounts');
    const all = page.getByRole('button', { name: 'Reset PIN' }); await all.first().waitFor();
    return all.evaluateAll((b) => ({ buttons: b.length, off: b.filter((x) => x.disabled).length, 'look other than they are': b.filter((x) => x.disabled !== (Number(getComputedStyle(x).opacity) < 1)).length }));
  },
  423: async (page, view) => {
    await open(page, view); await go(page, view, 'Class & Bell Schedule', 'setup', 'Schedule');
    const table = page.locator('section').filter({ has: page.getByRole('region', { name: 'Course for each class period' }) }).last(); await table.scrollIntoViewIfNeeded();
    return { words: (await table.innerText()).replace(/\s+/g, ' ').slice(0, 420), save: await look(table.getByRole('button', { name: 'Save Course Settings' })), title: await look(table.locator('h3').first()), sideways: await sideways(page) };
  },
  143: async (page, view) => {
    await open(page, view); await go(page, view, 'Demo Experience', 'setup', 'Demo');
    await page.getByText('Demo students').first().waitFor();
    const text = await page.locator('main').first().innerText();
    return { "builders' words": (text.match(/synthetic|production|JSON|Seeded|rigor contract|\b1 students\b/gi) || []).length, starts: text.replace(/\s+/g, ' ').slice(0, 200) };
  },
  162: async (page, view) => {
    await open(page, view); await go(page, view, 'Math Tools Lab', 'setup', 'Math Tools');
    await page.locator('aside.mm-tools-lab-list').waitFor({ state: 'attached' }); await page.waitForTimeout(1500);
    const covered = await page.locator('[role="dialog"][aria-modal="true"]').count(); const said = await page.getByText('Choose a tool from the list to try it.').isVisible();
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `row-162-list-${view}.png`) });
    await page.locator('aside.mm-tools-lab-list').getByRole('button', { name: 'Matrix Lab', exact: true }).click(); await page.waitForTimeout(1200);
    const summary = page.locator('summary').filter({ hasText: /^Technical details$/ });
    const code = await page.getByText('"supportsAttempts"').first().isVisible().catch(() => false);
    const seen = await look(summary); await summary.evaluate((e) => e.click());
    return { 'a tool over the page': covered, 'opens on the list': said, 'code in view': code, 'code once opened': await page.getByText('"supportsAttempts"').first().isVisible(), fold: seen };
  },
  321: async (page, view) => {
    await open(page, view);
    await go(page, view, 'Students', 'students', null);
    await page.locator('main table tbody tr, main li, main [role="row"]').getByRole('button').first().click(); await page.waitForTimeout(1200);
    const tab = page.getByRole('tab', { name: /profile/i }).first(); if (await tab.count()) { await tab.click(); await page.waitForTimeout(1200); }
    const text = await sessions(page);
    return { list: text.slice(0, 400), "to the student": toStudent(text) };
  },
  '321-single': async (page, view) => {
    await single(page, view, 'week'); const text = await sessions(page);
    return { list: text.slice(0, 400), "to the student": toStudent(text) };
  },
  320: async (page, view) => {
    await open(page, view); await go(page, view, 'Grades', 'grading', 'Gradebook');
    if (view === 'classic') await page.getByRole('button', { name: /Algebra II — Period 3/ }).last().click();
    else { const select = page.locator('.tn-class__select'); const value = await select.locator('option').filter({ hasText: /Algebra II/ }).first().getAttribute('value'); await select.selectOption(value); }
    await page.waitForTimeout(1200);
    await page.locator('select[aria-label="Gradebook assignment"]').selectOption({ index: 1 });
    await page.locator('table tbody tr').first().getByRole('button', { name: /Details/ }).first().click(); await page.waitForTimeout(1200);
    const heading = page.getByText('Academic integrity consequence').first(); await heading.waitFor({ state: 'attached' });
    const folded = await heading.evaluate((e) => { const d = e.closest('details'); const was = Boolean(d && !d.open); if (was) d.open = true; return was; });
    await heading.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    const [labels, lists] = await heading.evaluate((e) => {
      const left = (node) => { const r = document.createRange(); r.selectNodeContents(node); return Math.round(r.getClientRects()[0].left); };
      let box = e; while (box && !box.querySelector('label select')) box = box.parentElement;
      const rows = [...box.querySelectorAll('label')].filter((l) => l.querySelector('select'));
      return [[left(e), ...rows.map((l) => left(l.firstChild.nodeType === 3 ? l : l.firstChild))], rows.map((l) => Math.round(l.querySelector('select').getBoundingClientRect().left))];
    });
    return { folded, 'title and labels start at': labels.join(' '), 'lists start at': lists.join(' ') };
  },
  153: async (page, view) => {
    await open(page, view);
    const pdf = `${process.env.TMPDIR || '/tmp'}/polish-153-${view}-${process.pid}.pdf`; await page.pdf({ path: pdf, printBackground: true });
    const paper = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' });
    const link = page.locator('.mm-skip-link'); await link.first().focus();
    const at = await link.first().evaluate((e) => { const b = e.getBoundingClientRect(); return `${Math.round(b.left)} ${Math.round(b.top)}, top thing there: ${e.contains(document.elementFromPoint(b.left + 8, b.top + 8))}`; });
    return { sheets: paper.split('\f').length - 1, printed: paper.split('Skip to main content').length - 1, 'with a keyboard at': at };
  },
  34: async (page, view) => {
    await single(page, view, 'podium');
    const read = (l) => l.evaluate((e) => { const s = getComputedStyle(e); return `${s.fontSize} line ${s.lineHeight} overflow ${s.overflowX}/${s.overflowY} height ${Math.round(e.getBoundingClientRect().height)}`; });
    return { champion: await read(page.locator('[data-mm-podium="1"]').getByText('Logic Ranger 75', { exact: true })), title: await read(page.locator('h1').first()) };
  },
  35: async (page, view) => { await single(page, view, 'round'); return { title: await page.getByText('Round results · championship points').evaluate((e) => { const s = getComputedStyle(e); return `${s.fontSize} letters, line ${s.lineHeight}, ${s.textAlign}`; }) }; },
};
let differ = 0, failed = 0;
for (const [row, read] of Object.entries(ROWS).filter(([r]) => !only || only.includes(r) || only.includes(r.split('-')[0]))) {
  const got = {};
  for (const view of ['classic', 'new']) {
    const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: SHOTS ? 2 : 1, serviceWorkers: 'block' });
    await guard(context, LOG); const page = await context.newPage(); page.setDefaultTimeout(20_000);
    got[view] = await read(page, view).catch((error) => { failed += 1; return { 'COULD NOT RUN': error.message.split('\n')[0] }; });
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `row-${row}-${view}.png`) });
    await context.close();
  }
  const same = JSON.stringify(got.classic) === JSON.stringify(got.new); if (!same) differ += 1;
  console.log(`\nrow ${row}: ${same ? 'THE SAME IN BOTH' : 'DIFFERS'}`);
  for (const view of same ? ['classic'] : ['classic', 'new']) for (const [what, value] of Object.entries(got[view])) console.log(`  ${same ? 'both' : view.padEnd(7)}  ${what}: ${value}`);
}
await browser.close();
console.log(`\n${differ} row(s) differ, ${failed} reading(s) could not run`);
process.exit(failed ? 1 : 0);
