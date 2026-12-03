// HOW FAST GRADE EXPORT ANSWERS A TEACHER ON A SCHOOL CHROMEBOOK, MEASURED.
//
//   OUT_DIR=dist-harness/ge npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
//   node scripts/serve-static-spa.mjs dist-harness/ge 5304 &
//   node tests/browser/teacherWorkflow/gradeExportPerfProbe.mjs > probe.json
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5304; the same
//    PLAYWRIGHT_MODULE / CHROMIUM_PATH as journeys.mjs. PROBE_LABEL=<text> is
//    copied into the output. CPU_THROTTLE=4 (Chrome's CPU throttling, default
//    4: a school Chromebook). CALLABLE_MS=300: every callable answers after
//    that long, as a Cloud Function does over a school network (default 0:
//    only what the browser itself costs). BUDGET=1 exits 1 when an interaction
//    is over its budget below. PROFILE="open Match lessons,save matches" adds
//    `profile` to those interactions: where the page's time went, by function;
//    build with MINIFY=off for names that can be read.)
//
// It runs by hand, on the harness BUILT AS PRODUCTION IS
// (vite.production.config.mjs). The dev server (vite.config.mjs) runs React's
// development build, which was two to ten times slower here and spent most
// of its time in checks production does not make: its numbers are not the
// teacher's.
//
// The real App.jsx over the in-memory Firebase fakes, signed in as the
// synthetic teacher, with one teacher's real load (`&gradeExport=scale`,
// gradeExportScaleFixture.js): 7 classes, 9 linked TEAMS sections, 165
// students, 36 lessons a class, 18 teacher-made TEAMS assignments a section,
// every grade read. The TEAMS side is read in through the same teamsSyncStep
// callable the extension calls.
//
// For each interaction it reports, in milliseconds:
//
//   toPaint    from the click (or key, or choice) to the next frame the
//              browser painted: when the teacher first sees it answer
//   toResult   from the click to the frame that shows what they asked for
//   toComplete (opening Grade Export only) from the click to every class's
//              lessons being listed; toResult there is the first class's
//   blocked    time the page could not answer anything in between: the part
//              of each task over 50 ms (Total Blocking Time)
//   longest    the longest single task
//   longTasks  how many tasks ran over 50 ms
//
// Prints one JSON document. It runs unchanged against the tree before the
// change it was written for (the one-at-a-time removal list), so a before and
// an after run compare.

import { GRADE_EXPORT_SCALE, gradeExportScaleReadback } from './gradeExportScaleFixture.js';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5304';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale`;
const CPU_THROTTLE = Number(process.env.CPU_THROTTLE || 4);
const CALLABLE_MS = Number(process.env.CALLABLE_MS || 0);
const PROFILE = new Set((process.env.PROFILE || '').split(',').map((name) => name.trim()).filter(Boolean));
const IGNORED_CONSOLE = /Failed to decode downloaded font|OTS parsing error|math fonts could not be loaded|Download the React DevTools|\[vite\]|Failed to load resource/;

// What "instant" means here, at CPU_THROTTLE 4 (owner, 2026-12-02: "super
// responsive"). 100 ms is where a response stops feeling immediate; 200 ms is
// the "good" line for an interaction. Opening a whole class's gradebook or
// the screen itself draws hundreds of rows, so those get a second.
const GRADE_EXPORT_BUDGET = Object.freeze({
  // The first painted answer to any click, key or choice.
  toPaint: 200,
  // The frame that shows the result, for something answered in the browser.
  toResult: 250,
  // Opening the screen, the sync panel, or one class's gradebook, lists.
  toResultOpening: 1000,
});
const OPENING = new Set(['open Grade Export', 'open Automatic TEAMS sync', 'open a class\'s TEAMS gradebook', 'open Match lessons', 'open Remove from TEAMS', 'all marking periods', 'back to all classes']);

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
const page = await context.newPage();
// A throttled page can take a long time to answer on the tree before the change.
page.setDefaultTimeout(240000);
const consoleProblems = [];
page.on('console', (message) => {
  if (message.type() !== 'error' || IGNORED_CONSOLE.test(message.text())) return;
  consoleProblems.push(message.text().split('\n')[0].slice(0, 200));
});
page.on('pageerror', (error) => consoleProblems.push(`pageerror: ${String(error.message || error).split('\n')[0]}`));
const cdp = await context.newCDPSession(page);

