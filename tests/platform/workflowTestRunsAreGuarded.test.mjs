// Every test run a workflow starts with `node --test` loads the guard that
// refuses outside connections (tests/platform/helpers/outsideConnectionsGuard.mjs).
//
// `npm run test:platform` loads it through its runner. A workflow step that
// calls `node --test` itself goes round the runner, and a test file that uses
// none of the app-loading helpers was then not guarded at all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { readWorkflow, runCommandsOf, workflowFiles } from './helpers/ciWorkflows.mjs';

const FLAG = '--import=./tests/platform/helpers/outsideConnectionsGuard.mjs';
const direct = workflowFiles().flatMap((file) => runCommandsOf(readWorkflow(file))
  .filter((command) => /\bnode\s+--test\b/.test(command))
  .map((command) => ({ file, command })));

test('the flag names the guard, by the path the suite\'s runner uses', () => {
  assert.ok(existsSync(new URL('./helpers/outsideConnectionsGuard.mjs', import.meta.url)));
  assert.ok(readFileSync(new URL('../../scripts/explain-test-failures.mjs', import.meta.url), 'utf8').includes(`'${FLAG}'`));
  // Relative to the repository's root, where every one of these steps runs.
  for (const file of new Set(direct.map((each) => each.file))) assert.doesNotMatch(readWorkflow(file), /working-directory:/, file);
});

test('every `node --test` a workflow runs carries the flag, straight after --test', () => {
  assert.ok(direct.length > 0);
  for (const { file, command } of direct) {
    const runs = command.match(/\bnode\s+--test\b[^&|;"]*/g);
    for (const run of runs) assert.ok(run.startsWith(`node --test ${FLAG} `), `${file}: ${run.slice(0, 120)}`);
  }
});

test('these are the five steps, and none was dropped to make this pass', () => {
  assert.deepEqual(direct.map(({ file }) => file).sort(), [
    'algebra1-fidelity-v2-certification.yml',
    'full-platform-suite.yml',
    'path-tool-browser-contract.yml',
    'student-teacher-journeys.yml',
    'work-view-browser-matrix.yml',
  ]);
  const of = (file) => direct.find((each) => each.file === file).command;
  assert.match(of('full-platform-suite.yml'), /tests\/tools\/\*\.test\.mjs$/);
  assert.match(of('student-teacher-journeys.yml'), /tests\/platform\/retroactiveAccommodationEmulator\.test\.mjs && node tests\/browser\/accommodationReviewQa\.mjs"$/);
  assert.match(of('path-tool-browser-contract.yml'), /toolResponseContracts\.test\.mjs .*pathDataModelingGrading\.test\.mjs .*registryToolCapturedResponses\.test\.mjs$/);
  assert.equal((of('work-view-browser-matrix.yml').match(/tests\/platform\/[\w.]+\.test\.mjs/g) || []).length, 4);
  assert.equal((readWorkflow('algebra1-fidelity-v2-certification.yml').split(/node --test/)[1].split(/\n\s*\n|\n {6}- /)[0].match(/tests\/platform\/\w+\.test\.mjs/g) || []).length, 9);
});

test('a comment that mentions the flag is not a guarded run', () => {
  assert.deepEqual(runCommandsOf(`\njobs:\n  a:\n    steps:\n      - run: |\n          # node --test ${FLAG} x.test.mjs\n          node --test x.test.mjs\n`), ['node --test x.test.mjs']);
});

test('the emulator test does not ask the cloud metadata address who it is', () => {
  // With the guard on, that question is an outside connection and fails the test.
  const source = readFileSync(new URL('./retroactiveAccommodationEmulator.test.mjs', import.meta.url), 'utf8');
  assert.match(source, /^process\.env\.METADATA_SERVER_DETECTION \|\|= 'none';$/m);
  assert.ok(source.indexOf("METADATA_SERVER_DETECTION ||= 'none'") < source.indexOf('await import('), 'before anything is loaded that could ask');
});
