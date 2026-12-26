// When the district-id job fails, the pictures its journeys saved are kept.
//
// Each of its five drivers saves pictures under tests/browser/artifacts/, and a
// stopped journey saves the screen as it stood. Until now the job uploaded
// nothing, so on a runner the pictures were lost with the machine (#966: one
// stop at 390 wide, no picture to look at).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { jobsOf, readWorkflow, stepsOf } from './helpers/ciWorkflows.mjs';

const job = jobsOf(readWorkflow('student-teacher-journeys.yml'))['district-id'];
const steps = stepsOf(job);
const uploads = steps.filter((step) => /uses: actions\/upload-artifact@/.test(step));
const drivers = steps.map((step) => (step.match(/run: node (tests\/browser\/teacherWorkflow\/\w+\.mjs)\s*$/m) || [])[1]).filter(Boolean);

test('the job still runs its five journeys, each a step that can fail the job', () => {
  assert.deepEqual(drivers, [
    'tests/browser/teacherWorkflow/districtIdJourneys.mjs',
    'tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs',
    'tests/browser/teacherWorkflow/practicePassTeamsJourneys.mjs',
    'tests/browser/teacherWorkflow/teamsExtraCreditJourneys.mjs',
    'tests/browser/teacherWorkflow/actionCenterReopenJourneys.mjs',
  ]);
  assert.doesNotMatch(job, /continue-on-error/, 'no step is allowed to fail quietly');
  assert.match(job, /^ {4}timeout-minutes: 20$/m, 'the time limit is as it was');
});

test('one step keeps the pictures, last, and only when the job failed', () => {
  assert.equal(uploads.length, 1);
  const upload = uploads[0];
  assert.equal(steps.at(-1), upload, 'after every journey, so it sees all of them');
  assert.match(upload, /^ {8}if: \$\{\{ failure\(\) \}\}$/m, 'on failure only: a passing run uploads nothing');
  assert.doesNotMatch(upload, /always\(\)|cancelled\(\)/);
  assert.match(upload, /^ {10}name: district-id-journeys-screenshots$/m);
  assert.match(upload, /^ {10}if-no-files-found: ignore$/m, 'a failure before any picture was saved must not add a second error');
  assert.match(upload, /^ {10}retention-days: 14$/m);
  assert.doesNotMatch(upload, /continue-on-error/);
});

test('it keeps the folder of every driver the job runs, and nothing else', () => {
  const kept = (uploads[0].match(/^ {10}path: \|\n((?: {12}\S.*\n)+)/m) || ['', ''])[1].split('\n').map((line) => line.trim()).filter(Boolean);
  // Where each driver saves: read from the driver, so a driver that moves its folder turns this red.
  const saved = drivers.map((driver) => {
    const folder = readFileSync(new URL(`../../${driver}`, import.meta.url), 'utf8').match(/const ARTIFACTS = path\.join\(repo, '(tests\/browser\/artifacts\/\w+)'\);/);
    assert.ok(folder, `${driver} names its folder`);
    return folder[1];
  });
  assert.deepEqual(kept, saved);
  assert.equal(new Set(kept).size, 5);
});

test('a stopped journey saves its picture into the folder that is kept', () => {
  for (const driver of drivers) {
    const source = readFileSync(new URL(`../../${driver}`, import.meta.url), 'utf8');
    const handler = source.match(/\} catch \(error\) \{[\s\S]*?\n {2,}\}/g)?.find((text) => /stopped/.test(text));
    assert.ok(handler, `${driver} has a stop handler`);
    assert.match(handler, /path\.join\(ARTIFACTS, `stopped|shot\(page, [`']stopped/, `${driver}: the stop picture goes under ARTIFACTS`);
  }
});