// The stopwatch lives in the page: the first trusted pointer, key or change
// event after arm() starts it (its own timestamp, so the time Playwright takes
// to find the control is not counted), and done() stops it at the frame after
// the condition first holds.
await context.addInitScript(() => {
  const longTasks = [];
  const events = [];
  try { new PerformanceObserver((list) => list.getEntries().forEach((entry) => longTasks.push({ start: entry.startTime, duration: entry.duration }))).observe({ entryTypes: ['longtask'] }); } catch { /* not measured */ }
  try { new PerformanceObserver((list) => list.getEntries().forEach((entry) => events.push({ start: entry.startTime, end: entry.startTime + entry.duration }))).observe({ type: 'event', durationThreshold: 16 }); } catch { /* not measured */ }
  let armed = false;
  let started = null;
  const mark = (event) => { if (armed && started === null) started = event.timeStamp; };
  ['pointerdown', 'keydown', 'focusin', 'input', 'change'].forEach((type) => window.addEventListener(type, mark, true));
  const frame = () => new Promise((resolve) => { requestAnimationFrame(() => setTimeout(resolve, 0)); });
  window.__gradeExportProbe = {
    arm: () => { armed = true; started = null; },
    done: async (source, argument, timeoutMs, completeSource) => {
      const condition = new Function('argument', `return (${source})(argument);`);
      const complete = completeSource ? new Function('argument', `return (${completeSource})(argument);`) : null;
      const deadline = performance.now() + timeoutMs;
      let held = false;
      while (performance.now() < deadline) {
        await frame();
        if (started !== null && condition(argument)) { held = true; break; }
      }
      const finished = performance.now();
      // Something that goes on arriving after its first result (the list of
      // every class): when the last of it was there.
      let completed = null;
      while (held && complete && performance.now() < deadline) {
        if (complete(argument)) { completed = performance.now(); break; }
        await frame();
      }
      const ended = completed ?? finished;
      armed = false;
      // Long-task and event entries are delivered a little after the work.
      await new Promise((resolve) => { setTimeout(resolve, 250); });
      if (started === null || !held) return { failed: started === null ? 'the page saw no click, key or choice' : 'the result never showed' };
      if (complete && completed === null) return { failed: 'the rest of the result never showed' };
      const tasks = longTasks.filter((task) => task.start + task.duration > started && task.start < ended);
      const painted = events.filter((entry) => entry.start >= started - 1 && entry.start < finished).map((entry) => entry.end);
      return {
        toPaint: painted.length ? Math.round(Math.min(...painted) - started) : null,
        toResult: Math.round(finished - started),
        ...(complete ? { toComplete: Math.round(completed - started) } : {}),
        blocked: Math.round(tasks.reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0)),
        longest: Math.round(Math.max(0, ...tasks.map((task) => task.duration))),
        longTasks: tasks.length,
      };
    },
  };
});

const settle = (ms) => page.waitForTimeout(ms);
const results = [];
/** Time one interaction: `act` does it, `condition` (run in the page) says the result is showing. */
const measure = async (name, act, condition, argument = null, { timeoutMs = 90000, complete = null } = {}) => {
  await settle(400);
  const profiling = PROFILE.has(name);
  if (profiling) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  await page.evaluate(() => window.__gradeExportProbe.arm());
  const done = page.evaluate(([source, value, timeout, completeSource]) => window.__gradeExportProbe.done(source, value, timeout, completeSource), [condition.toString(), argument, timeoutMs, complete ? complete.toString() : null]);
  // A control that cannot be used (a disabled button) is a failure to report, not a reason to stop.
  const acted = await act().then(() => null, (error) => String(error.message || error).split('\n')[0]);
  const result = { name, ...(await done) };
  if (acted) result.failed = `the control could not be used: ${acted}`;
  // What the class's notices said, when the result never showed.
  if (result.failed) result.notice = await page.locator('[data-teams-sync-class="c-alg1-p1"] [role="status"]').allInnerTexts().then((texts) => texts.filter(Boolean).join(' | ').slice(0, 400)).catch(() => '');
  if (profiling) {
    const { profile } = await cdp.send('Profiler.stop');
    const byId = new Map(profile.nodes.map((node) => [node.id, node]));
    const self = new Map();
    profile.samples.forEach((id, index) => {
      const frame = byId.get(id).callFrame;
      const key = `${frame.functionName || '(anonymous)'} ${frame.url.split('/').slice(-2).join('/').split('?')[0]}:${frame.lineNumber + 1}`;
      self.set(key, (self.get(key) || 0) + (profile.timeDeltas[index] || 0) / 1000);
    });
    result.profile = [...self].sort((left, right) => right[1] - left[1]).slice(0, 30).map(([where, ms]) => `${Math.round(ms)} ms  ${where}`);
  }
  results.push(result);
  process.stderr.write(`${JSON.stringify(result)}\n`);
  return result;
};

