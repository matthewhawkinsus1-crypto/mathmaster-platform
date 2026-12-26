// ONE ENTRY POINT, ONE REQUIRED CHECK.
//
// Branch protection requires a single check, "CI gate", from
// .github/workflows/ci.yml. That is only as good as what the gate waits on. A
// workflow that triggers itself would run outside it (a red result nothing
// stops), and one the gate does not wait on would be advisory. Before this, the
// browser gates were red on the merged head of #510, #511 and #513, and a
// nightly that timed out every night for ten days went unreported.
//
// These pin: every workflow that guards main is called by ci.yml and waited on
// by the gate; nothing else triggers on pull requests or pushes; a pull request
// runs a workflow exactly when it changes a file in that workflow's area
// (scripts/lib/ciAreas.mjs), read by GitHub's rule; a push to main runs
// everything; and the gate fails unless every workflow the run had to call
// passed (tiers, parts and lanes: tests/platform/ciPlan.test.mjs).

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { CI_AREAS, RUN_EVERYTHING, changedAreas, patternRegExp, reachedBy } from '../../scripts/lib/ciAreas.mjs';
import { DRAFT_MESSAGE, gateVerdict } from '../../scripts/lib/ciGate.mjs';
import { calledWorkflows, jobsOf, readWorkflow, stepsOf, triggersOf, workflowFiles } from './helpers/ciWorkflows.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ci = readWorkflow('ci.yml');
const ciJobs = jobsOf(ci);
const calls = calledWorkflows();

/* --- the wiring ------------------------------------------------------------ */

test('ci.yml runs on pull requests to main and on pushes to main, and is the only workflow that does', () => {
  const triggers = triggersOf(ci);
  assert.match(triggers, /^ {2}pull_request:\n {4}branches: \[main\]$/m);
  assert.match(triggers, /^ {2}push:\n {4}branches: \[main\]$/m);
  // The default three and "ready for review" (a draft's fuller run). Not
  // `labeled`: every label would start a run and cancel the one in progress.
  assert.match(triggers, /^ {4}types: \[opened, synchronize, reopened, ready_for_review\]$/m);
  // ci-queue.yml runs no check: it cancels a closed pull request's runs
  // (pinned in tests/platform/ciPlan.test.mjs).
  for (const name of workflowFiles().filter((file) => file !== 'ci.yml' && file !== 'ci-queue.yml')) {
    assert.doesNotMatch(triggersOf(readWorkflow(name)), /^ {2}(pull_request|pull_request_target|push):/m,
      `${name} triggers itself: it would run outside the CI gate`);
  }
  // It never runs on a pull request's own event: `pull_request` would report
  // a check outside the gate, and GitHub blocks `pull_request_target` in a
  // public repository (every run of it failed to start, 2026-12-07 to
  // 2026-12-22). It runs on a push to main, where it runs no test: it cancels
  // the runs closed pull requests left behind.
  const queue = triggersOf(readWorkflow('ci-queue.yml'));
  assert.doesNotMatch(queue, /^ {2}(pull_request|pull_request_target):/m);
  assert.match(queue, /^ {2}push:\n {4}branches: \[main\]$/m, 'ci-queue.yml runs on a push to main only, never another branch');
  assert.doesNotMatch(readWorkflow('ci-queue.yml'), /workflow_call|npm (ci|install|run|test)|\.github\/actions\/setup/, 'ci-queue.yml runs no check and installs nothing');
});

test('a new push to a pull request replaces its run; a push to main is checked to the end', () => {
  assert.match(ci, /^concurrency:\n {2}group: ci-\$\{\{ github\.event\.pull_request\.number \|\| github\.ref \}\}\n {2}cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}$/m);
});

