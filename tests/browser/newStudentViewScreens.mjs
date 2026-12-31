/*
 * THE NEW STUDENT VIEW'S HOME, ASSIGNMENTS LIST AND ASSIGNMENT PAGE, IN A
 * BROWSER (the student view build, slices 3 and 4).
 *
 * With the build switch on (the harness config below defines it; the app's own
 * switch stays false), the harness's synthetic students open Home, Assignments
 * and one assignment, on a laptop, a tablet and two phones, in light and dark, at
 * 200 percent browser text, and with all six accommodations. On each:
 *   - axe (WCAG A and AA) finds nothing;
 *   - the page does not scroll sideways;
 *   - every button, tab and field is at least 32 px high on a laptop and 44 on
 *     a phone (the design's sizes);
 *   - on a phone the docked button sits on the bottom bar, over no part of it,
 *     and Home's bar for an open Warm-Up is there on a phone and nowhere else.
 * Then the journeys: the list by keyboard alone (tabs with the arrow keys, a
 * row opened with Enter, focus on the new page's heading, and Back to the tab
 * it was left on), and Late Pass: the list's button opens today's confirm
 * step, and a closed section's "Review" opens Review My Work. The harness has
 * no answers service, so that it asks about the pass before any solution is
 * held by tests/platform/studentNextScreens.test.mjs.
 *
 *   node tests/browser/newStudentViewScreens.mjs [--shots=<dir>]
 *
 * It starts its own harness on port 5290 and stops it at the end. With
 * NEW_STUDENT_VIEW_HARNESS_ORIGIN set, it uses that server instead.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditAccessibility } from './accessibilityAudit.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5290;
const ORIGIN = process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN || `http://127.0.0.1:${PORT}`;
const SHOTS = process.argv.find((entry) => entry.startsWith('--shots='))?.slice(8) || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

if (!process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN) {
  const server = spawn('npx', ['vite', '--config', 'tests/browser/teacherWorkflow/newStudentView.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
  // Its own process group, stopped at the end, on a failure and on a signal.
  process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
  let up = false;
  for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
    try { up = (await fetch(`${ORIGIN}/tests/browser/teacherWorkflow/index.html`)).ok; } catch { /* not up yet */ }
    if (!up) await wait(500);
  }
  if (!up) { console.error(`the harness did not start on ${ORIGIN}`); process.exit(1); }
}

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? '✓' : '✗'} ${name}${ok || !detail ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ''}`);
};

const open = async ({ width, height, student = '910002', query = '', dark = false, scale = 1 }) => {
  const phone = width < 600;
  const context = await newSchoolContext(browser, { viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
  await context.route('**/*', (route) => (/^((https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  if (scale !== 1) await (await context.newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: Math.round(13 * scale) } });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=${student}&studentView=new${query}`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForSelector('html[data-student-view="new"] [data-place="assignments"]', { timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('[data-student-next="home"] [data-next-row="a-today"]', { timeout: 60000 });
  return { context, page, phone, errors };
};
const openList = async (page) => {
  await page.locator('[data-place="assignments"]').click();
  await page.waitForSelector('[data-student-next="assignments"] [data-next-row="a-today"]', { timeout: 60000 });
};
const row = (page, id) => page.locator(`[data-next-row="${id}"]`);
const openRow = async ({ page, phone }, id) => {
  await (phone ? row(page, id) : row(page, id).locator('.svn-button--open')).click();
  await page.waitForSelector('[data-student-next="assignment"]');
};

const measure = (page, { least }) => page.evaluate((smallest) => {
  const root = document.querySelector('[data-student-next]');
  const box = (element) => element.getBoundingClientRect();
  const small = [...root.querySelectorAll('button, select, input')].filter((element) => box(element).height > 0 && box(element).height < smallest - 0.5)
    .map((element) => `${element.getAttribute('aria-label') || element.textContent || element.id} ${box(element).height.toFixed(0)}px`);
  const dock = root.querySelector('.svn-dock');
  const bar = document.querySelector('[data-student-frame-places="bar"]');
  return { small, sideways: document.documentElement.scrollWidth - window.innerWidth, dockGap: dock && bar ? Math.abs(box(dock).bottom - box(bar).top) : null, docked: Boolean(dock) };
}, least);

const SIZES = [
  { name: 'laptop', width: 1366, height: 768 },
  { name: 'laptop-dark', width: 1366, height: 768, dark: true },
  { name: 'tablet', width: 800, height: 1100 },
  { name: 'phone', width: 390, height: 844, student: '910004', query: '&teamsGrades=reopened', warmup: true },
  { name: 'phone-dark', width: 390, height: 844, dark: true },
  { name: 'small phone, 200% text', width: 360, height: 740, scale: 2 },
  { name: 'laptop, 200% text', width: 1366, height: 768, scale: 2 },
  { name: 'laptop, six accommodations', width: 1366, height: 768, student: '910005', warmup: true },
  { name: 'phone, six accommodations, dark', width: 390, height: 844, student: '910005', dark: true, warmup: true },
];
const look = async (size) => {
  const view = await open({ query: '&teamsGrades=latePass', ...size });
  const { page, phone } = view;
  const inspect = async (screen) => {
    await page.waitForTimeout(250);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${screen}-${size.name.replace(/[^a-z0-9]+/gi, '-')}.png`) });
    const { counts } = await auditAccessibility(page, { name: screen, viewport: size.name });
    const m = await measure(page, { least: phone ? 44 : 32 });
    const problems = [
      Object.keys(counts).length ? `axe: ${JSON.stringify(counts)}` : '',
      m.sideways > 0 ? `scrolls sideways by ${m.sideways}px` : '',
      m.small.length ? `too small: ${m.small.join('; ')}` : '',
      phone && (screen === 'assignment' || (screen === 'home' && size.warmup)) && !(m.docked && m.dockGap < 1) ? `the docked button is ${m.dockGap}px from the bar` : '',
    ].filter(Boolean);
    check(`${screen}, ${size.name}`, problems.length === 0, problems.join(' | '));
  };
  await page.waitForSelector('[data-next-home-grade]');
  // The attention numbers come on demand (WorkAtAGlance.jsx) and draw nothing when all are none; this student has late work.
  if (size.student === '910004') await page.waitForSelector('[data-work-at-a-glance]');
  await inspect('home');
  const bars = await page.locator('[data-next-live-bar]').count();
  const warmup = await page.locator('[data-next-live-bar], [data-next-action="warmup"]').count();
  check(`the open Warm-Up is ${phone ? 'in the bar' : 'in Do this next'}, once, ${size.name}`, warmup === (size.warmup ? 1 : 0) && bars === (phone && size.warmup ? 1 : 0), `${bars} bars, ${warmup} in all`);
  await openList(page);
  await inspect('assignments');
  await page.getByRole('tab', { name: /Can reopen/ }).click();
  await inspect('assignments-can-reopen');
  await page.getByRole('tab', { name: /To do/ }).click();
  await openRow(view, 'a-today');
  await inspect('assignment');
  check(`no page error, ${size.name}`, view.errors.length === 0, view.errors.join(' | '));
  await view.context.close();
};

// A press on a laptop row opens that row, and the row's button covers nothing else. Safari gives "position: relative" on
// a <tr> no box to stand in, so the same is asked with that taken away: one button once lay over the whole page there.
const rowPress = async (safari, screen) => {
  const { page, context } = await open({ width: 1366, height: 768, query: '&teamsGrades=latePass' });
  if (screen === 'assignments') await openList(page);
  await row(page, 'a-today').waitFor({ timeout: 20000 });
  if (safari) await page.addStyleTag({ content: 'tr { position: static !important; }' });
  const under = await page.evaluate(() => [...document.querySelectorAll('[data-student-next] :is([role="tab"], input, select, button)')].filter((element) => {
    const box = element.getBoundingClientRect();
    return !element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
  }).map((element) => element.id || element.getAttribute('aria-label')));
  const as = `, ${screen}${safari ? ', rows placed as Safari does' : ''}`;
  check(`row: nothing lies over a tab, a field or a button${as}`, under.length === 0, under.join('; '));
  await row(page, 'a-today').locator('th').click();
  const opened = await page.locator('[data-student-next="assignment"] h1').textContent({ timeout: 9000 }).catch(() => 'another page');
  check(`row: a press on the first title opens that assignment${as}`, /^Systems of Equations/.test(opened), opened);
  await context.close();
};

const keyboard = async () => {
  const { page, context } = await open({ width: 1366, height: 768 });
  await openList(page);
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim() || '');
  await page.waitForFunction(() => document.activeElement?.localName === 'h1', null, { timeout: 5000 }).catch(() => {});
  check('keyboard: focus is on the screen\'s heading', await focused() === 'Assignments', await focused());
  const order = [];
  for (let press = 0; press < 5; press += 1) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id || document.activeElement.textContent.trim())); }
  check('keyboard: tabs, search, marking period, the row\'s button, then its page', order[0].endsWith('-tab-todo') && order[1] === 'svn-search' && order[2] === 'svn-period' && order[3].startsWith('Continue: ') && order[4].startsWith('Open '), order.join(' → '));
  await page.getByRole('tab', { name: /To do/ }).focus();
  await page.keyboard.press('End');
  check('keyboard: End opens the last tab', (await focused()).startsWith('Done') && await page.getByRole('tab', { name: /Done/ }).getAttribute('aria-selected') === 'true');
  const first = row(page, 'a-yesterday').locator('.svn-button--open');
  await first.focus();
  const ring = await first.evaluate((element) => getComputedStyle(element).outlineStyle);
  check('keyboard: the focused button has a ring', ring !== 'none', ring);
  await page.keyboard.press('Enter');
  await page.waitForSelector('[data-student-next="assignment"]');
  await page.waitForFunction(() => document.activeElement?.localName === 'h1', null, { timeout: 5000 }).catch(() => {});
  check('keyboard: Enter opens the page, with focus on its title', /Lesson 2/.test(await focused()), await focused());
  await page.goBack();
  await page.waitForSelector('[data-student-next="assignments"]');
  check('Back returns to the tab that was open', await page.getByRole('tab', { name: /Done/ }).getAttribute('aria-selected') === 'true');
  await context.close();
};

const latePass = async () => {
  const view = await open({ width: 1366, height: 768, query: '&teamsGrades=latePass' });
  const { page, context } = view;
  await openList(page);
  await page.getByRole('tab', { name: /Can reopen/ }).click();
  await page.getByRole('button', { name: /^Use a Late Pass: Slope/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ timeout: 15000 });
  check('Late Pass: the list\'s button opens the confirm step', /Late Pass/.test(await dialog.innerText()));
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  check('Late Pass: Escape closes it and nothing is spent', await dialog.count() === 0 && /You have 2\./.test(await page.locator('.svn-note').innerText()));
  await openRow(view, 'a-teams-slope');
  await page.getByRole('button', { name: 'Review: Classwork' }).click();
  await page.waitForSelector('[role="tabpanel"] [aria-label="Review my work"]', { timeout: 20000 }).catch(() => {});
  check('"Review" opens My answers, with Review My Work in it', await page.getByRole('tab', { name: 'My answers' }).getAttribute('aria-selected') === 'true' && await page.locator('[role="tabpanel"] [aria-label="Review my work"]').count() === 1);
  await context.close();
};

const homeJourney = async () => {
  const { page, context } = await open({ width: 1366, height: 768 });
  const at = (screen) => page.waitForSelector(`[data-student-next="${screen}"]`, { timeout: 20000 });
  check('Home: the grade is the Grade Center\'s, or says there is none', /^(\d+%|No graded work yet)$/.test(await page.locator('[data-next-home-grade]').innerText()));
  await page.getByRole('button', { name: /^All assignments/ }).focus();
  const order = [];
  for (let press = 0; press < 3; press += 1) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim())); }
  check('Home by keyboard: the row\'s button, its page, then the side cards', /^(Start|Continue): /.test(order[0]) && order[1].startsWith('Open ') && order[2].startsWith('See all grades'), order.join(' → '));
  await page.getByRole('button', { name: /^Open Systems/ }).press('Enter');
  await at('assignment');
  check('Home: Enter on a row opens its page', true);
  await page.goBack();
  await at('home');
  await page.getByRole('button', { name: /^All assignments/ }).click();
  await at('assignments');
  check('Home: All assignments opens the list', true);
  await context.close();
};

// Home's own read, the student's Late Pass uses, waits until Home has painted: with the browser's idle time held back,
// Home is all there and the open pass is not; let go, it comes.
const homeAfterPaint = async () => {
  const { page, context } = await open({ width: 1366, height: 768, query: '&teamsGrades=latePass' });
  await openList(page);
  await page.getByRole('tab', { name: /Can reopen/ }).click();
  await page.getByRole('button', { name: /^Use a Late Pass: Slope/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Use/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click({ timeout: 15000 });
  await page.evaluate(() => {
    const idle = window.requestIdleCallback.bind(window);
    const held = [];
    window.requestIdleCallback = (run) => { held.push(run); return 1e9 + held.length; };
    window.letIdleGo = () => { window.requestIdleCallback = idle; const count = held.length; held.splice(0).forEach((run) => idle(run)); return count; };
  });
  await page.locator('[data-place="home"]').click();
  await page.waitForSelector('[data-student-next="home"] [data-next-row]', { timeout: 20000 });
  await page.waitForTimeout(1500);
  const drawn = await page.locator('[data-next-home-grade], #svn-week, #svn-path').count();
  check('Home paints whole without its Late Pass read', drawn === 3 && await page.locator('[data-next-way="latePass"]').count() === 0, `${drawn} of 3 cards`);
  const held = await page.evaluate(() => window.letIdleGo());
  await page.waitForSelector('[data-next-way="latePass"]', { timeout: 10000 }).catch(() => {});
  check('then, once idle, the open Late Pass is on Home', held > 0 && await page.locator('[data-next-way="latePass"]').count() === 1, await page.locator('[data-next-way]').allInnerTexts().then((all) => all.join(' | ')));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/home-late-pass-laptop.png` });
  await context.close();
};