const sidebar = (name) => page.locator('nav, aside').getByRole('button', { name: new RegExp(`^${name}(\\s*\\(\\d+\\))?$`) }).first();
const callable = (name, data) => page.evaluate(([callableName, payload]) => window.__mmHarness.call(callableName, payload), [name, data]);

const CLASS = 'c-alg1-p1';
const CLASS_NAME = 'Algebra I — Period 1';
const classIds = Object.keys(GRADE_EXPORT_SCALE.teamsSections);
const card = (classId = CLASS) => page.locator(`[data-teams-sync-class="${classId}"]`);
const scope = page.getByRole('group', { name: 'Export scope' });

// ------------------------------------------------------------------ the school
await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.getByText('IN SESSION NOW').waitFor({ timeout: 120000 });
await settle(3000);
for (const classId of classIds) {
  await callable('setTeamsSyncSections', { classId, sections: GRADE_EXPORT_SCALE.teamsSections[classId] });
}
// Once unthrottled, so the dev server's modules are loaded before anything is timed.
await sidebar('Grade Export').click();
await page.locator('.tw-export-row').first().waitFor({ timeout: 120000 });
await page.locator('[data-teams-sync-panel] > summary').click();
await page.waitForFunction((count) => {
  const cards = [...document.querySelectorAll('[data-teams-sync-class]')];
  return cards.length === count && cards.every((entry) => !/Checking…/.test(entry.innerText));
}, classIds.length, { timeout: 120000 });
// Each class's grades go to the sync ("Send now"), then TEAMS is read (a Preview).
for (const classId of classIds) {
  await card(classId).getByRole('button', { name: 'Send now' }).click();
  await card(classId).getByText(/^Sent \d+ lesson section/).waitFor({ timeout: 120000 });
  const studentIds = await page.evaluate((id) => window.__mmHarnessStore.paths('grades/')
    .filter((path) => path.split('/').length === 2 && window.__mmHarnessStore.get(path).classId === id)
    .map((path) => path.split('/')[1]).sort(), classId);
  const readbacks = Object.fromEntries(GRADE_EXPORT_SCALE.teamsSections[classId].map((sectionRef) => [sectionRef, gradeExportScaleReadback({ classId, sectionRef, studentIds })]));
  await callable('teamsSyncStep', { classId, readbacks, dryRun: true });
}
const school = await page.evaluate(() => {
  const store = window.__mmHarnessStore;
  const count = (prefix) => store.paths(prefix).filter((path) => path.split('/').length === 2).length;
  const sync = store.paths('teamsSyncClasses/').map((path) => store.get(path));
  return {
    classes: count('classes/'),
    students: count('grades/'),
    assignments: count('assignments/'),
    teamsSections: sync.reduce((sum, entry) => sum + (entry.sections || []).length, 0),
    syncTargets: sync.reduce((sum, entry) => sum + (entry.targets || []).length, 0),
    teamsAssignmentsRead: sync.reduce((sum, entry) => sum + Object.values(entry.teamsColumns || {}).reduce((inner, section) => inner + (section.columns || []).length, 0), 0),
    teacherColumnWidth: Math.round(document.querySelector('#grade-transfer-heading')?.closest('section')?.getBoundingClientRect().width || 0),
    rootWidth: Math.round(document.querySelector('#root')?.getBoundingClientRect().width || 0),
  };
});
await sidebar('Home').click();
await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
await settle(1500);

// ------------------------------------------------------------------ a Chromebook
await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_THROTTLE });
await page.evaluate((ms) => { window.__mmHarness.callableDelayMs = ms; }, CALLABLE_MS);

