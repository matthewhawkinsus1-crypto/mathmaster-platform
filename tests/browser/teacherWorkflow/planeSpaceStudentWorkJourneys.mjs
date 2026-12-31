// "VIEW STUDENT WORK" SHOWS WHAT A STUDENT BUILT IN PLANE SPACE.
//
//   npx vite --config tests/browser/teacherWorkflow/planeSpace.vite.config.mjs --host 127.0.0.1 --port 5292 --strictPort &
//   node tests/browser/teacherWorkflow/planeSpaceStudentWorkJourneys.mjs
//
//   (PLANE_SPACE_HARNESS_ORIGIN names another server; PLAYWRIGHT_MODULE and
//   CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps a picture of the dialog.)
//
// The harness must be the one with the Plane Space switch ON
// (planeSpace.vite.config.mjs). On the plain harness the lesson's two Plane
// Space questions are ordinary ones, and this journey stops at the student's
// first question and says so.
//
// One journey on a 1366 x 768 laptop:
//
//   - the teacher pastes the 3x3 systems lesson and assigns it to Period 3;
//   - Devon Mercer builds x = 1, y = 2, z = 3 in "Build it" and submits, then
//     makes one move in "Turn the planes" and submits that (not yet right);
//   - the teacher opens Grades, the lesson, Devon's details.
//
// What it holds, in the Gradebook's "View Student Work" dialog:
//
//   1. "Build it": a section headed "What the student built" lists Plane A,
//      Plane B, Plane C with the three equations and says how the planes meet
//      (one point). It is inside the dialog, above the scratchpad, no wider
//      than the dialog or the screen, with nothing to scroll sideways. The
//      scratchpad's own message is still below it, and Close still closes.
//   2. "Turn the planes": the section is headed "What the student did" and
//      lists "Started from" and "Move 1".
//   3. A question that is not Plane Space: no such section, two seconds on,
//      and the scratchpad as before.
//   4. By keyboard alone: Enter on the button opens the dialog, the section
//      comes, Escape closes it.
//   5. No page error anywhere, and no console error but the harness's own.
//
// Any failed check throws: exit code 1.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.PLANE_SPACE_HARNESS_ORIGIN || 'http://127.0.0.1:5292';
const HARNESS = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const here = path.dirname(fileURLToPath(import.meta.url));
const LESSON = readFileSync(path.resolve(here, '../../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json'), 'utf8');
const LESSON_TITLE = /3×3 Systems/;
const STORE = 'mm-teacher-workflow-harness-db-v1';
const STUDENT_ID = '910004';
const NO_SCRATCHPAD = 'No saved scratchpad is available for this question.';
// The harness's own: callables and screens it does not stand in for, and the fonts it does not serve.
const HARNESS_ONLY = /is not implemented in the harness|Weekly Path|status of 403/;

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const pageErrors = [];
const consoleErrors = [];
const ok = (label) => console.log(`ok   ${label}`);