test('every workflow ci.yml can call is called, once, and every call is to a callable workflow', () => {
  const callable = workflowFiles().filter((name) => /^ {2}workflow_call:/m.test(triggersOf(readWorkflow(name))));
  const called = Object.values(calls).map(({ workflow }) => workflow).sort();
  assert.deepEqual(called, [...new Set(called)], 'no workflow is called twice');
  assert.deepEqual(called, callable, 'the callable workflows and the called ones are the same set');
  assert.ok(called.length >= 10, `${called.length} workflows`);
});

test('the gate waits on every other job, runs whatever happened, and judges them with ci-gate.mjs', () => {
  const gate = ciJobs.gate;
  assert.ok(gate, 'ci.yml has a gate job');
  assert.match(gate, /^ {4}name: CI gate$/m, 'branch protection requires it by this name');
  assert.match(gate, /^ {4}if: always\(\)$/m, 'a cancelled or failed run still reports a gate, which fails');
  const needs = [...gate.slice(gate.indexOf('needs:')).matchAll(/^ {6}- ([\w-]+)$/gm)].map((match) => match[1]).sort();
  const others = Object.keys(ciJobs).filter((job) => job !== 'gate').sort();
  assert.deepEqual(needs, others, 'every job in ci.yml is in the gate\'s needs');
  // What happened, what had to happen, and the event from the workflow
  // itself (the gate trusts no plan on main).
  assert.match(gate, /NEEDS: \$\{\{ toJSON\(needs\) \}\}\n\s+PLAN: \$\{\{ needs\.changes\.outputs\.plan \}\}\n\s+EVENT_NAME: \$\{\{ github\.event_name \}\}\n\s+run: node scripts\/ci-gate\.mjs/);
});

test('each area job runs its own workflow when its own area changed; full-platform-suite.yml always runs', () => {
  for (const [area] of Object.entries(CI_AREAS)) {
    const call = calls[area];
    assert.ok(call, `ci.yml has a job ${area}`);
    assert.equal(call.workflow, `${area}.yml`);
    assert.equal(call.needs, 'changes');
    assert.equal(call.condition, `fromJSON(needs.changes.outputs.areas)['${area}']`);
  }
  const unconditional = Object.entries(calls).filter(([, call]) => !call.condition).map(([job]) => job);
  assert.deepEqual(unconditional, ['full-platform-suite'], 'only the full suite runs on every pull request');
  assert.equal(calls['full-platform-suite'].needs, 'changes', 'it waits for the plan: its lane, and which of its jobs a documents-only change runs');
  assert.ok(!('full-platform-suite' in CI_AREAS));
  // The other way round: a job whose area is missing would read null from the
  // areas and be skipped on every pull request, silently.
  for (const [job, call] of Object.entries(calls).filter(([, entry]) => entry.condition)) {
    assert.ok(job in CI_AREAS, `ci.yml's ${job} has an area in scripts/lib/ciAreas.mjs`);
    assert.equal(call.condition, `fromJSON(needs.changes.outputs.areas)['${job}']`);
  }
});

test('the changed-areas job diffs the merge against its base and hands the areas on', () => {
  const changes = ciJobs.changes;
  assert.match(changes, /fetch-depth: 2/, 'the merge commit and its first parent');
  assert.match(changes, /run: node scripts\/ci-changed-areas\.mjs/);
  for (const output of ['areas', 'only', 'lanes', 'plan']) {
    assert.match(changes, new RegExp(`^ {6}${output}: \\$\\{\\{ steps\\.areas\\.outputs\\.${output} \\}\\}$`, 'm'), output);
  }
});

test('the platform shards check out the whole history, so the test over past pull requests runs in CI', () => {
  // With one commit, tests/platform/testsAffected.test.mjs has no past pull
  // request to read and skips its history test: CI then never runs it.
  const suite = readWorkflow('full-platform-suite.yml');
  const shards = jobsOf(suite)['platform-tests'];
  assert.match(shards, /^ {6}- uses: actions\/checkout@v\d+\n {8}with:\n {10}fetch-depth: 0\n {6}- uses: \.\/\.github\/actions\/setup$/m, 'the checkout step itself asks for every commit');
  assert.equal(shards.match(/fetch-depth:/g).length, 1);
  assert.match(shards, /^ {8}run: npm run test:platform -- --test-shard=\$\{\{ matrix\.shard \}\}\/4$/m, 'and the shards still run every platform test');
  // The history test still names a clone without the history, so a checkout made shallow again is seen.
  const history = readFileSync(path.join(repo, 'tests/platform/testsAffected.test.mjs'), 'utf8');
  assert.match(history, /over past pull requests/);
  assert.match(history, /shallow checkout/);
});

