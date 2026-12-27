// "NOT BEING SAVED" SURVIVES A RELOAD OF THE TAB WHILE IT IS TRUE (pass 3, wave 7, W7-3).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5188 node tests/browser/teacherWorkflow/draftSaveNoticeReloadJourneys.mjs
//
// The real App, signed in as a student. The draft-save problems lived in the
// page's memory only: after a reload Home and the assignment said nothing
// until the next failed write. Now a backup problem (the server backup refused
// a draft that is still on this device) is kept in the tab's sessionStorage.
//
//   R1  A draft the backup refused, then a reload: the account loads again
//       (App no longer clears the problems when an account arrives) and
//       the assignment says the work is only on this device.
//   R2  The student edits that draft and it is backed up: the notice goes at
//       once, and a second reload does not bring it back.
//   R3  A kept problem for a draft that is no longer on the device (retired,
//       submitted elsewhere) is not shown after a reload.
//   K   An answer is kept only for the question it was typed on: Next,
//       Previous, the question list, the keyboard and the way back to
//       assignments; and the next question keeps the one typed on it.
//   S   A question that has not changed keeps what the student typed: one with
//       its own numbers, opened for the first time, on a Chromebook and a phone.
//
// The refusal is planted the way draftSaveHealth.js keeps it (the guard that
// refuses a real draft is covered by draftSaveFailureNotice.test.mjs). At
// 1366×900. Exit code 1 on any failure.
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const STUDENT = '910002';
const ASSIGNMENT = 'a-today';
const KEPT = 'mathmaster:draft-save-health:v1';
const REFUSED = /can only be saved on this device, not backed up/;

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
  return Boolean(ok);
};