try {
  // One browser profile: the harness keeps its school in this profile's storage, so the teacher and the student meet the same one.
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' });
  // Nothing leaves the machine.
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    return route.abort();
  });
  const open = async (query, who) => {
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(`${who}: ${error.message}`));
    page.on('console', (message) => { if (message.type() === 'error' && !HARNESS_ONLY.test(message.text())) consoleErrors.push(`${who}: ${message.text().slice(0, 300)}`); });
    // The first page waits for the harness to bundle the app.
    await page.goto(`${HARNESS}?${query}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    return page;
  };
  /** The student's record of one question of the lesson, as the harness's server saved it. */
  const saved = (page, questionIndex) => page.evaluate(({ store, studentId, questionIndex: index, title }) => {
    const rows = JSON.parse(localStorage.getItem(store) || '[]');
    const lesson = rows.find(([docPath, doc]) => docPath.startsWith('assignments/') && new RegExp(title).test(doc.title || ''));
    if (!lesson) return null;
    return rows.find(([docPath]) => docPath === `grades/${studentId}`)?.[1]?.gradesByAssignment?.[lesson[0].split('/')[1]]?.[index] || null;
  }, { store: STORE, studentId: STUDENT_ID, questionIndex, title: LESSON_TITLE.source });

  // THE HARNESS'S GAP THIS JOURNEY FILLS. Production's ingestion stores, beside the record, the answer exactly as it was
  // submitted (functions/gradingFunctions.js, grades/{id}/responseInspectionEvidence), and the facts the dialog lists
  // are read from that (held against the real functions by tests/integration/planeSpaceServerGrading.test.mjs). The harness's server (fakeServer.js) builds the same evidence and does not store it, so the
  // Inspector there falls back to the recorded parts, which hold no facts. This stores, for one question, what
  // ingestion would have: the student's own saved answer, captured by the server's own function, keyed to the same try.
  const keepEvidence = (page, questionIndex) => page.evaluate(async ({ studentId, questionIndex: index, title }) => {
    const inspector = await import('/functions/shared/responseInspector.mjs');
    const { buildToolResponse } = await import('/functions/shared/serverGrading/toolResponseContract.mjs');
    const store = window.__mmHarnessStore;
    const assignmentId = store.paths('assignments/').find((docPath) => new RegExp(title).test(store.get(docPath).title || '')).split('/')[1];
    const question = store.get(`assignments/${assignmentId}`).sections.flatMap((section) => section.questions)[index];
    const record = store.get(`grades/${studentId}`).gradesByAssignment[assignmentId][index];
    const response = buildToolResponse({ question, toolId: question.type, work: JSON.parse(record.lastResponseKey) });
    const evidence = inspector.captureAutomaticGradingEvidence({ response, grading: { isCorrect: record.status === 'correct', parts: record.partGrades }, question, submittedAt: record.lastAttemptAt, source: 'ordinarySubmission' });
    store.set(`grades/${studentId}/responseInspectionEvidence/${inspector.responseInspectionEvidenceDocumentId({ assignmentId, questionIndex: index })}`, {
      assignmentId, questionIndex: index, submissionId: record.lastSubmissionId, variantIndex: record.variantIndex ?? 0, totalAttempts: record.totalAttempts, evidence,
    });
  }, { studentId: STUDENT_ID, questionIndex, title: LESSON_TITLE.source });

  // ---- The teacher pastes the lesson and assigns it to Period 3.
  let teacher = await open('reset=1&server=1', 'teacher');
  await teacher.addInitScript((lesson) => { navigator.clipboard.readText = async () => lesson; }, LESSON);
  await teacher.evaluate((lesson) => { navigator.clipboard.readText = async () => lesson; }, LESSON);
  await teacher.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await teacher.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
  const creator = teacher.locator('details', { has: teacher.locator('summary', { hasText: 'Create and Assign' }) }).first();
  await creator.locator('summary').first().waitFor({ timeout: 20000 });
  if (!(await creator.evaluate((node) => node.open))) await creator.locator('summary').first().click();
  await creator.getByRole('button', { name: /Paste AI Assignment/ }).click();
  const review = teacher.getByRole('dialog').filter({ hasText: 'Review assignment' }).first();
  await review.waitFor({ timeout: 30000 });
  await review.getByText('Algebra II — Period 3', { exact: true }).click();
  await review.getByRole('button', { name: /Create & Assign/ }).click();
  await teacher.waitForFunction(({ store, title }) => JSON.parse(localStorage.getItem(store) || '[]')
    .some(([docPath, doc]) => docPath.startsWith('assignments/') && new RegExp(title).test(doc.title || '') && (doc.assignedClassIds || []).length > 0), { store: STORE, title: LESSON_TITLE.source }, { timeout: 30000 });
  await review.waitFor({ state: 'hidden', timeout: 30000 });
  await teacher.close();
  ok('the lesson is assigned to Period 3');

  // ---- Devon answers the two Plane Space questions.
  const student = await open(`as=student&studentId=${STUDENT_ID}&classic=1&server=1`, 'student');
  await student.locator('.mm-student-nav').getByText('Assignments').first().click();
  await student.getByText(/^Upcoming · /).first().click();
  await student.locator('article, li, tr, section').filter({ hasText: LESSON_TITLE }).last().getByRole('button', { name: 'Start' }).click();
  const questions = student.locator('.mathmaster-assignment-unified-nav select').first();
  const tool = student.locator('.mm-plane-space');
  const press = async (selector, times = 1) => { for (let n = 0; n < times; n += 1) await tool.locator(selector).click(); };
  const planes = async () => JSON.parse(await tool.getAttribute('data-plane-space-planes'));

  await questions.selectOption({ label: 'Classwork Q1' });
  const isPlaneSpace = await tool.locator('canvas').first().waitFor({ timeout: 30000 }).then(() => true, () => false);
  assert.ok(isPlaneSpace, `Classwork question 1 is not a Plane Space question on ${ORIGIN}: this journey needs the harness with the switch on (planeSpace.vite.config.mjs)`);
  // Build it: from three stacked floors (z = -3, z = 0, z = 3) to x = 1, y = 2, z = 3. z cannot leave a plane before another letter is in it.
  await press('[data-plane-space-choose="A"]');
  await press('[data-plane-space-stepper="x"] [data-step="up"]');
  await press('[data-plane-space-stepper="z"] [data-step="down"]');
  await press('[data-plane-space-stepper="d"] [data-step="up"]', 4);
  await press('[data-plane-space-choose="B"]');
  await press('[data-plane-space-stepper="y"] [data-step="up"]');
  await press('[data-plane-space-stepper="z"] [data-step="down"]');
  await press('[data-plane-space-stepper="d"] [data-step="up"]', 2);
  assert.deepEqual(await planes(), [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]], 'the student built x = 1, y = 2, z = 3');
  await press('[data-plane-space-submit]');
  await assert.doesNotReject(student.waitForFunction(({ store }) => /\\"planes\\":\[\[1,0,0,1\]/.test(localStorage.getItem(store) || ''), { store: STORE }, { timeout: 30000 }), 'the Build it answer was saved');
  assert.equal((await saved(student, 2))?.status, 'correct', 'the Build it answer was marked correct');
  await keepEvidence(student, 2);

  // Turn the planes: one legal move (A − 2C), submitted before it is right.
  await questions.selectOption({ label: 'Practice Q4' });
  await student.locator('.mm-plane-space[data-plane-space-mode="turn"] canvas').first().waitFor({ timeout: 30000 });
  await press('[data-plane-space-choose="A"]');
  await press('[data-plane-space-partner="C"]');
  await press('[data-plane-space-dial="down"]', 2);
  await press('[data-plane-space-lock]');
  assert.equal(await tool.getAttribute('data-plane-space-moves'), '1', 'the student made one move');
  await press('[data-plane-space-submit]');
  await assert.doesNotReject(student.waitForFunction(({ store }) => /\\"moves\\":\[\{/.test(localStorage.getItem(store) || ''), { store: STORE }, { timeout: 30000 }), 'the Turn the planes answer was saved');
  assert.equal((await saved(student, 8))?.attemptCount, 1, 'the unfinished Turn the planes answer was recorded as a try');
  await keepEvidence(student, 8);
  await student.close();
  ok('the student submitted Build it (x = 1, y = 2, z = 3) and one move of Turn the planes');

  // ---- The teacher opens the Gradebook on Devon's work.
  teacher = await open('server=1', 'teacher');
  await teacher.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await teacher.locator('nav, aside').getByRole('button', { name: /Grades$/ }).first().click();
  await teacher.getByRole('group', { name: 'Classes' }).getByRole('button', { name: /Algebra II — Period 3/ }).click();
  const lessons = teacher.getByLabel('Gradebook assignment');
  await lessons.selectOption({ label: await lessons.evaluate((select, title) => [...select.options].find((option) => new RegExp(title).test(option.text))?.text, LESSON_TITLE.source) });
  await teacher.locator('tr', { hasText: 'Mercer, Devon' }).getByRole('button', { name: 'Details' }).click();
  /** The "View Student Work" button of one question's card, by the card's own heading. */
  const viewWork = (number, kind) => teacher.getByText(new RegExp(`^Question ${number} · ${kind}`)).first().locator('xpath=following::button[normalize-space()="View Student Work"][1]');
  const dialog = teacher.getByRole('dialog').filter({ has: teacher.getByRole('button', { name: 'Close', exact: true }) }).last();
  const section = dialog.locator('[data-plane-space-student-work]');
  const facts = () => section.locator('dl').evaluate((list) => Object.fromEntries([...list.querySelectorAll('dt')].map((term) => [term.textContent.trim(), term.nextElementSibling?.tagName === 'DD' ? term.nextElementSibling.textContent.trim() : null])));
  const close = async () => { await dialog.getByRole('button', { name: 'Close', exact: true }).click(); await dialog.waitFor({ state: 'hidden', timeout: 10000 }); };

  // 1. Build it.
  await viewWork(3, 'planeSpace').click();
  const opened = Date.now();
  await section.waitFor({ timeout: 15000 });
  const appearedAfter = Date.now() - opened;
  assert.equal((await section.getByRole('heading').innerText()).trim(), 'What the student built');
  const built = await facts();
  assert.equal(built['Plane A'], 'x = 1');
  assert.equal(built['Plane B'], 'y = 2');
  assert.equal(built['Plane C'], 'z = 3');
  assert.match(built['How the planes meet'] || '', /one point/i);
  await dialog.getByText(NO_SCRATCHPAD).waitFor({ timeout: 15000 });
  const fit = await section.evaluate((node, message) => {
    const box = (element) => { const rect = element.getBoundingClientRect(); return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }; };
    const scratchpad = [...node.closest('[role="dialog"]').querySelectorAll('*')].filter((element) => element.textContent.trim() === message).pop();
    return {
      section: box(node), dialog: box(node.closest('[role="dialog"]')), scratchpad: box(scratchpad),
      scrollWidth: node.scrollWidth, clientWidth: node.clientWidth,
      dialogSideways: node.closest('[role="dialog"]').scrollWidth - node.closest('[role="dialog"]').clientWidth,
      pageSideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, screen: window.innerWidth,
    };
  }, NO_SCRATCHPAD);
  assert.ok(fit.section.left >= fit.dialog.left && fit.section.right <= fit.dialog.right, `the section is inside the dialog: ${JSON.stringify(fit)}`);
  assert.ok(fit.section.left >= 0 && fit.section.right <= fit.screen && fit.screen === 1366, `the section is inside the 1366 px screen: ${JSON.stringify(fit)}`);
  assert.ok(fit.scrollWidth <= fit.clientWidth, `nothing in the section scrolls sideways: ${fit.scrollWidth} > ${fit.clientWidth}`);
  assert.ok(fit.dialogSideways <= 0, `the dialog does not scroll sideways: ${fit.dialogSideways}`);
  assert.ok(fit.pageSideways <= 0, `the page does not scroll sideways: ${fit.pageSideways}`);
  assert.ok(fit.section.bottom <= fit.scratchpad.top, `the section is above the scratchpad: ${JSON.stringify(fit)}`);
  if (SHOTS) await teacher.screenshot({ path: path.join(SHOTS, 'plane-space-student-work-build.png') });
  await close();
  ok(`Build it: the three planes and how they meet, above the scratchpad, inside the dialog (shown ${appearedAfter} ms after the click)`);

  // 2. Turn the planes.
  await viewWork(9, 'planeSpace').click();
  await section.waitFor({ timeout: 15000 });
  const turned = await facts();
  assert.equal((await section.getByRole('heading').innerText()).trim(), 'What the student did');
  assert.ok(turned['Started from'], `"Started from" is listed: ${JSON.stringify(turned)}`);
  assert.ok(turned['Move 1'], `"Move 1" is listed: ${JSON.stringify(turned)}`);
  if (SHOTS) await teacher.screenshot({ path: path.join(SHOTS, 'plane-space-student-work-turn.png') });
  await close();
  ok('Turn the planes: where the student started and the move made');

  // 3. A question that is not Plane Space keeps the dialog it had.
  await viewWork(1, 'systemsWorkspace').click();
  await dialog.getByText(NO_SCRATCHPAD).waitFor({ timeout: 15000 });
  await teacher.waitForTimeout(2000);
  assert.equal(await teacher.locator('[data-plane-space-student-work]').count(), 0, 'no Plane Space section on another kind of question');
  assert.ok(await dialog.getByText(NO_SCRATCHPAD).isVisible(), 'the scratchpad area is still there');
  await close();
  ok('another kind of question: the scratchpad alone, as before');

  // 4. By keyboard alone.
  await viewWork(3, 'planeSpace').focus();
  await teacher.keyboard.press('Enter');
  await section.waitFor({ timeout: 15000 });
  assert.ok(await dialog.isVisible(), 'Enter on the button opened the dialog');
  assert.ok(await dialog.evaluate((node) => node.contains(document.activeElement)), 'focus is inside the dialog');
  await teacher.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden', timeout: 10000 });
  assert.equal(await teacher.getByRole('dialog').count(), 0, 'Escape closed the dialog');
  ok('by keyboard: Enter opens, Escape closes');

  // 5. The server cannot be asked (owed to the grading audit of patch 9): the teacher is told, above the scratchpad's
  // own "No saved scratchpad", and is not left to read that line as the whole truth. The harness's server is made to
  // miss the assignment once, on its next read of it, which is the inspector's.
  await teacher.evaluate((title) => {
    const store = window.__mmHarnessStore;
    const assignmentPath = store.paths('assignments/').find((docPath) => new RegExp(title).test(store.get(docPath).title || ''));
    const get = store.get;
    store.get = (docPath) => {
      if (docPath !== assignmentPath) return get(docPath);
      store.get = get;
      return null;
    };
  }, LESSON_TITLE.source);
  await viewWork(3, 'planeSpace').click();
  const notOpened = dialog.locator('[data-plane-space-student-work-not-opened]');
  await notOpened.waitFor({ timeout: 15000 });
  assert.match(await notOpened.innerText(), /^If this is a Plane Space question, what the student built could not be opened/);
  assert.equal(await notOpened.getAttribute('role'), 'status');
  assert.equal(await section.count(), 0, 'no list of planes when the server could not be asked');
  const placed = await teacher.evaluate(() => {
    const note = document.querySelector('[data-plane-space-student-work-not-opened]').getBoundingClientRect();
    const box = document.querySelector('[data-plane-space-student-work-holder]').parentElement.getBoundingClientRect();
    return { note: { left: note.left, right: note.right, bottom: note.bottom }, box: { left: box.left, right: box.right }, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  assert.ok(placed.note.left >= placed.box.left && placed.note.right <= placed.box.right && placed.sideways <= 0, `the note is inside the dialog: ${JSON.stringify(placed)}`);
  await close();
  // Opened again, the server answers and the planes are there.
  await viewWork(3, 'planeSpace').click();
  await section.waitFor({ timeout: 15000 });
  assert.equal(await notOpened.count(), 0);
  await close();
  ok('the server cannot be asked: the dialog says the planes could not be opened; opened again, they are shown');

  // 6.
  assert.deepEqual(pageErrors, [], 'no page error');
  assert.deepEqual(consoleErrors, [], 'no console error but the harness\'s own');
  ok('no page error, and no console error but the harness\'s own');
} finally {
  await browser.close();
}
console.log('\n"View Student Work" shows what the student built in Plane Space, above the scratchpad, and leaves other questions alone.');
