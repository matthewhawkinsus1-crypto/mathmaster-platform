// EXTRA CREDIT, IN GRADE EXPORT AND ON THE STUDENT'S TEAMS CARD
// (owner 2026-12-03, plan section 8, decisions 14-16; the live check of
// 2026-12-06: the real column, the measured formula, estimates back, writes on).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/teamsExtraCreditJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5188;
//    PLAYWRIGHT_MODULE / CHROMIUM_PATH when the defaults are not installed;
//    VIEWPORTS=1440x900,390x844.)
//
// The real App.jsx with `firebase/*` replaced by the in-memory fakes; the TEAMS
// sync callables run the real server module (functions/shared/teamsSyncServer.mjs).
// The extension's side is played here against a TEAMS gradebook kept in this
// script, which reads and sets "Extra Credit Only" as extension 0.7.0+ does.
//
//   E1  Teacher: link Period 1, Send now; the sync makes each lesson's TEAMS
//       assignment (Extra Credit Only N, TEAMS's default).
//   E2  In a class whose stored switch says `extraCreditWrites: false`, the
//       route picker shows Extra credit but it cannot be chosen, and one
//       line says it is turned off for this class. With no switch stored
//       (on by default since the live check), the picker offers it, with
//       one line saying what it does. Choosing it for one lesson saves it,
//       and says so.
//   E3  The next sync sets Extra Credit Only Y on that assignment, the same
//       one, with every grade in it kept (decision 16); nothing else changes.
//       Grade Export then shows "Extra Credit Only: Y in TEAMS".
//   E4  Student (`&teamsGrades=extra`, the server's own answer for a class
//       with extra credit): "Extra credit" grades, none missing, none under
//       "Lowering my grade", no make-up on them. TEAMS's average (97, with
//       extra credit by the measured rule) and the projected average (60)
//       are shown; "Lowering my grade" lists the ordinary low work.
//
// At each size: nothing scrolls sideways, and no page error. Exit code 1 on
// any finding. Screenshots in tests/browser/artifacts/teamsExtraCredit/
// (git-ignored).

import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { watchUnimplementedCallables } from './journeyChecks.mjs';
import { describeStop, keepStopPicture } from './journeyStop.mjs';
import { newSchoolContext } from './schoolClock.mjs';
import { TEAMS_EXTRA_CREDIT_EXPLAINED, TEAMS_EXTRA_CREDIT_OFF_NOTE } from '../../../src/platform/gradeTransfer/teamsGradebookMirror.js';
import { TEAMS_EXTRA_NAMES } from '../../platform/fixtures/myTeamsExtraCredit.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const ARTIFACTS = path.join(repo, 'tests/browser/artifacts/teamsExtraCredit');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const BASE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const VIEWPORTS = (process.env.VIEWPORTS || '1440x900,390x844')
  .split(',').map((entry) => entry.split('x').map(Number)).map(([width, height]) => ({ width, height }));

rmSync(ARTIFACTS, { recursive: true, force: true });
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const CLASS = 'c-alg1-p1';
const SECTION = '15001/01';
const STUDENT = '910002';

