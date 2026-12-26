// THE FIRESTORE CERTIFICATIONS, SPLIT FOUR WAYS, STILL RUN EVERY SUITE ONCE.
//
// One job of full-platform-suite.yml, "Firestore rules and emulator
// certifications", ran 32 emulator suites in a row: 30.1 minutes on main's run
// of 2026-12-19 (e27bcdda3) and 32 on pull request #842, the floor of every
// run. It is four jobs now, side by side. A split is where a suite can quietly
// fall out (integrationSuiteCoverage.test.mjs only asks that some workflow
// runs each suite file), so this pins the old job's list and holds the four
// jobs to it: every suite, exactly once, with the limit it had, each step after
// a job's first still running after a failure, and the four jobs running on
// every pull request and on main exactly as the one job did.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { SUITE, SUITE_LIGHT_JOBS, ciPlan } from '../../scripts/lib/ciAreas.mjs';
import { jobsOf, readWorkflow, stepsOf } from './helpers/ciWorkflows.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { scripts } = JSON.parse(readFileSync(path.join(repo, 'package.json'), 'utf8'));

// The old job's 32 `npm run` steps, in its order, with each step's
// timeout-minutes (null: none), read from full-platform-suite.yml at 7001f5fb6 (the same at 10052c787).
const BEFORE = [
  ['test:rules', null],
  ['test:path-release:emulator', 10],
  ['test:identity-repair:emulator', 10],
  ['test:account-merge:emulator', 10],
  ['test:district-export-purge:emulator', 10],
  ['test:district-messaging-switches:emulator', 10],
  ['test:district-backfill:emulator', 10],
  ['test:district-settings-copy:emulator', 10],
  ['test:district-backfill-undo:emulator', 10],
  ['test:district-settings-read:emulator', 10],
  ['test:district-readiness:emulator', 10],
  ['test:unverified-teacher-sign-ins:emulator', 10],
  ['test:outside-ids:emulator', 10],
  ['test:schools:emulator', 10],
  ['test:teacher-tokens:emulator', 10],
  ['test:district-end-mark:emulator', 10],
  ['test:my-path-journey:emulator', 15],
  ['test:district-guard:emulator', 10],
  ['test:student-deletion:emulator', 10],
  ['test:student-purge:emulator', 10],
  ['test:two-district-rehearsal:emulator', 10],
  ['test:district-jobs:emulator', 20],
  ['test:classroom-push-drain:emulator', 10],
  ['test:record-district:emulator', 10],
  ['test:district-records:emulator', 10],
  ['test:path-choice-report:emulator', 10],
  ['test:classroom-regrade-report:emulator', 10],
  ['test:line-graph-launch:emulator', 10],
  ['test:warmup-reopen:emulator', 10],
  ['test:secure-exam-auto-finalize', 10],
  ['test:callable-boundaries:emulator', 10],
  ['test:callable-isolation:emulator', 15],
];

// Suites added to the four jobs after the split, each with its timeout-minutes: held to the same
// rules (once, its limit, `!cancelled()`, its own emulator). BEFORE stays the old job's record.
const ADDED_SINCE = [
  // A permanently deleted student stays deleted when a teacher links the Classroom roster
  // (tests/integration/rosterLinkDeletedStudent), beside the student deletion it races.
  ['test:roster-link-deleted-student:emulator', 10],
  // Create from my lesson (switched off) and the Storage rules, added with the lesson-import slice.
  ['test:lesson-import:emulator', 10],
  ['test:storage-rules:emulator', 10],
  // The read-only count of stored empty attempts (scripts/count-blank-attempts.mjs).
  ['test:blank-attempts-count:emulator', 10],
  // The demo district from its profile file to its way back, and what the callables let another district do, both with
  // the later district releases read as on (tests/integration/demoDistrictRehearsal).
  ['test:demo-district-rehearsal:emulator', 10],
  ['test:demo-district-sweep:emulator', 20],
];
const PINNED = [...BEFORE, ...ADDED_SINCE];

const FIRESTORE_JOBS = [
  'firestore-certifications-rules',
  'firestore-certifications-isolation',
  'firestore-certifications-districts',
  'firestore-certifications-classes',
];

const suite = jobsOf(readWorkflow(`${SUITE}.yml`));
const npmStepsOf = (job) => stepsOf(job)
  .map((step) => ({ step, script: (step.match(/^ {6}(?:- )? {0,2}run: npm run ([\w:.-]+)\s*$/m) || [])[1] }))
  .filter(({ script }) => script);