// Moving around inside Grade Export.
// toResult: the first class's lessons are listed. toComplete: every class's are.
await measure('open Grade Export', () => sidebar('Grade Export').click({ noWaitAfter: true }),
  () => document.querySelectorAll('.tw-export-row').length > 0 && !/Loading export history/.test(document.querySelector('[aria-labelledby="grade-transfer-heading"]')?.innerText || 'Loading export history'),
  classIds.length, { complete: (count) => document.querySelectorAll('.tw-class-group').length === count && !/Loading your classes/.test(document.querySelector('[aria-labelledby="grade-transfer-heading"]').innerText) });
await measure('one class (class chip)', () => scope.getByRole('button', { name: CLASS_NAME }).click({ noWaitAfter: true }),
  () => document.querySelectorAll('.tw-class-group').length === 1);
await measure('back to all classes', () => scope.getByRole('button', { name: 'All classes' }).click({ noWaitAfter: true }),
  () => document.querySelectorAll('.tw-class-group').length > 1);
await measure('status chip (Exported)', () => scope.getByRole('button', { name: /^Exported/ }).click({ noWaitAfter: true }),
  () => document.querySelector('[aria-label="Show"] [aria-pressed="true"]')?.textContent.startsWith('Exported'));
await measure('status chip (All)', () => scope.getByRole('group', { name: 'Show' }).getByRole('button', { name: /^All/ }).click({ noWaitAfter: true }),
  () => document.querySelector('[aria-label="Show"] [aria-pressed="true"]')?.textContent.startsWith('All'));
const search = page.getByRole('searchbox', { name: 'Search assignments to export' });
await search.click();
await measure('type in search', () => page.keyboard.type('s'),
  () => document.querySelector('[aria-label="Search assignments to export"]').value === 's');
await measure('clear search', () => page.keyboard.press('Backspace'),
  () => document.querySelector('[aria-label="Search assignments to export"]').value === '');
await measure('tick an export row', () => page.locator('.tw-export-row input[type="checkbox"]:not([disabled])').first().click({ noWaitAfter: true }),
  () => Boolean(document.querySelector('.tw-selection-bar')));
await measure('clear the selection', () => page.locator('.tw-selection-bar').getByRole('button', { name: 'Clear' }).click({ noWaitAfter: true }),
  () => !document.querySelector('.tw-selection-bar'));
const rowsNow = await page.locator('.tw-export-row').count();
await measure('all marking periods', () => page.getByLabel('Marking period').selectOption('all'),
  (before) => document.querySelectorAll('.tw-export-row').length > before, rowsNow);
await measure('current marking period', () => page.getByLabel('Marking period').selectOption('current'),
  (before) => document.querySelectorAll('.tw-export-row').length === before, rowsNow);

// The Automatic TEAMS sync panel, per class.
await measure('open Automatic TEAMS sync', () => page.locator('[data-teams-sync-panel] > summary').click({ noWaitAfter: true }),
  (count) => {
    const cards = [...document.querySelectorAll('[data-teams-sync-class]')];
    return cards.length === count && cards.every((entry) => !/Checking…/.test(entry.innerText));
  }, classIds.length);
const sectionsInput = card().getByRole('textbox', { name: 'TEAMS section(s)' });
await sectionsInput.click();
await page.keyboard.press('End');
await measure('type in TEAMS section(s)', () => page.keyboard.type(','),
  (id) => document.getElementById(`teams-sections-${id}`).value.endsWith(','), CLASS);
await page.keyboard.press('Backspace');

// The TEAMS gradebook copy.
await measure('open a class\'s TEAMS gradebook', () => card().locator('[data-teams-sync-mirror] > summary').click({ noWaitAfter: true }),
  (id) => document.querySelectorAll(`[data-teams-gradebook-mirror="${id}"] table`).length >= 2, CLASS);
const mirror = page.locator(`[data-teams-gradebook-mirror="${CLASS}"]`);
await measure('gradebook: In TEAMS now', () => mirror.getByRole('button', { name: 'In TEAMS now' }).click({ noWaitAfter: true }),
  (id) => document.querySelector(`[data-teams-gradebook-mirror="${id}"] [aria-label="What the grades below show"] [aria-pressed="true"]`)?.textContent === 'In TEAMS now', CLASS);
await measure('gradebook: only the lessons I check', () => mirror.getByRole('radio', { name: /Only the lessons I check/ }).click({ noWaitAfter: true }),
  (id) => document.querySelectorAll(`[data-teams-gradebook-mirror="${id}"] [data-teams-mirror-lesson] input[type="checkbox"]`).length > 0, CLASS);