const findings = [];
const passed = [];
const squash = (value) => String(value || '').replace(/\s+/g, ' ').trim();
const text = async (locator) => squash(await locator.innerText());
const expect = (journey, condition, detail) => {
  if (!condition) findings.push({ journey, detail });
  return Boolean(condition);
};
const settle = (page, ms = 600) => page.waitForTimeout(ms);
const shot = (page, name, options = {}) => page.screenshot({ path: path.join(ARTIFACTS, `${name}-${page.viewportSize().width}.png`), fullPage: false, ...options }).catch(() => {});
const noSideways = (page) => page.evaluate(() => document.scrollingElement.scrollWidth <= document.scrollingElement.clientWidth);
const sidebar = async (page, name) => {
  const nav = page.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}(\\s*\\(\\d+\\))?$`) }).first();
  if (!(await nav.isVisible().catch(() => false))) {
    const menu = page.getByRole('button', { name: /menu|navigation/i }).first();
    if (await menu.isVisible().catch(() => false)) { await menu.click(); await settle(page, 400); }
  }
  await nav.click();
  await settle(page, 1500);
};

// The extension's side: a TEAMS gradebook, with Extra Credit Only on every row.
const teams = { columns: [], cells: {}, nextId: 1, ops: [] };
const readback = (sisIds) => ({
  markingPeriods: [{ id: 'MP3', start: '2026-01-01', end: '2027-06-30' }],
  roster: sisIds.map((sisStudentId) => ({ sisStudentId, enteredOn: '2026-01-01' })),
  columns: teams.columns.map((column) => ({ ...column })),
  cells: structuredClone(teams.cells),
  extraCreditRead: true,
});
const step = (page, data) => page.evaluate(async (payload) => {
  const { httpsCallable } = await import('/tests/browser/teacherWorkflow/fakeFunctions.js');
  return (await httpsCallable(null, 'teamsSyncStep')(payload)).data;
}, data);
const syncOnce = async (page, sisIds) => {
  let outcomes = [];
  for (let round = 0; round < 10; round += 1) {
    const response = await step(page, { classId: CLASS, runnerId: 'journey-runner-0001', readbacks: { [SECTION]: readback(sisIds) }, outcomes });
    if (response.status !== 'work') return response;
    outcomes = response.ops.map((op) => {
      teams.ops.push(op);
      if (op.type === 'createColumn') {
        const id = `T${teams.nextId++}`;
        teams.columns.push({ id, name: op.spec.name, category: op.spec.category, markingPeriod: op.spec.markingPeriod, assignedDate: op.spec.assignedDate, dueDate: op.spec.dueDate, weight: op.spec.weight, max: 100, extraCredit: op.spec.teamsFields['Extra Credit Only'] === 'Y' });
        teams.cells[id] = {};
        return { opId: op.opId, ok: true, columnId: id };
      }
      if (op.type === 'setWeight') { teams.columns.find((column) => column.id === op.columnId).weight = op.weight; return { opId: op.opId, ok: true }; }
      if (op.type === 'setExtraCredit') { teams.columns.find((column) => column.id === op.columnId).extraCredit = op.value === 'Y'; return { opId: op.opId, ok: true }; }
      if (op.type === 'setColumnDates') { Object.assign(teams.columns.find((column) => column.id === op.columnId), { assignedDate: op.assignedDate, dueDate: op.dueDate }); return { opId: op.opId, ok: true }; }
      op.importFile.body.split(/\r?\n/).filter(Boolean).forEach((line) => {
        const [sis, grade] = line.split(',');
        if (grade !== '') teams.cells[op.columnId][sis] = Number(grade);
      });
      return { opId: op.opId, ok: true, errors: [] };
    });
  }
  return { status: 'unfinished' };
};
const classState = (page) => page.evaluate((id) => JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).find(([key]) => key === `teamsSyncClasses/${id}`)?.[1] || null, CLASS);
const card = (page) => page.locator(`[data-teams-sync-class="${CLASS}"]`);
const openPanel = async (page) => {
  await sidebar(page, 'Grade Export');
  const panel = page.locator('[data-teams-sync-panel]');
  await panel.waitFor({ timeout: 30000 });
  if (!(await page.evaluate(() => document.querySelector('[data-teams-sync-panel]')?.open === true))) await panel.locator('summary').first().click();
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).waitFor();
  await page.waitForFunction((id) => !/Checking…/.test(document.querySelector(`[data-teams-sync-class="${id}"]`)?.innerText || 'Checking…'), CLASS, { timeout: 20000 });
};
const openMirror = async (page) => {
  const mirror = card(page).locator('[data-teams-sync-mirror]');
  await mirror.waitFor({ timeout: 10000 });
  if (!(await mirror.evaluate((node) => node.open))) await mirror.locator('summary').click();
  await card(page).locator('[data-teams-route-note]').waitFor({ timeout: 30000 });
  return mirror;
};

const teacher = async (page, viewport) => {
  // E1 ------------------------------------------------------------------------
  await openPanel(page);
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).fill(SECTION);
  await card(page).getByRole('button', { name: 'Save sections' }).click();
  await card(page).getByText(`Linked to TEAMS ${SECTION}.`).waitFor({ timeout: 10000 });
  await page.waitForFunction((id) => !document.querySelector(`[data-teams-sync-class="${id}"] button.tw-btn--primary`)?.disabled, CLASS, { timeout: 30000 });
  await card(page).getByRole('button', { name: 'Send now' }).click();
  await card(page).getByText(/Sent \d+ lesson sections? for/).waitFor({ timeout: 10000 });
  const published = (await classState(page))?.targets || [];
  const sisIds = [...new Set(published.flatMap((target) => [...(target.rows || []), ...(target.withheld || []), ...(target.excused || [])].map((row) => row.sisStudentId)))];
  let response = await syncOnce(page, sisIds);
  expect('E1', response.status === 'done' && teams.columns.length === published.length && teams.columns.every((column) => column.extraCredit === false), `one TEAMS assignment per lesson section, all Extra Credit Only N (${teams.columns.length} of ${published.length}, ${response.status})`);
  // The lesson to make extra credit: one with grades in TEAMS, if any.
  const graded = published.find((target) => Object.keys(teams.cells[teams.columns.find((column) => column.name === target.name)?.id] || {}).length) || published[0];
  const column = teams.columns.find((entry) => entry.name === graded.name);
  const gradesBefore = structuredClone(teams.cells[column.id]);
  expect('E1', Object.keys(gradesBefore).length > 0, `the lesson made extra credit already has grades in TEAMS (${Object.keys(gradesBefore).length})`);

  // E2 ------------------------------------------------------------------------
  // A CLASS WITH EXTRA CREDIT TURNED OFF (its stored switch false): the
  // choice is shown, cannot be picked, and the line says why.
  const setSwitch = (value) => page.evaluate(([id, on]) => {
    const store = window.__mmHarnessStore;
    const path = `teamsSyncClasses/${id}`;
    const state = store.get(path) || {};
    const capabilities = { ...(state.capabilities || { provisional: 'assignment-weight-zero' }) };
    if (on === null) delete capabilities.extraCreditWrites; else capabilities.extraCreditWrites = on;
    store.set(path, { ...state, capabilities });
  }, [CLASS, value]);
  await setSwitch(false);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await openPanel(page);
  await openMirror(page);
  const offRow = card(page).locator(`[data-teams-mirror-lesson="${graded.key}"]`);
  await offRow.waitFor({ timeout: 10000 });
  const offPicker = offRow.getByRole('combobox', { name: `How ${graded.name} goes to TEAMS` });
  const offExtra = offPicker.locator('option[value="extra"]');
  expect('E2', await offExtra.isDisabled() && squash(await offExtra.innerText()) === 'Extra credit (off for this class)', `writes off: Extra credit cannot be chosen (${await offExtra.innerText()})`);
  expect('E2', squash(await card(page).locator('[data-teams-route-extra-note]').innerText()) === TEAMS_EXTRA_CREDIT_OFF_NOTE, 'writes off: one line says it is turned off for this class');
  await offPicker.scrollIntoViewIfNeeded();
  await shot(page, 'E2-off');
  // No switch stored: on, the default since the live check of 2026-12-06.
  await setSwitch(null);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await openPanel(page);
  await openMirror(page);
  const row = card(page).locator(`[data-teams-mirror-lesson="${graded.key}"]`);
  await row.waitFor({ timeout: 10000 });
  const picker = row.getByRole('combobox', { name: `How ${graded.name} goes to TEAMS` });
  const choices = await picker.locator('option').allInnerTexts();
  expect('E2', choices.map(squash).join('|') === 'Counted|#Count 0 (make-up, "MU:")|Extra credit|Not sent', `the picker offers four choices (${choices.join('|')})`);
  const line = card(page).locator('[data-teams-route-extra-note]');
  expect('E2', squash(await line.innerText()) === TEAMS_EXTRA_CREDIT_EXPLAINED && await line.isVisible(), 'one line says what Extra credit does');
  await picker.scrollIntoViewIfNeeded();
  await shot(page, 'E2-picker');
  await picker.selectOption('extra');
  await card(page).getByText(new RegExp(`Saved\\. ${graded.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} goes to TEAMS as extra credit`)).waitFor({ timeout: 10000 });
  expect('E2', (await classState(page))?.routes?.[graded.key]?.post === 'extra', 'the route is kept on the class');
  expect('E2', await row.getAttribute('data-teams-route') === 'extra', 'the lesson shows its new route');
  const box = await picker.boundingBox();
  expect('E2', box && box.height >= 32 && box.x + box.width <= viewport.width, `the picker fits the screen (${JSON.stringify(box)})`);
  await shot(page, 'E2-saved');

  // E3 ------------------------------------------------------------------------
  // Writes on (the default), the sync sets Y.
  const opsBefore = teams.ops.length;
  response = await syncOnce(page, sisIds);
  const sent = teams.ops.slice(opsBefore);
  expect('E3', sent.length === 1 && sent[0].type === 'setExtraCredit' && sent[0].value === 'Y' && sent[0].columnId === column.id, `the sync sets Y on that assignment and does nothing else (${sent.map((op) => `${op.type}:${op.value || ''}`).join(', ')})`);
  expect('E3', teams.columns.length === published.length && column.extraCredit === true, 'the same assignment, now extra credit');
  expect('E3', JSON.stringify(teams.cells[column.id]) === JSON.stringify(gradesBefore), 'every grade in it is kept');
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await openPanel(page);
  await openMirror(page);
  const after = card(page).locator(`[data-teams-mirror-lesson="${graded.key}"]`);
  await after.waitFor({ timeout: 10000 });
  expect('E3', await after.locator('[data-teams-extra-set]').isVisible().catch(() => false), `Grade Export shows Extra Credit Only Y (${await text(after)})`);
  expect('E3', !/changed since/.test(await text(after)), `a 0 that extra credit never sends is not "changed since" (${await text(after)})`);
  await after.scrollIntoViewIfNeeded();
  await shot(page, 'E3-in-teams');
  expect('E3', await noSideways(page), 'nothing scrolls sideways');
};

const student = async (page) => {
  // E4 ------------------------------------------------------------------------
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades: 'extra' });
  await page.goto(`${BASE}?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.getByRole('link', { name: 'Grades' }).first().click();
  await page.getByRole('heading', { name: 'My Grades' }).waitFor({ timeout: 60000 });
  const grade = page.locator('[data-teams-grade]');
  await grade.waitFor({ timeout: 30000 });
  await settle(page, 500);
  const words = await text(grade);
  expect('E4', /My TEAMS grade 97 /.test(words), `TEAMS's own average is shown (${words.slice(0, 120)})`);
  // Decision 15 lifted: the sums with extra credit give TEAMS's 97, so the projection shows.
  const projected = squash(await page.locator('[data-teams-projected]').innerText().catch(() => ''));
  expect('E4', projected.startsWith('Projected average: 60.'), `the projected average is shown (${projected.slice(0, 80)})`);
  expect('E4', !(await page.locator('[data-teams-projected-note]').count()), 'no "no estimate" sentence');
  await shot(page, 'E4-top');
  // Every grade: the filter that shows them all.
  const all = grade.getByRole('button', { name: /All grades/ }).first();
  if (await all.isVisible().catch(() => false)) { await all.click(); await settle(page, 300); }
  const extra = page.locator('[data-teams-extra-credit="true"]');
  const names = await extra.evaluateAll((nodes) => nodes.map((node) => node.innerText.replace(/\s+/g, ' ')));
  expect('E4', [TEAMS_EXTRA_NAMES.bonus, TEAMS_EXTRA_NAMES.challenge, TEAMS_EXTRA_NAMES.graphing].every((name) => names.some((entry) => entry.includes(name))), `the three extra credit grades are marked (${names.length})`);
  expect('E4', names.every((entry) => /Extra credit/.test(entry) && !/Missing|You can raise this grade|Recovery|Lock it in/.test(entry)), `each says "Extra credit", never missing, no make-up (${names.join(' / ').slice(0, 300)})`);
  expect('E4', !(await page.locator('[data-teams-extra-credit="true"][data-teams-lowering="true"]').count()), 'none is lowering the grade');
  expect('E4', await page.locator(`[data-teams-status="missing"]`).count() === 1, 'the ordinary missing work is still missing');
  expect('E4', await page.locator('[data-teams-lowering="true"]').count() >= 1, '"Lowering my grade" is not empty: the ordinary low work is in it');
  const bonus = extra.filter({ hasText: TEAMS_EXTRA_NAMES.bonus }).first();
  await bonus.scrollIntoViewIfNeeded();
  await shot(page, 'E4-extra-credit');
  expect('E4', await noSideways(page), 'nothing scrolls sideways');
};

