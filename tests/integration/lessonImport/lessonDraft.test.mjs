// CREATE FROM MY LESSON, PATCH B, AGAINST THE REAL DATABASE SOFTWARE (functions/lib/lessonDraftRun.js;
// tests/platform/lessonDraftFunction.test.mjs holds each decision on a fake database).
//
// What only the real database can show:
//   - two calls at once for the SAME import: exactly one reaches the model (the claim is one transaction);
//   - two imports at once against a budget that fits one reservation: exactly one reaches the model, the other is
//     refused as the budget being used up, and nothing is left held;
//   - the whole draft run, with a scripted model and a real PDF, leaves the right records.
// The model is a stand-in and Cloud Storage is stood in for: nothing here reaches the network.
//
//   npm run test:lesson-import:emulator
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';
import { makePdf } from '../../platform/helpers/makePdf.mjs';
import { monthDocId } from '../../../functions/shared/aiLessonImportPolicy.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-lesson-import';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:lesson-import:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }));
const { draftFromImport } = functionsRequire('./lib/lessonDraftRun.js');

const A = 'district-a';
const NOW = Date.parse('2026-12-19T12:00:00Z');
const noStamp = (place, record) => record;
const pdfBytes = makePdf([['1. Solve 2x + 3 = 11.', '2. Solve x + y = 5 and x - y = 1.']]);
const GOOD = { questions: [
  { sourcePage: 1, actions: ['solveEquation'], prompt: 'Solve 2x + 3 = 11.', equation: '2x + 3 = 11', answer: '4' },
  { sourcePage: 1, actions: ['solveSystem'], prompt: 'Solve the system.', equations: ['x + y = 5', 'x - y = 1'], answer: 'x = 3, y = 2' },
] };
const importId = (n) => `lesson${String(n).padStart(14, '0')}`;
const seed = async (n, uid = 'uid-t') => db.collection('aiLessonImports').doc(importId(n)).set({
  district: A, teacherUid: uid, status: 'uploaded', course: 'algebra1', kind: 'classwork', note: '',
  file: { path: `lessonImports/${A}/${importId(n)}/lesson.pdf`, contentType: 'application/pdf', maxBytes: 10485760 }, createdAtMs: NOW, expiresAtMs: NOW + 1e10,
});
const files = { objectInfo: async () => ({ size: pdfBytes.length }), readObject: async () => pdfBytes };
const clear = async () => { for (const name of ['aiLessonImports', 'aiUsageBudgets', 'aiUsageMonths', 'aiUsageLedger']) await db.recursiveDelete(db.collection(name)); };
const run = (n, generate, uid = 'uid-t') => draftFromImport({ db, stamp: noStamp, files, generate, district: A, uid, importId: importId(n), nowMs: NOW });
// `ms` is how long the model takes. The budget test needs the two calls to overlap for certain, however loaded the machine is: the
// first must still hold its reservation when the second tries to make its own.
const slowGenerate = (counter, ms = 150) => async () => {
  counter.calls += 1;
  await new Promise((resolve) => { setTimeout(resolve, ms); });
  return { text: JSON.stringify(GOOD), tokensIn: 3000, tokensOut: 500, tokensCached: 0, model: 'test-model' };
};

test('the whole run against the real database: a draft is stored, the spend settled to the real cost, one ledger line', async () => {
  await clear();
  await seed(1);
  const counter = { calls: 0 };
  const result = await run(1, slowGenerate(counter));
  assert.deepEqual(result.counts, { checked: 2, needsYourLook: 0 });
  assert.equal(counter.calls, 1);
  const record = (await db.collection('aiLessonImports').doc(importId(1)).get()).data();
  assert.equal(record.status, 'drafted');
  assert.equal(record.draft.rows.length, 2);
  const month = (await db.collection('aiUsageMonths').doc(monthDocId(A, NOW)).get()).data();
  assert.deepEqual({ reserved: month.reservedMicros, settled: month.settledMicros }, { reserved: 0, settled: 3000 * 3 + 500 * 15 });
  assert.equal((await db.collection('aiUsageLedger').get()).size, 1);
});

test('two calls at once for the same import: exactly one reaches the model, the other is told it is already being drafted or drafted', async () => {
  await clear();
  await seed(1);
  const counter = { calls: 0 };
  const results = await Promise.allSettled([run(1, slowGenerate(counter)), run(1, slowGenerate(counter))]);
  assert.equal(counter.calls, 1, 'one model request');
  assert.equal(results.filter(({ status }) => status === 'fulfilled').length, 1);
  const refused = results.find(({ status }) => status === 'rejected');
  assert.equal(refused.reason.code, 'failed-precondition');
  assert.equal((await db.collection('aiUsageLedger').get()).size, 1);
});

test('two imports at once against a budget that fits one reservation: one is sent, the other is refused as the budget used up; nothing is left held', async () => {
  await clear();
  await seed(1);
  await seed(2);
  await db.collection('aiUsageBudgets').doc(A).set({ monthlyBudgetMicros: 700000 });
  const counter = { calls: 0 };
  const results = await Promise.allSettled([run(1, slowGenerate(counter, 4000)), run(2, slowGenerate(counter, 4000))]);
  assert.equal(counter.calls, 1, 'only the one that fit was sent');
  const refused = results.find(({ status }) => status === 'rejected');
  assert.equal(refused.reason.code, 'resource-exhausted');
  const month = (await db.collection('aiUsageMonths').doc(monthDocId(A, NOW)).get()).data();
  assert.equal(month.reservedMicros, 0);
  const statuses = (await db.collection('aiLessonImports').get()).docs.map((doc) => doc.data().status).sort();
  assert.deepEqual(statuses, ['drafted', 'uploaded'], 'the refused import is as it was, ready to try again');
});