test('no called workflow sets its own concurrency (it would cancel a nightly, or main\'s run, from inside ci.yml)', () => {
  for (const { workflow } of Object.values(calls)) {
    assert.doesNotMatch(readWorkflow(workflow), /^concurrency:/m, workflow);
  }
});

// always() is true for a cancelled run as well. A new push cancels a pull
// request's run, and its new run waits in the same concurrency group until the
// old one has stopped, so a test step under always() holds the new run until
// it ends. !cancelled() runs after a failure and stops on a cancel.
test('a step that runs after a failed one still stops when its run is cancelled; only uploads keep always()', () => {
  const offenders = [];
  let steps = 0;
  for (const name of workflowFiles()) {
    for (const [job, text] of Object.entries(jobsOf(readWorkflow(name)))) {
      for (const step of stepsOf(text)) {
        steps += 1;
        if (!/^ {6}(?:- | {2})if: .*\balways\(\)/m.test(step)) continue;
        if (/^ {6}(?:- | {2})uses: actions\/upload-artifact@/m.test(step)) continue;
        offenders.push(`${name} ${job}: ${(step.match(/name: (.+)/) || [])[1] || step.trim().split('\n')[0]}`);
      }
    }
  }
  assert.ok(steps > 200, `${steps} steps read`);
  assert.deepEqual(offenders, [], 'use if: ${{ !cancelled() }}');
});

/* --- the matching rule ----------------------------------------------------- */

test('patterns are read as GitHub reads `paths`: * within a folder, ** across, dotfiles included, last match wins', () => {
  assert.equal(reachedBy('src/a/b.js', ['src/**']), true);
  assert.equal(reachedBy('src/a/.hidden', ['src/**']), true, '** reaches dotfiles, as GitHub does');
  assert.equal(reachedBy('tests/browser/secureResults.mjs', ['tests/browser/secure*']), true);
  assert.equal(reachedBy('tests/browser/sub/secureResults.mjs', ['tests/browser/secure*']), false, '* stays in its folder');
  assert.equal(reachedBy('src/a/b.js', ['src/**', '!src/a/**']), false);
  assert.equal(reachedBy('src/a/b.js', ['!src/a/**', 'src/**']), true, 'order matters');
  assert.equal(reachedBy('SAMPLE_X_ASSIGNMENT_Y.json', ['SAMPLE_*ASSIGNMENT*.json']), true);
  assert.equal(reachedBy('srcXfile.js', ['src.file.js']), false, 'a dot is a dot');
  assert.equal(patternRegExp('a/**').test('a'), false, 'a folder pattern does not match the bare name');
});

test('no area uses pattern syntax GitHub reads differently from this matcher', () => {
  for (const [area, patterns] of Object.entries({ ...CI_AREAS, RUN_EVERYTHING })) {
    for (const pattern of patterns) {
      assert.doesNotMatch(pattern.replace(/^!/, ''), /[?+[\]{}!]/, `${area}: ${pattern}`);
      assert.doesNotMatch(pattern, /^\/|\/$/, `${area}: ${pattern} is a repository path`);
    }
  }
});

