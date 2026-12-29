// WHAT ONE RUN OF CI CALLS: TIERS, PARTS OF A WORKFLOW, LANES, AND THE QUEUE.
//
// On 2026-12-05 about twenty pull requests were opened in a few hours. Each
// queued about eighty jobs, the account runs twenty at a time, and main's run
// (which every deploy waits for) sat behind them for hours. Many of those pull
// requests changed lesson files or plans only, and still ran every browser
// workflow their area named.
//
// scripts/lib/ciAreas.mjs now plans each run (ciPlan), and these pin the plan:
//   - a draft runs the fast tier; ready runs the areas it changed; the label
//     runs everything; main runs everything, whole, whatever a plan says;
//   - a workflow is run in part only where the rest of it cannot be reached;
//   - pull requests wait in lanes that main is never in;
//   - the queue can be cleared without ever cancelling a run for main.
// ciWorkflow.test.mjs pins the wiring these build on, and the gate.

import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  AREA_PARTS, CI_AREAS, DRIVER_LESSONS, FAST_TIER_AREAS, FULL_CI_LABEL, LIGHT_CHANGE, PARTIAL_WORKFLOWS,
  LANE_SLOTS, SUITE, SUITE_LIGHT_JOBS, chooseLane, ciPlan, laneTag, parseLaneTag, reachedBy,
} from '../../scripts/lib/ciAreas.mjs';
import { UNFINISHED, cancellable, closedPullRequests, runsToCancel, unlistedBranches } from '../../scripts/lib/ciQueue.mjs';
import { calledWorkflows, jobsOf, readWorkflow, stepsOf, triggersOf, workflowFiles } from './helpers/ciWorkflows.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ci = readWorkflow('ci.yml');
const ciJobs = jobsOf(ci);
const calls = calledWorkflows();
const AREAS = Object.keys(CI_AREAS);
const BROWSER_AREAS = AREAS.filter((area) => !FAST_TIER_AREAS.includes(area));

const pr = (files, more = {}) => ciPlan({ event: 'pull_request', files, prNumber: 741, runId: 99, ...more });
const called = (plan) => Object.keys(plan.areas).filter((job) => plan.areas[job]).sort();

const filesUnder = (dir) => readdirSync(path.join(repo, dir)).flatMap((name) => {
  const file = `${dir}/${name}`;
  return statSync(path.join(repo, file)).isDirectory() ? filesUnder(file) : [file];
});

/* --- tiers ------------------------------------------------------------------ */

test('a draft pull request runs the fast tier: the suite and the two audits with no browser, never a browser workflow whole', () => {
  const plan = pr(['src/App.jsx', 'functions/shared/x.mjs', 'functions/lib/mathPath.js', 'package.json'], { draft: true });
  assert.equal(plan.tier, 'fast');
  assert.deepEqual(called(plan), [...FAST_TIER_AREAS, SUITE].sort(), 'a change that reaches every area');
  assert.equal(plan.only[SUITE], '', 'the whole suite: platform tests, rules, emulators, builds and lint');
  const ready = pr(['src/App.jsx', 'functions/shared/x.mjs', 'functions/lib/mathPath.js', 'package.json']);
  const waiting = BROWSER_AREAS.filter((area) => ready.areas[area]);
  assert.ok(waiting.length >= 6, `${waiting.length} browser workflows wait for ready`);
  for (const area of waiting) assert.match(plan.why[area], /draft pull request: runs when it is marked ready for review/, area);
});

test('the fast tier\'s area workflows drive no browser, and every other area workflow does', () => {
  for (const area of FAST_TIER_AREAS) {
    assert.ok(area in CI_AREAS, area);
    assert.doesNotMatch(readWorkflow(`${area}.yml`), /browser: "true"|playwright/i, `${area}.yml is in the fast tier`);
  }
  for (const area of BROWSER_AREAS) assert.match(readWorkflow(`${area}.yml`), /browser: "true"/, `${area}.yml`);
});

test('marked ready, the same change runs every workflow whose area it reaches, whole', () => {
  const files = ['src/App.jsx', 'functions/shared/x.mjs', 'functions/lib/mathPath.js', 'package.json'];
  const ready = pr(files);
  assert.equal(ready.tier, 'full');
  assert.ok(called(ready).length > called(pr(files, { draft: true })).length);
  assert.ok(ready.areas['accessibility-certification'] && ready.areas['student-teacher-journeys'] && ready.areas['student-runtime-browser-gates']);
  assert.ok(Object.values(ready.only).every((jobs) => jobs === ''));
  // An area the change does not reach is still skipped.
  assert.equal(pr(['functions/gradingFunctions.js']).areas['accessibility-certification'], false);
  assert.deepEqual(ready.required, called(ready).sort((a, b) => Object.keys(ready.areas).indexOf(a) - Object.keys(ready.areas).indexOf(b)));
});

test(`the label ${FULL_CI_LABEL} runs every workflow, whole, on a draft and on a ready pull request`, () => {
  for (const draft of [true, false]) {
    const plan = pr(['docs/plans/a.md'], { draft, labels: ['bug', FULL_CI_LABEL] });
    assert.equal(plan.tier, 'full');
    assert.deepEqual(called(plan), [...AREAS, SUITE].sort());
    assert.ok(Object.values(plan.only).every((jobs) => jobs === ''));
  }
  assert.equal(pr(['docs/plans/a.md'], { draft: true, labels: ['bug'] }).tier, 'fast', 'another label changes nothing');
});

test('anything that is not a pull request runs everything, whole, in no shared lane, whatever else it is told', () => {
  for (const event of ['push', 'workflow_dispatch', 'schedule', '', undefined]) {
    // The arguments a pull request would send, to show none of them is read.
    const plan = ciPlan({ event, files: ['docs/a.md'], draft: true, labels: [], prNumber: 741, runId: 99 });
    assert.equal(plan.tier, 'full', String(event));
    assert.deepEqual(called(plan), [...AREAS, SUITE].sort(), String(event));
    assert.ok(Object.values(plan.only).every((jobs) => jobs === ''), String(event));
    assert.ok(Object.values(plan.lanes).every((lane) => lane === 'run-99'), String(event));
    assert.deepEqual([...plan.required].sort(), [...AREAS, SUITE].sort());
  }
});

test('a change to CI, or a change that cannot be read, runs everything the tier allows', () => {
  for (const files of [['.github/workflows/ci.yml'], ['scripts/lib/ciAreas.mjs'], null]) {
    assert.deepEqual(called(pr(files)), [...AREAS, SUITE].sort(), String(files));
    const draft = pr(files, { draft: true });
    assert.deepEqual(called(draft), [...FAST_TIER_AREAS, SUITE, 'student-teacher-journeys'].sort(), 'the fast tier, all of it');
    assert.equal(draft.only['student-teacher-journeys'], 'every-question-renders');
    assert.equal(draft.only[SUITE], '', 'never the light suite');
  }
});

/* --- a workflow in part ----------------------------------------------------- */

