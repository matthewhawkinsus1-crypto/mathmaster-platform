// "REPAIR CORRUPTED QUESTION FROM ORIGINAL" GIVES STUDENTS THE FRESH ATTEMPTS IT SAYS IT GIVES, AGAINST THE REAL APP IN MEMORY.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/repairFromOriginalJourneys.mjs
//
// Same harness as journeys.mjs (real App.jsx, firebase/* faked, invented school); same environment variables.
// The repair restores a question that was saved collapsed, from its intact original, and clears each student's
// record on that question: a used-up attempt record carried into the restored question would leave it
// impossible to answer. The repair is offered on the Assignments tab, where the page holds each student's
// summary and not their work.
//
//   P1  the lesson is offered the repair, and the confirmation says students get fresh attempts on it
//   P2  after the repair the question is the original's again
//   P3  the student who had used up their attempts on it has a fresh record on that question, and keeps their
//       work on every other lesson
//   P4  a student of the lesson with no work on it is not written to
//   P5  the screen asks the server once, naming only the lesson and its source, and writes nothing itself
//   P6  the lesson's row says who ran the repair, when and for how many students
//
// Exit code 1 on any finding. Screenshots in tests/browser/artifacts/repairFromOriginal/.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { collapsedLessonPair } from './collapsedLessonFixture.mjs';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/repairFromOriginal');
const ORIGIN = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
mkdirSync(ARTIFACTS, { recursive: true });
const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const BROKEN = 'Quantities and Relationships (Period copy)';
const findings = [];
const expect = (journey, condition, detail) => { if (!condition) findings.push(`${journey}: ${detail}`); return condition; };

const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
const page = await context.newPage();
page.on('pageerror', (error) => findings.push(`page error: ${error.message}`));
const consoleErrors = [];
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
await page.goto(`${ORIGIN}?reset=1&weeklyPath=ok`);
await page.getByRole('heading', { name: 'Instructor Dashboard' }).waitFor({ timeout: 120_000 });
await page.waitForTimeout(2000);

// The invented school gains: a class lesson whose one graph question was saved collapsed, its intact original in
// the Library, one student who used up their attempts on the collapsed question, and one with no work on it.
const pair = collapsedLessonPair();
const seeded = await page.evaluate(({ title, original, collapsed }) => {
  const store = window.__mmHarnessStore;
  const today = store.get('assignments/a-today');
  const classId = today.assignedClassIds[0];
  const students = store.paths().filter((key) => /^grades\/[^/]+$/.test(key)).map((key) => ({ key, row: store.get(key) }))
    .filter(({ row }) => row.classId === classId && row.status !== 'archived');
  const [worked, untouched] = students;
  const delivery = { releaseAt: today.releaseAt, dueAt: today.dueAt, lateDueAt: today.lateDueAt ?? null, gradingPeriod: today.gradingPeriod, createdAt: today.createdAt };
  store.set('assignments/a-collapsed', {
    ...collapsed, ...delivery, title, assignment: { ...collapsed.assignment, title },
    assignedClassIds: today.assignedClassIds, assignedClassPeriods: today.assignedClassPeriods,
  });
  store.set('assignments/a-original', { ...original, createdAt: today.createdAt });
  const usedUp = { status: 'incorrect', totalAttempts: 3, attemptsRemaining: 0, timeSpent: 240, lastResponse: 'a line through the origin' };
  const before = worked.row.gradesByAssignment || {};
  store.set(worked.key, { ...worked.row, gradesByAssignment: { ...before, 'a-collapsed': { 0: usedUp } }, classworkGradesByAssignment: { ...worked.row.classworkGradesByAssignment, 'a-collapsed': { score: 0 } } });
  const others = Object.fromEntries(Object.entries(before).filter(([id]) => id !== 'a-collapsed'));
  return { worked: worked.key, untouched: untouched.key, usedUp, othersBefore: JSON.stringify(others), untouchedBefore: JSON.stringify(store.get(untouched.key)) };
}, { title: BROKEN, original: pair.original, collapsed: pair.collapsed });

await page.goto(`${ORIGIN}?weeklyPath=ok`);
await page.getByRole('heading', { name: 'Instructor Dashboard' }).waitFor({ timeout: 120_000 });
await page.waitForTimeout(2000);
await page.locator('nav, aside').getByRole('button', { name: /Assignments(\s*\(\d+\))?$/ }).first().click();
await page.waitForTimeout(1500);
for (const summary of await page.locator('main details:not([open]) > summary').all()) await summary.click().catch(() => {});
await page.waitForTimeout(500);

