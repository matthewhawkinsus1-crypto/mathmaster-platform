// NO CODE WORDS WHEN THE CONNECTION DROPS (polish walk rows 236 and 233).
//
// With no connection the Firebase SDK rejects a call with the message
// "internal", and a Test's Submit showed that word alone. The screens are
// driven in tests/browser/secureExamNavigation.mjs (offline) and
// tests/browser/teacherWorkflow/connectionLostLine.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';

import { deleteApp, initializeApp } from 'firebase/app';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';

import { classifySecureExamError } from '../../src/platform/assessment/secureExamNavigationModel.js';

test('a call that never reached the server is a connection problem, with no word to show', async () => {
  // The real SDK, against a port on this machine where nothing listens.
  const app = initializeApp({ projectId: 'demo-no-connection', apiKey: 'none', appId: 'none' }, 'connection-lost');
  const functions = getFunctions(app);
  connectFunctionsEmulator(functions, '127.0.0.1', 1);
  const error = await httpsCallable(functions, 'finalizeSecureExam')({}).then(() => null, (reason) => reason);
  await deleteApp(app);
  assert.ok(error, 'the call failed');
  assert.deepEqual(classifySecureExamError(error), { kind: 'network', message: '' });
});

test('a code word is never the message; a sentence always is', () => {
  const said = (code, message) => classifySecureExamError(Object.assign(new Error(message), { code: `functions/${code}` }));
  assert.deepEqual(said('internal', 'INTERNAL'), { kind: 'other', message: '' }, 'the server was reached and failed');
  assert.deepEqual(said('permission-denied', 'permission-denied'), { kind: 'other', message: '' });
  // One word can still say the connection is gone.
  ['offline', 'network', 'NetworkError'].forEach((word) => {
    assert.deepEqual(said('unknown', word), { kind: 'network', message: '' }, word);
  });
  assert.deepEqual(said('failed-precondition', 'Start the exam before submitting it.'), { kind: 'other', message: 'Start the exam before submitting it.' });
});
