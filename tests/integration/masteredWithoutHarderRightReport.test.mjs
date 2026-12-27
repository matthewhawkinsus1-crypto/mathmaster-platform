/*
 * THE COUNT OF MASTERED SKILLS WITH NO RIGHT HARDER ANSWER, AS AN OPERATOR
 * TYPES IT (scripts/report-mastered-without-harder-right.mjs), against the
 * Firestore emulator through the real Admin SDK, on made-up students.
 *
 *   firebase emulators:exec --only firestore --project mathmaster-finish-harness \
 *     --config tests/browser/emulator/firebase.json \
 *     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/masteredWithoutHarderRightReport.test.mjs"
 * (`npm run test:challenge-finish` globs this folder and runs it too.)
 *
 * What only the real thing shows: the field masks are ones Firestore accepts,
 * the pages join up, and every document is as it was after the run. Which skill
 * is which kind is tests/platform/masteredWithoutHarderRightReport.test.mjs.
 * The records sit in a demo- project of their own, so no other test's are counted.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { splitQuestionRecord } from '../../functions/shared/gradeEntryStorage.mjs';
import { applyMasteryEvent, masteryEventFacts } from '../../functions/shared/masteryScoring.mjs';
import { recordQuestionAttempt } from '../../src/attemptPolicy.js';

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator.');
const PROJECT = 'demo-mastered-without-harder-right';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const helpers = functionsRequire('./lib/mathPath.js');
const { deleteApp, initializeApp } = functionsRequire('firebase-admin/app');
const app = initializeApp({ projectId: PROJECT }, PROJECT);
const db = functionsRequire('firebase-admin/firestore').getFirestore(app);
const SKILL = 'A.5A';

const seed = async (studentId, harderRight) => {
  let entry;
  const batch = db.batch();
  for (let index = 0; index < 7; index += 1) {
    const isCorrect = index < 6 || harderRight;
    const evidence = {
      eventKey: `${studentId}-${index}`, studentId, occurredAt: Date.UTC(2026, 9, 1, index), masteryEvidenceKeys: [`texas:${SKILL}`],
      questionSnapshot: { questionInstanceId: `q${index}`, dok: index < 6 ? 2 : 3, familyId: 'f' },
      source: { kind: 'path', activityRole: 'practice' },
      performance: { score: isCorrect ? 1 : 0, isCorrect, attemptNumber: 1 },
      supportUsage: {},
    };
    entry = applyMasteryEvent(entry, masteryEventFacts(evidence, helpers), SKILL, { now: evidence.occurredAt }).entry;
    batch.set(db.collection('grades').doc(studentId).collection('evidenceEvents').doc(evidence.eventKey), evidence);
  }
  batch.set(db.collection('studentMasteryProfiles').doc(studentId), { studentId, profiles: { [SKILL]: entry } });
  batch.set(db.collection('grades').doc(studentId), { gradesByAssignment: {} });
  await batch.commit();
};
const world = async () => {
  const documents = {};
  const walk = async (collection) => {
    for (const snapshot of (await collection.get()).docs) { // eslint-disable-line no-await-in-loop
      documents[snapshot.ref.path] = [snapshot.updateTime.toMillis(), snapshot.data()];
      for (const inner of await snapshot.ref.listCollections()) await walk(inner); // eslint-disable-line no-await-in-loop
    }
  };
  for (const collection of await db.listCollections()) await walk(collection); // eslint-disable-line no-await-in-loop
  return documents;
};
const clear = async () => { for (const collection of await db.listCollections()) await db.recursiveDelete(collection); }; // eslint-disable-line no-await-in-loop

before(async () => {
  await clear();
  await seed('student-one', true);
  await seed('student-two', false);
  await seed('student-three', false);
  // Two students with one assignment question right and no evidence record. The second had help, and
  // the record is stored split: the help is in its detail, so the average is not 90.
  await db.collection('assignments').doc('A1').set({
    assignedClassIds: ['C1'], title: 'Shared', questions: [{ questionId: 'q1', type: 'algebra', dok: 2, alignments: [{ framework: 'teks', code: SKILL, role: 'primary', evidenceLevel: 'assessed' }] }],
  });
  const answered = (supportUsage) => recordQuestionAttempt({ record: null, isCorrect: true, supportUsage }).record;
  await db.collection('grades').doc('student-four').set({ classId: 'C1', gradesByAssignment: { A1: { 0: answered({}) } } });
  const { summary, detail } = splitQuestionRecord(answered({ hintUsed: true }));
  await db.collection('grades').doc('student-five').set({ classId: 'C1', gradesByAssignment: { A1: { 0: summary } } });
  await db.collection('grades').doc('student-five').collection('responseDetail').doc('A1').set({ questions: { 0: detail } });
});
after(async () => {
  await clear();
  await deleteApp(app);
});

test('the command counts what is stored, prints no student or skill, and leaves every document as it was', async () => {
  const was = await world();
  assert.equal(Object.keys(was).length, 31);
  for (const extra of [[], ['--page-size', '1'], ['--page-size', '3']]) {
    const run = spawnSync(process.execPath, ['scripts/report-mastered-without-harder-right.mjs', '--project', PROJECT, '--confirm-project', PROJECT, ...extra], { cwd: repoRoot, encoding: 'utf8', env: process.env });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stderr, /EMULATORS/);
    assert.match(run.stdout, /^Skills stored as Mastered: 3 \(3 students\)$/m);
    assert.match(run.stdout, /answered right is in the evidence: 1$/m);
    assert.match(run.stdout, /can be shown: 2 \(2 students\)$/m);
    assert.match(run.stdout, /every question the record counts found: 2$/m);
    assert.match(run.stdout, /on student screens now: 4 \(5 students with grades read\)$/m);
    assert.match(run.stdout, /will show Secure instead that day: 1 \(1 students\)$/m);
    assert.doesNotMatch(run.stdout + run.stderr, /student-(one|two|three|four|five)|A\.5A/);
  }
  assert.deepEqual(await world(), was);
});
