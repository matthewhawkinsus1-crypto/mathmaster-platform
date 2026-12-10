/*
 * KEYBOARD AND SCREEN-READER CHECKS THAT A RULE ENGINE MISSES, DONE BY SCRIPT.
 *
 *   node tests/browser/accessibility/keyboardAndReaderChecks.mjs [--only=K1,K5] [--out=<folder>]
 *
 * axe reads a page as it stands. It does not press keys, so it cannot say
 * whether a person can sign in, answer a question or leave a dialog without a
 * mouse, nor whether what changes on screen is announced. Each check below
 * does one such task with real key presses in Chromium, on the synthetic
 * school, and records what it did and what happened:
 *
 *   K1  sign in with the keyboard only (Student ID, PIN, Enter)
 *   K2  the "skip to main content" link, for a student and for a teacher in both views
 *   K3  move between the student's pages by keyboard; the title names the page; focus is not lost
 *   K4  answer a question by keyboard, and whether the result is announced (a live region)
 *   K5  dialogs: focus moves in, Tab and Shift+Tab stay in, Escape closes, focus returns to the opener
 *   K6  mathematics: what a screen reader is given for math on the page and for a math box (no raw LaTeX)
 *   K7  graphs: every graph has a name or description in the accessibility tree
 *   K8  timed work: timers are exposed without announcing every second, and the extra-time path
 *   K9  the on-screen math keypad is operable by keyboard
 *
 * No screen reader is used. "What a screen reader is given" is Chromium's
 * accessibility tree (Playwright's ariaSnapshot), not what NVDA, JAWS or
 * VoiceOver would say.
 *
 * It starts its own local servers (servers.mjs), refuses every non-local
 * request, and writes keyboard-reader-checks.json and .md beside the sweep's
 * report. It exits 0 whatever it finds: it is a measurement, not a CI check.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from '../teacherWorkflow/schoolClock.mjs';
import { repo, startServers, stopServers } from './servers.mjs';

const arg = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const only = new Set((arg('only') || '').split(',').map((entry) => entry.trim()).filter(Boolean));
const outDir = path.resolve(arg('out') || path.join(repo, 'tests/browser/artifacts/accessibility-sweep'));

const NEW_VIEW_SWITCH = 'mathmaster:newTeacherView:harness-teacher-uid';
const DESKTOP = { width: 1366, height: 768 };

const records = [];
const record = (id, criterion, what, result, evidence) => {
  records.push({ id, criterion, what, result, evidence });
  console.log(`${result.toUpperCase().padEnd(5)} ${id} ${what}${evidence ? ` — ${String(evidence).slice(0, 200)}` : ''}`);
};
const firstLine = (error) => String(error?.message || error).split('\n')[0].slice(0, 200);

/* eslint-disable no-undef */
const activeElement = (page) => page.evaluate(() => {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  const host = document.activeElement;
  const text = (node) => (node?.getAttribute?.('aria-label') || node?.innerText || node?.value || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  return {
    tag: host?.localName || null,
    isBody: !host || host === document.body,
    name: text(host) || text(el),
    inMain: Boolean(host?.closest?.('main, [role="main"]')),
    inDialog: Boolean(host?.closest?.('[role="dialog"], [role="alertdialog"], dialog')),
    id: host?.id || null,
  };
});
/* eslint-enable no-undef */

const tabUntil = async (page, test, max = 40) => {
  for (let presses = 1; presses <= max; presses += 1) {
    await page.keyboard.press('Tab');
    const active = await activeElement(page);
    if (test(active)) return { presses, active };
  }
  return null;
};

const main = async () => {
  const origins = await startServers({ log: (line) => console.log(line) });
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
  const launchOptions = {};
  if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
  else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch(launchOptions);
  const app = (query) => `${origins.app}/tests/browser/teacherWorkflow/index.html?reset=1${query}`;

  const open = async ({ school = true, viewport = DESKTOP } = {}) => {
    const options = { viewport, reducedMotion: 'reduce', colorScheme: 'light' };
    const context = school ? await newSchoolContext(browser, options) : await browser.newContext(options);
    await context.route('**/*', (route) => {
      const url = route.request().url();
      return (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    return { context, page };
  };
  const check = async (id, body) => {
    if (only.size && !only.has(id)) return;
    try { await body(); } catch (error) { record(id, '-', 'the check could not run', 'error', firstLine(error)); }
  };
  const studentHome = async (page) => {
    await page.goto(app('&as=student&studentId=910002&questions=real'), { timeout: 180_000 });
    await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 180_000 });
    await page.waitForTimeout(1200);
  };
  const teacherHome = async (page, { newView = false } = {}) => {
    await page.goto(app(''), { timeout: 180_000 });
    if (newView) {
      await page.evaluate((key) => window.localStorage.setItem(key, 'on'), NEW_VIEW_SWITCH);
      await page.goto(app(''), { timeout: 180_000 });
      await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ timeout: 180_000 });
    } else {
      await page.getByRole('heading', { name: 'Live Class', exact: true }).waitFor({ timeout: 180_000 });
    }
    await page.waitForTimeout(1500);
  };

  // ------------------------------------------------------------------ K1
  await check('K1', async () => {
    const { context, page } = await open();
    await page.goto(app('&signedOut=1'), { timeout: 180_000 });
    await page.getByRole('button', { name: /^Sign in$/ }).first().waitFor({ timeout: 180_000 });
    const order = [];
    for (let index = 0; index < 9; index += 1) { await page.keyboard.press('Tab'); order.push((await activeElement(page)).name || (await activeElement(page)).tag); }
    record('K1', '2.1.1', 'every control of the sign-in screen is reached by Tab, in reading order', order.filter(Boolean).length >= 8 ? 'pass' : 'fail', order.join(' → '));
    const snapshot = await page.locator('body').ariaSnapshot();
    const named = /textbox "Student ID"/i.test(snapshot) && /textbox "PIN"/i.test(snapshot);
    record('K1', '1.3.1 / 3.3.2', 'the Student ID and PIN boxes are named for a screen reader', named ? 'pass' : 'fail', (snapshot.match(/- textbox[^\n]*/g) || []).join('; '));
    await page.reload();
    await page.getByRole('button', { name: /^Sign in$/ }).first().waitFor({ timeout: 60_000 });
    const idBox = await tabUntil(page, (active) => active.tag === 'input', 10);
    if (!idBox) { record('K1', '2.1.1', 'sign in with the keyboard only', 'fail', 'Tab did not reach the Student ID box'); await context.close(); return; }
    await page.keyboard.type('910002');
    await page.keyboard.press('Tab');
    await page.keyboard.type('1234');
    await page.keyboard.press('Enter');
    const signedIn = await page.locator('nav[aria-label="Student navigation"], nav[aria-label="Teacher dashboard navigation"]').first().waitFor({ timeout: 30_000 }).then(() => true).catch(() => false);
    // The harness has no sign-in server: the form reaching it (and the app saying so, in an alert) is as far as this goes.
    const said = (await page.locator('[role="alert"], [role="status"]').allInnerTexts().catch(() => [])).join(' | ').replace(/\s+/g, ' ').trim();
    const submitted = /studentSignIn/.test(said);
    record('K1', '2.1.1', 'sign in with the keyboard only: Tab to Student ID, type, Tab, type the PIN, Enter',
      signedIn || submitted ? 'pass' : 'fail', signedIn ? 'the signed-in app opened' : (submitted ? 'Enter submitted the form: the sign-in call was made (the harness has no sign-in server, and the app announced that in an alert)' : `nothing was submitted; announced: "${said.slice(0, 120)}"`));
    record('K1', '3.3.1', 'a failed sign-in is announced (an alert region)', said ? 'pass' : 'fail', said ? `alert: "${said.slice(0, 100)}"` : 'nothing was announced');
    await context.close();
  });

  // ------------------------------------------------------------------ K2
  await check('K2', async () => {
    for (const [who, go] of [['student', studentHome], ['teacher, classic view', (page) => teacherHome(page)], ['teacher, new view', (page) => teacherHome(page, { newView: true })]]) {
      const { context, page } = await open();
      await go(page);
      await page.keyboard.press('Tab');
      const first = await activeElement(page);
      const isSkip = /skip/i.test(first.name);
      let landed = null;
      if (isSkip) {
        await page.keyboard.press('Enter');
        await page.waitForTimeout(300);
        await page.keyboard.press('Tab');
        landed = await activeElement(page);
      }
      record('K2', '2.4.1', `${who}: the first Tab stop is a "skip to main content" link, and the next Tab after it is inside the main content`,
        isSkip && landed?.inMain ? 'pass' : 'fail', `first stop "${first.name}"${landed ? `; after the link, Tab lands on "${landed.name}" (${landed.inMain ? 'in main' : 'NOT in main'})` : ''}`);
      await context.close();
    }
  });

  // ------------------------------------------------------------------ K3
  await check('K3', async () => {
    const { context, page } = await open();
    await studentHome(page);
    const visits = [];
    for (const name of ['Assignments', 'Grades', 'My Math Path']) {
      await page.evaluate(() => document.activeElement?.blur?.());
      const stop = await tabUntil(page, (active) => active.tag === 'a' && active.name.startsWith(name), 30);
      if (!stop) { visits.push(`${name}: Tab never reached the link`); continue; }
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1800);
      const after = await activeElement(page);
      const current = await page.locator('nav[aria-label="Student navigation"] a[aria-current="page"]').first().innerText().catch(() => '');
      visits.push(`${name}: ${stop.presses} Tab(s), Enter; title "${await page.title()}"; aria-current on "${current.replace(/\s+/g, ' ').trim()}"; focus ${after.isBody ? 'LOST to the page body' : `on "${after.name}"`}`);
    }
    const ok = visits.every((line) => !/never reached|LOST/.test(line) && / – MathMaster/.test(line));
    record('K3', '2.1.1 / 2.4.2 / 2.4.3', 'a student moves between pages by keyboard; each page has its own title; the current page is marked; focus is not dropped', ok ? 'pass' : 'fail', visits.join(' || '));
    await context.close();
  });

  // ------------------------------------------------------------------ K4
  await check('K4', async () => {
    const { context, page } = await open({ school: false });
    await page.goto(`${origins.audit}/tests/browser/studentUxPlatform.html?q=ux-simple&run=a11y-keys`, { timeout: 180_000 });
    await page.waitForFunction(() => window.__ux && document.querySelector('[data-question-id="ux-simple"] math-field')?.shadowRoot, null, { timeout: 180_000 });
    await page.waitForTimeout(1500);
    // Watch every region that announces, from before the answer is checked.
    await page.evaluate(() => {
      window.__announced = [];
      const note = (el) => {
        const region = el.closest?.('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]');
        const text = (region?.textContent || '').replace(/\s+/g, ' ').trim();
        if (region && text) window.__announced.push({ how: region.getAttribute('role') || `aria-live=${region.getAttribute('aria-live')}`, text: text.slice(0, 120) });
      };
      const LIVE = '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]';
      window.__appeared = [];
      new MutationObserver((changes) => changes.forEach((change) => {
        note(change.target.nodeType === 1 ? change.target : change.target.parentElement);
        // A region put on the page with its words already in it: an alert is announced so; a polite region often is not.
        for (const added of change.addedNodes) {
          if (added.nodeType !== 1) continue;
          for (const region of [...(added.matches(LIVE) ? [added] : []), ...added.querySelectorAll(LIVE)]) note(region);
          const words = (added.textContent || '').replace(/\s+/g, ' ').trim();
          if (words) window.__appeared.push(words.slice(0, 100));
        }
      })).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    const field = await tabUntil(page, (active) => active.tag === 'math-field', 60);
    if (!field) { record('K4', '2.1.1', 'reach the math box by Tab', 'fail', 'Tab never reached a math box'); await context.close(); return; }
    record('K4', '2.1.1 / 4.1.2', 'the math answer box is reached by Tab and has a name', field.active.name ? 'pass' : 'fail', `${field.presses} Tab(s); named "${field.active.name}"`);
    await page.keyboard.type('-4');
    const checkButton = await tabUntil(page, (active) => active.tag === 'button' && /^(check|submit)/i.test(active.name), 30);
    if (!checkButton) { record('K4', '2.1.1', 'reach Submit by Tab after typing an answer', 'fail', 'no button named Submit or Check was reached'); await context.close(); return; }
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2500);
    const after = await activeElement(page);
    const announced = await page.evaluate(() => window.__announced);
    const said = [...new Map(announced.map((entry) => [entry.text, entry])).values()].slice(0, 4);
    const appeared = [...new Set(await page.evaluate(() => window.__appeared))].slice(0, 3);
    record('K4', '2.1.1', 'type an answer and press Submit with the keyboard', 'pass', `typed -4, ${checkButton.presses} Tab(s) to "${checkButton.active.name}", Enter`);
    record('K4', '4.1.3', 'the result is announced without moving focus (a live region changed)', said.length ? 'pass' : 'fail', said.map((entry) => `${entry.how}: "${entry.text}"`).join(' | ') || `no live region changed; what appeared on screen: ${appeared.map((words) => `"${words}"`).join(' | ') || 'nothing'}`);
    record('K4', '2.4.3', 'focus is not lost when the answer is checked', after.isBody ? 'fail' : 'pass', after.isBody ? 'focus went to the page body' : `focus on "${after.name}" (${after.tag})`);
    await context.close();
  });

  // ------------------------------------------------------------------ K5
  const dialogCheck = async (page, label, { opener, openWith = 'Enter', selector = '[role="dialog"], [role="alertdialog"]', escapeCloses = true }) => {
    const button = opener(page);
    if (!(await button.count())) { record('K5', '2.1.2 / 2.4.3', `${label}: dialog focus`, 'note', 'its opener was not found on the screen'); return; }
    await button.first().focus();
    await page.keyboard.press(openWith);
    const dialog = page.locator(selector).first();
    if (!(await dialog.waitFor({ timeout: 15_000 }).then(() => true).catch(() => false))) { record('K5', '2.1.1', `${label}: opens from the keyboard`, 'fail', `${openWith} on its opener did not open it`); return; }
    await page.waitForTimeout(600);
    const inside = () => dialog.evaluate((el) => el.contains(document.activeElement));
    const facts = [];
    const name = await dialog.evaluate((el) => el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ').trim() || null);
    const modal = await dialog.evaluate((el) => el.getAttribute('aria-modal'));
    facts.push(`name ${name ? `"${name.slice(0, 40)}"` : 'MISSING'}`, `aria-modal=${modal}`);
    const focusIn = await inside();
    facts.push(`focus on open: ${focusIn ? 'inside' : 'OUTSIDE'}`);
    let tabStays = true;
    for (let index = 0; index < 25 && tabStays; index += 1) { await page.keyboard.press('Tab'); tabStays = await inside(); }
    facts.push(`25 Tabs: ${tabStays ? 'stay inside' : 'LEFT the dialog'}`);
    let backStays = true;
    if (tabStays) for (let index = 0; index < 25 && backStays; index += 1) { await page.keyboard.press('Shift+Tab'); backStays = await inside(); }
    facts.push(`25 Shift+Tabs: ${backStays ? 'stay inside' : 'LEFT the dialog'}`);
    let closed = null;
    let returned = null;
    if (escapeCloses) {
      await page.keyboard.press('Escape');
      closed = await dialog.waitFor({ state: 'hidden', timeout: 5_000 }).then(() => true).catch(() => false);
      facts.push(`Escape: ${closed ? 'closes' : 'does NOT close'}`);
      if (closed) {
        await page.waitForTimeout(400);
        returned = await button.first().evaluate((el) => el === document.activeElement).catch(() => false);
        facts.push(`focus after closing: ${returned ? 'back on the opener' : `NOT on the opener (on "${(await activeElement(page)).name || 'the page body'}")`}`);
      }
    }
    const ok = Boolean(name) && focusIn && tabStays && backStays && (!escapeCloses || (closed && returned));
    record('K5', '2.1.2 / 2.4.3 / 4.1.2', `${label}: named, takes focus, holds Tab and Shift+Tab, closes on Escape, returns focus`, ok ? 'pass' : 'fail', facts.join('; '));
  };
  await check('K5', async () => {
    {
      const { context, page } = await open();
      await teacherHome(page);
      await dialogCheck(page, 'teacher, classic view: Find', { opener: (p) => p.getByRole('button', { name: /^Find/ }) });
      await context.close();
    }
    {
      const { context, page } = await open();
      await teacherHome(page, { newView: true });
      await dialogCheck(page, 'teacher, new view: Find', { opener: (p) => p.locator('button.tn-find') });
      // The account menu is a disclosure, not a dialog: Escape should close it and keep focus on its button.
      const summary = page.locator('summary[aria-label="Account menu"]').first();
      await summary.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      const opened = await summary.evaluate((el) => el.parentElement.open);
      await page.keyboard.press('Tab');
      const firstItem = await activeElement(page);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      const stillOpen = await summary.evaluate((el) => el.parentElement.open);
      const focusBack = await summary.evaluate((el) => el === document.activeElement);
      record('K5', '2.1.1 / 2.4.3', 'teacher, new view: the account menu opens with Enter, Tab enters it, Escape closes it and returns focus to its button',
        opened && !stillOpen && focusBack ? 'pass' : 'fail', `opened ${opened}; first item "${firstItem.name}"; after Escape open=${stillOpen}, focus back on the button=${focusBack}`);
      // And Tab out of it: an open menu left behind lies over the controls focus moves on to.
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      let tabs = 0;
      let inMenu = true;
      for (; tabs < 8 && inMenu; tabs += 1) {
        await page.keyboard.press('Tab');
        inMenu = await summary.evaluate((el) => el.parentElement.contains(document.activeElement));
      }
      await page.waitForTimeout(300);
      const leftOpen = await summary.evaluate((el) => el.parentElement.open);
      record('K5', '2.4.3 / 2.4.11', 'teacher, new view: the account menu closes when Tab leaves it', !inMenu && !leftOpen ? 'pass' : 'fail', `${tabs} Tab(s) to leave the menu; menu still open=${leftOpen}; focus now on "${(await activeElement(page)).name}"`);
      await context.close();
    }
    {
      const { context, page } = await open();
      await teacherHome(page);
      await page.locator('nav[aria-label="Teacher dashboard navigation"] button[title="Students"]').evaluate((button) => button.click());
      await page.waitForTimeout(1500);
      await dialogCheck(page, 'teacher, classic view: a student\'s drawer', { opener: (p) => p.getByRole('main').getByRole('button', { name: /, / }), selector: '[data-student-profile-drawer]' });
      await context.close();
    }
    {
      const { context, page } = await open({ school: false });
      await page.goto(`${origins.audit}/tests/browser/keyboardSweep.html?tool=graphing2&shell=assignment&run=a11y-dialog`, { timeout: 180_000 });
      await page.waitForSelector('[data-kb-sentinel="end"]', { timeout: 180_000 });
      await page.waitForTimeout(1500);
      await dialogCheck(page, 'student: Work View (the full-screen view of a graph question)', { opener: (p) => p.getByRole('button', { name: /Work View|full screen|Expand/i }) });
      await dialogCheck(page, 'student: the Scratchpad', { opener: (p) => p.getByRole('button', { name: /Scratchpad/i }) });
      await context.close();
    }
  });

  // ------------------------------------------------------------- K6, K7
  const QUESTION_PAGES = [
    ['stepAlgebra2', null], ['graphing2', null], ['intervalNumberLine', null], ['matrixLab', null], ['linearTableWorkbench', null], ['polynomialWorkshop', null],
    ['radicalWorkshop', null], ['systemsWorkspace', null], ['fraction', 'legacy'], ['multiAnswer', 'legacy'], ['functionGraph', 'legacy'], ['graphAnalysis', 'legacy'],
  ];
  await check('K6', async () => {
    const { context, page } = await open({ school: false });
    const lines = [];
    let rawLatex = 0;
    let boxes = 0;
    let unnamedBoxes = 0;
    for (const [tool, variant] of QUESTION_PAGES) {
      await page.goto(`${origins.audit}/tests/browser/keyboardSweep.html?tool=${tool}${variant ? `&variant=${variant}` : ''}&shell=assignment&run=a11y-math`, { timeout: 180_000 });
      await page.waitForSelector('[data-kb-sentinel="end"]', { timeout: 180_000 });
      await page.waitForTimeout(1500);
      const snapshot = await page.locator('.mathmaster-question-stage').first().ariaSnapshot().catch(() => '');
      const latex = snapshot.match(/\\(frac|sqrt|left|right|cdot|le|ge|times|text|begin|placeholder)\b|\^\{|_\{/g) || [];
      rawLatex += latex.length;
      const fields = await page.evaluate(() => [...document.querySelectorAll('.mathmaster-question-stage math-field')].filter((el) => el.checkVisibility()).map((el) => el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ').trim() || ''));
      boxes += fields.length;
      unnamedBoxes += fields.filter((name) => !name).length;
      lines.push(`${tool}${variant ? `:${variant}` : ''}: ${fields.length} math box(es)${fields.length ? `, e.g. "${(fields.find(Boolean) || 'UNNAMED').slice(0, 50)}"` : ''}; raw LaTeX in the tree: ${latex.length}`);
    }
    record('K6', '1.1.1', `math boxes are named for a screen reader (${QUESTION_PAGES.length} question types read)`, unnamedBoxes === 0 && boxes > 0 ? 'pass' : (boxes ? 'fail' : 'note'), `${boxes} box(es), ${unnamedBoxes} unnamed. ${lines.join(' | ')}`);
    record('K6', '1.1.1', 'displayed mathematics reaches the accessibility tree as words, not as LaTeX source', rawLatex === 0 ? 'pass' : 'fail', `${rawLatex} piece(s) of raw LaTeX found in ${QUESTION_PAGES.length} question types`);
    await context.close();
  });
  await check('K7', async () => {
    const { context, page } = await open({ school: false });
    const lines = [];
    let graphs = 0;
    let silent = 0;
    for (const [tool, variant] of [['graphing2', null], ['functionGraph', 'legacy'], ['graphAnalysis', 'legacy'], ['graphing', 'legacy'], ['intervalNumberLine', null], ['numberLine', 'legacy'], ['systemsWorkspace', null], ['transformationsLab', null], ['parabolaGeometryLab', null], ['complexPlaneLab', null], ['relationMapping', null], ['graphStory', 'legacy']]) {
      await page.goto(`${origins.audit}/tests/browser/keyboardSweep.html?tool=${tool}${variant ? `&variant=${variant}` : ''}&shell=assignment&run=a11y-graph`, { timeout: 180_000 });
      await page.waitForSelector('[data-kb-sentinel="end"]', { timeout: 180_000 });
      await page.waitForTimeout(1500);
      const found = await page.evaluate(() => {
        const words = (ids) => (ids || '').split(/\s+/).filter(Boolean).map((id) => (document.getElementById(id)?.textContent || '').replace(/\s+/g, ' ').trim()).join(' ').trim();
        return [...document.querySelectorAll('.mathmaster-question-stage svg, .mathmaster-question-stage canvas')].filter((el) => {
          const box = el.getBoundingClientRect();
          return el.checkVisibility() && box.width >= 120 && box.height >= 60 && !el.closest('[aria-hidden="true"]') && !el.parentElement.closest('svg');
        }).map((el) => {
          const name = el.getAttribute('aria-label') || words(el.getAttribute('aria-labelledby')) || el.querySelector(':scope > title')?.textContent || '';
          const description = words(el.getAttribute('aria-describedby')) || el.querySelector(':scope > desc')?.textContent || '';
          const holder = el.closest('[role="img"], [role="group"], [role="application"], figure');
          const holderName = holder && holder !== el ? (holder.getAttribute('aria-label') || words(holder.getAttribute('aria-labelledby')) || words(holder.getAttribute('aria-describedby')) || holder.querySelector('figcaption')?.textContent || '') : '';
          return { role: el.getAttribute('role'), name: name.trim(), description: description.trim(), holderName: holderName.trim(), focusable: el.tabIndex >= 0 };
        });
      });
      graphs += found.length;
      const quiet = found.filter((entry) => !entry.name && !entry.description && !entry.holderName);
      silent += quiet.length;
      lines.push(`${tool}${variant ? `:${variant}` : ''}: ${found.length} graph(s)${found[0] ? `, role ${found[0].role || 'none'}, name "${(found[0].name || found[0].holderName).slice(0, 50)}", description ${found[0].description.length} characters${found[0].focusable ? ', keyboard-focusable' : ''}` : ''}${quiet.length ? `, ${quiet.length} WITH NO TEXT` : ''}`);
    }
    record('K7', '1.1.1', 'every graph or diagram a question draws has a name or a description in the accessibility tree', silent === 0 && graphs > 0 ? 'pass' : 'fail', `${graphs} graph(s), ${silent} with no text. ${lines.join(' | ')}`);
    await context.close();
  });

  // ------------------------------------------------------------------ K8
  await check('K8', async () => {
    const { context, page } = await open({ school: false });
    await page.goto(`${origins.audit}/tests/browser/accessibilitySecureExam.html?stage=test`, { timeout: 180_000 });
    await page.locator('[data-test-cycle-stage="test"]').waitFor({ timeout: 180_000 });
    await page.getByRole('button', { name: /Start Test/ }).first().click();
    await page.getByText('You can change any answer until you submit').first().waitFor({ timeout: 30_000 });
    const start = await page.locator('body').innerText();
    const timeWords = (start.match(/[^.\n]*(minute|time limit|timed|no time limit|untimed|extra time)[^.\n]*/gi) || []).slice(0, 3).map((line) => line.trim());
    await page.getByRole('button', { name: /Start Test/ }).first().click();
    await page.getByText(/slope-intercept form/).first().waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    const clocks = await page.evaluate(() => [...document.querySelectorAll('[role="timer"], [data-secure-timer], [data-timer], [class*="timer" i], [class*="clock" i], [class*="time-left" i]')].filter((el) => el.checkVisibility()).map((el) => ({
      role: el.getAttribute('role'), live: el.closest('[aria-live]')?.getAttribute('aria-live') || null, name: el.getAttribute('aria-label'), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50),
    })));
    record('K8', '2.2.1', 'secure test: what the start screen says about time, and any clock on a question', 'note',
      `start screen: ${timeWords.length ? timeWords.map((line) => `"${line.slice(0, 120)}"`).join('; ') : 'says nothing about a time limit'}. Clocks on the question: ${clocks.length ? clocks.map((clock) => `${clock.role || 'no role'} "${clock.name || clock.text}" aria-live=${clock.live}`).join('; ') : 'none (the stubbed test has no countdown)'}`);
    // The secure test's clock is a button: pressing it hides the countdown (and shows it again).
    const clockButton = page.locator('[data-secure-timer]').first();
    if (await clockButton.count()) {
      const before = (await clockButton.innerText()).trim();
      await clockButton.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      const hidden = (await clockButton.innerText()).trim();
      await page.keyboard.press('Enter');
      record('K8', '2.2.2', 'secure test: the countdown can be hidden and shown again from the keyboard', /show timer/i.test(hidden) ? 'pass' : 'note', `the clock button read "${before}", then "${hidden}" after Enter; its name for a screen reader: "${await clockButton.getAttribute('aria-label')}"`);
    }
    const chatty = clocks.filter((clock) => clock.live && clock.live !== 'off');
    record('K8', '4.1.3', 'a running clock does not announce every second', chatty.length ? 'fail' : 'pass', chatty.length ? `${chatty.length} clock(s) inside a live region` : `${clocks.length} clock(s), none inside a live region`);
    await context.close();
  });

  // ------------------------------------------------------------------ K9
  await check('K9', async () => {
    const { context, page } = await open({ school: false });
    await page.goto(`${origins.audit}/tests/browser/mathKeypadToolbar.html`, { timeout: 180_000 });
    await page.locator('math-field').first().waitFor({ timeout: 180_000 });
    await page.locator('math-field').first().focus();
    const toolbar = page.locator('[role="toolbar"][aria-label="Math tools"]');
    await toolbar.waitFor({ timeout: 30_000 });
    const keys = await toolbar.getByRole('button').evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label') || button.textContent.trim()));
    const unnamed = keys.filter((name) => !name).length;
    record('K9', '4.1.2', 'the math keypad is a named toolbar and every key has a name', unnamed === 0 && keys.length > 0 ? 'pass' : 'fail', `${keys.length} key(s), ${unnamed} unnamed; e.g. ${keys.slice(0, 6).map((name) => `"${name}"`).join(', ')}`);
    const before = await page.locator('math-field').first().evaluate((field) => field.value);
    let inToolbar = false;
    let tabsToKeypad = 0;
    for (; tabsToKeypad < 4 && !inToolbar; tabsToKeypad += 1) {
      await page.keyboard.press('Tab');
      inToolbar = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="toolbar"]')));
    }
    await page.keyboard.press('ArrowRight');
    const key = (await activeElement(page)).name;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    const after = await page.locator('math-field').first().evaluate((field) => field.value);
    const backInField = await page.evaluate(() => document.activeElement?.localName === 'math-field');
    record('K9', '2.1.1', 'the keypad works from the keyboard: Tab enters it, an arrow key moves, Enter types the key into the math box and gives the box its focus back',
      inToolbar && after !== before && backInField ? 'pass' : 'fail', `in the toolbar after ${tabsToKeypad} Tab(s)=${inToolbar}; pressed "${key}"; box went from "${before}" to "${after}"; focus back in the box=${backInField}`);
    for (let index = 0; index < tabsToKeypad; index += 1) await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const left = await page.evaluate(() => !document.activeElement?.closest('[role="toolbar"]'));
    record('K9', '2.1.2', 'the keypad is one Tab stop and not a trap', left ? 'pass' : 'fail', left ? 'one Tab after entering the keypad left it' : 'focus was still in the keypad one Tab after entering it');
    await context.close();
  });

  await browser.close();
  stopServers();

  const tally = (result) => records.filter((entry) => entry.result === result).length;
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'keyboard-reader-checks.json'), `${JSON.stringify({ date: new Date().toISOString().slice(0, 10), browser: 'Chromium (Playwright)', records }, null, 1)}\n`);
  const cell = (text) => String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const lines = [
    '# Keyboard and screen-reader checks, by script', '',
    `Run on ${new Date().toISOString().slice(0, 10)} in Chromium. ${records.length} checks: ${tally('pass')} pass, ${tally('fail')} fail, ${tally('note')} recorded for a person to judge, ${tally('error')} could not run.`, '',
    'No screen reader was used. "Given to a screen reader" means Chromium\'s accessibility tree.', '',
    '| Check | WCAG | What was done | Result | What happened |', '| --- | --- | --- | --- | --- |',
    ...records.map((entry) => `| ${entry.id} | ${cell(entry.criterion)} | ${cell(entry.what)} | ${entry.result} | ${cell(entry.evidence)} |`), '',
  ];
  writeFileSync(path.join(outDir, 'keyboard-reader-checks.md'), `${lines.join('\n')}\n`);
  console.log(`\n${records.length} checks: ${tally('pass')} pass, ${tally('fail')} fail, ${tally('note')} note, ${tally('error')} error. Wrote ${path.relative(repo, path.join(outDir, 'keyboard-reader-checks.md'))}`);
};

try {
  await main();
} catch (error) {
  stopServers();
  console.error(`The checks could not run: ${error.stack || error}`);
  process.exit(1);
}