test('a lesson no other driver loads runs one browser job, on a draft and when ready', () => {
  for (const draft of [true, false]) {
    const plan = pr(['teacher-import-jsons/algebra1-module4/A_New_Lesson.json', 'teacher-import-jsons/a-new-unit/L1.json'], { draft });
    assert.deepEqual(called(plan), ['answer-acceptance-audit', SUITE, 'student-teacher-journeys'].sort(), `draft ${draft}`);
    assert.equal(plan.only['student-teacher-journeys'], 'every-question-renders');
    assert.equal(plan.lanes['student-teacher-journeys'], 'run-99', 'one five-minute job waits in no lane');
  }
});

test('a lesson a driver loads by name runs every journey once the pull request is ready, as any lesson did before', () => {
  const lesson = 'teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution.json';
  const ready = pr([lesson]);
  assert.equal(ready.only['student-teacher-journeys'], '', 'whole');
  const draft = pr([lesson], { draft: true });
  assert.equal(draft.only['student-teacher-journeys'], 'every-question-renders', 'a draft still compiles and renders it');
  // A lesson with anything else in the area: whole.
  assert.equal(pr(['teacher-import-jsons/algebra1-module4/New.json', 'src/App.jsx']).only['student-teacher-journeys'], '');
  // The runtime gates load whole folders of lessons: unchanged.
  assert.equal(pr(['teacher-import-jsons/algebra2-honors-radicals/L9.json']).areas['student-runtime-browser-gates'], true);
});