// The projected TEAMS grade is never shown without the word "estimate", on a phone too.
const estimate = async () => {
  const { page, context } = await open({ width: 390, height: 844, query: '&teamsGrades=latePass' });
  const words = page.getByText('Projected TEAMS · estimate', { exact: true });
  await words.waitFor({ timeout: 20000 });
  const box = await words.boundingBox();
  const other = await page.getByText('MathMaster', { exact: true }).first().boundingBox();
  check('a phone\'s projected TEAMS grade says it is an estimate, in full, beside MathMaster\'s', box.x >= 0 && box.x + box.width <= 390 && Math.abs(box.y - other.y) < 2 && box.height < 30, JSON.stringify([box, other]));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/home-phone-estimate.png` });
  await context.close();
};

// Hidden once, hidden everywhere: pressed on a phone's Home, a grade is gone from the list, the page and Grades too.
const hideEverywhere = async () => {
  const view = await open({ width: 390, height: 844, query: '&teamsGrades=latePass' });
  const { page, context } = view;
  const numbers = async () => (await page.locator('[data-next-grade="number"], [data-next-home-grade]').allInnerTexts()).filter((text) => /\d/.test(text));
  await page.waitForSelector('[data-next-home-grade]');
  const corner = await page.locator('[data-next-hide]').evaluate((button) => {
    const [card, box] = [button.closest('.svn-glance'), button].map((node) => node.getBoundingClientRect());
    return { top: Math.round(box.top - card.top), right: Math.round(card.right - box.right) };
  });
  check('"Hide" is in the top corner of the grade\'s card', corner.top >= 8 && corner.top <= 14 && corner.right >= 8 && corner.right <= 14, JSON.stringify(corner));
  const before = (await numbers()).length;
  await page.getByRole('button', { name: 'Hide grade' }).press('Enter');
  check('Hide grade on a phone\'s Home hides every number there', before > 0 && (await numbers()).length === 0 && await page.getByRole('button', { name: 'Show grade' }).count() === 1, `${before} before`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/home-phone-hidden.png` });
  await openList(page);
  check('and on Assignments', (await numbers()).length === 0 && await page.locator('[data-next-grade="number"]').count() > 0);
  await page.locator('[data-next-row="a-today"]').first().click();
  await page.waitForSelector('[data-student-next="assignment"]', { timeout: 20000 });
  check('and on the assignment\'s page', (await numbers()).length === 0 && await page.locator('[data-next-grade="number"]').count() > 0);
  await page.locator('[data-place="grades"]').click();
  await page.waitForSelector('[data-hide-grade]', { timeout: 20000 });
  check('and Grades knows it is hidden', await page.getByRole('button', { name: 'Show grade' }).count() === 1);
  await context.close();
};

