import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';

import { buildScratchpadWrites, emptiedScratchpadPage, normalizeScratchpadPages, scratchpadPageCount } from '../../src/platform/student/scratchpadPages.js';

// A scratchpad page a student removes holds no image afterwards. Their delete
// of it is refused (and was ignored, so the image stayed stored); saving over
// it is allowed (docs/handoffs/lanes/review-rules-reads.md, finding 9).
// Synthetic identities only. Own projectId: suites share one emulator.

let env;
const student = () => env.authenticatedContext('uid-sa', { role: 'student', studentId: 'S_A' }).firestore();
const page = (db, id) => doc(db, 'grades/S_A/scratchpads', id);
const stored = async (id) => {
  let data;
  await env.withSecurityRulesDisabled(async (context) => { data = (await getDoc(page(context.firestore(), id))).data(); });
  return data;
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-scratchpad-removed-page',
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), 'grades/S_A'), { classId: 'class-a', status: 'active' }));
});
after(async () => { await env?.cleanup(); });

test('a page the student removed keeps no image, and does not come back', async () => {
  const db = student();
  const record = { assignmentId: 'as1', questionIndex: 0, updatedAt: '2026-12-22T00:00:00.000Z' };
  const save = async (pages, previousPageCount) => {
    const { writes, deletes } = buildScratchpadWrites({ baseId: 'as1__question_0', pages, metadata: record, previousPageCount });
    await Promise.all(writes.map((entry) => assertSucceeds(setDoc(page(db, entry.docId), entry.data))));
    return deletes;
  };
  await save(['data:image/webp;base64,ONE', 'data:image/webp;base64,TWO'], 0);
  const [removed, ...others] = await save(['data:image/webp;base64,ONE'], 2);
  assert.deepEqual(others, []);

  await assertFails(deleteDoc(page(db, removed)));
  assert.equal((await stored(removed)).dataUrl, 'data:image/webp;base64,TWO', 'the premise: a refused delete leaves the image');

  await assertSucceeds(setDoc(page(db, removed), emptiedScratchpadPage(record)));
  const left = await stored(removed);
  assert.equal(left.dataUrl, '');
  assert.doesNotMatch(JSON.stringify(left), /TWO/);
  const first = await stored('as1__question_0');
  assert.equal(scratchpadPageCount(first), 1);
  assert.deepEqual(normalizeScratchpadPages(first, [left]), ['data:image/webp;base64,ONE']);

  // Added again later: the page is written over whole.
  assert.deepEqual(await save(['data:image/webp;base64,ONE', 'data:image/webp;base64,THREE'], 1), []);
  assert.equal((await stored(removed)).dataUrl, 'data:image/webp;base64,THREE');
  assert.equal((await stored(removed)).removed, undefined);
});
