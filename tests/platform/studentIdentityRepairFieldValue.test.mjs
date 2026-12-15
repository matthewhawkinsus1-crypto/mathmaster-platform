// scripts/student-identity-repair.mjs takes Firestore's FieldValue from the caller when given one (its emulator suite
// hands in its own Admin app's), and otherwise loads the server's, firebase-admin's, for the stamps it writes. The
// default path is shown by the operator load guard itself: pulled into this test, the script is refused when it goes
// to load firebase-admin/firestore, which is the load the default path makes. Handed a FieldValue, it never does.
import test from 'node:test';
import assert from 'node:assert/strict';

import { runStudentIdentityRepair } from '../../scripts/student-identity-repair.mjs';

/** A database that says so when it is reached: the run got past the FieldValue it needed. */
const reached = { collection: () => { throw new Error('the database was reached'); } };

test('no FieldValue handed in: the run goes for the server\'s, firebase-admin/firestore\'s, before it touches the database', async () => {
  await assert.rejects(
    runStudentIdentityRepair({ db: reached, mode: 'rollback', runId: 'identity-20261001T130000Z' }),
    /REFUSED: scripts\/student-identity-repair\.mjs loads firebase-admin \([^)]*firebase-admin\/lib\/firestore/,
  );
});

test('a FieldValue handed in is used: nothing of firebase-admin is loaded, and the run goes on to the database', async () => {
  const FieldValue = { serverTimestamp: () => ({ standsIn: 'serverTimestamp' }), delete: () => ({ standsIn: 'delete' }) };
  await assert.rejects(runStudentIdentityRepair({ db: reached, mode: 'rollback', runId: 'identity-20261001T130000Z', FieldValue }), /the database was reached/);
});