for (const viewport of VIEWPORTS) {
  for (const [label, body] of [['teacher', teacher], ['student', student]]) {
    teams.columns = []; teams.cells = {}; teams.nextId = 1; teams.ops = [];
    const context = await newSchoolContext(browser, { viewport });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const unimplemented = watchUnimplementedCallables(page);
    const name = `teams-extra-credit-${label}@${viewport.width}`;
    const before = findings.length;
    try {
      if (label === 'teacher') {
        await page.goto(`${BASE}?reset=1`, { waitUntil: 'domcontentloaded' });
        await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
        await settle(page, 800);
      }
      await body(page, viewport);
    } catch (error) {
      findings.push({ journey: name, detail: `${describeStop(error, import.meta.url)} | ${await keepStopPicture(page, path.join(ARTIFACTS, `stopped-${label}-${page.viewportSize().width}.png`), { repo })}` });
    }
    errors.forEach((message) => findings.push({ journey: name, detail: `page error: ${message}` }));
    unimplemented().forEach((callable) => findings.push({ journey: name, detail: `unimplemented callable: ${callable}` }));
    if (findings.length === before) passed.push(name);
    await context.close();
  }
}
await browser.close();

console.log(`passed: ${passed.join(', ') || 'none'}`);
if (findings.length) {
  console.log(`\n${findings.length} finding(s):`);
  findings.forEach(({ journey, detail }) => console.log(`  [${journey}] ${detail}`));
  process.exit(1);
}
console.log('All extra credit journeys passed.');
