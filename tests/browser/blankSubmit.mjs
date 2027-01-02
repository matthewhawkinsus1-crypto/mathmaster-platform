/*
 * SUBMIT ON A TOOL NOBODY HAS TOUCHED, WITH THE KEYBOARD ONLY, AT 1366 x 768.
 *
 * The real app on the teacher-workflow harness (in-memory backend, the real
 * ingestion). For today's student view, the new student view and a teacher
 * previewing the lesson, on the Inverse and Composition Lab, Step Algebra's
 * rewrite (75% when submitted untouched, before) and the sign chart:
 *   - the untouched tool's Submit says "enter an answer first", is announced as
 *     unavailable, and can still be reached with Tab;
 *   - Enter and Space on it, and Enter in the tool's own empty box, record
 *     nothing and give no verdict;
 *   - with an answer in, Submit is open again and the try is counted: a
 *     student's by the server, a teacher's in the preview.
 *
 * Then, in today's view, one untouched question of each of the thirteen tools
 * that grey their own Submit until the work is complete: Tab reaches it, a
 * press is answered aloud, and nothing is recorded.
 *
 *   node tests/browser/blankSubmit.mjs [--shots=<dir>] [--only=<view/tool>]
 *
 * It starts its own harness (teacherWorkflow/newStudentView.vite.config.mjs:
 * the new view, unless the address asks for today's with classic=1) on port 5290 and
 * stops it at the end; BLANK_SUBMIT_HARNESS_ORIGIN names one already running.
 * CI runs it in student-runtime-browser-gates / pass3-student-screens-2.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';
import { BLANK_OPENING_SCENES } from '../platform/fixtures/blankOpeningScenes.mjs';
import { PATH_TOOL_QUESTIONS } from '../platform/fixtures/pathToolQuestions.mjs';
import { REGISTRY_TOOL_QUESTIONS } from '../platform/fixtures/registryToolQuestions.mjs';
import { TOOL_DRAFT_EXTRA_SCENES } from '../platform/fixtures/toolDraftScenes.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5290;
const ORIGIN = process.env.BLANK_SUBMIT_HARNESS_ORIGIN || `http://127.0.0.1:${PORT}`;
const PAGE = '/tests/browser/teacherWorkflow/index.html';
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const SHOTS = process.argv.find((entry) => entry.startsWith('--shots='))?.slice(8) || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

if (!process.env.BLANK_SUBMIT_HARNESS_ORIGIN) {
  const server = spawn('npx', ['vite', '--config', 'tests/browser/teacherWorkflow/newStudentView.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
  process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
  let up = false;
  for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
    try { up = (await fetch(`${ORIGIN}${PAGE}`)).ok; } catch { /* not up yet */ }
    if (!up) await wait(500);
  }
  if (!up) { console.error(`the harness did not start on ${ORIGIN}`); process.exit(1); }
}