test('a pull request runs exactly the areas its files reach; CI changes and unknown changes run everything', () => {
  const none = changedAreas(['docs/handoffs/anything.md']);
  assert.deepEqual(Object.values(none).filter(Boolean), [], 'a docs change runs only the full suite');
  const driver = changedAreas(['tests/browser/secureExamNavigation.mjs']);
  assert.equal(driver['student-runtime-browser-gates'], true);
  assert.equal(driver['student-teacher-journeys'], false);
  for (const file of ['.github/workflows/ci.yml', '.github/actions/setup/action.yml', 'scripts/lib/ciAreas.mjs']) {
    assert.ok(Object.values(changedAreas([file])).every(Boolean), `${file} runs every workflow`);
  }
  assert.ok(Object.values(changedAreas(null)).every(Boolean), 'an unknown change runs every workflow');
});

/* --- the script ------------------------------------------------------------ */

const runAreas = (cwd, env) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-areas-out-'));
  const output = path.join(dir, 'out');
  writeFileSync(output, '');
  const run = spawnSync(process.execPath, [path.join(repo, 'scripts/ci-changed-areas.mjs')], {
    cwd,
    encoding: 'utf8',
    env: { PATH: process.env.PATH, GITHUB_OUTPUT: output, ...env },
  });
  const written = readFileSync(output, 'utf8');
  const read = (name) => {
    const line = written.match(new RegExp(`^${name}=(.*)$`, 'm'));
    return line ? JSON.parse(line[1]) : null;
  };
  rmSync(dir, { recursive: true, force: true });
  // `areas` as it was before the suite was listed with them: the area workflows.
  const all = read('areas');
  const areas = all && Object.fromEntries(Object.entries(all).filter(([job]) => job !== 'full-platform-suite'));
  return { status: run.status, stdout: run.stdout, areas, all, only: read('only'), lanes: read('lanes'), plan: read('plan') };
};

test('on a push to main, or a manual run, the script calls every workflow', () => {
  for (const event of ['push', 'workflow_dispatch']) {
    const { status, areas, all, only, lanes, plan } = runAreas(repo, { GITHUB_EVENT_NAME: event, GITHUB_RUN_ID: '4242' });
    assert.equal(status, 0);
    assert.deepEqual(Object.keys(areas).sort(), Object.keys(CI_AREAS).sort());
    assert.ok(Object.values(areas).every(Boolean), `${event} runs every workflow`);
    assert.equal(all['full-platform-suite'], true);
    assert.ok(Object.values(only).every((jobs) => jobs === ''), `${event} runs every job of every workflow`);
    assert.ok(Object.values(lanes).every((lane) => lane === 'run-4242'), `${event} waits in no lane a pull request is in`);
    assert.equal(plan.tier, 'full');
    assert.deepEqual([...plan.required].sort(), Object.keys(calls).sort(), 'the gate is told every workflow had to run');
  }
});

