// Removing a review screenshot that is already gone is not a failure
// (docs/handoffs/lanes/review-rules-reads.md, finding 7). The rules read the
// image's owner, so Firestore answers the delete of a missing one with
// permission-denied. The note was saved first, and nothing points at the image
// any more, so the teacher is told it is removed. Runs the real store with a
// stand-in for the Firebase SDK whose delete answers as asked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { readFile } from 'node:fs/promises';

import { executableSource, region } from './helpers/sourceContract.mjs';

const asModule = (source) => `data:text/javascript,${encodeURIComponent(source)}`;
const FIRESTORE = asModule(`
  export const doc = (db, ...path) => path.join('/');
  export const deleteDoc = async (path) => { globalThis.__deleted.push(path); const code = globalThis.__deleteAnswer; if (code) throw Object.assign(new Error(code), { code }); };
  export const getDoc = async () => { throw new Error('not read here'); };
  export const setDoc = async () => { throw new Error('not written here'); };
`);
const APP = asModule("export const db = {}; export const auth = { currentUser: { uid: 'teacher-uid', email: 'teacher@example.test' } };");
register(asModule(`export async function resolve(specifier, context, next) {
  if (specifier === 'firebase/firestore') return { url: ${JSON.stringify(FIRESTORE)}, shortCircuit: true };
  if (/\\/firebase\\.js$/.test(specifier)) return { url: ${JSON.stringify(APP)}, shortCircuit: true };
  return next(specifier, context);
}`));
const { deleteTeacherReviewScreenshot } = await import('../../src/platform/preflight/teacherReviewScreenshotStore.js');

const remove = async (answer, id = 'shot-1') => {
  globalThis.__deleted = [];
  globalThis.__deleteAnswer = answer;
  await deleteTeacherReviewScreenshot(id);
  return globalThis.__deleted;
};

test('an image that is there is deleted; one already gone is no error', async () => {
  assert.deepEqual(await remove(null), ['assignmentReviewScreenshots/shot-1']);
  assert.deepEqual(await remove('permission-denied'), ['assignmentReviewScreenshots/shot-1']);
  assert.deepEqual(await remove(null, null), [], 'a flag with no screenshot asks for nothing');
});

test('any other failure still reaches the teacher', async () => {
  await assert.rejects(remove('unavailable'), { code: 'unavailable' });
  await assert.rejects(remove('unauthenticated'), { code: 'unauthenticated' });
});

test('both screens that delete an image save the note first, which is what makes that safe', async () => {
  const panel = executableSource(await readFile(new URL('../../src/components/teacher/TeacherQuestionReviewPanel.jsx', import.meta.url), 'utf8'));
  for (const [start, end] of [['const removeSavedScreenshot = async', 'const replaceSavedScreenshot'], ['const replaceSavedScreenshot = async', 'const verifyFixed']]) {
    const body = region(panel, start, end, start);
    const saved = body.indexOf('await saveAssignmentTeacherReviewContext(assignmentId, next)');
    assert.ok(saved > 0 && saved < body.indexOf('await deleteTeacherReviewScreenshot('), start);
  }
});
