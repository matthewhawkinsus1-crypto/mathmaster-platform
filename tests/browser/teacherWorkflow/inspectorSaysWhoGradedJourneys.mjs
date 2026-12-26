// THE RESPONSE INSPECTOR NAMES A TEACHER'S RESULT ONLY WHEN THERE IS ONE
// (polish walk, row 462), in the real App (in-memory Firebase, synthetic
// school, `inspector=1`), as the teacher of 910003.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/inspectorSaysWhoGradedJourneys.mjs
//
//   untouched   the automatic result alone: no "Teacher-assigned result" and
//               no empty "Audit History"
//   changed     after a teacher gave credit: both results, "Override active",
//               and the history with who, from what to what, and why
//   put back    after the automatic score was restored: the automatic result
//               alone, and the history still there
//
// Laptop and phone. Exits non-zero on any failure. Pictures: SHOTS.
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
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

// The credit a teacher gives on Question 2, as the callable stores it: tied to the attempt it was given for.
const teacherGrades = (active) => {
  const store = window.__mmHarnessStore;
  const grade = structuredClone(store.get('grades/910003'));
  const record = grade.gradesByAssignment['a-today'][1];
  const at = new Date().toISOString();
  const override = {
    active, score: 100, previousScore: 0, reason: 'Equivalent answer accepted by teacher', at,
    totalAttempts: record.totalAttempts ?? record.attemptCount, variantIndex: record.variantIndex ?? 0,
    submissionId: record.lastSubmissionId || null, lastAttemptAt: record.lastAttemptAt || null,
  };
  store.set('grades/910003', { ...grade, teacherGradeOverridesByAssignment: { 'a-today': { 1: override } } });
  store.set('grades/910003/gradeOverrideAudits/one', { assignmentId: 'a-today', questionIndex: 1, at, actor: { name: 'Harness Teacher' }, previousScore: 0, newScore: 100, reason: override.reason });
};

for (const { name, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 900 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const context = await newSchoolContext(browser, device);
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  await page.goto(`${PAGE}?reset=1&inspector=1`, { waitUntil: 'networkidle' });
  const tile = page.locator('[data-live-tile="910003"]');
  await tile.waitFor({ timeout: 60_000 });
  await tile.getByRole('button').first().click();
  await page.locator('aside[aria-label^="Learning profile for"] li', { hasText: 'Lesson 3: Elimination' }).getByRole('button', { name: 'Work' }).click();
  const opener = page.locator('article', { hasText: 'Question 2 · multiAnswer' }).getByRole('button', { name: 'Inspect Response / Override Grade' });
  await opener.waitFor({ timeout: 60_000 });
  const inspect = async (shot) => {
    await opener.click();
    const dialog = page.locator('[data-response-inspector]');
    await dialog.getByText('Automatic result:').waitFor({ timeout: 30_000 });
    if (SHOTS && shot) await page.screenshot({ path: path.join(SHOTS, `${shot}-${name}.png`) });
    const said = (await dialog.innerText()).replace(/\s+/g, ' ');
    await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    await dialog.waitFor({ state: 'detached' });
    return { automatic: /Automatic result: \w+ \/ \d+%/.exec(said)?.[0], teacher: /Teacher-assigned result:.{0,60}/.exec(said)?.[0], history: /Audit History.*/.exec(said)?.[0] };
  };

  const untouched = await inspect('inspector-untouched');
  check(Boolean(untouched.automatic), `${name}, untouched: the automatic result is shown`, JSON.stringify(untouched));
  check(!untouched.teacher, `${name}, untouched: no result is called the teacher's`, untouched.teacher);
  check(!untouched.history, `${name}, untouched: no empty history`, untouched.history);

  await page.evaluate(teacherGrades, true);
  const changed = await inspect();
  check(changed.automatic === untouched.automatic && /^Teacher-assigned result: Correct \/ 100% · Override active/.test(changed.teacher || ''), `${name}, changed: both results are shown`, JSON.stringify(changed));
  check(/Harness Teacher · 0% → 100% · Equivalent answer accepted by teacher/.test(changed.history || ''), `${name}, changed: the history says who, what and why`, changed.history);

  await page.evaluate(teacherGrades, false);
  const back = await inspect();
  check(back.automatic === untouched.automatic && !back.teacher && /0% → 100%/.test(back.history || ''), `${name}, put back: the automatic result alone, and the history is still there`, JSON.stringify(back));
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nThe inspector says who graded: all checks pass.');