// P1 ----------------------------------------------------------------------
const more = page.getByRole('button', { name: `More actions for ${BROKEN}`, exact: true });
if (!expect('P1', await more.count() === 1, `"${BROKEN}" is on the Assignments tab ${await more.count()} times`)) {
  console.log(findings.join('\n')); await browser.close(); process.exit(1);
}
await more.click();
await page.waitForTimeout(400);
const repair = page.locator('[data-assignment-menu]').getByRole('menuitem', { name: 'Repair Corrupted Question from Original' });
if (!expect('P1', await repair.count() === 1, `the lesson's menu offers the repair ${await repair.count()} times; it offers: ${(await page.locator('[data-assignment-menu]').getByRole('menuitem').allInnerTexts()).join(' | ')}`)) {
  console.log(findings.join('\n')); await browser.close(); process.exit(1);
}
await repair.click();
const confirm = page.getByRole('button', { name: 'Repair assignment', exact: true });
await confirm.waitFor({ timeout: 15_000 });
const said = await page.getByRole('dialog').innerText().catch(async () => (await page.locator('body').innerText()));
expect('P1', /fresh attempts/i.test(said), `the confirmation does not speak of fresh attempts: "${said.replace(/\s+/g, ' ').slice(0, 300)}"`);
await page.screenshot({ path: path.join(ARTIFACTS, 'p1-confirmation.png') });
await confirm.click();
await page.getByText(/Assignment repaired without restarting students|Could not repair assignment/).first().waitFor({ timeout: 30_000 }).catch(() => {});
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(ARTIFACTS, 'p2-after.png') });
if (process.env.JOURNEY_DEBUG) console.log(consoleErrors.join('\n').slice(0, 1500));
const toast = (await page.locator('body').innerText()).split('\n').filter((line) => /repaired|Could not repair|fresh attempts/i.test(line)).join(' / ');

const after = await page.evaluate(({ worked, untouched }) => {
  const store = window.__mmHarnessStore;
  const lesson = store.get('assignments/a-collapsed');
  return {
    question: lesson.sections[0].questions[0],
    stamp: lesson.questionRepairs || null,
    revision: lesson.assignmentRevision ?? null,
    requests: window.__mmHarness.collapsedRepairRequests || [],
    screenWrites: store.stats().clientWrites.filter((entry) => /^(grades|assignments)\//.test(entry.path)).map((entry) => `${entry.op} ${entry.path}`),
    worked: store.get(worked).gradesByAssignment['a-collapsed'],
    others: JSON.stringify(Object.fromEntries(Object.entries(store.get(worked).gradesByAssignment).filter(([id]) => id !== 'a-collapsed'))),
    classworkSummary: store.get(worked).classworkGradesByAssignment?.['a-collapsed'] ?? null,
    untouchedNow: JSON.stringify(store.get(untouched)),
  };
}, seeded);

// P2 ----------------------------------------------------------------------
expect('P2', Array.isArray(after.question.workflow) && after.question.workflow.length === pair.workflowLength, `the question's workflow after the repair is ${JSON.stringify(after.question.workflow ?? null)}; the screen said "${toast}"`);
expect('P2', Array.isArray(after.stamp) && after.stamp.length === 1 && after.stamp[0].students === 1, `the lesson does not carry one record of the repair for one student: ${JSON.stringify(after.stamp)}`);

// P3 ----------------------------------------------------------------------
const record = after.worked?.[0] ?? null;
expect('P3', record && record.totalAttempts !== 3 && record.status !== 'incorrect',
  `the student who had used up their attempts still has ${JSON.stringify(record)} on the repaired question`);
expect('P3', after.classworkSummary === null, `the Classwork summary earned on the collapsed question is still ${JSON.stringify(after.classworkSummary)}`);
expect('P3', after.others === seeded.othersBefore, 'the student\'s work on other lessons was changed');

expect('P3', toast.includes('1 student in this lesson’s classes had work on this assignment and has fresh attempts on the repaired question. Their other work is kept.'), `the screen said "${toast}"`);

// P4 ----------------------------------------------------------------------
expect('P4', after.untouchedNow === seeded.untouchedBefore, 'a student with no work on the lesson was written to');

// P5 ----------------------------------------------------------------------
expect('P5', JSON.stringify(after.requests) === JSON.stringify([{ assignmentId: 'a-collapsed', sourceAssignmentId: 'a-original' }]), `the server was asked ${JSON.stringify(after.requests)}`);
expect('P5', after.screenWrites.length === 0, `the screen itself wrote ${JSON.stringify(after.screenWrites)}`);

// P6 ----------------------------------------------------------------------
// The lesson's row says who ran it, when and for how many, to whoever opens the list (the owner's Q415).
const repairLine = await page.locator('[data-question-repair-line="a-collapsed"]').allInnerTexts();
expect('P6', repairLine.length === 1 && /^A question was repaired from the original on .+ by Ms\. Harness\. 1 student had work on this assignment and got fresh attempts on that question\.$/.test(repairLine[0] || ''),
  `the lesson's row says ${JSON.stringify(repairLine)}`);
expect('P6', (await page.locator('[data-question-repair-line="a-original"]').count()) === 0, 'the original, never repaired, says a repair');

await browser.close();
if (findings.length) {
  console.log(`${findings.length} finding(s):`);
  for (const finding of findings) console.log(`  ${finding}`);
  process.exit(1);
}
console.log('"Repair Corrupted Question from Original" clears the repaired question for the student who had work on it: P1 to P6 passed.');
