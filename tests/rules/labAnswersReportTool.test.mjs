// THE LAB-ANSWERS REPORT, RUN AS THE OWNER WOULD RUN IT, AGAINST THE EMULATOR
// (scripts/report-lab-answers-on-questions.mjs; decision 74, the audit's owner
// item). A seeded world: an assignment saved before the fix with a lab's answer
// on its question and two students who attempted that lab, one saved since
// (its answer in modelingLabDefinitions only), and one with no lab. The real
// tool, in its own process, lists the first only: its id, title, teacher,
// class count and that students have a recorded lab grade, never the answer.
// It writes nothing: every seeded document reads back as it was. And it
// refuses the mix-ups every operator tool refuses (the one opener).
// tests/platform/labAnswersReport.test.mjs holds the logic against a database
// that throws on any write.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, setLogLevel } from 'firebase/firestore';

import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROJECT = 'demo-lab-answers-report';
// An answer no other number in the world is: it must be in no line the tool prints.
const SECRET = 4729;

const lab = (labDefinition) => ({ type: 'modelingLab', prompt: 'Investigate and justify.', studentActions: ['modelingLab'], labDefinition });
const LEAKY = { labId: 'lab-leaky-1', title: 'Find the growth constant', labType: 'optimization', parameters: [{ id: 'k', min: 0, max: 10 }], evaluation: { targetParameters: { k: SECRET } } };
const STALE = { labId: 'lab-stale-1', title: 'Find the decay rate', labType: 'optimization', parameters: [{ id: 'd', min: 0, max: 10 }], evaluation: { targetParameters: { d: SECRET } } };
const PRIVATE = { labId: 'lab-private-1', title: 'Find the rate', labType: 'optimization', parameters: [{ id: 'r', min: 0, max: 10 }] };
const WORLD = {
  'classes/class-a': { name: 'Period 1', teacherOfRecord: 'teacher.a@example.test' },
  'classes/class-b': { name: 'Period 2', teacherOfRecord: 'teacher.b@example.test' },
  'assignments/assignment-leaky': { title: 'Growth lab (saved before the fix)', assignedClassIds: ['class-a', 'class-b'], schemaVersion: 5, sections: [{ role: 'classwork', questions: [{ type: 'numeric', prompt: '2 + 2' }, lab(LEAKY)] }] },
  'assignments/assignment-private': { title: 'Rate lab (saved since)', assignedClassIds: ['class-a'], schemaVersion: 5, sections: [{ role: 'classwork', questions: [lab(PRIVATE)] }] },
  // A flat assignment later saved as V5: clean sections, and the old flat copy (never deleted by a V5 save) with the answer.
  'assignments/assignment-stale': { title: 'Stale copy lab', assignedClassIds: ['class-b'], schemaVersion: 5, sections: [{ role: 'classwork', questions: [lab(PRIVATE)] }], questions: [{ type: 'numeric', prompt: '5 + 5' }, lab(STALE)] },
  'assignments/assignment-plain': { title: 'No lab', assignedClassIds: ['class-b'], schemaVersion: 5, sections: [{ role: 'classwork', questions: [{ type: 'numeric', prompt: '3 + 3' }] }] },
  'modelingLabDefinitions/lab-private-1': { ...PRIVATE, assignmentId: 'assignment-private', evaluation: { targetParameters: { r: 3 } } },
  'modelingLabSubmissions/ledger-1': { kind: 'modelingLabAttemptLedger', studentId: 'student-1', assignmentId: 'assignment-leaky', labId: 'lab-leaky-1', attemptCount: 2 },
  'modelingLabSubmissions/ledger-2': { kind: 'modelingLabAttemptLedger', studentId: 'student-2', assignmentId: 'assignment-leaky', labId: 'lab-leaky-1', attemptCount: 1 },
  'modelingLabSubmissions/marker-1': { studentId: 'student-1', assignmentId: 'assignment-leaky', labId: 'lab-leaky-1', submissionId: 'attempt-1' },
  'modelingLabSubmissions/ledger-3': { kind: 'modelingLabAttemptLedger', studentId: 'student-3', assignmentId: 'assignment-private', labId: 'lab-private-1', attemptCount: 1 },
};

let env;