// With the switch on, a page fetches the Home it draws and not the other, and asks for it before the student's record is read.
const oneHome = async () => {
  for (const [what, view, drawn, mine, other] of [
    ['opted in', '&studentView=new', '[data-student-next="home"]', 'StudentNextHome.jsx', 'StudentDashboardView.jsx'],
    ['not opted in', '', '#root nav', 'StudentDashboardView.jsx', 'StudentNextHome.jsx'],
  ]) {
    const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    await context.route('**/*', (route) => (/^((https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
    const page = await context.newPage();
    const asked = [];
    page.on('request', (request) => asked.push(request.url()));
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002${view}`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForSelector(drawn, { timeout: 90000 });
    await page.waitForFunction(() => !document.querySelector('[data-student-screen-opening]') && /Systems of Equations/.test(document.body.innerText), null, { timeout: 60000 });
    await page.waitForTimeout(1500);
    const times = (name) => asked.filter((url) => url.includes(`/src/components/student/${name.startsWith('StudentNext') ? 'next/' : ''}${name}`)).length;
    check(`one Home is fetched, ${what}`, times(mine) === 1 && times(other) === 0, `${times(mine)} and ${times(other)}`);
    await context.close();
  }
};

// Home is drawn with its frame in the first draw: nothing says "Opening…" on the way. And a frame whose file cannot be
// fetched leaves today's Home, whole.
const firstDraw = async () => {
  const watch = () => { window.__said = []; const see = () => { const text = document.body?.innerText || ''; if (/Opening…|Opening Home/.test(text)) window.__said.push(text.slice(0, 80)); requestAnimationFrame(see); }; requestAnimationFrame(see); };
  const start = async (prepare) => {
    const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    await context.route('**/*', (route) => (/^((https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
    const page = await context.newPage();
    await page.addInitScript(watch);
    await prepare?.(page);
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&studentView=new`, { waitUntil: 'load', timeout: 180000 });
    return { context, page };
  };
  const good = await start();
  await good.page.waitForSelector('[data-student-next="home"]', { timeout: 90000 });
  const said = await good.page.evaluate(() => window.__said);
  check('Home and its frame are drawn together, with no "Opening…" first', said.length === 0, JSON.stringify(said.slice(0, 2)));
  await good.context.close();
  const bad = await start((page) => page.route(/StudentFrameChrome/, (route) => route.abort()));
  await bad.page.getByRole('heading', { name: /^Welcome,/ }).waitFor({ timeout: 90000 });
  check('a frame that cannot be fetched leaves today\'s Home and its way around', await bad.page.locator('[data-student-next]').count() === 0 && await bad.page.getByRole('button', { name: 'Continue' }).count() === 1 && await bad.page.getByRole('button', { name: 'Tests & Exams' }).count() + await bad.page.getByRole('link', { name: 'Tests & Exams' }).count() === 1);
  if (SHOTS) await bad.page.screenshot({ path: `${SHOTS}/home-no-frame.png` });
  await bad.context.close();
};

// Three at a time: each page runs the whole app.
// Answers that came in after the work closed wait for the teacher, and Home says so as soon as one arrives, by the
// student's own receipts alone; once the teacher decides, the card is gone.
const homeLateAnswers = async () => {
  for (const [name, size, least] of [['laptop', { width: 1366, height: 768 }, 32], ['laptop, dark', { width: 1366, height: 768, dark: true }, 32], ['phone', { width: 390, height: 844 }, 44], ['small phone, 200% text', { width: 360, height: 740, scale: 2 }, 44]]) {
    const { page, context, errors } = await open(size);
    const card = page.locator('[data-next-waiting]');
    check(`Home, ${name}: nothing waits, no card`, await card.count() === 0);
    await page.evaluate(() => [['one', '910002', 'a-lastweek'], ['two', '910002', 'a-lastweek'], ['three', '910002', 'a-mp1'], ['other', '910005', 'a-p1-ready']]
      .forEach(([id, studentId, assignmentId]) => window.__mmHarnessStore.set(`studentSubmissionReceipts/${id}`, { disposition: 'held-for-teacher', classId: 'c-alg2-p3', studentId, assignmentId })));
    await card.waitFor({ timeout: 20000 });
    const said = (await card.innerText()).replace(/\s+/g, ' ');
    check(`Home, ${name}: a row for each assignment with an answer that waits`, await card.locator('li').count() === 2 && said.includes('Linear Functions — Review 2 of your answers arrived after this assignment closed. Your teacher will decide if they count.') && said.includes('Unit 1 — Test Review 1 of your answers arrived after this assignment closed. Your teacher will decide if it counts.'), said);
    const { small, sideways } = await measure(page, { least });
    check(`Home, ${name}: the card fits, and its rows are tall enough`, sideways <= 0 && !small.length, `${sideways}px sideways; ${small.join('; ')}`);
    const { counts } = await auditAccessibility(page, { name: 'home, late answers', viewport: name });
    check(`Home, ${name}: axe finds nothing with the card there`, !Object.keys(counts).length, Object.keys(counts).join(', '));
    if (SHOTS) { await card.scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(SHOTS, `home-waiting-${name.replace(/[^a-z0-9]+/g, '-')}.png`) }); }
    await page.evaluate(() => ['one', 'two'].forEach((id) => window.__mmHarnessStore.set(`studentSubmissionReceipts/${id}`, { disposition: 'counted', classId: 'c-alg2-p3', studentId: '910002', assignmentId: 'a-lastweek' })));
    await page.waitForFunction(() => document.querySelectorAll('[data-next-waiting] li').length === 1, null, { timeout: 20000 }).catch(() => {});
    check(`Home, ${name}: decided, that row is gone`, await card.locator('li').count() === 1);
    await card.getByRole('button').press('Enter');
    await page.waitForSelector('[data-student-next="assignment"]', { timeout: 20000 });
    check(`Home, ${name}: Enter on the row opens that assignment's page`, /Unit 1 — Test Review/.test(await page.locator('[data-student-next="assignment"]').innerText()));
    check(`Home, ${name}: no page error`, !errors.length, errors.join('; '));
    await context.close();
  }
};

const jobs = [...SIZES.map((size) => [size.name, () => look(size)]), ['keyboard', keyboard], ...['assignments', 'home'].flatMap((screen) => [[`row, ${screen}`, () => rowPress(false, screen)], [`row, ${screen}, as Safari`, () => rowPress(true, screen)]]), ['home', homeJourney], ['home after paint', homeAfterPaint], ['home, late answers', homeLateAnswers], ['estimate', estimate], ['first draw', firstDraw], ['hide', hideEverywhere], ['one home', oneHome], ['late pass', latePass]];
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [name, run] = job;
    try { await run(); } catch (error) { check(name, false, error.message.split('\n').slice(0, 3).join(' ')); }
  }
};
await Promise.all([worker(), worker(), worker()]);
await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n${failures.map((failure) => `  ${failure}`).join('\n')}`);
  process.exit(1);
}
console.log('\nHome, the Assignments list and the assignment page hold on every size measured.');
process.exit(0);