// The contract that keeps the part honest: if a driver, a harness fixture or a
// helper names a lesson, a change to that lesson must run the whole workflow.
test('every lesson a browser driver, fixture or helper names is in DRIVER_LESSONS', () => {
  const sources = [...filesUnder('tests/browser'), ...filesUnder('tests/platform/helpers'), ...filesUnder('tests/platform/fixtures'), ...filesUnder('tests/fixtures')]
    .filter((file) => /\.(mjs|js|jsx|json|html)$/.test(file))
    // The one driver that reads every lesson is the part itself.
    .filter((file) => !file.startsWith('tests/browser/everyQuestionRenders'));
  assert.ok(sources.length > 300, `${sources.length} files read`);
  const named = new Set();
  for (const file of sources) {
    const text = readFileSync(path.join(repo, file), 'utf8');
    // Every mention, not only a whole path: one built from pieces must fail here, not slip by.
    for (const [mention, rest] of text.matchAll(/teacher-import-jsons([A-Za-z0-9_./*-]*)/g)) {
      assert.match(rest, /^\/[A-Za-z0-9_-]+/, `${file} names "${mention}": a lesson path built from pieces cannot be checked. Name the folder in the same string.`);
      named.add(rest.slice(1).replace(/[.,]+$/, ''));
    }
  }
  assert.ok(named.size >= 25, `${named.size} lessons and folders named`);
  const journeys = CI_AREAS['student-teacher-journeys'];
  // Our own test lessons are read by the drivers too: each one runs every journey.
  const testLessons = filesUnder('tests/fixtures/lessons');
  assert.ok(testLessons.length >= 2, `${testLessons.length} test lessons`);
  for (const lesson of testLessons) {
    const read = sources.filter((file) => file.startsWith('tests/browser/') && readFileSync(path.join(repo, file), 'utf8').includes(lesson));
    assert.ok(read.length > 0, `${lesson} is named by a driver`);
    assert.ok(reachedBy(lesson, journeys), `${lesson} runs the journeys`);
    assert.equal(pr([lesson]).only['student-teacher-journeys'], '', `${lesson}: the whole workflow`);
    assert.equal(pr([lesson], { draft: true }).only['student-teacher-journeys'], 'every-question-renders', `${lesson}: rendered on a draft`);
    assert.equal(pr([lesson]).areas['answer-acceptance-audit'], true, `${lesson}: its keys are audited`);
  }
  const missing = [...named].filter((lesson) => {
    // A folder, or a glob of one, stands for any lesson in it.
    const sample = lesson.endsWith('.json') && !lesson.includes('*') ? lesson : `${lesson.split('/')[0]}/Any_Lesson.json`;
    return !reachedBy(`teacher-import-jsons/${sample}`, journeys);
  });
  assert.deepEqual(missing, [], 'add these to DRIVER_LESSONS in scripts/lib/ciAreas.mjs: a change to one must run every journey');
  for (const pattern of DRIVER_LESSONS) assert.ok(journeys.includes(pattern), pattern);
  assert.ok(!journeys.includes('teacher-import-jsons/**'), 'every lesson is the part, not the whole area');
});

test('a part names real jobs, and only of a workflow that honours `only`', () => {
  for (const [area, parts] of Object.entries(AREA_PARTS)) {
    assert.ok(area in CI_AREAS, area);
    const jobs = Object.keys(jobsOf(readWorkflow(`${area}.yml`)));
    for (const [name, part] of Object.entries(parts)) {
      assert.ok(part.jobs.length > 0 && part.patterns.length > 0, `${area}.${name}`);
      for (const job of part.jobs) assert.ok(jobs.includes(job), `${area}.yml has no job ${job}`);
    }
  }
  const suiteJobs = Object.keys(jobsOf(readWorkflow(`${SUITE}.yml`)));
  for (const job of SUITE_LIGHT_JOBS) assert.ok(suiteJobs.includes(job), job);
});

test('every job of a workflow that can run in part honours `only`; no other workflow is handed it; empty is every job', () => {
  assert.deepEqual([...PARTIAL_WORKFLOWS].sort(), [SUITE, 'student-teacher-journeys'].sort());
  for (const name of workflowFiles().filter((file) => file !== 'ci.yml')) {
    const text = readWorkflow(name);
    const workflow = name.replace(/\.ya?ml$/, '');
    const declares = /^ {2}workflow_call:\n {4}inputs:\n(?: {6}#.*\n)* {6}only:\n(?: {8}.*\n)*? {8}type: string\n {8}default: ""$/m.test(text);
    assert.equal(declares, PARTIAL_WORKFLOWS.includes(workflow), `${name} ${declares ? 'declares' : 'does not declare'} the only input`);
    if (!declares) {
      assert.doesNotMatch(text, /inputs\.only/, name);
      continue;
    }
    const jobs = Object.entries(jobsOf(text));
    assert.ok(jobs.length >= 5, `${name}: ${jobs.length} jobs`);
    for (const [job, body] of jobs) {
      // Its own id between commas, so `student` never answers for `student-replays`;
      // `!inputs.only` first, so the nightly and on-demand runs (no input) run it.
      const own = `!inputs.only || contains(format(',{0},', inputs.only), ',${job},')`;
      const condition = (body.match(/^ {4}if: \$\{\{ (.+) \}\}$/m) || [])[1] || '';
      assert.ok(condition === own || condition.startsWith(`(${own}) && (`), `${name} ${job}: if is "${condition}"`);
      assert.doesNotMatch(body, /^ {4}needs:/m, `${name} ${job}: a job that needs a skipped one is skipped too; say so in AREA_PARTS first`);
    }
  }
  for (const [job, call] of Object.entries(calls)) {
    const body = ciJobs[job];
    const passes = /^ {4}with:\n {6}only: /m.test(body);
    assert.equal(passes, PARTIAL_WORKFLOWS.includes(job), `ci.yml ${job}`);
    if (!passes) continue;
    // Read from the plan only on a pull request. For main the value is the
    // literal '', every job, whatever the script wrote.
    assert.ok(body.includes(`      only: \${{ github.event_name == 'pull_request' && fromJSON(needs.changes.outputs.only)['${job}'] || '' }}\n`), `ci.yml ${job}: ${call.workflow}`);
  }
});

/* --- the light suite -------------------------------------------------------- */

// The Firestore rules and emulator certifications are four jobs since 2026-12-19 (ciFirestoreSplit.test.mjs).
const SUITE_LEFT_OUT = ['live-challenge-launch', 'firestore-certifications-rules', 'firestore-certifications-isolation',
  'firestore-certifications-districts', 'firestore-certifications-classes', 'real-rules-browser'];

test('lessons, documents and plans alone run the suite without its emulator jobs; anything else runs it whole', () => {
  for (const files of [['docs/plans/2026-12-07-x.md'], ['teacher-import-jsons/algebra1-module4/New.json', 'docs/ci.md', 'README.md']]) {
    for (const draft of [true, false]) assert.equal(pr(files, { draft }).only[SUITE], SUITE_LIGHT_JOBS.join(','), String(files));
  }
  for (const files of [['docs/a.md', 'src/App.jsx'], ['firestore.rules'], ['functions/README.md'], ['docs/a.md', 'package.json'], [], null]) {
    assert.equal(pr(files).only[SUITE], '', String(files));
  }
  assert.equal(pr(['docs/a.md'], { labels: [FULL_CI_LABEL] }).only[SUITE], '');
  assert.equal(ciPlan({ event: 'push', files: ['docs/a.md'] }).only[SUITE], '');
  assert.deepEqual([...SUITE_LIGHT_JOBS, ...SUITE_LEFT_OUT].sort(), Object.keys(jobsOf(readWorkflow(`${SUITE}.yml`))).sort(),
    'a new job of the suite is either kept for a lessons-and-documents change or listed here as left out, with the proof below');
  assert.deepEqual(LIGHT_CHANGE, ['docs/**', 'teacher-import-jsons/**', '*.md']);
  assert.equal(reachedBy('functions/README.md', LIGHT_CHANGE), false, '*.md is the top folder only');
});

// The proof that the two jobs left out cannot fail for such a change: nothing
// they run reads a lesson or a document. They run the Firestore rules tests
// and every tests/integration/<folder>/; the top-level tests/integration/*.test.mjs
// (which do read lessons) are live-challenge-finish, which is kept.
test('the emulator jobs a lessons-and-documents change leaves out read no lesson and no document', () => {
  const suite = jobsOf(readWorkflow(`${SUITE}.yml`));
  const scripts = JSON.parse(readFileSync(path.join(repo, 'package.json'), 'utf8')).scripts;
  const ran = new Set();
  for (const job of SUITE_LEFT_OUT) {
    for (const [, script] of suite[job].matchAll(/run: npm run ([\w:-]+)/g)) {
      for (const [, glob] of scripts[script].matchAll(/(tests\/[\w/.-]+)(?:\/\*\.test\.mjs|\b)/g)) ran.add(glob.replace(/\/\*\.test\.mjs$/, ''));
    }
  }
  const folders = [...ran].filter((entry) => !/\.(mjs|json)$/.test(entry));
  assert.ok(folders.includes('tests/rules') && folders.includes('tests/integration/liveChallengeLaunch') && folders.length >= 10, folders.join(' '));
  assert.ok(!folders.includes('tests/integration'), 'the top-level integration tests are live-challenge-finish, which a light change still runs');
  assert.match(suite['live-challenge-finish'], /run: npm run test:challenge-finish/);
  assert.match(scripts['test:challenge-finish'], /--test tests\/integration\/\*\.test\.mjs/);
  const files = ['tests/firestore-rules.test.mjs', ...filesUnder('tests/integration/support'), ...folders.flatMap(filesUnder)];
  assert.ok(files.length >= 40, `${files.length} files`);
  for (const file of files) {
    const source = /\.(mjs|js)$/.test(file) ? executableSource(readFileSync(path.join(repo, file), 'utf8')) : readFileSync(path.join(repo, file), 'utf8');
    assert.doesNotMatch(source, /teacher-import-jsons|\bdocs\/|\.md\b/, `${file} reads a lesson or a document: keep its job in SUITE_LIGHT_JOBS`);
  }
});

/* --- the lanes -------------------------------------------------------------- */

test('pull requests take turns: two lanes for the browser workflows, three for the suite; parts, audits and skipped workflows wait for nobody', () => {
  const plan = pr(['src/App.jsx', 'teacher-import-jsons/algebra1-module4/New.json']);
  // One lane index for all of a run's browser workflows: two ready pull
  // requests run their browser workflows side by side, never interleaved.
  for (const area of BROWSER_AREAS.filter((job) => plan.areas[job])) assert.equal(plan.lanes[area], 'pr-0', area);
  assert.equal(plan.lanes[SUITE], 'pr-0');
  assert.deepEqual(plan.lane, { heavy: 0, suite: 0 });
  assert.equal(plan.laneTag, 'Lanes: heavy=0 suite=0');
  assert.equal(plan.lanes['answer-acceptance-audit'], 'run-99');
  const skipped = AREAS.filter((job) => !plan.areas[job]);
  assert.ok(skipped.length > 0);
  for (const area of skipped) assert.equal(plan.lanes[area], 'run-99', `${area} is skipped`);
  assert.deepEqual(LANE_SLOTS, { heavy: { fallback: 2, max: 3 }, suite: { fallback: 3, max: 6 } });
  // The owner's two knobs (repository variables), and nonsense in them: the
  // defaults, never more lanes than the caps.
  assert.equal(pr(['src/App.jsx'], { heavySlots: '3', runNumber: 5 }).lanes['accessibility-certification'], 'pr-2');
  assert.equal(pr(['src/App.jsx'], { suiteSlots: '5', runNumber: 4 }).lanes[SUITE], 'pr-4');
  for (const nonsense of ['', '0', '-1', 'many', '1000', '4', '2.5', undefined]) {
    const lanes = new Set(Array.from({ length: 12 }, (_, runNumber) => pr(['src/App.jsx'], { heavySlots: nonsense, runNumber }).lanes['accessibility-certification']));
    assert.deepEqual([...lanes].sort(), ['pr-0', 'pr-1'], `heavy ${String(nonsense)}: the default, two`);
  }
  for (const nonsense of ['', '0', '7', 'all', undefined]) {
    const lanes = new Set(Array.from({ length: 12 }, (_, runNumber) => pr(['src/App.jsx'], { suiteSlots: nonsense, runNumber }).lanes[SUITE]));
    assert.deepEqual([...lanes].sort(), ['pr-0', 'pr-1', 'pr-2'], `suite ${String(nonsense)}: the default, three`);
  }
  assert.equal(pr(['src/App.jsx'], { prNumber: null }).lanes[SUITE], 'run-99', 'no number, no shared lane');
  assert.equal(pr(['src/App.jsx'], { prNumber: null }).laneTag, 'Lanes: heavy=none suite=none');
});

// The review of #740: lanes were `pr-${number % slots}`, so 741 and 744 shared
// a suite lane while 742's and 743's lanes stood empty, and every ready pull
// request queued for one browser lane. Now a run joins the least busy lane.
test('a pull request joins the least busy lane, not the one its number picks', () => {
  // The two numbers that used to collide get different lanes once one is busy.
  const first = pr(['src/App.jsx'], { prNumber: 741, runNumber: 10 });
  const second = pr(['src/App.jsx'], { prNumber: 744, runNumber: 11, busy: { heavy: [first.lane.heavy], suite: [first.lane.suite] } });
  assert.notEqual(second.lane.heavy, first.lane.heavy, 'two ready pull requests run browser workflows at once');
  assert.notEqual(second.lane.suite, first.lane.suite);
  // Whatever the run numbers, as many pull requests as there are lanes never share one.
  for (let runNumber = 0; runNumber < 12; runNumber += 1) {
    const busy = { heavy: [], suite: [] };
    for (let n = 0; n < 3; n += 1) {
      const plan = pr(['src/App.jsx'], { prNumber: 741 + 3 * n, runNumber: runNumber + n * 6, busy });
      if (n < 2) assert.ok(!busy.heavy.includes(plan.lane.heavy), `run ${runNumber}: browser lane ${plan.lane.heavy} taken`);
      assert.ok(!busy.suite.includes(plan.lane.suite), `run ${runNumber}: suite lane ${plan.lane.suite} taken`);
      busy.heavy.push(plan.lane.heavy);
      busy.suite.push(plan.lane.suite);
    }
  }
  // Least busy wins; equal load goes round-robin by run number; junk is ignored.
  assert.equal(chooseLane(2, [0, 0, 1], 0), 1);
  assert.equal(chooseLane(3, [0, 1, 2, 2], 7), 1, 'lanes 0 and 1 tie; run 7 starts at 1');
  assert.equal(chooseLane(3, [0, 1, 1, 2, 2], 7), 0);
  assert.deepEqual([0, 1, 2, 3].map((n) => chooseLane(2, [], n)), [0, 1, 0, 1]);
  assert.equal(chooseLane(2, [5, -1, 'x', null], 1), 1);
  // A draft is in a suite lane, never a browser lane.
  const draft = pr(['src/App.jsx'], { draft: true, busy: { heavy: [], suite: [] } });
  assert.equal(draft.lane.heavy, null);
  assert.ok(BROWSER_AREAS.every((area) => !draft.lanes[area].startsWith('pr-')), 'no browser lane for a draft');
  // The tag a run names its step with reads back to the same lanes.
  assert.deepEqual(parseLaneTag(laneTag({ heavy: 1, suite: 2 })), { heavy: 1, suite: 2 });
  assert.deepEqual(parseLaneTag(laneTag({})), { heavy: null, suite: null });
  for (const name of ['Run node scripts/ci-changed-areas.mjs', 'Lanes: heavy=1', 'Lanes: heavy=x suite=1', '', null]) assert.equal(parseLaneTag(name), null, String(name));
});

test('every workflow ci.yml calls has its own concurrency group; main\'s is the run\'s own id and nothing in a lane is cancelled', () => {
  for (const job of Object.keys(calls)) {
    const body = ciJobs[job];
    // `github.event_name == 'pull_request' && <lane> || github.run_id`: for a
    // push the lane is never read. run_id is the run's own, so no pull request
    // (and no other run of main) is ever in main's group.
    const group = `      group: ci-\${{ github.event_name == 'pull_request' && fromJSON(needs.changes.outputs.lanes)['${job}'] || github.run_id }}-${job}\n`;
    assert.ok(body.includes(`    concurrency:\n${group}      queue: max\n`), `ci.yml ${job}`);
    assert.doesNotMatch(body, /cancel-in-progress/, `${job}: a pull request waiting its turn is never cancelled by the next one`);
  }
  // The next pull request's run reads this run's lanes from a step's name, so
  // "Changed areas" names one after them and may read other runs.
  assert.match(ciJobs.changes, /^ {6}- name: \$\{\{ steps\.areas\.outputs\.lane_tag \}\}$/m);
  assert.match(ciJobs.changes, /^ {6}actions: read$/m);
  // The gate and the plan wait in no lane.
  for (const job of ['changes', 'gate']) assert.doesNotMatch(ciJobs[job], /concurrency:/, job);
  // One `queue: max` per call, and no lane name written by hand anywhere.
  assert.equal((executableYaml(ci).match(/queue: max/g) || []).length, Object.keys(calls).length);
  assert.doesNotMatch(executableYaml(ci), /group: ci-pr-/);
});

const executableYaml = (text) => text.split('\n').filter((line) => !/^\s*#/.test(line)).join('\n');

/* --- the script, as CI runs it ---------------------------------------------- */

const runPlan = (payload, env = {}) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-plan-'));
  try {
    const output = path.join(dir, 'out');
    const event = path.join(dir, 'event.json');
    writeFileSync(output, '');
    writeFileSync(event, JSON.stringify(payload));
    // No git repository here: the change cannot be read, so the tier decides alone.
    const run = spawnSync(process.execPath, [path.join(repo, 'scripts/ci-changed-areas.mjs')], {
      cwd: dir,
      encoding: 'utf8',
      env: { PATH: process.env.PATH, GITHUB_OUTPUT: output, GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: event, GITHUB_RUN_ID: '77', GITHUB_RUN_NUMBER: '5', ...env },
    });
    const written = readFileSync(output, 'utf8');
    const read = (name) => JSON.parse(written.match(new RegExp(`^${name}=(.*)$`, 'm'))[1]);
    return { status: run.status, stdout: run.stdout, areas: read('areas'), only: read('only'), lanes: read('lanes'), plan: read('plan'), laneTag: written.match(/^lane_tag=(.*)$/m)[1] };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test('the script reads draft, labels and the number from the event, and tells the gate what had to run', () => {
  const draft = runPlan({ pull_request: { number: 741, draft: true, labels: [{ name: 'content' }] } });
  assert.equal(draft.status, 0);
  assert.equal(draft.plan.tier, 'fast');
  assert.equal(draft.plan.event, 'pull_request');
  assert.equal(draft.areas['accessibility-certification'], false);
  assert.deepEqual(draft.plan.required, Object.keys(draft.areas).filter((job) => draft.areas[job]));
  assert.equal(draft.lanes[SUITE], 'pr-2', 'run 5 of 3 lanes, nothing busy');
  assert.equal(draft.laneTag, 'Lanes: heavy=none suite=2', 'a draft is in no browser lane');
  assert.match(draft.stdout, /Draft pull request: the fast tier/);

  const ready = runPlan({ pull_request: { number: 742, draft: false, labels: [] } });
  assert.equal(ready.plan.tier, 'full');
  assert.ok(Object.values(ready.areas).every(Boolean), 'ready, and the change could not be read: everything');
  assert.equal(ready.lanes['accessibility-certification'], 'pr-1');
  assert.equal(ready.lanes[SUITE], 'pr-2');
  assert.equal(ready.laneTag, 'Lanes: heavy=1 suite=2');

  const labelled = runPlan({ pull_request: { number: 741, draft: true, labels: [{ name: FULL_CI_LABEL }] } });
  assert.equal(labelled.plan.tier, 'full');
  assert.ok(Object.values(labelled.areas).every(Boolean));

  // An event that cannot be read is not a draft.
  assert.equal(runPlan({}).plan.tier, 'full');
  assert.equal(runPlan({ pull_request: { number: 741 } }).plan.tier, 'full');
});

// A re-run keeps the event it was first sent, so the script also asks GitHub
// what the pull request is now. Either one saying "ready", or carrying the
// label, is enough; GitHub not answering leaves the event's word.
test('the pull request as GitHub has it now can only widen the run', async () => {
  const answers = { 741: { draft: false, labels: [] }, 742: { draft: true, labels: [{ name: FULL_CI_LABEL }] }, 743: { draft: true, labels: [] } };
  const server = http.createServer((request, response) => {
    const number = (request.url.match(/\/repos\/o\/r\/pulls\/(\d+)$/) || [])[1];
    if (request.headers.authorization !== 'Bearer t' || !answers[number]) { response.writeHead(404).end('{}'); return; }
    response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(answers[number]));
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  const env = { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'o/r', GITHUB_API_URL: `http://127.0.0.1:${server.address().port}` };
  const tierOf = (number, draft) => new Promise((resolve) => {
    // spawnSync would block this process, and the server with it.
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-plan-live-'));
    writeFileSync(path.join(dir, 'out'), '');
    writeFileSync(path.join(dir, 'event.json'), JSON.stringify({ pull_request: { number, draft, labels: [] } }));
    const child = spawn(process.execPath, [path.join(repo, 'scripts/ci-changed-areas.mjs')], {
      cwd: dir,
      stdio: 'ignore',
      env: { PATH: process.env.PATH, GITHUB_OUTPUT: path.join(dir, 'out'), GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: path.join(dir, 'event.json'), ...env },
    });
    child.on('close', () => {
      const plan = JSON.parse(readFileSync(path.join(dir, 'out'), 'utf8').match(/^plan=(.*)$/m)[1]);
      rmSync(dir, { recursive: true, force: true });
      resolve(plan.tier);
    });
  });
  try {
    assert.equal(await tierOf(741, true), 'full', 'the event says draft, GitHub says ready');
    assert.equal(await tierOf(742, true), 'full', 'labelled since the event');
    assert.equal(await tierOf(743, true), 'fast', 'both say draft');
    assert.equal(await tierOf(743, false), 'full', 'the event says ready: GitHub saying draft does not narrow it');
    assert.equal(await tierOf(999, true), 'fast', 'GitHub did not answer: the event\'s word');
  } finally {
    server.close();
  }
});

// Each run names a step of its "Changed areas" job after its lanes; the next
// run reads those names from the other pull requests' unfinished runs.
test('the script reads the lanes other pull requests\' runs are in and joins the least busy', async () => {
  const runs = {
    queued: [{ id: 11, pull_requests: [{ number: 801 }] }],
    in_progress: [{ id: 12, pull_requests: [{ number: 802 }] }, { id: 13, pull_requests: [{ number: 741 }] }, { id: 77, pull_requests: [{ number: 741 }] }],
  };
  const steps = {
    11: ['Set up job', 'Lanes: heavy=0 suite=0'],
    12: ['Set up job', 'Lanes: heavy=none suite=1'],
    // This pull request's own earlier run: cancelled by this one, so not counted.
    13: ['Lanes: heavy=1 suite=2'],
  };
  const asked = [];
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://x');
    asked.push(url.pathname);
    const json = (body) => response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body));
    if (request.headers.authorization !== 'Bearer t') { response.writeHead(401).end('{}'); return; }
    if (url.pathname === '/repos/o/r/pulls/741') { json({ draft: false, labels: [] }); return; }
    if (url.pathname === '/repos/o/r/actions/workflows/ci.yml/runs') {
      assert.equal(url.searchParams.get('event'), 'pull_request');
      json({ workflow_runs: runs[url.searchParams.get('status')] || [] });
      return;
    }
    const jobs = url.pathname.match(/^\/repos\/o\/r\/actions\/runs\/(\d+)\/jobs$/);
    if (jobs && steps[jobs[1]]) {
      json({ jobs: [{ name: 'Changed areas', steps: steps[jobs[1]].map((name) => ({ name })) }, { name: 'CI gate', steps: [{ name: 'Lanes: heavy=0 suite=0' }] }] });
      return;
    }
    response.writeHead(404).end('{}');
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-plan-lanes-'));
  try {
    writeFileSync(path.join(dir, 'out'), '');
    writeFileSync(path.join(dir, 'event.json'), JSON.stringify({ pull_request: { number: 741, draft: false, labels: [] } }));
    const status = await new Promise((resolve) => {
      spawn(process.execPath, [path.join(repo, 'scripts/ci-changed-areas.mjs')], {
        cwd: dir,
        stdio: 'ignore',
        env: {
          PATH: process.env.PATH, GITHUB_OUTPUT: path.join(dir, 'out'), GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: path.join(dir, 'event.json'),
          GITHUB_RUN_ID: '77', GITHUB_RUN_NUMBER: '0', GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'o/r', GITHUB_API_URL: `http://127.0.0.1:${server.address().port}`,
        },
      }).on('close', resolve);
    });
    assert.equal(status, 0);
    const written = readFileSync(path.join(dir, 'out'), 'utf8');
    // Browser lane 0 is busy (801), so 1; suite lanes 0 (801) and 1 (802) are busy, so 2.
    // Run number 0 alone would have picked lane 0 for both.
    assert.match(written, /^lane_tag=Lanes: heavy=1 suite=2$/m);
    const lanes = JSON.parse(written.match(/^lanes=(.*)$/m)[1]);
    assert.equal(lanes['accessibility-certification'], 'pr-1');
    assert.equal(lanes[SUITE], 'pr-2');
    assert.ok(!asked.includes('/repos/o/r/actions/runs/77/jobs'), 'not its own run');
  } finally {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

// `git diff --name-only` lists a rename by its new path only, so moving a
// grading file into docs/ read as a documents-only change.
test('a renamed file counts at its old path as well as its new one', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-plan-rename-'));
  const git = (...args) => spawnSync('git', ['-c', 'user.name=ci', '-c', 'user.email=ci@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd: dir, encoding: 'utf8' });
  try {
    git('init', '-q', '-b', 'main');
    mkdirSync(path.join(dir, 'src/components/student'), { recursive: true });
    const body = 'export const grade = (answer) => answer === 42;\n'.repeat(20);
    writeFileSync(path.join(dir, 'src/components/student/grading.js'), body);
    git('add', '-A');
    git('commit', '-q', '-m', 'base');
    git('checkout', '-q', '-b', 'move');
    mkdirSync(path.join(dir, 'docs'), { recursive: true });
    git('mv', 'src/components/student/grading.js', 'docs/grading.js');
    git('commit', '-q', '-m', 'move it into docs');
    const run = spawnSync(process.execPath, [path.join(repo, 'scripts/ci-changed-areas.mjs'), '--base', 'main'], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH } });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /^2 file\(s\) changed since main\./m, 'the old path and the new one');
    assert.match(run.stdout, /^run {2}student-teacher-journeys\.yml {2}\[src\//m, 'the old path reaches the student journeys');
    assert.doesNotMatch(run.stdout, /only lessons and documents changed/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/* --- clearing the queue ----------------------------------------------------- */

const CI = '.github/workflows/ci.yml';
const at = (minutesAgo, now) => new Date(now - minutesAgo * 60_000).toISOString();
const HOME = { repository: { full_name: 'o/r' }, head_repository: { full_name: 'o/r' } };
const FORK = { repository: { full_name: 'o/r' }, head_repository: { full_name: 'someone/r' } };
const sampleRuns = (now) => [
  { id: 1, path: CI, event: 'pull_request', status: 'in_progress', head_branch: 'claude/a', head_sha: 'a'.repeat(40), created_at: at(90, now), pull_requests: [{ number: 741 }], ...HOME },
  { id: 2, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/b', head_sha: 'b'.repeat(40), created_at: at(10, now), pull_requests: [{ number: 742 }], ...HOME },
  { id: 3, path: CI, event: 'push', status: 'in_progress', head_branch: 'main', head_sha: 'c'.repeat(40), created_at: at(200, now), pull_requests: [], ...HOME },
  { id: 4, path: CI, event: 'push', status: 'queued', head_branch: 'main', head_sha: 'a'.repeat(40), created_at: at(300, now), pull_requests: [{ number: 741 }], ...HOME },
  { id: 5, path: CI, event: 'pull_request', status: 'completed', head_branch: 'claude/a', head_sha: 'a'.repeat(40), created_at: at(400, now), pull_requests: [{ number: 741 }], ...HOME },
  { id: 6, path: '.github/workflows/student-teacher-journeys.yml', event: 'schedule', status: 'in_progress', head_branch: 'main', created_at: at(120, now), pull_requests: [], ...HOME },
  { id: 7, path: CI, event: 'workflow_dispatch', status: 'in_progress', head_branch: 'claude/a', head_sha: 'a'.repeat(40), created_at: at(120, now), pull_requests: [], ...HOME },
  { id: 8, path: CI, event: 'pull_request', status: 'waiting', head_branch: 'fork-branch', head_sha: 'f'.repeat(40), created_at: at(70, now), pull_requests: [], ...FORK },
  // Another open pull request, 743, opened from the same commit as 741.
  { id: 9, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/a-copy', head_sha: 'a'.repeat(40), created_at: at(5, now), pull_requests: [{ number: 743 }], ...HOME },
  // A fork's run that somehow lists 741: its head is not in this repository.
  { id: 10, path: CI, event: 'pull_request', status: 'queued', head_branch: 'main', head_sha: 'e'.repeat(40), created_at: at(4, now), pull_requests: [{ number: 741 }], ...FORK },
];

// What GitHub really returns once a pull request is CLOSED: its runs list no
// pull request at all (2026-12-22: 27 of 27 runs of merged pull requests).
// 750 (claude/d, commit d) was merged while two of its runs were unfinished.
const D = 'd'.repeat(40);
const closedRuns = (now) => [
  { id: 20, path: CI, event: 'pull_request', status: 'in_progress', head_branch: 'claude/d', head_sha: D, created_at: at(30, now), pull_requests: [], ...HOME },
  { id: 21, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/d', head_sha: D, created_at: at(20, now), pull_requests: [], ...HOME },
  // Its finished run, and main's run of the merge.
  { id: 22, path: CI, event: 'pull_request', status: 'completed', head_branch: 'claude/d', head_sha: D, created_at: at(90, now), pull_requests: [], ...HOME },
  { id: 23, path: CI, event: 'push', status: 'in_progress', head_branch: 'main', head_sha: 'm'.repeat(40), created_at: at(1, now), pull_requests: [], ...HOME },
  // Another OPEN pull request, 751, from another branch on the same commit: it lists its number.
  { id: 24, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/d-copy', head_sha: D, created_at: at(3, now), pull_requests: [{ number: 751 }], ...HOME },
  // A pull request REOPENED from the same branch and commit (752): the run lists it, so it is 752's.
  { id: 25, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/d', head_sha: D, created_at: at(2, now), pull_requests: [{ number: 752 }], ...HOME },
  // The same branch name and commit in a fork; and the branch at an older commit (a run a later push replaced).
  { id: 26, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/d', head_sha: D, created_at: at(2, now), pull_requests: [], ...FORK },
  { id: 27, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/d', head_sha: '9'.repeat(40), created_at: at(60, now), pull_requests: [], ...HOME },
];
const CLOSED_750 = { number: 750, repo: 'o/r', closed: true, headRef: 'claude/d', headSha: D };
const pull = (number, over = {}) => ({ number, state: 'closed', merged_at: '2026-12-22T18:50:44Z', base: { ref: 'main' }, head: { ref: 'claude/d', sha: D, repo: { full_name: 'o/r' } }, ...over });

test('a CLOSED pull request\'s runs list no pull request: they are found by its own branch and commit, and nobody else\'s are', () => {
  const now = Date.parse('2026-12-22T19:00:00Z');
  const runs = [...sampleRuns(now), ...closedRuns(now)];
  const ids = (pullRequest) => runsToCancel(runs, { pullRequest }).map((run) => run.id);
  // The defect: by number alone, a closed pull request has nothing to cancel.
  assert.deepEqual(ids({ number: 750, repo: 'o/r' }), []);
  assert.deepEqual(ids(CLOSED_750), [20, 21], 'its two unfinished runs: not its finished one, main\'s, 751\'s, the reopened 752\'s, a fork\'s, or an older commit\'s');
  // Only when GitHub said it is closed, with both the branch and a whole commit id.
  for (const less of [{ closed: false }, { closed: 'true' }, { headRef: '' }, { headRef: undefined }, { headSha: undefined }, { headSha: 'd'.repeat(7) }, { headSha: '' }]) {
    assert.deepEqual(ids({ ...CLOSED_750, ...less }), [], JSON.stringify(less));
  }
  // An open pull request is still matched by its number, and a closed one never takes an open one's run.
  assert.deepEqual(ids({ number: 751, repo: 'o/r' }), [24]);
  assert.deepEqual(ids({ ...CLOSED_750, headRef: 'claude/d-copy' }), [], '751\'s run lists 751');
  assert.deepEqual(ids({ ...CLOSED_750, headRef: 'main', headSha: 'm'.repeat(40) }), [], 'never main\'s run, whatever is asked');
});

test('the sweep asks only about branches of unlisted runs, and takes a branch\'s closed pull requests only when none is open', () => {
  const now = Date.parse('2026-12-22T19:00:00Z');
  const runs = [...sampleRuns(now), ...closedRuns(now)];
  // Unfinished pull-request runs in this repository that list no pull request: 20, 21 and 27, all on claude/d.
  // Not a listed run's branch (claude/a, claude/d-copy), a fork's, main's, a finished run's or a run by hand's.
  assert.deepEqual(unlistedBranches(runs, { repo: 'o/r' }), ['claude/d']);
  assert.deepEqual(unlistedBranches(runs), ['claude/d'], 'the repository defaults to the run\'s own');
  assert.deepEqual(unlistedBranches(undefined, { repo: 'o/r' }), []);

  const ask = (pulls, options = { repo: 'o/r', headRef: 'claude/d' }) => closedPullRequests(pulls, options);
  // Merged or closed without merging: both are closed, and both are taken.
  assert.deepEqual(ask([pull(750), pull(754, { merged_at: null })]), [CLOSED_750, { ...CLOSED_750, number: 754 }]);
  // One open pull request from the branch into main, and nothing of that branch is taken.
  assert.deepEqual(ask([pull(750), pull(752, { state: 'open', merged_at: null })]), []);
  // Another base, another branch, a fork's, a head repository that is gone, a number that is not one.
  assert.deepEqual(ask([
    pull(755, { base: { ref: 'release' } }),
    pull(756, { head: { ref: 'claude/other', sha: D, repo: { full_name: 'o/r' } } }),
    pull(757, { head: { ref: 'claude/d', sha: D, repo: { full_name: 'someone/r' } } }),
    pull(758, { head: { ref: 'claude/d', sha: D, repo: null } }),
    pull('759'), null,
  ]), []);
  // An open pull request into ANOTHER base does not protect, and is not taken: ci.yml runs for main only.
  assert.deepEqual(ask([pull(750), pull(760, { state: 'open', merged_at: null, base: { ref: 'release' } })]), [CLOSED_750]);
  for (const options of [{}, { repo: 'o/r' }, { headRef: 'claude/d' }, { repo: 'o/r', headRef: '' }]) assert.deepEqual(ask([pull(750)], options), [], JSON.stringify(options));
});

test('only a pull request\'s unfinished run of ci.yml can be cancelled: never main\'s, a nightly, or a run by hand', () => {
  const now = Date.parse('2026-12-07T12:00:00Z');
  const runs = sampleRuns(now);
  const ids = (ask) => runsToCancel(runs, ask).map((run) => run.id);
  assert.deepEqual(ids({ olderThanMinutes: 0, now }), [1, 8, 2, 9, 10], 'every pull-request run, oldest first');
  assert.deepEqual(ids({ olderThanMinutes: 60, now }), [1, 8]);
  assert.deepEqual(ids({ olderThanMinutes: 1000, now }), []);
  assert.deepEqual(ids({ pullRequest: { number: 741, repo: 'o/r' } }), [1], 'not main\'s run of the same commit, not its finished run, not the run by hand');
  assert.deepEqual(ids({ pullRequest: { number: 741 } }), [1], 'the repository defaults to the run\'s own');
  // The review of #740: closing 741 cancelled every run with 741's head commit,
  // so another open pull request on that commit (743) lost its runs.
  assert.ok(!ids({ pullRequest: { number: 741, repo: 'o/r', headSha: 'a'.repeat(40) } }).includes(9), 'never another open pull request\'s run, whatever its commit');
  assert.deepEqual(ids({ pullRequest: { number: 743, repo: 'o/r' } }), [9]);
  assert.deepEqual(ids({ pullRequest: { number: 800, repo: 'o/r', headSha: 'f'.repeat(40) } }), [], 'a fork\'s run is not matched by its commit');
  assert.deepEqual(ids({ pullRequest: { number: 800 } }), []);
  // Nothing asked, or nonsense asked, cancels nothing.
  for (const ask of [undefined, {}, { olderThanMinutes: -1, now }, { olderThanMinutes: NaN, now }, { olderThanMinutes: 5 }, { pullRequest: { number: '741' } }]) {
    assert.deepEqual(ids(ask), [], JSON.stringify(ask));
  }
  for (const run of runs.filter((entry) => entry.event !== 'pull_request')) assert.equal(cancellable(run), false, `run ${run.id} (${run.event})`);
  assert.ok(UNFINISHED.includes('queued') && UNFINISHED.includes('in_progress') && !UNFINISHED.includes('completed'));
});

/** A stand-in for GitHub: lists `runs` by event and status, records every cancel. */
const fakeGitHub = async (runs, { pulls = {}, branches = {} } = {}) => {
  const cancelled = [];
  const asked = [];
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://x');
    asked.push(`${request.method} ${url.pathname}${url.search}`);
    const cancel = url.pathname.match(/^\/repos\/o\/r\/actions\/runs\/(\d+)\/cancel$/);
    if (request.method === 'POST' && cancel) { cancelled.push(Number(cancel[1])); response.writeHead(202).end('{}'); return; }
    if (request.method === 'GET' && url.pathname === '/repos/o/r/actions/workflows/ci.yml/runs') {
      // Deliberately ignores the `event` filter: the script must not depend on it.
      const listed = runs.filter((run) => run.status === url.searchParams.get('status'));
      response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ workflow_runs: listed }));
      return;
    }
    const one = url.pathname.match(/^\/repos\/o\/r\/pulls\/(\d+)$/);
    if (request.method === 'GET' && one && pulls[one[1]]) { response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(pulls[one[1]])); return; }
    // A branch's pull requests, open and closed (`branches[head]`; a branch not listed there cannot be read).
    if (request.method === 'GET' && url.pathname === '/repos/o/r/pulls' && url.searchParams.get('state') === 'all' && url.searchParams.get('base') === 'main') {
      const of = branches[url.searchParams.get('head')];
      if (of) { response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(of)); return; }
    }
    response.writeHead(404).end('{}');
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  const run = (...args) => new Promise((resolve) => {
    let stdout = '';
    const child = spawn(process.execPath, [path.join(repo, 'scripts/ci-cancel-pr-runs.mjs'), ...args], {
      env: { PATH: process.env.PATH, GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'o/r', GITHUB_API_URL: `http://127.0.0.1:${server.address().port}` },
    });
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.on('close', (status) => resolve({ status, stdout }));
  });
  return { run, cancelled, asked, close: () => server.close() };
};

test('the cancel script cancels pull-request runs only, even when GitHub lists main\'s beside them; a dry run cancels nothing', async () => {
  const github = await fakeGitHub(sampleRuns(Date.now()));
  try {
    const dry = await github.run('--older-than', '0', '--dry-run');
    assert.equal(dry.status, 0);
    assert.deepEqual(github.cancelled, []);
    assert.match(dry.stdout, /5 to cancel .*dry run/);

    const old = await github.run('--older-than', '60');
    assert.equal(old.status, 0);
    assert.deepEqual(github.cancelled.splice(0).sort(), [1, 8]);

    const one = await github.run('--pr', '741');
    assert.equal(one.status, 0);
    assert.deepEqual(github.cancelled.splice(0), [1], 'not 743\'s run on the same commit, not a fork\'s');

    const all = await github.run('--older-than', '0');
    assert.deepEqual(github.cancelled.splice(0).sort((a, b) => a - b), [1, 2, 8, 9, 10]);
    assert.equal(all.status, 0);
    // (It also reads the one pull request it was asked about: /pulls/741.)
    assert.ok(github.asked.filter((line) => line.startsWith('GET') && line.includes('/actions/')).every((line) => line.includes('event=pull_request')), 'it asks GitHub for pull-request runs only');
    assert.ok(github.asked.filter((line) => line.startsWith('GET') && !line.includes('/actions/')).every((line) => /^GET \/repos\/o\/r\/pulls\/741$/.test(line)), 'and reads nothing else but that pull request');

    // Nothing said, or something that is not a number: nothing cancelled.
    for (const args of [[], ['--older-than', 'all'], ['--pr', '741; rm -rf /'], ['--older-than', '-5']]) {
      const refused = await github.run(...args);
      assert.equal(refused.status, 1, args.join(' '));
    }
    assert.deepEqual(github.cancelled, []);
  } finally {
    github.close();
  }
});

test('the cancel script reads a closed pull request from GitHub and cancels its unlisted runs; the sweep cancels every closed pull request\'s', async () => {
  const now = Date.now();
  const E = 'e'.repeat(40);
  // 770 (claude/e) was closed WITHOUT merging with a run going; claude/f's pull request 771 is open,
  // and one of its runs lists nothing (GitHub has not caught up); claude/g cannot be read.
  const more = [
    { id: 30, path: CI, event: 'pull_request', status: 'in_progress', head_branch: 'claude/e', head_sha: E, created_at: at(15, now), pull_requests: [], ...HOME },
    { id: 31, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/f', head_sha: 'f'.repeat(40), created_at: at(1, now), pull_requests: [], ...HOME },
    { id: 32, path: CI, event: 'pull_request', status: 'queued', head_branch: 'claude/g', head_sha: '7'.repeat(40), created_at: at(1, now), pull_requests: [], ...HOME },
  ];
  const state = {
    pulls: { 750: pull(750), 751: pull(751, { state: 'open', merged_at: null, head: { ref: 'claude/d-copy', sha: D, repo: { full_name: 'o/r' } } }) },
    branches: {
      'o:claude/d': [pull(750)],
      'o:claude/e': [pull(770, { merged_at: null, head: { ref: 'claude/e', sha: E, repo: { full_name: 'o/r' } } })],
      'o:claude/f': [pull(771, { state: 'open', merged_at: null, head: { ref: 'claude/f', sha: 'f'.repeat(40), repo: { full_name: 'o/r' } } }), pull(772, { head: { ref: 'claude/f', sha: 'f'.repeat(40), repo: { full_name: 'o/r' } } })],
    },
  };
  const github = await fakeGitHub([...sampleRuns(now), ...closedRuns(now), ...more], state);
  try {
    const closed = await github.run('--pr', '750');
    assert.equal(closed.status, 0);
    assert.deepEqual(github.cancelled.splice(0), [20, 21]);
    assert.match(closed.stdout, /2 to cancel for pull request #750 \(closed\)/);

    const open = await github.run('--pr', '751');
    assert.deepEqual(github.cancelled.splice(0), [24], 'an open pull request: its listed run only');

    // 741 cannot be read here (404): matched by its number alone, as before.
    const unread = await github.run('--pr', '741');
    assert.equal(unread.status, 0);
    assert.deepEqual(github.cancelled.splice(0), [1]);
    assert.match(unread.stdout, /Could not read pull request #741/);

    // The sweep: the merged 750 and the closed-unmerged 770. Not the open 771's unlisted run though
    // 772 from the same branch is closed, not claude/g's (unreadable: left alone, and the sweep fails
    // so that someone looks), never a listed run, a fork's, or main's.
    const dry = await github.run('--closed', '--dry-run');
    assert.deepEqual(github.cancelled, []);
    assert.match(dry.stdout, /3 to cancel for closed pull request\(s\) #750, #770 \(dry run/);
    const swept = await github.run('--closed');
    assert.deepEqual(github.cancelled.splice(0), [20, 21, 30]);
    assert.equal(swept.status, 1, 'a branch it could not read');
    state.branches['o:claude/g'] = [];
    const clean = await github.run('--closed');
    assert.equal(clean.status, 0);
    assert.deepEqual(github.cancelled.splice(0), [20, 21, 30], 'a branch with no pull request at all: nothing of it');
    assert.ok(github.asked.filter((line) => line.startsWith('POST')).every((line) => /\/actions\/runs\/(1|20|21|24|30)\/cancel$/.test(line)));
  } finally {
    github.close();
  }
});

test('with nothing left behind, the sweep asks about no branch and cancels nothing', async () => {
  const github = await fakeGitHub(sampleRuns(Date.now()));
  try {
    const swept = await github.run('--closed');
    assert.equal(swept.status, 0);
    assert.match(swept.stdout, /0 to cancel for closed pull requests \(none has a run left\)/);
    assert.deepEqual(github.cancelled, []);
    assert.ok(github.asked.every((line) => line.includes('/actions/workflows/ci.yml/runs')), 'only the list of runs was read');
  } finally {
    github.close();
  }
});

test('ci-queue.yml runs main\'s script on a push to main or by hand, never on a pull request\'s event, and pastes nothing into a shell line', () => {
  const text = readWorkflow('ci-queue.yml');
  const triggers = triggersOf(text);
  assert.match(triggers, /^ {2}push:\n {4}branches: \[main\]$/m);
  assert.match(triggers, /^ {2}workflow_dispatch:\n {4}inputs:\n {6}older_than_minutes:/m);
  // pull_request_target is blocked by GitHub in a public repository (135 of 135 startup failures,
  // 2026-12-07 to 2026-12-22), and pull_request would be a check outside the one entry point.
  assert.deepEqual([...triggers.matchAll(/^ {2}([a-z_]+):/gm)].map((match) => match[1]), ['push', 'workflow_dispatch']);
  const jobs = jobsOf(text);
  assert.deepEqual(Object.keys(jobs), ['cancel']);
  const steps = stepsOf(jobs.cancel);
  // The token can write (cancel a run). So: the default checkout (main, or the
  // branch chosen by hand), scripts only, and nothing installed or built.
  const checkout = steps.find((step) => /uses: actions\/checkout@/.test(step));
  assert.doesNotMatch(checkout, /\bref:|repository:/, 'the pushed branch only');
  assert.match(checkout, /persist-credentials: false/);
  assert.doesNotMatch(text, /head\.ref|head_ref|npm (ci|install)|\.github\/actions\/setup/, 'nothing of a pull request is checked out, installed or run');
  assert.doesNotMatch(executableYaml(text), /head\.sha|head-sha|github\.event\./, 'nothing is selected from the event: the script asks GitHub');
  // Nothing from the event or the form is pasted into a shell line.
  for (const step of steps) {
    const script = step.split(/^ {8}run: /m)[1] || '';
    assert.doesNotMatch(script, /\$\{\{/, 'values reach the script through env');
  }
  assert.match(jobs.cancel, /^ {4}permissions:\n {6}contents: read\n(?: {6}#.*\n)* {6}actions: write$/m);
  assert.match(jobs.cancel, /^ {6}pull-requests: read$/m, 'to read whether a pull request is closed, and its branch and commit');
  assert.equal((text.match(/node scripts\/ci-cancel-pr-runs\.mjs/g) || []).length, 3);
  const onPush = steps.find((step) => /if: github\.event_name == 'push'/.test(step));
  assert.match(onPush, /run: node scripts\/ci-cancel-pr-runs\.mjs --closed$/m);
  for (const step of steps.filter((entry) => /ci-cancel-pr-runs/.test(entry))) assert.match(step, /^ {8}if: github\.event_name == '(push|workflow_dispatch)'$/m, 'each cancel step is for one event');
  // It reports no check called "CI gate", and is not one of the gate's workflows.
  assert.doesNotMatch(text, /CI gate|workflow_call/);
});
