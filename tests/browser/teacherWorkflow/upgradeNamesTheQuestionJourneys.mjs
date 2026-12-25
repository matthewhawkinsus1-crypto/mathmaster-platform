// A CONTENT UPGRADE SHOWS QUESTIONS, NOT THE LESSON FILE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/upgradeNamesTheQuestionJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The dialog named each question by the file's own id ("m3l1-dol-1") and showed
// its wording with the blanks unfilled ("Solve {{equation}}."). Here: "Question
// 4", an example with its equation typeset, the same numbers before and after,
// and ____ where nothing can fill a blank.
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
const open = async (page, name) => {
  const item = page.locator('nav, aside').getByRole('button', { name }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
};

const STORE = 'mm-teacher-workflow-harness-db-v1';
// Unit 3, Lesson 1's own question.
const TEMPLATE = {
  questionId: 'm3l1-dol-1', activityRole: 'warmup', prompt: 'Solve {{equation}}.', dok: 2, difficultyBand: 2,
  standard: 'A.5A', alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary' }], studentActions: ['solveStepByStep'],
  questionFamily: { id: 'linear.multiStepEquation', version: 2, constraints: { solutionCase: 'one' } },
};
const PLAN = {
  fromVersion: 1, toVersion: 2, liveAssignmentRevision: 1, targetAssignmentRevision: 1, planHash: 'harness', affectedStudentCount: 6,
  counts: { clarificationOnly: 2 }, recovery: [{ questionId: 'm3l1-dol-1', ok: true }],
  changes: [
    { questionId: 'm3l1-dol-1', flatIndex: 0, classification: 'clarificationOnly', beforePrompt: 'Solve {{equation}}.', afterPrompt: 'Solve {{equation}}. Show each step.' },
    { questionId: 'm3l1-gone-2', flatIndex: 1, classification: 'clarificationOnly', beforePrompt: 'Is {{value}} a solution?', afterPrompt: 'Is $x = 4$ a solution?' },
  ],
};
for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  const context = await newSchoolContext(browser, { viewport: device });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  // This plan, in place of any the harness answers with.
  await page.route(/teacherWorkflow\/fakeFunctions\.js/, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/harness\.calls\.push\(\{[^}]*\}\);/, `$& if (name === 'previewAssignmentContentUpgrade') return { data: ${JSON.stringify(PLAN)} };`);
    await route.fulfill({ response, body });
  });
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await page.addInitScript(([key, template]) => {
    const saved = localStorage.getItem(key);
    if (!saved || saved.includes('"familyId":"harness-family"')) return;
    localStorage.setItem(key, JSON.stringify(JSON.parse(saved).map(([where, data]) => {
      const version = { 'assignments/a-today': 1, 'assignments/a-library': 2 }[where];
      if (!version) return [where, data];
      const question = { ...template, prompt: version === 2 ? 'Solve {{equation}}. Show each step.' : template.prompt };
      const put = (questions) => [question, ...(questions || []).slice(1)];
      return [where, {
        ...data, contentLineage: { familyId: 'harness-family', version },
        ...(data.questions ? { questions: put(data.questions) } : {}),
        ...(data.sections ? { sections: data.sections.map((section, index) => (index ? section : { ...section, questions: put(section.questions) })) } : {}),
      }];
    })));
  }, [STORE, TEMPLATE]);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await open(page, /Assignments$/);
  await page.getByRole('button', { name: /Elimination/ }).first().waitFor({ timeout: 20000 });
  await page.getByRole('button', { name: /^More actions for .*Elimination/ }).first().click();
  await page.getByRole('menuitem', { name: /Upgrade to Content V2/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Upgrade assignment content' });
  await dialog.getByRole('button', { name: /Upgrade and Save/ }).waitFor({ timeout: 20000 });
  await dialog.locator('article').first().waitFor({ timeout: 20000 });
  await dialog.locator('article').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const words = await dialog.innerText();
  check(!/m3l1-/.test(words), `${device.name}: no file id`, (words.match(/m3l1-\S*/g) || []).join(' '));
  check(/Question 1/.test(words) && /Question 2/.test(words), `${device.name}: each question by its place`);
  check(!/\{\{/.test(words), `${device.name}: no unfilled blank`, (words.match(/.*\{\{.*/) || [''])[0]);
  const lines = dialog.locator('article').first().locator('p');
  const maths = await lines.evaluateAll((all) => all.slice(0, 2).map((line) => [...line.querySelectorAll('math-span')].map((math) => math.getAttribute('aria-label') || math.textContent).join('|')));
  check(maths.length === 2 && maths[0] && maths[0] === maths[1], `${device.name}: an example with its equation typeset, the same before and after`, JSON.stringify(maths));
  check(/For example: Solve/.test(words), `${device.name}: it is marked an example`);
  check(/Is ____ a solution\?/.test(words), `${device.name}: a blank nothing can fill is a blank`);
  await shot(page, `upgrade-questions-${device.name}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe upgrade dialog shows questions a teacher can read.');