await measure('gradebook: tick a lesson', () => mirror.locator('[data-teams-mirror-lesson] input[type="checkbox"]').first().click({ noWaitAfter: true }),
  (id) => document.querySelector(`[data-teams-gradebook-mirror="${id}"] [data-teams-mirror-lesson] input[type="checkbox"]`).checked === true, CLASS);
const makeup = mirror.locator('[data-teams-makeups] select').first();
const makeupValue = await makeup.locator('option').nth(2).getAttribute('value');
await measure('gradebook: choose a make-up', () => makeup.selectOption(makeupValue),
  ([id, value]) => document.querySelector(`[data-teams-gradebook-mirror="${id}"] [data-teams-makeups] select`).value === value
    && /Saved\. The make-up/.test(document.querySelector(`[data-teams-gradebook-mirror="${id}"]`).innerText), [CLASS, makeupValue]);
await card().locator('[data-teams-sync-mirror] > summary').click();
await settle(600);

// Matching MathMaster lessons to TEAMS assignments (the dropdowns).
await measure('open Match lessons', () => card().locator('[data-teams-sync-matches] > summary').click({ noWaitAfter: true }),
  (id) => document.querySelectorAll(`[data-teams-sync-class="${id}"] [data-teams-match] select`).length > 0, CLASS);
// A lesson MathMaster suggested a TEAMS assignment for: the teacher turns the
// suggestion down ("New TEAMS assignment") and takes it back, so no choice
// here is ever a second lesson on one TEAMS assignment and Save stays
// available. The dropdown is found once, by its id. A dropdown lists every
// TEAMS assignment once the teacher reaches for it (focus, or the pointer
// going down on it).
const matchSelectId = await card().locator('[data-teams-match] select').evaluateAll((selects) => (selects.find((select) => select.value !== '') || {}).id || null);
if (!matchSelectId) throw new Error('The scale school has no suggested match to try the dropdowns on.');
const matchSelect = page.locator(`[id="${matchSelectId}"]`);
const matchValue = await matchSelect.inputValue();
const chooseIn = (select, value) => async () => { await select.focus(); await select.selectOption(value); };
await measure('reach for a dropdown (its full list)', () => matchSelect.focus(),
  ([id]) => document.getElementById(id) === document.activeElement && document.getElementById(id).options.length > 3, [matchSelectId]);
await measure('choose "New TEAMS assignment" (dropdown)', chooseIn(matchSelect, ''),
  ([id]) => document.getElementById(id).value === '', [matchSelectId]);
await measure('choose a TEAMS assignment (dropdown)', chooseIn(matchSelect, matchValue),
  ([id, value]) => document.getElementById(id).value === value, [matchSelectId, matchValue]);
// A teacher working down the page leaves other classes' lists open.
for (const other of ['c-alg1-p5', 'c-alg2-p3']) await card(other).locator('[data-teams-sync-matches] > summary').click();
await page.waitForFunction(() => document.querySelectorAll('[data-teams-sync-matches][open] [data-teams-match]').length > 200, null, { timeout: 120000 });
await chooseIn(matchSelect, '')();
await measure('choose a TEAMS assignment, three classes\' lists open', chooseIn(matchSelect, matchValue),
  ([id, value]) => document.getElementById(id).value === value, [matchSelectId, matchValue]);
for (const other of ['c-alg1-p5', 'c-alg2-p3']) await card(other).locator('[data-teams-sync-matches] > summary').click();
await settle(600);
await measure('save matches', () => card().locator('[data-teams-match-save]').click({ noWaitAfter: true, timeout: 15000 }),
  (id) => /Saved\. \d+ lesson section/.test(document.querySelector(`[data-teams-sync-class="${id}"]`).innerText), CLASS, { timeoutMs: 30000 });
await card().locator('[data-teams-sync-matches] > summary').click();
await settle(600);

// Removing assignments.
const removals = card().locator('[data-teams-sync-removals]');
await measure('open Remove from TEAMS', () => removals.locator('> summary').click({ noWaitAfter: true }),
  (id) => Boolean(document.querySelector(`[data-teams-sync-class="${id}"] [data-teams-sync-removals] :is(select, input[type="checkbox"])`)), CLASS);