const { chromium } = await import('./guardedBrowser.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const STUDENT = '910004';
const BLANK_LABEL = 'Submit — enter an answer first';
const VIEWS = {
  // The new view is every student's: today's is asked for by name.
  today: { as: 'student', studentId: STUDENT, classic: '1' },
  new: { as: 'student', studentId: STUDENT, studentView: 'new' },
  preview: { as: 'teacher' },
};
// Each tool as authored, the box Enter is pressed in, and the keys of a wrong answer.
const TOOLS = {
  inverse: {
    question: { type: 'inverseCompositionLab', mode: 'inverse', prompt: 'Find the inverse value.', f: { type: 'linear', a: 2, h: 0, k: 3 }, x: 5 },
    box: 'input[type=number], input:not([type]), math-field',
    answer: async (page, box) => { await box.focus(); await page.keyboard.type('3'); },
  },
  rewrite: {
    question: { type: 'stepAlgebra2', mode: 'rewriteLinearForm', targetForm: 'factoredLinear', equation: 'y = 15x - 45', prompt: 'Write the line in factored form.' },
  },
  signChart: {
    question: { type: 'signSolutionAnalyzer', mode: 'polynomial', factors: [{ root: 1, multiplicity: 2 }], relation: '>', prompt: 'Which intervals make the expression positive?' },
    // "No interval works" is an answer, here a wrong one.
    answer: async (page, box, stage) => { await stage.getByRole('button', { name: 'No interval works' }).focus(); await page.keyboard.press('Space'); },
  },
};
const scene = (list, id) => { const { id: _id, questionId: _questionId, ...question } = list.find((entry) => entry.id === id); return { prompt: 'Work the question.', ...question }; };
const GREYED_TOOLS = {
  constraintFunctionBuilder: { type: 'constraintFunctionBuilder', prompt: 'Build a parabola.', allowedFamilies: ['quadratic', 'absolute', 'linear'], constraints: [{ id: 'family', kind: 'family', value: 'quadratic', label: 'A quadratic relation' }], graph: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 } },
  dataModelingLab: PATH_TOOL_QUESTIONS.dataModelingLab,
  expressionMeaning: { type: 'expressionMeaning', prompt: 'Say what each part means.', expressions: [{ id: 'rate', expression: '15', unit: 'dollars per shirt', contextMeaning: 'price of each shirt', mathRole: 'slope' }], choiceBanks: { units: ['dollars per shirt', 'dollars'], contextMeanings: ['price of each shirt', 'shirts given away'], mathRoles: ['slope', 'y-intercept'] } },
  graphing2: PATH_TOOL_QUESTIONS.graphing2,
  linearTableWorkbench: scene(BLANK_OPENING_SCENES, 'linearTableWorkbench-constantRate'),
  matrixLab: scene(TOOL_DRAFT_EXTRA_SCENES, 'matrixLab-operate'),
  openSortBoard: scene(BLANK_OPENING_SCENES, 'openSortBoard-controlled'),
  radicalWorkshop: scene(TOOL_DRAFT_EXTRA_SCENES, 'radicalWorkshop-toExponent'),
  representationBridge: REGISTRY_TOOL_QUESTIONS.representationBridge,
  representationMatch: scene(BLANK_OPENING_SCENES, 'representationMatch-graphMatch'),
  responseFormats: scene(TOOL_DRAFT_EXTRA_SCENES, 'responseFormats-multiselect'),
  systemsWorkspace: scene(BLANK_OPENING_SCENES, 'systemsWorkspace-matrix'),
  transformationsLab: scene(TOOL_DRAFT_EXTRA_SCENES, 'transformationsLab-identify'),
};
Object.entries(GREYED_TOOLS).forEach(([tool, question]) => { TOOLS[tool] = { question, greyed: true }; });
const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(name);
};