test('the four jobs run the old job\'s 32 suites and those added after the split, every one exactly once, and nothing else', () => {
  assert.equal(BEFORE.length, 32);
  assert.ok(!('firestore-certifications' in suite), 'the one long job is gone');
  for (const job of FIRESTORE_JOBS) assert.ok(suite[job], `${SUITE}.yml has a job ${job}`);
  const ran = FIRESTORE_JOBS.flatMap((job) => npmStepsOf(suite[job]).map(({ script }) => script));
  assert.deepEqual([...ran].sort(), PINNED.map(([script]) => script).sort(), 'every suite of the old job and those added since, once each, and no other');
  // Nor run a second time by any other job of the suite.
  const elsewhere = Object.entries(suite).filter(([job]) => !FIRESTORE_JOBS.includes(job))
    .flatMap(([job, text]) => npmStepsOf(text).map(({ script }) => `${job}: ${script}`))
    .filter((entry) => PINNED.some(([script]) => entry.endsWith(`: ${script}`)));
  assert.deepEqual(elsewhere, []);
});

test('each suite keeps its limit; each step after a job\'s first runs after a failure; each starts and stops its own emulator', () => {
  const limits = Object.fromEntries(PINNED);
  for (const job of FIRESTORE_JOBS) {
    const steps = npmStepsOf(suite[job]);
    assert.ok(steps.length >= 1, job);
    steps.forEach(({ step, script }, index) => {
      const limit = (step.match(/^ {8}timeout-minutes: (\d+)$/m) || [])[1];
      assert.equal(limit === undefined ? null : Number(limit), limits[script], `${job} ${script}: its timeout-minutes`);
      if (index > 0) assert.match(step, /^ {8}if: \$\{\{ !cancelled\(\) \}\}$/m, `${job} ${script}: runs whatever the suite before it did`);
      assert.doesNotMatch(step, /^ {8}if: .*always\(\)/m, `${job} ${script}`);
      // One `firebase emulators:exec` per step, which ends its emulator before the next step starts: one
      // emulator at a time on the job's runner, whatever ports two suites' configurations share.
      assert.match(scripts[script], /^firebase emulators:exec --only [\w,]+ --project [\w-]+ /, `${script} starts its own emulator`);
    });
    // Setup goes through the shared action, and the server's packages are there for the suites that load functions/.
    assert.match(suite[job], /^ {6}- uses: \.\/\.github\/actions\/setup\n {6}- run: npm --prefix functions ci$/m, job);
    assert.match(suite[job], /^ {4}runs-on: ubuntu-24\.04$/m, job);
    assert.doesNotMatch(suite[job], /^ {4}needs:/m, job);
  }
});

test('the four jobs run on every pull request and on main, as the one job did; a lessons-and-documents change leaves them out, as it did', () => {
  const runs = (plan, job) => plan.only[SUITE] === '' || plan.only[SUITE].split(',').includes(job);
  const plans = {
    'push to main': ciPlan({ event: 'push', files: null }),
    'run by hand': ciPlan({ event: 'workflow_dispatch' }),
    'draft, src': ciPlan({ event: 'pull_request', files: ['src/App.jsx'], draft: true, prNumber: 7 }),
    'ready, functions': ciPlan({ event: 'pull_request', files: ['functions/index.js'], prNumber: 7 }),
    'ready, rules': ciPlan({ event: 'pull_request', files: ['firestore.rules'], prNumber: 7 }),
    'ready, a test': ciPlan({ event: 'pull_request', files: ['tests/platform/x.test.mjs'], prNumber: 7 }),
    'ready, docs and code': ciPlan({ event: 'pull_request', files: ['docs/a.md', 'scripts/x.mjs'], prNumber: 7 }),
  };
  for (const [what, plan] of Object.entries(plans)) {
    assert.equal(plan.areas[SUITE], true, what);
    for (const job of FIRESTORE_JOBS) assert.ok(runs(plan, job), `${job} runs on ${what}`);
  }
  const light = ciPlan({ event: 'pull_request', files: ['docs/a.md'], prNumber: 7 });
  for (const job of FIRESTORE_JOBS) {
    assert.ok(!SUITE_LIGHT_JOBS.includes(job), job);
    assert.equal(runs(light, job), false, `${job}: a documents-only change, as before`);
  }
});
