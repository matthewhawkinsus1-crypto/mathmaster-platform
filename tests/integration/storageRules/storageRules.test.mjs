// THE REPOSITORY'S storage.rules AGAINST THE STORAGE EMULATOR: NO BROWSER READS, WRITES, LISTS OR DELETES ANYTHING
// (docs/plans/2026-12-19-lesson-import-storage-rules.md). The real file is loaded as it is checked in.
//
// Every kind of caller a browser can be (signed out, a student, a teacher, an administrator, the platform's own
// administrator, a teacher of another district) tries every operation on a lesson import's object and on other
// paths; every one is refused, including after the server has put an object there. The server's own access (the
// Admin SDK, a signed URL) is not governed by these rules and is not tested here.
//
//   npm run test:storage-rules:emulator
//
// EMULATOR ONLY: a demo- project with the Storage emulator's address set.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-storage-rules';
assert.ok(PROJECT.startsWith('demo-'), `"${PROJECT}" is not a demo- project.`);
const hostPort = String(process.env.FIREBASE_STORAGE_EMULATOR_HOST || process.env.STORAGE_EMULATOR_HOST || '').replace(/^https?:\/\//, '');
assert.ok(hostPort, 'This test runs only inside the Storage emulator (npm run test:storage-rules:emulator).');
const [host, port] = [hostPort.split(':')[0], Number(hostPort.split(':')[1])];

const IMPORT_PATH = 'lessonImports/tx-desoto/abcdefghij0123456789/lesson.pdf';
const OTHER_PATHS = ['lessonImports/another-district/abcdefghij0123456789/lesson.pdf', 'lessonNotes/a1/notes.pdf', 'anything.txt', 'a/b/c/d.bin'];
const BYTES = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52]);

let env;
before(async () => {
  env = await initializeTestEnvironment({ projectId: PROJECT, storage: { rules: readFileSync(path.join(repoRoot, 'storage.rules'), 'utf8'), host, port } });
  // The server (or an operator) puts a real object there; rules are off for this one step.
  await env.withSecurityRulesDisabled(async (context) => { await context.storage().ref(IMPORT_PATH).put(BYTES, { contentType: 'application/pdf' }); });
});
after(async () => { await env?.cleanup(); });

const CALLERS = {
  'signed out': () => env.unauthenticatedContext(),
  'a student': () => env.authenticatedContext('uid-student', { role: 'student', studentId: 'u-1', district: 'tx-desoto' }),
  'a teacher of that district': () => env.authenticatedContext('uid-teacher', { role: 'teacher', district: 'tx-desoto', email: 'teacher@example.org' }),
  'a teacher of another district': () => env.authenticatedContext('uid-other', { role: 'teacher', district: 'another-district', email: 'other@example.org' }),
  'an administrator': () => env.authenticatedContext('uid-admin', { role: 'teacher', admin: true, district: 'tx-desoto' }),
  'the platform administrator': () => env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true }),
  'a district administrator': () => env.authenticatedContext('uid-da', { role: 'teacher', districtAdmin: true, district: 'tx-desoto' }),
};

for (const [who, make] of Object.entries(CALLERS)) {
  test(`${who} can neither read, write, list nor delete a lesson import's file, nor anything else in the bucket`, async () => {
    const storage = make().storage();
    const file = storage.ref(IMPORT_PATH);
    await assertFails(file.getDownloadURL());
    await assertFails(file.getMetadata());
    await assertFails(file.put(BYTES, { contentType: 'application/pdf' }));
    await assertFails(file.delete());
    await assertFails(file.parent.listAll());
    await assertFails(storage.ref('lessonImports').listAll());
    for (const other of OTHER_PATHS) {
      // eslint-disable-next-line no-await-in-loop
      await assertFails(storage.ref(other).getDownloadURL());
      // eslint-disable-next-line no-await-in-loop
      await assertFails(storage.ref(other).put(BYTES));
    }
  });
}

test('the file the server put there is still there after every refused attempt', async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    const metadata = await context.storage().ref(IMPORT_PATH).getMetadata();
    assert.equal(Number(metadata.size), BYTES.length);
  });
});
