// THE EMPTY-ATTEMPT COUNT, IN THE EMULATOR (scripts/count-blank-attempts.mjs).
//
// The real command, as an operator types it, on made-up records of two
// districts: what is counted and what is not, that the screen holds counts and
// no id, name or answer, that every page is read, and that IT WRITES NOTHING.
//
//   npm run test:blank-attempts-count:emulator
//
// EMULATOR ONLY: refuses anything but the emulator and a demo- project.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';
import { buildToolResponse } from '../../../functions/shared/serverGrading/toolResponseContract.mjs';
import { gradeServerResponse } from '../../../functions/shared/serverGrading/serverResponseGrading.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-blank-attempts-count';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the emulator (npm run test:blank-attempts-count:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const db = functionsRequire('firebase-admin/firestore').getFirestore(functionsRequire('firebase-admin/app').initializeApp({ projectId: PROJECT }, 'blank-attempts-count-test'));

const REWRITE = { type: 'stepAlgebra2', mode: 'rewriteLinearForm', targetForm: 'factoredLinear', equation: 'y = 15x - 45', questionId: 'rewrite', prompt: 'Rewrite it.' };
const INVERSE = { type: 'inverseCompositionLab', mode: 'inverse', f: { type: 'linear', m: 2, b: 1 }, x: 3, questionId: 'inverse', prompt: 'Undo it.' };
const TYPED = { type: 'literal', solveFor: 'y', acceptedAnswers: ['4'], questionId: 'typed', prompt: 'Solve.' };
const ASSIGNMENT = { schemaVersion: 5, title: 'SECRET-TITLE', sections: [
  { id: 'dol', role: 'dol', title: 'Exit', questions: [REWRITE, INVERSE] },
  { id: 'pr', role: 'practice', title: 'Practice', questions: [TYPED] },
] };
const rewrite = (work) => [REWRITE, buildToolResponse({ toolId: 'stepAlgebra2', mode: 'rewriteLinearForm', work })];
const inverse = (inverseAnswer) => [INVERSE, buildToolResponse({ toolId: 'inverseCompositionLab', mode: 'inverse', work: { x: 3, fogAnswer: '', gofAnswer: '', inverseAnswer, restrictionChoice: '' } })];
const typed = (value) => [TYPED, { kind: 'scalar', type: 'literal', value, fields: [] }];

const seed = async () => {
  await db.doc('assignments/SECRET-assignment').set(ASSIGNMENT);
  const rows = [
    ['north', 'SECRET-s1', 0, rewrite({ equation: { left: 'y', right: '15x - 45' }, steps: [] })], // 75% for nothing
    ['north', 'SECRET-s1', 1, inverse('')], // empty, wrong
    ['north', 'SECRET-s1', 2, typed('')], // empty, wrong
    ['north', 'SECRET-s2', 1, inverse('9')], // a wrong answer is not empty
    ['north', 'SECRET-s2', 2, typed('0')], // nor is a zero
    ['south', 'SECRET-s3', 1, inverse('')], // empty, wrong
    ['south', 'SECRET-s3', 0, rewrite({ equation: { left: 'y', right: '15(x - 3)' }, steps: [{ kind: 'factor' }] })],
    [null, 'SECRET-s4', 1, inverse('3')], // right, on a record with no district
  ];
  for (const [district, student, questionIndex, [question, response]] of rows) {
    const grading = JSON.parse(JSON.stringify(gradeServerResponse({ question, response })));
    // What was stored before the fix carried no `blank`.
    delete grading.blank;
    // eslint-disable-next-line no-await-in-loop
    await db.doc(`grades/${student}/responseInspectionEvidence/SECRET-assignment__q${questionIndex}`).set({
      ...(district ? { district } : {}), assignmentId: 'SECRET-assignment', questionIndex,
      evidence: { submittedResponse: response, automaticResult: grading, automaticScore: Math.round((grading.score ?? 0) * 100) },
    });
  }
  const recap = (kind, isCorrect) => JSON.stringify({ response: { kind, entries: [] }, grading: { isCorrect } });
  await db.doc('pathSubmissions/SECRET-p1').set({ district: 'north', studentId: 'SECRET-s1', recapJson: recap('none', false) });
  await db.doc('pathSubmissions/SECRET-p2').set({ district: 'north', studentId: 'SECRET-s1', recapJson: recap('fields', false) });
  await db.doc('pathSubmissions/SECRET-p3').set({ district: 'north', studentId: 'SECRET-s1', recapJson: recap('tool', false) });
  await db.doc('pathSubmissions/SECRET-p4').set({ district: 'north', studentId: 'SECRET-s1' });
};

const world = async () => {
  const found = {};
  for (const query of [db.collection('assignments'), db.collection('pathSubmissions'), db.collectionGroup('responseInspectionEvidence')]) {
    // eslint-disable-next-line no-await-in-loop
    (await query.get()).docs.forEach((doc) => { found[doc.ref.path] = [doc.updateTime.toMillis(), doc.data()]; });
  }
  return found;
};
const run = (args) => spawnSync(process.execPath, ['scripts/count-blank-attempts.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });

before(seed);

test('counts by district and activity, reads every page, names nobody and writes nothing', async () => {
  const start = await world();
  assert.equal(Object.keys(start).length, 13);
  const outputs = [[], ['--page-size', '2']].map((extra) => run(['--project', PROJECT, '--confirm-project', PROJECT, ...extra]));
  for (const { status, stdout, stderr } of outputs) {
    assert.equal(status, 0, stderr);
    assert.deepEqual(stdout.split('\n').filter((line) => /^(District|All| {2}|Records)/.test(line)), [
      'District (no district on the record)',
      '  dol: read 1 · empty, marked wrong 0 · empty, given credit 0 · untouched rewrite with credit 0',
      'District north',
      '  dol: read 3 · empty, marked wrong 1 · empty, given credit 1 · untouched rewrite with credit 1',
      '  my math path (typed answers): read 2 · empty, marked wrong 1 · empty, given credit 0 · untouched rewrite with credit 0',
      '  practice: read 2 · empty, marked wrong 1 · empty, given credit 0 · untouched rewrite with credit 0',
      'District south',
      '  dol: read 2 · empty, marked wrong 1 · empty, given credit 0 · untouched rewrite with credit 0',
      'All districts: read 10 · empty, marked wrong 4 · empty, given credit 1 · untouched rewrite with credit 1',
      'Records with no readable response: 0',
    ]);
    assert.doesNotMatch(`${stdout}${stderr}`, /SECRET/, 'no id, title or student is printed');
  }
  assert.deepEqual(await world(), start, 'nothing was written');
});

test('it refuses without the project typed twice, and has no writing form', () => {
  for (const args of [[], ['--project', PROJECT], ['--project', PROJECT, '--confirm-project', 'other'], ['--project', PROJECT, '--confirm-project', PROJECT, '--execute'], ['--project', PROJECT, '--confirm-project', PROJECT, '--page-size', '0']]) {
    const { status, stdout, stderr } = run(args);
    assert.equal(status, 2, args.join(' '));
    assert.equal(stdout, '');
    assert.match(stderr, /Nothing was read or written/);
  }
});
