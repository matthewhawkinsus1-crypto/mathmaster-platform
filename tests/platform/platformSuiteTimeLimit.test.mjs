// The platform suite runs in four parts on GitHub, each with a time limit. The limit is there for a run that
// hangs. Node deals the test files to the parts in name order, so every file added moves the later ones to
// another part, and by chance the slow files can fall together: on one tree of 27 December 2026 the third part
// held about 44 minutes of test time against 20 to 24 in the others (audit seven, from the four logs) and was
// cancelled at the 25-minute limit with every test so far passing. Its re-run passed in 22.8; on other trees of
// that day another part was the heavy one. Any merge can deal them again. This holds the limit well clear of the
// slowest part seen, and that the four parts are still the whole suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflow = readFileSync('.github/workflows/full-platform-suite.yml', 'utf8');
// The job, to the start of the next one.
const from = workflow.indexOf('\n  platform-tests:\n');
const job = workflow.slice(from, from + 1 + workflow.slice(from + 1).search(/\n {2}[\w-]+:\n/));
// The part that was cancelled: it was at least this slow.
const SLOWEST_SEEN_MINUTES = 25.2;

test('the platform tests are one job in four parts, each run by the suite\'s own script', () => {
  assert.ok(from !== -1 && job.length > 200 && !/\n {2}[\w-]+:\n/.test(job.slice(1)), 'the job is where this test reads it, and one job only');
  assert.match(job, /\n {4}strategy:\n {6}fail-fast: false\n {6}matrix:\n {8}shard: \[1, 2, 3, 4\]\n/);
  assert.match(job, /\n {8}run: npm run test:platform -- --test-shard=\$\{\{ matrix\.shard \}\}\/4\n/);
  assert.match(job, /\n {4}name: Platform tests \(\$\{\{ matrix\.shard \}\}\/4\)\n/);
});

test('its time limit leaves a slow runner room: at least half as much again as the slowest part seen', () => {
  const limits = [...job.matchAll(/^ {4}timeout-minutes: (\d+)$/gm)].map(([, minutes]) => Number(minutes));
  assert.equal(limits.length, 1, 'one limit, on the job');
  assert.ok(limits[0] >= Math.ceil(SLOWEST_SEEN_MINUTES * 1.5), `${limits[0]} minutes against ${SLOWEST_SEEN_MINUTES} seen`);
  // And it is still a limit: a run that hangs ends within the hour.
  assert.ok(limits[0] <= 60, `${limits[0]} minutes`);
  // No step of the job has a shorter limit of its own that would stop it first.
  assert.doesNotMatch(job, /^ {8}timeout-minutes:/m);
});