const run = async (viewName, toolName) => {
  const label = `${viewName} / ${toolName}`;
  const { question, box: boxSelector, answer } = TOOLS[toolName];
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${ORIGIN}${PAGE}?${new URLSearchParams({ questions: 'real', server: '1', p3StartMin: '30', reset: '1', ...VIEWS[viewName] })}`, { timeout: 180000 });
  await page.waitForFunction(() => window.__mmHarnessStore?.get('assignments/a-today'), null, { timeout: 120000 });
  await page.evaluate((next) => {
    const store = window.__mmHarnessStore;
    const { sections } = JSON.parse(JSON.stringify(store.get('assignments/a-today')));
    sections.forEach((section) => { if (section.role === 'classwork') section.questions = section.questions.map(({ questionId, id }) => ({ ...next, id: id || questionId, questionId, activityRole: 'classwork' })); });
    store.update('assignments/a-today', { sections });
  }, question);
  await wait(800);
  if (viewName === 'preview') await openPreview(page);
  else await page.getByRole('button', { name: /^(Start|Continue)/ }).first().click({ timeout: 120000 });
  const stage = page.locator('.mathmaster-question-stage').first();
  await stage.waitFor({ timeout: 60000 });
  const submit = page.getByRole('button', { name: /^Submit/ }).last();
  await submit.waitFor({ timeout: 60000 });
  await wait(1000);
  const framed = await page.locator('[data-student-frame-places]').count() > 0 || await page.locator('[class*="sv-"]').count() > 0;
  if (viewName === 'new') check(`${label}: the new frame is on screen`, framed);
  if (viewName === 'today') check(`${label}: today's view is on screen`, !framed && await page.locator('.mathmaster-focus-view-button').filter({ visible: true }).count() === 1);

  const recorded = () => page.evaluate((id) => ({
    grade: window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.['a-today'] || {},
    deliveries: (window.__mmHarnessServer?.deliveries || []).length,
  }), STUDENT);
  const verdict = async () => /Not yet|Not quite|Correct\b|[12] tr(y|ies) left/.test((await stage.innerText()).replace(/uses 1 of \d tries/g, ''));
  const before = await recorded();
  const words = await submit.innerText();
  check(`${label}: an untouched Submit says why`, words.trim() === BLANK_LABEL, words);
  check(`${label}: it is announced as unavailable`, await submit.getAttribute('aria-disabled') === 'true');
  check(`${label}: its words are at full strength`, await submit.evaluate((node) => getComputedStyle(node).opacity) === '1');
  if (SHOTS) { await submit.scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(SHOTS, `blank-submit-${viewName}-${toolName}.png`) }); }

  // Tab only: from the top of the page to the button.
  await page.evaluate(() => { document.activeElement?.blur?.(); window.getSelection()?.removeAllRanges(); });
  let reached = false;
  for (let step = 0; step < 160 && !reached; step += 1) {
    await page.keyboard.press('Tab');
    reached = await submit.evaluate((node) => node === document.activeElement);
  }
  check(`${label}: Tab reaches it`, reached);
  await submit.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await wait(200);
  const said = page.locator('[data-mm-blank-status][role="status"]');
  check(`${label}: a press is answered aloud, once`, await said.count() === 1 && (await said.textContent()) === 'Nothing is entered yet. Enter an answer first.', await said.allTextContents().then(String));
  const closedButton = await submit.elementHandle();
  if (boxSelector) { await stage.locator(boxSelector).first().focus(); await page.keyboard.press('Enter'); }
  await wait(1500);
  const after = await recorded();
  check(`${label}: Enter and Space record nothing`, JSON.stringify(after) === JSON.stringify(before), JSON.stringify(after).slice(0, 300));
  check(`${label}: and give no verdict`, !(await verdict()), (await stage.innerText()).slice(-300));

  if (answer) {
    await answer(page, boxSelector ? stage.locator(boxSelector).first() : null, stage);
    await wait(400);
    check(`${label}: with an answer in, Submit is open`, await submit.getAttribute('aria-disabled') === null && (await submit.innerText()).trim() !== BLANK_LABEL, await submit.innerText());
    check(`${label}: and it is the same button, so focus is never lost`, await submit.evaluate((node, before) => node === before, closedButton));
    await submit.focus();
    await page.keyboard.press('Enter');
    await stage.getByText(/Not yet|Not quite/).first().waitFor({ timeout: 15000 }).then(() => check(`${label}: and it is marked`, true), () => check(`${label}: and it is marked`, false, 'no verdict in 15 s'));
    if (viewName !== 'preview') {
      let record = null;
      for (let tries = 0; tries < 40 && !record; tries += 1) { await wait(250); record = Object.values((await recorded()).grade).find((entry) => Number(entry?.totalAttempts) > 0) || null; }
      check(`${label}: as the first try`, Number(record?.totalAttempts) === 1, JSON.stringify(record));
    }
  }
  check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  await context.close();
};

async function openPreview(page) {
  await page.getByRole('button', { name: /^Assignments/ }).first().click({ timeout: 60000 });
  const title = await page.evaluate(() => window.__mmHarnessStore.get('assignments/a-today').title);
  await page.getByRole('button', { name: title }).first().click({ timeout: 60000 });
  await page.getByRole('button', { name: 'View as student' }).first().click({ timeout: 60000 });
  // The preview opens on the Warm-Up; the classwork comes after it.
  await page.getByRole('button', { name: /^Next/ }).first().click({ timeout: 60000 });
}

const only = process.argv.find((entry) => entry.startsWith('--only='))?.slice(7);
// Two pages at a time.
const jobs = Object.keys(VIEWS).flatMap((view) => Object.keys(TOOLS).filter((tool) => view === 'today' || !TOOLS[tool].greyed).map((tool) => [view, tool])).filter(([view, tool]) => !only || `${view}/${tool}`.includes(only));
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) await run(...job).catch((error) => check(`${job.join(' / ')}: ran`, false, String(error.message).slice(0, 400)));
};
await Promise.all([worker(), worker()]);
await browser.close();
console.log(failures.length ? `${failures.length} failed` : 'all checks passed');
process.exit(failures.length ? 1 : 0);