test('on a pull request the script reads the merge commit against its base', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-areas-repo-'));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    git('init', '-q', '-b', 'main');
    git('config', 'user.email', 'ci@example.invalid');
    git('config', 'user.name', 'ci');
    mkdirSync(path.join(dir, 'tests/browser'), { recursive: true });
    writeFileSync(path.join(dir, 'README.md'), 'base\n');
    git('add', '.');
    git('commit', '-q', '-m', 'base');
    git('checkout', '-q', '-b', 'feature');
    writeFileSync(path.join(dir, 'tests/browser/secureResults.mjs'), 'changed\n');
    git('add', '.');
    git('commit', '-q', '-m', 'change a driver');
    git('checkout', '-q', 'main');
    writeFileSync(path.join(dir, 'docs.md'), 'main moved on\n');
    git('add', '.');
    git('commit', '-q', '-m', 'main moved on');
    git('merge', '-q', '--no-ff', '-m', 'merge', 'feature');
    const { status, areas } = runAreas(dir, { GITHUB_EVENT_NAME: 'pull_request' });
    assert.equal(status, 0);
    assert.equal(areas['student-runtime-browser-gates'], true, 'the changed driver runs its workflow');
    assert.equal(areas['student-teacher-journeys'], false, 'a workflow whose area did not change is skipped');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a pull request whose change cannot be read runs everything', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ci-areas-nogit-'));
  try {
    const { status, areas, stdout } = runAreas(dir, { GITHUB_EVENT_NAME: 'pull_request' });
    assert.equal(status, 0);
    assert.ok(Object.values(areas).every(Boolean));
    assert.match(stdout, /could not read the change/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/* --- the verdict ----------------------------------------------------------- */

const pullRequest = (required) => ({ event: 'pull_request', plan: { tier: 'full', required } });

test('on a pull request the gate passes when every workflow the plan called passed and the rest were skipped', () => {
  const verdict = gateVerdict({
    changes: { result: 'success' },
    'full-platform-suite': { result: 'success' },
    'theme-certification': { result: 'skipped' },
  }, pullRequest(['full-platform-suite']));
  assert.equal(verdict.ok, true, verdict.problems.join('; '));
});

test('the gate fails on a failure, a cancellation, an unknown result, or a changed-areas job that did not succeed', () => {
  const base = { changes: { result: 'success' }, 'full-platform-suite': { result: 'success' } };
  const plan = pullRequest(['full-platform-suite', 'student-runtime-browser-gates']);
  for (const result of ['failure', 'cancelled', 'timed_out', undefined]) {
    assert.equal(gateVerdict({ ...base, 'student-runtime-browser-gates': { result } }, plan).ok, false, String(result));
  }
  assert.equal(gateVerdict({ ...base, changes: { result: 'failure' } }, pullRequest(['full-platform-suite'])).ok, false, 'skipped areas prove nothing if the areas were never computed');
  assert.equal(gateVerdict({ changes: { result: 'success' }, 'full-platform-suite': { result: 'skipped' } }, pullRequest([])).ok, false, 'a run where nothing ran is not a pass');
});

// Branch protection reads a skipped check as passed, and so did the gate:
// any workflow that was skipped, for any reason, counted. Now a skip passes
// only where the plan left the workflow out.
test('a workflow the plan called and GitHub skipped fails the gate; so does a missing plan', () => {
  const needs = { changes: { result: 'success' }, 'full-platform-suite': { result: 'success' }, 'student-teacher-journeys': { result: 'skipped' } };
  assert.equal(gateVerdict(needs, pullRequest(['full-platform-suite'])).ok, true);
  const skipped = gateVerdict(needs, pullRequest(['full-platform-suite', 'student-teacher-journeys']));
  assert.equal(skipped.ok, false);
  assert.match(skipped.problems.join('; '), /student-teacher-journeys: skipped — it had to run/);
  for (const plan of [null, {}, { required: 'full-platform-suite' }]) {
    assert.equal(gateVerdict(needs, { event: 'pull_request', plan }).ok, false, JSON.stringify(plan));
  }
  assert.equal(gateVerdict(needs).ok, false, 'no event and no plan is not a pass');
  assert.equal(gateVerdict(needs, pullRequest(['full-platform-suite', 'a-job-the-gate-does-not-wait-on'])).ok, false);
});

// The review of #740: GitHub creates a run's "CI gate" only when all of its
// `needs` finish, so while the run "Ready for review" started is still going,
// the draft run's gate is the commit's only "CI gate". A passing one (or a
// skipped one: branch protection reads skipped as passed) let a pull request
// merge on the fast tier alone.
test('a draft\'s gate fails, with a plain reason, even when everything it ran passed; a ready pull request\'s passes', () => {
  const needs = { changes: { result: 'success' }, 'full-platform-suite': { result: 'success' }, 'theme-certification': { result: 'skipped' } };
  const draft = gateVerdict(needs, { event: 'pull_request', plan: { tier: 'fast', required: ['full-platform-suite'] } });
  assert.equal(draft.ok, false);
  assert.equal(draft.problems[0], 'Draft: checks run when this is marked Ready for review');
  assert.equal(DRAFT_MESSAGE, draft.problems[0]);
  const ready = gateVerdict({ ...needs, 'theme-certification': { result: 'success' } }, { event: 'pull_request', plan: { tier: 'full', required: ['full-platform-suite', 'theme-certification'] } });
  assert.equal(ready.ok, true, ready.problems.join('; '));
  for (const tier of [undefined, null, 'ready', 'FAST']) {
    assert.equal(gateVerdict(needs, { event: 'pull_request', plan: { tier, required: ['full-platform-suite'] } }).ok, false, `tier ${tier}: only "full" can pass`);
  }
  // It is the job named "CI gate" that fails: it runs whatever happened above
  // (never skipped) and its one step is the verdict.
  assert.match(ciJobs.gate, /^ {4}name: CI gate$/m);
  assert.match(ciJobs.gate, /^ {4}if: always\(\)$/m);
  assert.match(ciJobs.gate, /PLAN: \$\{\{ needs\.changes\.outputs\.plan \}\}/);
  assert.match(ciJobs.gate, /run: node scripts\/ci-gate\.mjs$/m);
});

// What "passed" means for main does not depend on the plan: a plan that left
// a workflow out (a bug in the script, a draft's plan replayed) cannot make a
// skipped workflow pass on a push.
test('on a push to main, or a run by hand, every workflow must have passed, whatever the plan says', () => {
  const needs = { changes: { result: 'success' }, 'full-platform-suite': { result: 'success' }, 'theme-certification': { result: 'skipped' } };
  for (const event of ['push', 'workflow_dispatch', 'schedule', '']) {
    assert.equal(gateVerdict(needs, { event, plan: { tier: 'fast', required: ['full-platform-suite'] } }).ok, false, event);
    const whole = { ...needs, 'theme-certification': { result: 'success' } };
    assert.equal(gateVerdict(whole, { event, plan: null }).ok, true, `${event}: all passed`);
  }
});

test('the gate script exits non-zero on a failed workflow and zero on a pass', () => {
  const run = (needs, env = { EVENT_NAME: 'push' }) => spawnSync(process.execPath, [path.join(repo, 'scripts/ci-gate.mjs')], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, NEEDS: JSON.stringify(needs), ...env },
  }).status;
  assert.equal(run({ changes: { result: 'success' }, 'full-platform-suite': { result: 'success' } }), 0);
  assert.equal(run({ changes: { result: 'success' }, 'full-platform-suite': { result: 'failure' } }), 1);
  const skipped = { changes: { result: 'success' }, 'full-platform-suite': { result: 'success' }, 'theme-certification': { result: 'skipped' } };
  const plan = (required) => JSON.stringify({ tier: 'full', required });
  assert.equal(run(skipped, { EVENT_NAME: 'pull_request', PLAN: plan(['full-platform-suite']) }), 0);
  assert.equal(run(skipped, { EVENT_NAME: 'pull_request', PLAN: JSON.stringify({ tier: 'fast', required: ['full-platform-suite'] }) }), 1, 'a draft is red');
  const said = spawnSync(process.execPath, [path.join(repo, 'scripts/ci-gate.mjs')], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, NEEDS: JSON.stringify(skipped), EVENT_NAME: 'pull_request', PLAN: JSON.stringify({ tier: 'fast', required: ['full-platform-suite'] }) },
  });
  assert.match(said.stdout, /^Draft: checks run when this is marked Ready for review\./m, 'it says why first');
  assert.equal(run(skipped, { EVENT_NAME: 'pull_request', PLAN: plan(['full-platform-suite', 'theme-certification']) }), 1);
  assert.equal(run(skipped, { EVENT_NAME: 'pull_request', PLAN: '' }), 1, 'no plan');
  assert.equal(run(skipped, { EVENT_NAME: 'push', PLAN: plan(['full-platform-suite']) }), 1, 'main skips nothing');
  assert.equal(run(skipped, {}), 1, 'no event');
  assert.equal(spawnSync(process.execPath, [path.join(repo, 'scripts/ci-gate.mjs')], { env: { PATH: process.env.PATH, NEEDS: 'not json' } }).status, 1);
});