const REMOVE = 5;
const bulk = (await removals.locator('[data-teams-remove-option]').count()) > 0;
const removalSteps = [];
if (bulk) {
  for (let index = 0; index < REMOVE; index += 1) {
    removalSteps.push(await measure(`tick lesson ${index + 1} to remove`, () => removals.locator('[data-teams-remove-option] input[type="checkbox"]').nth(index).click({ noWaitAfter: true }),
      ([id, wanted]) => document.querySelectorAll(`[data-teams-sync-class="${id}"] [data-teams-remove-option] input:checked`).length === wanted, [CLASS, index + 1]));
  }
  removalSteps.push(await measure('Remove the ticked lessons', () => removals.getByRole('button', { name: /^Remove \d+ from TEAMS/ }).click({ noWaitAfter: true }),
    () => Boolean(document.querySelector('[data-teams-remove-confirm]'))));
  removalSteps.push(await measure('confirm the removal', () => page.locator('[data-teams-remove-confirm]').getByRole('button', { name: /^Yes, remove/ }).click({ noWaitAfter: true }),
    ([id, wanted]) => document.querySelectorAll(`[data-teams-sync-class="${id}"] [data-teams-removal]`).length === wanted, [CLASS, REMOVE]));
} else {
  for (let index = 0; index < REMOVE; index += 1) {
    const select = removals.locator('select').first();
    const value = await select.locator('option').nth(1).getAttribute('value');
    removalSteps.push(await measure(`choose lesson ${index + 1} to remove`, () => select.selectOption(value),
      ([id, wanted]) => document.getElementById(`teams-remove-${id}`).value === wanted, [CLASS, value]));
    removalSteps.push(await measure(`Remove from TEAMS (${index + 1})`, () => removals.getByRole('button', { name: 'Remove from TEAMS', exact: true }).click({ noWaitAfter: true }),
      (id) => [...document.querySelectorAll(`[data-teams-sync-class="${id}"] [data-teams-sync-removals] button`)].some((button) => button.textContent.trim() === 'Yes, remove from TEAMS'), CLASS));
    removalSteps.push(await measure(`Yes, remove from TEAMS (${index + 1})`, () => removals.getByRole('button', { name: 'Yes, remove from TEAMS' }).click({ noWaitAfter: true }),
      ([id, wanted]) => document.querySelectorAll(`[data-teams-sync-class="${id}"] [data-teams-removal]`).length === wanted, [CLASS, index + 1]));
  }
}
const serverSaw = await page.evaluate((id) => Object.keys(window.__mmHarnessStore.get(`teamsSyncClasses/${id}`).removals || {}).length, CLASS);
const removeFive = {
  name: `remove ${REMOVE} lessons, start to finish`,
  clicks: removalSteps.length,
  toResult: removalSteps.reduce((sum, step) => sum + (step.toResult || 0), 0),
  blocked: removalSteps.reduce((sum, step) => sum + (step.blocked || 0), 0),
  longest: Math.max(...removalSteps.map((step) => step.longest || 0)),
  removedOnTheServer: serverSaw,
};
await measure('Send one to TEAMS again', () => removals.getByRole('button', { name: /^Send to TEAMS again/ }).first().click({ noWaitAfter: true }),
  ([id, wanted]) => document.querySelectorAll(`[data-teams-sync-class="${id}"] [data-teams-removal]`).length === wanted, [CLASS, REMOVE - 1]);

await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
await browser.close();

const failed = results.filter((entry) => entry.failed);
const over = results.filter((entry) => !entry.failed && (
  (entry.toPaint !== null && entry.toPaint > GRADE_EXPORT_BUDGET.toPaint)
  || entry.toResult > (OPENING.has(entry.name) ? GRADE_EXPORT_BUDGET.toResultOpening : GRADE_EXPORT_BUDGET.toResult) + (CALLABLE_MS > 0 && OPENING.has(entry.name) ? 2 * CALLABLE_MS : 0)
)).map((entry) => entry.name);
console.log(JSON.stringify({
  label: process.env.PROBE_LABEL || null,
  measuredAt: new Date().toISOString(),
  cpuThrottle: CPU_THROTTLE,
  callableMs: CALLABLE_MS,
  school,
  budget: GRADE_EXPORT_BUDGET,
  interactions: results,
  removeFive,
  overBudget: over,
  failed: failed.map((entry) => entry.name),
  consoleErrors: [...new Set(consoleProblems)].slice(0, 8),
}, null, 2));
if (failed.length || consoleProblems.length || (process.env.BUDGET === '1' && over.length)) process.exitCode = 1;