const signedIn = async (page, { reset = false } = {}) => {
  const search = new URLSearchParams({ as: 'student', studentId: STUDENT, questions: 'real', ...(reset ? { reset: '1' } : {}) });
  await page.goto(`${PAGE}?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.waitForTimeout(800);
};
const openAssignment = async (page) => {
  await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click();
  await page.locator('.mathmaster-question-stage math-field').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(600);
};
const typeIntoFirst = async (page, text) => {
  const field = page.locator('.mathmaster-question-stage math-field').first();
  await field.click();
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(text, { delay: 25 });
  await page.keyboard.press('Tab');
};
const draftKeys = (page) => page.evaluate((prefix) => Object.keys(window.localStorage).filter((key) => key.startsWith(prefix)), `mathmaster:draft:v2::${STUDENT}:${ASSIGNMENT}:`);
const plant = (page, keys) => page.evaluate(([name, value]) => window.sessionStorage.setItem(name, value), [KEPT, JSON.stringify({ 'backup-refused': keys })]);
const kept = (page) => page.evaluate((name) => window.sessionStorage.getItem(name), KEPT);
const says = async (page, pattern, ms = 4000) => {
  const deadline = Date.now() + ms;
  for (;;) {
    const text = await page.locator('body').innerText();
    if (pattern.test(text) || Date.now() > deadline) return pattern.test(text);
    await page.waitForTimeout(250);
  }
};

const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 900 } });
const page = await context.newPage();
page.on('pageerror', (error) => failures.push(`page error ${error.message}`));

await signedIn(page, { reset: true });
await openAssignment(page);
await typeIntoFirst(page, '7');
await page.waitForTimeout(3500);
const keys = await draftKeys(page);
const draft = keys.find((key) => !key.includes(':ui') && !key.endsWith(':resume')) || keys[0];
check(Boolean(draft), 'the first question has a draft on this device', JSON.stringify(keys));

console.log('\nR1 — refused by the backup, then the tab reloads');
await plant(page, [draft]);
await signedIn(page);
check(Boolean(await kept(page)), 'the kept problem survives the account loading again', String(await kept(page)));
check(await says(page, /Some work needs attention/), 'Home says some work needs attention');
await openAssignment(page);
check(await says(page, REFUSED), 'the assignment says the work is only on this device');

console.log('\nR2 — the student edits it and the backup takes it');
await typeIntoFirst(page, '8');
await page.waitForTimeout(1500);
check(!(await says(page, REFUSED, 1000)), 'the notice goes once the draft is backed up');
check((await kept(page)) === null, 'and nothing is kept for the next reload', String(await kept(page)));
await signedIn(page);
await openAssignment(page);
check(!(await says(page, REFUSED, 2500)), 'a reload does not bring it back');

console.log('\nR3 — a kept problem for a draft no longer on the device');
await plant(page, [`mathmaster:draft:v2::${STUDENT}:${ASSIGNMENT}:9:0:student`]);
await signedIn(page);
check(!(await says(page, /Some work needs attention/, 2000)), 'Home does not say so');
check((await kept(page)) === null, 'and it is dropped', String(await kept(page)));

await context.close();

console.log('\nK — an answer is kept only for the question it was typed on');
const threeQuestions = ({ assignment, student }) => {
  const store = window.__mmHarnessStore;
  const question = (n) => ({ prompt: `Solve ${n}x = ${n * 5} for x.`, type: 'literal', solveFor: 'x', acceptedAnswers: ['5'], questionId: `kept-${n}`, activityRole: 'classwork' });
  const { sections } = store.get(`assignments/${assignment}`);
  store.update(`assignments/${assignment}`, { sections: sections.map((section) => (section.role === 'classwork' ? { ...section, questions: [question(2), question(3), question(4)] } : section)) });
  const grades = store.get(`grades/${student}`) || {};
  store.update(`grades/${student}`, { gradesByAssignment: { ...(grades.gradesByAssignment || {}), [assignment]: {} } });
};
const answersKept = (view) => view.evaluate(() => window.__mmHarnessStore.paths('studentResponseCheckpoints/')
  .map((path) => window.__mmHarnessStore.get(path)).map((kept) => `${kept.questionId}=${kept.response?.value || (kept.response?.fields || []).map((field) => field.response ?? field.value).join('/')}${kept.isComplete ? '' : ' (unfinished)'} ${kept.activityRole}`).sort().join(', '));
const on = (view, n) => view.locator('.mathmaster-question-stage').getByText(`Solve ${n}x = ${n * 5} for x.`).first().waitFor({ timeout: 20000 });
const next = (view) => view.getByRole('button', { name: /^Next/ }).first().click();
const previous = (view) => view.getByRole('button', { name: /Previous/ }).first().click();
const WAYS = {
  Next: [2, async (view) => { await next(view); await on(view, 3); }],
  Previous: [3, async (view) => { await previous(view); await on(view, 2); }],
  'the question list': [2, async (view) => {
    const list = view.locator('select').filter({ has: view.locator('option', { hasText: 'Classwork Q3' }) }).first();
    await list.selectOption({ label: await list.locator('option', { hasText: 'Classwork Q3' }).first().textContent() }); await on(view, 4);
  }],
  'Next, by keyboard': [2, async (view) => { await view.getByRole('button', { name: /^Next/ }).first().press('Enter'); await on(view, 3); }],
  'the way back to assignments': [2, async (view) => { await view.locator('.mathmaster-assignment-unified-nav button').first().click(); await view.locator('.mathmaster-question-stage').waitFor({ state: 'detached', timeout: 20000 }); }],
};
for (const [way, [n, leave]] of Object.entries(WAYS)) {
  for (const [when, pause] of [['at once', 0], ['after a pause', 2600]]) {
    const school = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
    const view = await school.newPage();
    view.on('pageerror', (error) => failures.push(`page error ${error.message}`));
    await view.goto(`${PAGE}?${new URLSearchParams({ as: 'student', studentId: STUDENT, questions: 'real', reset: '1', p3StartMin: '40' })}`, { timeout: 180000 });
    await view.getByText('Log Out').first().waitFor({ timeout: 180000 });
    await view.waitForTimeout(800);
    await view.evaluate(threeQuestions, { assignment: ASSIGNMENT, student: STUDENT });
    await view.waitForTimeout(600);
    await openAssignment(view);
    for (let at = 2; at < n; at += 1) { await next(view); await on(view, at + 1); await view.waitForTimeout(500); }
    await view.locator('.mathmaster-question-stage math-field').first().click();
    await view.keyboard.type('7');
    await view.waitForTimeout(pause || 150);
    await leave(view);
    await view.waitForTimeout(2600);
    const now = await answersKept(view);
    check(now === `kept-${n}=7 classwork`, `K  ${way}, ${when}: the answer is kept for its own question and for no other`, now || 'nothing kept');
    if (way === 'Next') {
      await view.locator('.mathmaster-question-stage math-field').first().click();
      await view.keyboard.type('4');
      await view.waitForTimeout(2600);
      const both = await answersKept(view);
      check(both === `kept-${n}=7 classwork, kept-${n + 1}=4 classwork`, `K  ${way}, ${when}, then an answer typed there: each question keeps its own`, both || 'nothing kept');
    }
    await school.close();
  }
}

console.log('\nS — a question that has not changed keeps what the student typed');
for (const [device, options] of [['Chromebook', { viewport: { width: 1366, height: 768 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const school = await newSchoolContext(browser, options);
  const view = await school.newPage();
  view.on('pageerror', (error) => failures.push(`page error ${error.message}`));
  await view.goto(`${PAGE}?${new URLSearchParams({ as: 'student', studentId: STUDENT, questions: 'family', reset: '1', p3StartMin: '40' })}`, { timeout: 180000 });
  await view.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await view.waitForTimeout(800);
  await openAssignment(view);
  const prompt = () => view.locator('.mathmaster-question-stage .mathmaster-question-prompt').first().innerText();
  const asked = await prompt();
  await view.locator('.mathmaster-question-stage math-field').first().click();
  await view.keyboard.type('7');
  const state = () => view.evaluate(() => {
    const submit = [...document.querySelectorAll('button')].filter((button) => /^Submit/.test(button.textContent.trim()) && button.getBoundingClientRect().height > 0)[0];
    return `${document.querySelector('.mathmaster-question-stage math-field')?.value} in the box, Submit ${!submit ? 'missing' : submit.disabled || submit.getAttribute('aria-disabled') === 'true' ? 'closed' : 'open'}`;
  });
  for (const [after, wait] of [['at once', 500], ['once it is saved', 4000], ['after the clock has moved on', 32000]]) {
    await view.waitForTimeout(wait);
    const now = await state();
    check(now === '7 in the box, Submit open', `S  ${device}, ${after}: the answer can still be submitted`, now);
  }
  const kept = await answersKept(view);
  check(/=7 classwork$/.test(kept) && !kept.includes('unfinished'), `S  ${device}: and it is kept, finished`, kept || 'nothing kept');
  check(await prompt() === asked, `S  ${device}: it is the same question`);
  await school.close();
}
{
  const school = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  const view = await school.newPage();
  view.on('pageerror', (error) => failures.push(`page error ${error.message}`));
  await view.goto(`${PAGE}?${new URLSearchParams({ as: 'student', studentId: STUDENT, questions: 'family', reset: '1', p3StartMin: '40' })}`, { timeout: 180000 });
  await view.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await view.waitForTimeout(800);
  await openAssignment(view);
  await view.locator('.mathmaster-question-stage math-field').first().click();
  await view.keyboard.type('7');
  await view.waitForTimeout(150);
  await next(view);
  await view.waitForTimeout(2600);
  const kept = await answersKept(view);
  check(/^[^,]*=7 classwork$/.test(kept) && !kept.includes('unfinished'), 'S  Next: the answer typed on it is kept, finished', kept || 'nothing kept');
  await school.close();
}

await browser.close();
console.log(`\n${failures.length ? `${failures.length} failure(s)` : 'all passed'}`);
process.exit(failures.length ? 1 : 0);
