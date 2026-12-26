// THE PATH SIMULATOR'S QUESTION BENCH OPENS TODAY'S LESSONS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/questionBenchJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// It said "No classroom assignment exists yet" in a school full of lessons: it
// read an assignment's flat question list, and a lesson keeps its questions in
// its sections. On a laptop and a phone, in light and dark:
//
//   - the lessons are listed, and each question of the one chosen;
//   - a Test Cycle is not, nor a Test section's question in another lesson;
//   - a question opens, is answered, and the answer reaches the simulated student;
//   - the search for exam skills, which is on this screen, can be reached;
//   - the page does not scroll sideways;
//   - Student experience still opens on My Math Path, not on "Nothing assigned yet".
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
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
const TEST_CYCLE = 'Unit 4 Test — Linear Functions';
const LESSON = 'Slope Foundations';
const TEST_PROMPT = 'A Test question nobody may see here';

for (const device of [
  { name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 },
  { name: 'laptop, dark', width: 1366, height: 768, dark: true }, { name: 'phone, dark', width: 390, height: 844, dark: true },
]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height }, colorScheme: device.dark ? 'dark' : 'light', deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', (error) => check(false, `${device.name}: no page error`, error.message));
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${device.name.replace(', ', '-')}-${name}.png`) }); };
  try {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&innerScreens=1&questions=real`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 90000 });
    // One lesson has a Test section beside its own, whose question calls itself practice (only its section says Test), and a standard on its first question.
    await page.evaluate(({ title, prompt }) => {
      const store = window.__mmHarnessStore;
      const at = store.paths('assignments/').find((entry) => store.get(entry).title === title);
      const lesson = store.get(at);
      store.set(at, { ...lesson, sections: [...lesson.sections.map((section, at) => (at ? section : { ...section, questions: section.questions.map((question) => ({ ...question, standards: { primary: ['A.5A'] } })) })), { id: 'unit-test', role: 'test', title: 'Test', questions: [{ questionId: 'unit-test-1', activityRole: 'practice', type: 'literal', prompt, solveFor: 'x', acceptedAnswers: ['4'] }] }] });
    }, { title: LESSON, prompt: TEST_PROMPT });
    await page.goto(`${ORIGIN}/teacher/simulator?innerScreens=1&questions=real`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('group', { name: 'Simulator mode' }).getByRole('button', { name: 'Question bench', exact: true }).click();
    const lessons = page.locator('label', { hasText: /^Assignment/ }).locator('select');
    await lessons.waitFor({ timeout: 15000 }).catch(() => {});
    const listed = await lessons.locator('option').allInnerTexts();
    check(listed.includes(LESSON), `${device.name}: the lessons are listed`, listed.join(' | ') || 'no list at all');
    if (!listed.length) { await shot('empty'); await context.close(); continue; }
    check(!listed.includes(TEST_CYCLE), `${device.name}: a Test Cycle is not`);
    await lessons.selectOption({ label: LESSON });
    const questions = page.locator('label', { hasText: /^Question/ }).locator('select');
    const offered = await questions.locator('option').allInnerTexts();
    check(offered.length === 6 && offered.every((text, at) => text.startsWith(`${at + 1}. `)), `${device.name}: its six questions are listed`, offered.join(' | '));
    check(!offered.some((text) => text.includes(TEST_PROMPT)), `${device.name}: the Test section's question is not`);
    await page.getByRole('button', { name: 'Start simulation', exact: true }).click();
    // The first question: 2y = 10.
    await page.getByRole('heading', { name: /One question, in the real renderer/ }).waitFor();
    await page.waitForTimeout(2500);
    await shot('question');
    const why = page.locator('dt', { hasText: 'Performance' }).locator('xpath=following-sibling::dd[1]');
    check(/from 0 items/.test(await why.innerText()), `${device.name}: the simulated student starts with no evidence`, await why.innerText());
    const field = page.locator('math-field:visible').first();
    await field.click();
    await page.keyboard.type('5');
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: /^Submit/ }).first().click();
    await page.waitForTimeout(1500);
    check(/from 1 item$/.test(await why.innerText()), `${device.name}: an answer typed here reaches the simulated student`, await why.innerText());
    await shot('answered');
    const search = page.getByLabel(/Search CCMR standards/);
    await search.scrollIntoViewIfNeeded();
    await shot('search');
    const hint = await search.evaluate((input) => {
      const style = getComputedStyle(input);
      const pen = document.createElement('canvas').getContext('2d');
      pen.font = style.font;
      return { text: input.placeholder, needs: Math.ceil(pen.measureText(input.placeholder).width), room: Math.floor(input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)) };
    });
    check(hint.needs <= hint.room, `${device.name}: the exam skill search's examples are not cut off`, `${hint.needs}px in ${hint.room}px`);
    for (const example of hint.text.replace(/^Try /, '').split(/, or |, | or /)) {
      await search.fill(example);
      await page.waitForTimeout(500);
      check(await search.locator('xpath=ancestor::label/..').getByRole('button').count() > 0, `${device.name}: "${example}" finds something`);
    }
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${device.name}: no sideways scroll`);
    for (let at = 1; at < offered.length; at += 1) {
      await questions.selectOption({ index: at });
      await page.waitForTimeout(600);
      check(!(await page.getByText('No question selected.').count()), `${device.name}: question ${at + 1} opens`);
    }
    await page.getByRole('group', { name: 'Simulator mode' }).getByRole('button', { name: 'Student experience', exact: true }).click();
    await page.getByText('Your Weekly Math Path').first().waitFor({ timeout: 20000 }).catch(() => {});
    check(await page.getByText('Your Weekly Math Path').count() > 0 && !(await page.getByText('Nothing assigned yet').count()), `${device.name}: Student experience still opens on My Math Path`);
  } catch (error) {
    check(false, `${device.name}: the walk ran to the end`, error.message.split('\n')[0]);
    await shot('stopped');
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe Question bench opens today\'s lessons, and no Test.');