/** The tool, as the owner runs it: its own process, with only the environment given here. */
const tool = (args, environment = { FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST }) => {
  const run = spawnSync(process.execPath, ['scripts/report-lab-answers-on-questions.mjs', ...args], {
    cwd: ROOT, encoding: 'utf8', timeout: 60000, env: { PATH: process.env.PATH, HOME: process.env.HOME, ...environment },
  });
  return { ...run, all: `${run.stdout}${run.stderr}` };
};

// withSecurityRulesDisabled resolves to nothing, so the world is kept from inside it.
const readWorld = async () => {
  let world;
  await env.withSecurityRulesDisabled(async (context) => {
    world = Object.fromEntries(await Promise.all(Object.keys(WORLD).map(async (at) => {
      const snapshot = await getDoc(doc(context.firestore(), at));
      return [at, snapshot.exists() ? snapshot.data() : null];
    })));
  });
  return world;
};

before(async () => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules: 'rules_version = \'2\'; service cloud.firestore { match /databases/{d}/documents { match /{p=**} { allow read, write: if false; } } }', host, port } });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    await Promise.all(Object.entries(WORLD).map(([at, data]) => setDoc(doc(context.firestore(), at), data)));
  });
});

after(async () => {
  await env?.clearFirestore();
  await env?.cleanup();
});

test('the tool lists the assignment saved with a lab\'s answer on its question, with its teacher, classes and graded students, and never the answer', () => {
  const run = tool(['--project', PROJECT]);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stderr, /Backend: the EMULATORS/, 'it says which backend it is on');
  const lines = run.stdout.split('\n');
  assert.ok(lines.includes('Assignments read: 4.'), run.stdout);
  assert.ok(lines.some((line) => line.startsWith('Of them, with sections that still keep an older flat questions copy (with or without a lab\'s answer): 1.')), run.stdout);
  assert.ok(lines.includes('assignment-leaky  "Growth lab (saved before the fix)"'), run.stdout);
  assert.ok(lines.includes('  teacher: teacher.a@example.test, teacher.b@example.test'), run.stdout);
  assert.ok(lines.includes('  classes: 2'), run.stdout);
  assert.ok(lines.includes('  students with a recorded lab grade: yes'), run.stdout);
  assert.ok(lines.includes('  Question 2: lab "Find the growth constant", answer in its sections, 2 students with a recorded attempt'), 'two ledgers, the marker not counted');
  // The answer only in the stale flat copy: listed, and said where.
  assert.ok(lines.includes('assignment-stale  "Stale copy lab"'), run.stdout);
  assert.ok(lines.includes('  Question 2: lab "Find the decay rate", answer in the stale flat questions copy only, 0 students with a recorded attempt'), run.stdout);
  assert.doesNotMatch(run.stdout, /INCOMPLETE/);
  assert.doesNotMatch(run.stdout, /assignment-private|assignment-plain/, 'a lab saved since the fix, and no lab, are not listed');
  assert.doesNotMatch(run.all, new RegExp(String(SECRET)), 'the answer is in no line');
  assert.doesNotMatch(run.all, /targetParameters|evaluation"/);
  assert.match(run.stdout, /Nothing was written to the database, and no file was written\./);
});

test('one named assignment; one not found is said', () => {
  const run = tool(['--project', PROJECT, '--assignment', 'assignment-private', '--assignment', 'assignment-gone']);
  assert.equal(run.status, 0, run.all);
  assert.match(run.stdout, /Assignments read: 1\./);
  assert.match(run.stdout, /Named but not found: assignment-gone\./);
  assert.match(run.stdout, /None carries a modeling lab's answer on a question\./);
});

test('it writes nothing: every seeded document reads back as it was', async () => {
  tool(['--project', PROJECT]);
  assert.deepEqual(await readWorld(), WORLD);
});

test('it refuses the mix-ups the one opener refuses, before anything opens', () => {
  const real = tool(['--project', 'mathmaster-real-project']);
  assert.equal(real.status, 2, real.all);
  assert.match(real.stderr, /must be a demo- project/, 'an emulator variable with a real project');
  const away = tool(['--project', PROJECT], { FIRESTORE_EMULATOR_HOST: 'firestore.example.test:8080' });
  assert.equal(away.status, 2, away.all);
  assert.match(away.stderr, /not this machine/);
  const demoLive = tool(['--project', PROJECT], {});
  assert.equal(demoLive.status, 2, demoLive.all);
  assert.match(demoLive.stderr, /exists only in the emulators/, 'a demo- project with no emulator');
  [real, away, demoLive].forEach((run) => assert.doesNotMatch(run.stdout, /Assignments read/));
});
