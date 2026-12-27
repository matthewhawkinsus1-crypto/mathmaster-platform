// EVERY REAL-RULES JOURNEY RUNS IN CI, ONCE.
//
// The journeys of tests/browser/realRules drive the real app, a real sign-in, the real callables and firestore.rules
// together. For a time no workflow ran any of them. They are the steps of one job of full-platform-suite.yml; this
// holds that job to the folder, so that a journey added, renamed or dropped is noticed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SUITE } from '../../scripts/lib/ciAreas.mjs';
import { jobsOf, readWorkflow, runCommandsOf, stepsOf, workflowFiles } from './helpers/ciWorkflows.mjs';

const FOLDER = 'tests/browser/realRules';
const JOB = 'real-rules-browser';
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const files = readdirSync(new URL(`../../${FOLDER}/`, import.meta.url));
// Every file there is a journey, whatever its name, but these two, which the journeys use.
const USED_BY_THEM = ['realRulesSchool.mjs', 'vite.config.mjs'];
const journeys = files.filter((name) => name.endsWith('.mjs') && !USED_BY_THEM.includes(name)).sort();
const { scripts } = JSON.parse(read('package.json'));
const job = jobsOf(readWorkflow(`${SUITE}.yml`))[JOB];
const scriptOf = (step) => (step.match(/^ {8}run: npm run ([\w:.-]+)$/m) || [])[1];
const steps = stepsOf(job || '').filter(scriptOf);
const minutes = (text, indent) => Number((text.match(new RegExp(`^ {${indent}}timeout-minutes: (\\d+)$`, 'm')) || [])[1]);

test('each journey has one npm script, and each script is exactly one step of the job, and of no other', () => {
  assert.ok(journeys.length >= 6, journeys.join(' '));
  assert.ok(job, `${SUITE}.yml has a job ${JOB}`);
  const names = journeys.map((journey) => {
    const own = Object.keys(scripts).filter((name) => scripts[name].includes(`${FOLDER}/${journey}`));
    assert.equal(own.length, 1, `${journey}: one script in package.json (${own.join(', ')})`);
    assert.match(scripts[own[0]], /^firebase emulators:exec /, `${own[0]} starts its own emulators`);
    return own[0];
  });
  assert.deepEqual(steps.map(scriptOf).sort(), [...names].sort(), 'the job runs every journey, once each, and nothing else');
  const everywhere = workflowFiles().flatMap((file) => runCommandsOf(readWorkflow(file)));
  for (const name of names) assert.equal(everywhere.filter((command) => command === `npm run ${name}`).length, 1, name);
});

test('a journey runs whatever the one before it did, and the job outlasts all their limits', () => {
  steps.forEach((step, index) => {
    if (index > 0) assert.match(step, /^ {8}if: \$\{\{ !cancelled\(\) \}\}$/m, scriptOf(step));
    assert.ok(minutes(step, 8) > 0, `${scriptOf(step)} has a limit`);
  });
  const together = steps.reduce((sum, step) => sum + minutes(step, 8), 0);
  assert.ok(minutes(job, 4) > together, `the job's ${minutes(job, 4)} minutes against ${together} of steps`);
});

test('a lessons-and-documents change leaves the job out, and the journeys read neither', () => {
  for (const name of files) assert.doesNotMatch(read(`${FOLDER}/${name}`), /teacher-import-jsons|['"`/]docs\/[^'"`]*['"`]/, name);
});
